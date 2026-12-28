package cn.toside.anylisten.mobile.modules.proxyserver;

import java.io.*;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.*;

public final class ProxyServer implements Closeable {
  private static final int MAX_NAME_LENGTH = 128;
  private static final Pattern NAME_PATTERN = Pattern.compile("[A-Za-z0-9_.]+");
  private static final Pattern CONTENT_RANGE_PATTERN = Pattern.compile("bytes (\\d+)-(\\d+)/(\\d+)");

  private final String prefix;
  private final ProxyServerConfig config;
  private final ProxyServerCache cache;
  private final Set<String> extensions, excludedRequestHeaders, excludedResponseHeaders;
  private final Map<String, Resource> resources = new LinkedHashMap<>(16, 0.75f, true);
  private final Map<String, Object> pendingResources = new HashMap<>();
  private volatile boolean closed;
  private final Set<Socket> clients = ConcurrentHashMap.newKeySet();
  private final ExecutorService executor;
  private volatile ServerSocket server;

  private static final class Resource {
    final String url;
    final Map<String, String> headers;
    final boolean cache;
    final int timeout;
    final long created = System.nanoTime();
    Resource(String url, Map<String, String> headers, boolean cache, int timeout) {
      this.url = url;
      this.headers = new HashMap<>(headers);
      this.cache = cache;
      this.timeout = timeout;
    }
  }

  public ProxyServer(File cacheDir, String prefix, Collection<String> extensions,
      Collection<String> excludedRequestHeaders, Collection<String> excludedResponseHeaders, ProxyServerConfig config) throws IOException {
    this.prefix = prefix.replaceAll("/+$", "") + "/";
    this.config = Objects.requireNonNull(config);
    this.executor = new ThreadPoolExecutor(0, config.maxConnections + 1, 60, TimeUnit.SECONDS, new SynchronousQueue<>());
    this.extensions = lowerCase(extensions);
    if (this.extensions.contains(config.tempFileExtension.toLowerCase(Locale.ROOT)))
      throw new IllegalArgumentException("Temporary extension conflicts with allowed extensions");
    this.excludedRequestHeaders = lowerCase(excludedRequestHeaders);
    this.excludedResponseHeaders = lowerCase(excludedResponseHeaders);
    this.cache = new ProxyServerCache(cacheDir, config.tempFileExtension, config.cacheMaxAgeSeconds);
  }

  private static Set<String> lowerCase(Collection<String> values) {
    Set<String> result = new HashSet<>();
    for (String value : values) result.add(value.toLowerCase(Locale.ROOT));
    return result;
  }

  public synchronized String start() throws IOException {
    if (server != null) return "http://127.0.0.1:" + server.getLocalPort();
    IOException failure = null;
    for (int port = config.startPort; port < config.startPort + config.startAttempts; port++) {
      try {
        ServerSocket socket = new ServerSocket();
        try { socket.bind(new InetSocketAddress(InetAddress.getByName("127.0.0.1"), port)); }
        catch (IOException error) { socket.close(); throw error; }
        server = socket;
        try {
          executor.execute(() -> accept(socket));
        } catch (RuntimeException error) {
          server = null;
          socket.close();
          throw new IOException("Cannot start proxy acceptor", error);
        }
        return "http://127.0.0.1:" + port;
      } catch (IOException error) { failure = error; }
    }
    throw failure;
  }

  private void accept(ServerSocket socket) {
    while (!socket.isClosed()) {
      try {
        Socket client = socket.accept();
        clients.add(client);
        if (closed) { clients.remove(client); client.close(); continue; }
        try { executor.execute(() -> handle(client)); }
        catch (RejectedExecutionException error) { clients.remove(client); client.close(); }
      } catch (IOException | RejectedExecutionException error) {
        if (!socket.isClosed()) error.printStackTrace();
      }
    }
  }

  private boolean validName(String name) {
    if (name.length() > MAX_NAME_LENGTH || !NAME_PATTERN.matcher(name).matches() || name.endsWith(config.tempFileExtension)) return false;
    int dot = name.lastIndexOf('.');
    return dot < 0 || extensions.contains(name.substring(dot).toLowerCase(Locale.ROOT));
  }

  public void add(String name, String url, Map<String, String> headers, boolean cache, int timeout) throws IOException {
    Object token = reserve(name);
    addReserved(name, url, headers, cache, timeout, token);
  }

