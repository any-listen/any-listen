import cn.toside.anylisten.mobile.modules.proxyserver.ProxyServer;
import cn.toside.anylisten.mobile.modules.proxyserver.ProxyServerConfig;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.*;
import java.util.concurrent.*;

public class ProxyServerRegressionTest {
  private static final byte[] BODY = "0123456789".getBytes(StandardCharsets.UTF_8);
  private static final CountDownLatch STREAM_RELEASE = new CountDownLatch(1);
  private static final CountDownLatch PROBE_ENTERED = new CountDownLatch(1);
  private static final CountDownLatch PROBE_RELEASE = new CountDownLatch(1);

  private static void check(boolean value, String message) {
    if (!value) throw new AssertionError(message);
  }

  private static void upstream(HttpExchange exchange) throws IOException {
    String path = exchange.getRequestURI().getPath();
    boolean probe = "bytes=0-1".equals(exchange.getRequestHeaders().getFirst("Range"));
    try {
      if (path.equals("/blocked-probe")) {
        PROBE_ENTERED.countDown();
        if (!PROBE_RELEASE.await(5, TimeUnit.SECONDS)) throw new IOException("Probe not released");
      }
      if (probe) {
        exchange.getResponseHeaders().set("Content-Range", "bytes 0-1/10");
        exchange.sendResponseHeaders(206, 2);
        exchange.getResponseBody().write(BODY, 0, 2);
      } else if (path.equals("/stream")) {
        exchange.sendResponseHeaders(200, 5);
        exchange.getResponseBody().write(BODY, 0, 2);
        exchange.getResponseBody().flush();
        if (!STREAM_RELEASE.await(5, TimeUnit.SECONDS)) throw new IOException("Stream not released");
        exchange.getResponseBody().write(BODY, 2, 3);
      } else {
        int length = path.equals("/small") || path.equals("/encoded") || path.startsWith("/partial") ? 5 : BODY.length;
        if (path.equals("/encoded")) exchange.getResponseHeaders().set("Content-Encoding", "gzip");
        if (path.equals("/partial-invalid")) exchange.getResponseHeaders().set("Content-Range", "bytes bad");
        if (path.equals("/partial-short")) exchange.getResponseHeaders().set("Content-Range", "bytes 0-9/10");
        int status = path.startsWith("/partial") ? 206 : 200;
        exchange.sendResponseHeaders(status, path.equals("/chunked") ? 0 : length);
        exchange.getResponseBody().write(BODY, 0, length);
      }
    } catch (InterruptedException error) {
      Thread.currentThread().interrupt();
      throw new IOException(error);
    } finally { exchange.close(); }
  }

  private static HttpURLConnection request(String url) throws IOException {
    HttpURLConnection connection = (HttpURLConnection) new URL(url).openConnection();
    connection.setConnectTimeout(2000);
    connection.setReadTimeout(2000);
    return connection;
  }

  private static byte[] read(HttpURLConnection connection) throws IOException {
    try (InputStream input = connection.getInputStream(); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
      byte[] buffer = new byte[128];
      int count;
      while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
      return output.toByteArray();
    } finally { connection.disconnect(); }
  }

  private static void waitFor(BooleanSupplier condition, String message) throws Exception {
    long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(3);
    while (!condition.get() && System.nanoTime() < deadline) Thread.sleep(10);
    check(condition.get(), message);
  }

  private interface BooleanSupplier { boolean get() throws Exception; }

