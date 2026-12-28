import cn.toside.anylisten.mobile.modules.proxyserver.ProxyServer;
import cn.toside.anylisten.mobile.modules.proxyserver.ProxyServerConfig;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;

public class ProxyServerTest {
  private static final byte[] BODY = "0123456789".getBytes(StandardCharsets.UTF_8);
  private static final AtomicInteger requests = new AtomicInteger();
  private static volatile String receivedCookie;
  private static volatile String receivedHeader;
  private static volatile String receivedUserAgent;
  private static volatile String receivedAcceptEncoding;
  private static volatile String receivedMethod;

  private static void upstream(HttpExchange exchange) throws IOException {
    requests.incrementAndGet();
    receivedCookie = exchange.getRequestHeaders().getFirst("Cookie");
    receivedHeader = exchange.getRequestHeaders().getFirst("X-Test");
    receivedUserAgent = exchange.getRequestHeaders().getFirst("User-Agent");
    receivedAcceptEncoding = exchange.getRequestHeaders().getFirst("Accept-Encoding");
    receivedMethod = exchange.getRequestMethod();
    if (exchange.getRequestURI().getPath().equals("/redirect")) {
      exchange.getResponseHeaders().set("Location", "/track");
      exchange.sendResponseHeaders(302, -1);
      exchange.close();
      return;
    }
    if (exchange.getRequestURI().getPath().equals("/missing")) {
      exchange.sendResponseHeaders(404, -1);
    } else {
      String range = exchange.getRequestHeaders().getFirst("Range");
      int start = 0, end = BODY.length - 1;
      int status = 200;
      if (range != null && range.matches("bytes=\\d+-\\d+")) {
        String[] parts = range.substring(6).split("-");
        start = Integer.parseInt(parts[0]);
        end = Math.min(end, Integer.parseInt(parts[1]));
        status = 206;
        exchange.getResponseHeaders().set("Content-Range", "bytes " + start + "-" + end + "/" + BODY.length);
      }
      exchange.getResponseHeaders().set("Set-Cookie", "secret=1");
      exchange.getResponseHeaders().set("Content-Type", "audio/mpeg");
      exchange.sendResponseHeaders(status, end - start + 1);
      exchange.getResponseBody().write(BODY, start, end - start + 1);
    }
    exchange.close();
  }

  private static HttpURLConnection request(String url, String range, String cookie) throws IOException {
    HttpURLConnection connection = (HttpURLConnection) new URL(url).openConnection();
    connection.setConnectTimeout(5000);
    connection.setReadTimeout(5000);
    if (range != null) connection.setRequestProperty("Range", range);
    if (cookie != null) connection.setRequestProperty("Cookie", cookie);
    return connection;
  }

  private static String body(HttpURLConnection connection) throws IOException {
    try (InputStream input = connection.getInputStream(); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
      byte[] buffer = new byte[128];
      int count;
      while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
      return output.toString("UTF-8");
    } finally { connection.disconnect(); }
  }