  public synchronized Object reserve(String name) throws IOException {
    if (!validName(name)) throw new IOException("Invalid resource name");
    if (closed) throw new IOException("Proxy server is closed");
    Object token = new Object();
    pendingResources.put(name, token);
    return token;
  }

  public synchronized void cancel(String name, Object token) {
    if (pendingResources.get(name) == token) pendingResources.remove(name);
  }

  public void addReserved(String name, String url, Map<String, String> headers, boolean cache, int timeout, Object token) throws IOException {
    HttpURLConnection probe = null;
    try {
      synchronized (this) {
        if (closed || pendingResources.get(name) != token) throw new IOException("Resource registration was cancelled");
      }
      if (url.length() > ProxyServerUpstream.MAX_URL_LENGTH) throw new IOException("URL too long");
      Map<String, String> normalizedHeaders = ProxyServerUpstream.normalizeHeaders(headers);
      probe = ProxyServerUpstream.open(url, normalizedHeaders, timeout, "bytes=0-1");
      int status = probe.getResponseCode();
      if (status < 200 || status >= 300) throw new IOException("Resource verification failed: " + status);
      synchronized (this) {
        if (closed || pendingResources.get(name) != token) throw new IOException("Resource registration was cancelled");
        resources.put(name, new Resource(url, normalizedHeaders, cache, timeout));
        while (resources.size() > config.maxResources) resources.remove(resources.keySet().iterator().next());
      }
    } finally {
      if (probe != null) probe.disconnect();
      cancel(name, token);
    }
  }

  public synchronized void remove(String name) { pendingResources.remove(name); resources.remove(name); }