  public static void main(String[] args) throws Exception {
    File directory = Files.createTempDirectory("proxy-regression-").toFile();
    ExecutorService sourceThreads = Executors.newCachedThreadPool();
    HttpServer upstream = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    upstream.setExecutor(sourceThreads);
    upstream.createContext("/", ProxyServerRegressionTest::upstream);
    upstream.start();
    String source = "http://127.0.0.1:" + upstream.getAddress().getPort();
    ProxyServer proxy = new ProxyServer(directory, "/p_static", Collections.singletonList(".mp3"),
        Arrays.asList("host", "connection"), Arrays.asList("connection", "transfer-encoding", "set-cookie"),
        new ProxyServerConfig(6, 2, 400, 10000, 20, ".part", 19500, 11, 42));
    ExecutorService tasks = Executors.newSingleThreadExecutor();
    try {
      String base = proxy.start() + "/p_static/";
      for (String path : Arrays.asList("known", "chunked", "encoded", "partial-missing", "partial-invalid", "partial-short")) {
        String name = path.replace('-', '_') + ".mp3";
        proxy.add(name, source + "/" + path, Collections.emptyMap(), true, 2000);
        HttpURLConnection response = request(base + name);
        check(response.getResponseCode() == (path.startsWith("partial") ? 206 : 200), path + " status");
        byte[] expected = path.equals("encoded") || path.startsWith("partial") ? Arrays.copyOf(BODY, 5) : BODY;
        check(Arrays.equals(read(response), expected), path + " body must be forwarded");
        waitFor(() -> !new File(directory, name + ".part").exists(), path + " temporary file cleanup");
        check(proxy.cacheSize() == 0, path + " must not be cached");
      }
      proxy.add("small.mp3", source + "/small", Collections.emptyMap(), true, 2000);
      check(read(request(base + "small.mp3")).length == 5, "small body");
      waitFor(() -> proxy.cacheSize() == 5, "small response should be cached");
      HttpURLConnection cached = request(base + "small.mp3");
      check("public, max-age=42, immutable".equals(cached.getHeaderField("Cache-Control")), "configured cache max age");
      read(cached);
      proxy.clearCache();

      proxy.add("stream.mp3", source + "/stream", Collections.emptyMap(), true, 5000);
      HttpURLConnection stream = request(base + "stream.mp3");
      InputStream input = stream.getInputStream();
      check(input.read() == '0' && input.read() == '1', "first chunk must be delivered immediately");
      waitFor(() -> new File(directory, "stream.mp3.part").isFile(), "stream cache write started");
      proxy.clearCache();
      STREAM_RELEASE.countDown();
      check(input.read() == '2' && input.read() == '3' && input.read() == '4' && input.read() == -1, "stream body");
      input.close();
      waitFor(() -> !new File(directory, "stream.mp3.part").exists(), "stream temporary file cleanup");
      check(proxy.cacheSize() == 0, "clear must invalidate active writes");

      File blockedCache = new File(directory, "diskerror.mp3.part");
      check(blockedCache.mkdir(), "create blocked cache path");
      proxy.add("diskerror.mp3", source + "/small", Collections.emptyMap(), true, 2000);
      check(read(request(base + "diskerror.mp3")).length == 5, "cache creation failure must not interrupt forwarding");
      waitFor(() -> !blockedCache.exists(), "blocked cache path cleanup");
      check(proxy.cacheSize() == 0, "failed cache must not be committed");

      Future<?> registration = tasks.submit(() -> {
        try {
          proxy.add("cancel.mp3", source + "/blocked-probe", Collections.emptyMap(), true, 5000);
          throw new AssertionError("Removed registration should fail");
        } catch (IOException expected) { }
      });
      check(PROBE_ENTERED.await(2, TimeUnit.SECONDS), "probe started");
      proxy.remove("cancel.mp3");
      PROBE_RELEASE.countDown();
      registration.get(3, TimeUnit.SECONDS);
      check(request(base + "cancel.mp3").getResponseCode() == 404, "removed resource cannot be resurrected");
      Object queuedToken = proxy.reserve("queued.mp3");
      proxy.remove("queued.mp3");
      try {
        proxy.addReserved("queued.mp3", source + "/small", Collections.emptyMap(), true, 2000, queuedToken);
        throw new AssertionError("Removed queued resource should fail");
      } catch (IOException expected) { }
      check(request(base + "queued.mp3").getResponseCode() == 404, "queued resource cannot be resurrected");

      int port = new URL(base).getPort();
      Socket slow1 = new Socket("127.0.0.1", port);
      Socket slow2 = new Socket("127.0.0.1", port);
      try {
        slow1.setSoTimeout(2000);
        slow1.getOutputStream().write('G');
        slow2.getOutputStream().write('G');
        Thread.sleep(100);
        try (Socket rejected = new Socket("127.0.0.1", port)) {
          rejected.setSoTimeout(2000);
          try {
            rejected.getOutputStream().write("GET / HTTP/1.1\r\n\r\n".getBytes(StandardCharsets.US_ASCII));
            check(rejected.getInputStream().read() == -1, "connection limit should reject excess client");
          } catch (SocketException expected) { }
        }
        Thread.sleep(200);
        slow1.getOutputStream().write('E');
        Thread.sleep(250);
        check(slow1.getInputStream().read() == -1, "absolute header deadline should close slow client");
      } finally { slow1.close(); slow2.close(); }
      waitFor(() -> {
        try { return request(base + "missing.mp3").getResponseCode() == 404; }
        catch (IOException ignored) { return false; }
      }, "connections should recover after header deadline");
      File ttlDir = new File(directory, "ttl");
      try (ServerSocket occupied = new ServerSocket(0, 1, InetAddress.getByName("127.0.0.1"))) {
        int occupiedPort = occupied.getLocalPort();
        if (occupiedPort < 65535) {
          ProxyServer ttlProxy = new ProxyServer(ttlDir, "/p_static", Collections.singletonList(".mp3"),
              Arrays.asList("host", "connection"), Arrays.asList("connection", "transfer-encoding"),
              new ProxyServerConfig(6, 2, 400, 100, 1, ".part", occupiedPort, 2, 3));
          try {
            String ttlBase = ttlProxy.start() + "/p_static/";
            check(new URL(ttlBase).getPort() == occupiedPort + 1, "configured port retry");
            ttlProxy.add("first.mp3", source + "/small", Collections.emptyMap(), false, 2000);
            ttlProxy.add("second.mp3", source + "/small", Collections.emptyMap(), false, 2000);
            check(request(ttlBase + "first.mp3").getResponseCode() == 404, "configured resource limit");
            Thread.sleep(150);
            check(request(ttlBase + "second.mp3").getResponseCode() == 404, "configured resource TTL");
          } finally { ttlProxy.close(); ttlDir.delete(); }
        }
      }
      System.out.println("ProxyServer regression tests passed");
    } finally {
      STREAM_RELEASE.countDown();
      PROBE_RELEASE.countDown();
      tasks.shutdownNow();
      proxy.close();
      upstream.stop(0);
      sourceThreads.shutdownNow();
      File[] files = directory.listFiles();
      if (files != null) for (File file : files) file.delete();
      directory.delete();
    }
  }
}