  private static String rawBody(String host, int port, String path) throws IOException {
    try (Socket socket = new Socket(host, port)) {
      socket.setSoTimeout(5000);
      socket.getOutputStream().write(("GET " + path + " HTTP/1.1\r\nHost: " + host + "\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
      ByteArrayOutputStream output = new ByteArrayOutputStream();
      byte[] buffer = new byte[256];
      int count;
      while ((count = socket.getInputStream().read(buffer)) != -1) output.write(buffer, 0, count);
      String response = output.toString("ISO-8859-1");
      int index = response.indexOf("\r\n\r\n");
      return index < 0 ? "" : response.substring(index + 4);
    }
  }

  private static void check(boolean value, String message) {
    if (!value) throw new AssertionError(message);
  }

  public static void main(String[] args) throws Exception {
    File cache = Files.createTempDirectory("proxy-test-").toFile();
    HttpServer upstream = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    upstream.createContext("/", ProxyServerTest::upstream);
    upstream.start();
    ProxyServer proxy = new ProxyServer(cache, "/p_static", Arrays.asList(".mp3"),
        Arrays.asList("cookie", "host", "connection"), Arrays.asList("set-cookie", "connection", "transfer-encoding"),
        new ProxyServerConfig(1024, 32, 15000, 21600000, 1000, ".tmp", 19500, 11, 31536000));
    try {
      String base = proxy.start() + "/p_static/";
      String source = "http://127.0.0.1:" + upstream.getAddress().getPort();
      HttpURLConnection root = request(proxy.start() + "/", null, null);
      check(root.getResponseCode() == 200 && body(root).equals("AnyListen Proxy Server\n"), "server root response");
      check("text/plain".equals(root.getHeaderField("Content-Type")), "server root content type");
      root.disconnect();
      try {
        proxy.add("bad.mp3", source + "/missing", Collections.emptyMap(), true, 5000);
        throw new AssertionError("Expected verification to fail");
      } catch (IOException expected) { }
      try {
        proxy.add("bad.exe", source, Collections.emptyMap(), true, 5000);
        throw new AssertionError("Expected invalid extension to fail");
      } catch (IOException expected) { }
      proxy.add("track.mp3", source + "/track", Collections.singletonMap("X-Test", "configured"), true, 5000);
      check(requests.get() == 2, "registration should verify the resource");
      HttpURLConnection partial = request(base + "track.mp3", "bytes=1-3", "private=1");
      check(partial.getResponseCode() == 206, "upstream range status");
      check(partial.getHeaderField("Set-Cookie") == null, "response cookies must be filtered");
      check(body(partial).equals("123"), "upstream range body");
      check(receivedCookie == null && "configured".equals(receivedHeader), "request headers must be filtered and overridden");
      check(proxy.cacheSize() == 0, "partial responses must not be cached");
      HttpURLConnection full = request(base + "track.mp3", null, null);
      check(full.getResponseCode() == 200 && body(full).equals("0123456789"), "full upstream response");
      check("GET".equals(receivedMethod), "upstream request method");
      long deadline = System.currentTimeMillis() + 5000;
      while (proxy.cacheSize() != BODY.length && System.currentTimeMillis() < deadline) Thread.sleep(10);
      check(proxy.cacheSize() == BODY.length, "full response should be cached");
      int previous = requests.get();
      proxy.remove("track.mp3");
      HttpURLConnection cachedFull = request(base + "track.mp3", null, null);
      check(cachedFull.getResponseCode() == 200, "cached full status");
      check(cachedFull.getHeaderField("Content-Range") == null, "200 response must not include content-range");
      check("bytes".equals(cachedFull.getHeaderField("Accept-Ranges")), "accept-ranges header");
      check(cachedFull.getContentLength() == BODY.length, "cached content length");
      String lastModified = cachedFull.getHeaderField("Last-Modified");
      check(lastModified != null, "last-modified header");
      check("public, max-age=31536000, immutable".equals(cachedFull.getHeaderField("Cache-Control")), "cache-control header");
      check(body(cachedFull).equals("0123456789"), "cached full body");
      HttpURLConnection conditional = request(base + "track.mp3", null, null);
      conditional.setRequestProperty("If-Modified-Since", lastModified);
      check(conditional.getResponseCode() == 304, "if-modified-since should return 304");
      conditional.disconnect();
      HttpURLConnection noneMatch = request(base + "track.mp3", null, null);
      noneMatch.setRequestProperty("If-None-Match", "*");
      check(noneMatch.getResponseCode() == 304, "if-none-match star should return 304");
      noneMatch.disconnect();
      HttpURLConnection multiRange = request(base + "track.mp3", "bytes=0-1,3-4", null);
      check(multiRange.getResponseCode() == 200 && body(multiRange).equals("0123456789"), "multiple ranges should be ignored");
      HttpURLConnection cached = request(base + "track.mp3", "bytes=-3", null);
      check(cached.getResponseCode() == 206 && body(cached).equals("789"), "cached suffix range");
      check("audio/mpeg".equals(cached.getHeaderField("Content-Type")), "cached content type");
      check(requests.get() == previous, "cached response must not contact upstream");
      HttpURLConnection clipped = request(base + "track.mp3", "bytes=8-99", null);
      check(clipped.getResponseCode() == 206 && body(clipped).equals("89"), "cached range should be clipped");
      HttpURLConnection invalid = request(base + "track.mp3", "bytes=10-", null);
      check(invalid.getResponseCode() == 416, "out of bounds range should fail");
      check("bytes */10".equals(invalid.getHeaderField("Content-Range")), "range error content range");
      check("text/plain".equals(invalid.getHeaderField("Content-Type")), "range error content type");
      check(invalid.getContentLength() == "Range Not Satisfiable\n".length(), "range error content length");
      invalid.disconnect();
      HttpURLConnection head = request(base + "track.mp3", null, null);
      head.setRequestMethod("HEAD");
      check(head.getResponseCode() == 200 && head.getContentLength() == BODY.length, "cached HEAD");
      check(head.getHeaderField("Content-Range") == null, "HEAD 200 must not include content-range");
      head.disconnect();
      proxy.clearCache();
      check(proxy.cacheSize() == 0, "cache should be cleared");
      HttpURLConnection removed = request(base + "track.mp3", null, null);
      check(removed.getResponseCode() == 404, "removed resource must not be forwarded");
      removed.disconnect();
      check(request(base + "%2e%2e%2ftrack.mp3", null, null).getResponseCode() == 404, "path traversal must fail");
      proxy.add("redirect.mp3", source + "/redirect", Collections.emptyMap(), false, 5000);
      HttpURLConnection redirected = request(base + "redirect.mp3", null, null);
      check(redirected.getResponseCode() == 200 && body(redirected).equals("0123456789"), "redirect should be followed");
      proxy.add("head.mp3", source + "/track", Collections.emptyMap(), false, 5000);
      HttpURLConnection headRequest = request(base + "head.mp3", null, null);
      headRequest.setRequestMethod("HEAD");
      check(headRequest.getResponseCode() == 200 && "GET".equals(receivedMethod), "HEAD should query upstream with GET");
      headRequest.disconnect();
      proxy.add("raw.mp3", source + "/track", Collections.emptyMap(), false, 5000);
      check(rawBody("127.0.0.1", new URL(base).getPort(), "/p_static/raw.mp3").equals("0123456789"), "raw response body");
      check(receivedUserAgent != null && receivedUserAgent.startsWith("Mozilla/5.0"), "default user agent");
      check("identity".equals(receivedAcceptEncoding), "default accept encoding");
      proxy.add("offline.mp3", source + "/track", Collections.emptyMap(), false, 5000);
      upstream.stop(0);
      HttpURLConnection offline = request(base + "offline.mp3", null, null);
      check(offline.getResponseCode() == 500, "unreachable upstream should return 500");
      offline.disconnect();
      System.out.println("ProxyServer integration tests passed");
    } finally {
      proxy.close();
      upstream.stop(0);
      File[] files = cache.listFiles();
      if (files != null) for (File file : files) file.delete();
      cache.delete();
    }
  }
}
