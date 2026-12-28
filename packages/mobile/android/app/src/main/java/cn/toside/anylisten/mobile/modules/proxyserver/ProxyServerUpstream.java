package cn.toside.anylisten.mobile.modules.proxyserver;

import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.MalformedURLException;
import java.net.URL;
import java.util.Arrays;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

final class ProxyServerUpstream {
  static final int MAX_URL_LENGTH = 2048;
  private static final String DEFAULT_USER_AGENT =
      "Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/69.0.3497.100 Safari/537.36";
  private static final int MAX_REDIRECTS = 5;
  private static final Pattern CONTENT_DISPOSITION_PATTERN =
      Pattern.compile("filename\\*=UTF-8''[^;]+", Pattern.CASE_INSENSITIVE);
  private static final Set<Integer> REDIRECT_STATUSES = new HashSet<>(Arrays.asList(301, 302, 303, 307, 308));
  private static final Set<String> CROSS_ORIGIN_STRIPPED_HEADERS =
      new HashSet<>(Arrays.asList("authorization", "cookie", "proxy-authorization"));
  private static final Set<String> ALWAYS_EXCLUDED_REQUEST_HEADERS = new HashSet<>(Arrays.asList(
      "connection", "keep-alive", "proxy-authenticate", "proxy-authorization", "te", "trailer", "transfer-encoding", "upgrade",
      "content-length", "expect", "host"));

  private ProxyServerUpstream() { }

  static Map<String, String> normalizeHeaders(Map<String, String> headers) {
    Map<String, String> normalized = new LinkedHashMap<>();
    for (Map.Entry<String, String> header : headers.entrySet()) {
      normalized.put(header.getKey().toLowerCase(Locale.ROOT), header.getValue());
    }
    return normalized;
  }

  static Map<String, String> buildRequestHeaders(Map<String, String> clientHeaders,
      Map<String, String> resourceHeaders, Set<String> excludedRequestHeaders) {
    Map<String, String> headers = new LinkedHashMap<>();
    for (Map.Entry<String, String> header : clientHeaders.entrySet()) {
      String key = header.getKey();
      if (excludedRequestHeaders.contains(key) || ALWAYS_EXCLUDED_REQUEST_HEADERS.contains(key)) continue;
      headers.put(key, header.getValue());
    }
    for (Map.Entry<String, String> header : resourceHeaders.entrySet()) {
      String key = header.getKey();
      if (ALWAYS_EXCLUDED_REQUEST_HEADERS.contains(key)) continue;
      headers.put(key, header.getValue());
    }
    return headers;
  }

  static Map<String, String> filterResponseHeaders(HttpURLConnection connection, Set<String> excludedResponseHeaders) {
    Map<String, String> headers = new LinkedHashMap<>();
    for (Map.Entry<String, List<String>> header : connection.getHeaderFields().entrySet()) {
      if (header.getKey() == null || header.getValue() == null || header.getValue().isEmpty()) continue;
      String key = header.getKey().toLowerCase(Locale.ROOT);
      if (excludedResponseHeaders.contains(key)) continue;
      StringBuilder values = new StringBuilder();
      for (String item : header.getValue()) {
        if (values.length() > 0) values.append(", ");
        values.append(item);
      }
      String value = values.toString();
      if (key.equals("content-disposition")) {
        Matcher match = CONTENT_DISPOSITION_PATTERN.matcher(value);
        if (match.find()) value = "attachment; " + match.group();
      }
      headers.put(key, value);
    }
    return headers;
  }

  static HttpURLConnection open(String url, Map<String, String> headers, int timeout, String fixedRange) throws IOException {
    String currentUrl = url;
    String initialOrigin = null;
    for (int redirect = 0; ; redirect++) {
      URL parsed = new URL(currentUrl);
      String protocol = parsed.getProtocol();
      if (!protocol.equals("http") && !protocol.equals("https")) throw new IOException("Invalid URL scheme");
      String origin = protocol + "://" + parsed.getHost() + ":" +
          (parsed.getPort() == -1 ? parsed.getDefaultPort() : parsed.getPort());
      if (initialOrigin == null) initialOrigin = origin;
      boolean crossOrigin = !initialOrigin.equals(origin);
      HttpURLConnection connection = (HttpURLConnection) parsed.openConnection();
      connection.setInstanceFollowRedirects(false);
      connection.setUseCaches(false);
      connection.setConnectTimeout(timeout);
      connection.setReadTimeout(timeout);
      connection.setRequestMethod("GET");
      boolean hasUserAgent = false, hasAcceptEncoding = false;
      for (Map.Entry<String, String> header : headers.entrySet()) {
        String key = header.getKey(), value = header.getValue();
        if (value == null || !ProxyServerHttp.isValidHeaderName(key) || !ProxyServerHttp.isValidHeaderValue(value) ||
            ALWAYS_EXCLUDED_REQUEST_HEADERS.contains(key)) continue;
        if (crossOrigin && CROSS_ORIGIN_STRIPPED_HEADERS.contains(key)) continue;
        if (key.equals("user-agent")) hasUserAgent = true;
        else if (key.equals("accept-encoding")) hasAcceptEncoding = true;
        connection.setRequestProperty(key, value);
      }
      if (!hasUserAgent) connection.setRequestProperty("User-Agent", DEFAULT_USER_AGENT);
      if (!hasAcceptEncoding) connection.setRequestProperty("Accept-Encoding", "identity");
      if (fixedRange != null) connection.setRequestProperty("Range", fixedRange);
      int status;
      try {
        status = connection.getResponseCode();
      } catch (IOException error) {
        connection.disconnect();
        throw error;
      }
      if (!REDIRECT_STATUSES.contains(status) || redirect >= MAX_REDIRECTS) return connection;
      String location = connection.getHeaderField("Location");
      if (location == null) return connection;
      String nextUrl;
      try {
        nextUrl = new URL(parsed, location).toString();
      } catch (MalformedURLException error) {
        connection.disconnect();
        throw error;
      }
      connection.disconnect();
      if (nextUrl.length() > MAX_URL_LENGTH) throw new IOException("URL too long");
      currentUrl = nextUrl;
    }
  }
}