  private synchronized Resource find(String name) {
    Resource resource = resources.get(name);
    if (resource != null && TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - resource.created) >= config.resourceTtlMs) {
      resources.remove(name);
      return null;
    }
    return resource;
  }

  public long cacheSize() throws IOException { return cache.size(); }

  public void clearCache() throws IOException { cache.clear(); }

  private void handle(Socket client) {
    try (Socket socket = client) {
      long deadline = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(config.headerTimeoutMs);
      InputStream input = new ProxyServerHttp.HeaderInput(socket, deadline);
      OutputStream output = new BufferedOutputStream(socket.getOutputStream());
      String first = ProxyServerHttp.readLine(input);
      if (first == null) return;
      String[] parts = first.split(" ");
      boolean head = parts.length > 0 && parts[0].equals("HEAD");
      if (parts.length < 3) { ProxyServerHttp.sendText(output, 400, "Bad Request\n", head); return; }
      Map<String, String> headers = new LinkedHashMap<>();
      String line;
      int count = 0;
      int headerBytes = first.length();
      while ((line = ProxyServerHttp.readLine(input)) != null && !line.isEmpty()) {
        headerBytes += line.length();
        if (++count > ProxyServerHttp.MAX_HEADER_COUNT || headerBytes > ProxyServerHttp.MAX_HEADER_BYTES) {
          ProxyServerHttp.sendText(output, 400, "Bad Request\n", head);
          return;
        }
        int colon = line.indexOf(':');
        if (colon <= 0) continue;
        String key = line.substring(0, colon).trim().toLowerCase(Locale.ROOT);
        String value = line.substring(colon + 1).trim();
        if (!ProxyServerHttp.isValidHeaderName(key) || !ProxyServerHttp.isValidHeaderValue(value)) {
          ProxyServerHttp.sendText(output, 400, "Bad Request\n", head);
          return;
        }
        headers.merge(key, value, (existing, added) -> key.equals("cookie") ? existing + "; " + added : existing + ", " + added);
      }
      String path = parts[1].split("\\?", 2)[0];
      if (!path.startsWith(prefix)) { ProxyServerHttp.sendText(output, 200, "AnyListen Proxy Server\n", head); return; }
      if (!parts[0].equals("GET") && !head) {
        ProxyServerHttp.sendText(output, 405, "Method Not Allowed\n", head, Collections.singletonMap("allow", "GET, HEAD"));
        return;
      }
      String name;
      try {
        name = URLDecoder.decode(path.substring(prefix.length()).replace("+", "%2B"), "UTF-8");
      } catch (IllegalArgumentException error) {
        ProxyServerHttp.sendText(output, 500, "Internal Server Error\n", head);
        return;
      }
      if (!validName(name)) { ProxyServerHttp.sendText(output, 404, "Not Found\n", head); return; }
      File file = cache.lookup(name);
      if (file != null) { cache.serve(file, headers, head, output); return; }
      Resource resource = find(name);
      if (resource == null) { ProxyServerHttp.sendText(output, 404, "Not Found\n", head); return; }
      forward(name, resource, headers, head, output);
    } catch (IOException | IllegalArgumentException ignored) { }
    finally { clients.remove(client); }
  }

  private void forward(String name, Resource resource, Map<String, String> headers, boolean head, OutputStream output) throws IOException {
    File temp = cache.tempFile(name);
    HttpURLConnection connection = null;
    long writeGeneration = -1;
    boolean responseStarted = false;
    try {
      Map<String, String> upstreamHeaders = ProxyServerUpstream.buildRequestHeaders(headers, resource.headers, excludedRequestHeaders);
      connection = ProxyServerUpstream.open(resource.url, upstreamHeaders, resource.timeout, null);
      int status = connection.getResponseCode();
      if (status < 200 || (status >= 300 && status != 304)) {
        ProxyServerHttp.sendText(output, 404, "Not Found\n", head);
        return;
      }
      Map<String, String> responseHeaders = ProxyServerUpstream.filterResponseHeaders(connection, excludedResponseHeaders);
      String contentRange = connection.getHeaderField("Content-Range");
      boolean full = status == 200 && contentRange == null;
      long rangeTotal = -1;
      if (contentRange != null) {
        Matcher match = CONTENT_RANGE_PATTERN.matcher(contentRange);
        if (status == 206 && match.matches()) {
          try {
            rangeTotal = Long.parseLong(match.group(3));
            full = rangeTotal > 0 && Long.parseLong(match.group(1)) == 0 && Long.parseLong(match.group(2)) == rangeTotal - 1;
          }
          catch (NumberFormatException ignored) { full = false; }
        }
      }
      String encoding = connection.getHeaderField("Content-Encoding");
      long expected = connection.getContentLengthLong();
      boolean eligible = !head && resource.cache && full && (rangeTotal < 0 || expected < 0 || expected == rangeTotal) &&
          (encoding == null || encoding.equalsIgnoreCase("identity")) &&
          (expected < 0 || expected <= config.maxCacheBodyBytes);
      writeGeneration = cache.tryBeginWrite(name, eligible);
      boolean writing = writeGeneration >= 0;
      responseStarted = true;
      ProxyServerHttp.respond(output, status, responseHeaders);
      if (head || status == 304) return;
      long total = 0;
      OutputStream cacheOutput = null;
      if (writing) {
        try { cacheOutput = new FileOutputStream(temp); }
        catch (IOException ignored) { }
      }
      try (InputStream upstream = connection.getInputStream()) {
        byte[] buffer = new byte[ProxyServerHttp.STREAM_BUFFER_SIZE];
        int count;
        while ((count = upstream.read(buffer)) != -1) {
          output.write(buffer, 0, count);
          output.flush();
          total += count;
          if (cacheOutput != null) {
            try {
              if (total > config.maxCacheBodyBytes) throw new IOException("Cache response exceeds limit");
              cacheOutput.write(buffer, 0, count);
            } catch (IOException ignored) {
              try { cacheOutput.close(); } catch (IOException ignoredClose) { }
              cacheOutput = null;
              temp.delete();
            }
          }
        }
        output.flush();
        if (cacheOutput != null) {
          try { cacheOutput.close(); }
          catch (IOException ignored) { temp.delete(); cacheOutput = null; }
          if (cacheOutput != null && (expected < 0 || expected == total) && (rangeTotal < 0 || rangeTotal == total)) {
            cache.commitWrite(temp, name, writeGeneration);
          }
        }
      } finally {
        if (cacheOutput != null) try { cacheOutput.close(); } catch (IOException ignored) { }
      }
    } catch (IOException error) {
      if (responseStarted) throw error;
      ProxyServerHttp.sendText(output, 500, "Internal Server Error\n", head);
    } catch (IllegalArgumentException error) {
      if (responseStarted) throw new IOException(error);
      ProxyServerHttp.sendText(output, 500, "Internal Server Error\n", head);
    } finally {
      if (connection != null) connection.disconnect();
      if (writeGeneration >= 0) {
        temp.delete();
        cache.finishWrite(name);
      }
    }
  }

  @Override public synchronized void close() throws IOException {
    closed = true;
    pendingResources.clear();
    if (server != null) server.close();
    server = null;
    for (Socket client : clients) try { client.close(); } catch (IOException ignored) { }
    executor.shutdownNow();
  }
}
