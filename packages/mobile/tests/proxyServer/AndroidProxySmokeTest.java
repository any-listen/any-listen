import cn.toside.anylisten.mobile.modules.proxyserver.ProxyServer;
import cn.toside.anylisten.mobile.modules.proxyserver.ProxyServerConfig;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class AndroidProxySmokeTest {
  private static void check(boolean condition, String message) {
    if (!condition) throw new AssertionError(message);
  }

  private static String body(HttpURLConnection connection) throws IOException {
    try (InputStream input = connection.getInputStream(); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
      byte[] buffer = new byte[128];
      int count;
      while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
      return output.toString("UTF-8");
    } finally { connection.disconnect(); }
  }

  public static void main(String[] args) throws Exception {
    File cache = new File(args[0]);
    check(cache.mkdirs() || cache.isDirectory(), "cache directory");
    ServerSocket upstream = new ServerSocket(0, 10, InetAddress.getByName("127.0.0.1"));
    Thread source = new Thread(() -> {
      try {
        for (int request = 0; request < 2; request++) {
          try (Socket client = upstream.accept()) {
            BufferedReader reader = new BufferedReader(new InputStreamReader(client.getInputStream(), StandardCharsets.ISO_8859_1));
            while (true) {
              String line = reader.readLine();
              if (line == null || line.isEmpty()) break;
            }
            String response = request == 0
                ? "HTTP/1.1 206 Partial Content\r\nContent-Range: bytes 0-1/10\r\nContent-Length: 2\r\nConnection: close\r\n\r\n01"
                : "HTTP/1.1 200 OK\r\nContent-Length: 10\r\nConnection: close\r\n\r\n0123456789";
            client.getOutputStream().write(response.getBytes(StandardCharsets.ISO_8859_1));
          }
        }
      } catch (IOException error) { throw new RuntimeException(error); }
    });
    source.start();
    ProxyServer proxy = new ProxyServer(cache, "/p_static", Collections.singletonList(".mp3"),
        Arrays.asList("host", "connection"), Arrays.asList("connection", "transfer-encoding"),
        new ProxyServerConfig(1024, 32, 15000, 21600000, 1000, ".tmp", 19500, 11, 31536000));
    try {
      String base = proxy.start() + "/p_static/track.mp3";
      proxy.add("track.mp3", "http://127.0.0.1:" + upstream.getLocalPort() + "/track", Collections.emptyMap(), true, 5000);
      HttpURLConnection full = (HttpURLConnection) new URL(base).openConnection();
      check(full.getResponseCode() == 200 && body(full).equals("0123456789"), "upstream response");
      long deadline = System.currentTimeMillis() + 5000;
      while (proxy.cacheSize() != 10 && System.currentTimeMillis() < deadline) Thread.sleep(10);
      check(proxy.cacheSize() == 10, "cached size");
      proxy.remove("track.mp3");
      HttpURLConnection cached = (HttpURLConnection) new URL(base).openConnection();
      cached.setRequestProperty("Range", "bytes=-3");
      check(cached.getResponseCode() == 206 && body(cached).equals("789"), "cached suffix range");
      proxy.clearCache();
      check(proxy.cacheSize() == 0, "cache cleanup");
      System.out.println("Android ProxyServer smoke test passed");
    } finally {
      proxy.close();
      upstream.close();
      source.join(5000);
      cache.delete();
    }
  }
}
