package cn.toside.anylisten.mobile.modules.proxyserver;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.nio.charset.StandardCharsets;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.TimeZone;
import java.util.concurrent.TimeUnit;

final class ProxyServerHttp {
  static final int MAX_HEADER_BYTES = 64 * 1024;
  static final int MAX_HEADER_LINE_BYTES = 16 * 1024;
  static final int MAX_HEADER_COUNT = 200;
  static final int STREAM_BUFFER_SIZE = 16 * 1024;
  private static final int HEADER_BUFFER_SIZE = 8 * 1024;
  private static final String TOKEN_PUNCTUATION = "!#$%&'*+-.^_`|~";
  private static final ThreadLocal<SimpleDateFormat> HTTP_DATE_FORMAT = new ThreadLocal<SimpleDateFormat>() {
    @Override protected SimpleDateFormat initialValue() {
      SimpleDateFormat format = new SimpleDateFormat("EEE, dd MMM yyyy HH:mm:ss 'GMT'", Locale.US);
      format.setTimeZone(TimeZone.getTimeZone("GMT"));
      format.setLenient(false);
      return format;
    }
  };

  private ProxyServerHttp() { }

  static final class HeaderInput extends InputStream {
    private final Socket socket;
    private final InputStream input;
    private final long deadline;
    private final byte[] buffer = new byte[HEADER_BUFFER_SIZE];
    private int position, size;

    HeaderInput(Socket socket, long deadline) throws IOException {
      this.socket = socket;
      this.input = socket.getInputStream();
      this.deadline = deadline;
    }

    @Override public int read() throws IOException {
      if (position < size) return buffer[position++] & 0xff;
      long remaining = deadline - System.nanoTime();
      if (remaining <= 0) throw new SocketTimeoutException("Request headers timed out");
      socket.setSoTimeout((int) Math.min(Integer.MAX_VALUE, Math.max(1, TimeUnit.NANOSECONDS.toMillis(remaining))));
      size = input.read(buffer);
      position = 0;
      if (size <= 0) {
        size = 0;
        return -1;
      }
      return buffer[position++] & 0xff;
    }
  }

  static String readLine(InputStream input) throws IOException {
    ByteArrayOutputStream line = new ByteArrayOutputStream();
    int value;
    while ((value = input.read()) != -1) {
      if (value == '\n') break;
      if (value != '\r') line.write(value);
      if (line.size() > MAX_HEADER_LINE_BYTES) throw new IOException("HTTP header too large");
    }
    return value == -1 && line.size() == 0 ? null : line.toString("ISO-8859-1");
  }

  static boolean isValidHeaderName(String name) {
    if (name.isEmpty()) return false;
    for (int i = 0; i < name.length(); i++) {
      char c = name.charAt(i);
      if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') || TOKEN_PUNCTUATION.indexOf(c) >= 0) continue;
      return false;
    }
    return true;
  }

  static boolean isValidHeaderValue(String value) {
    for (int i = 0; i < value.length(); i++) {
      char c = value.charAt(i);
      if ((c < 0x20 && c != '\t') || c == 0x7f) return false;
    }
    return true;
  }

  static void respond(OutputStream output, int status, Map<String, String> headers) throws IOException {
    StringBuilder response = new StringBuilder(256);
    response.append("HTTP/1.1 ").append(status).append(' ').append(statusText(status)).append("\r\nConnection: close\r\n");
    boolean hasDate = false;
    for (Map.Entry<String, String> header : headers.entrySet()) {
      String key = header.getKey(), value = header.getValue();
      if (value == null || !isValidHeaderName(key) || !isValidHeaderValue(value)) continue;
      if (key.equalsIgnoreCase("date")) hasDate = true;
      response.append(key).append(": ").append(value).append("\r\n");
    }
    if (!hasDate) response.append("Date: ").append(formatHttpDate(System.currentTimeMillis())).append("\r\n");
    response.append("\r\n");
    output.write(response.toString().getBytes(StandardCharsets.ISO_8859_1));
    output.flush();
  }

  static void sendText(OutputStream output, int status, String text, boolean head) throws IOException {
    sendText(output, status, text, head, Collections.emptyMap());
  }

  static void sendText(OutputStream output, int status, String text, boolean head,
      Map<String, String> extraHeaders) throws IOException {
    byte[] body = text.getBytes(StandardCharsets.UTF_8);
    Map<String, String> headers = new LinkedHashMap<>(extraHeaders);
    if (!headers.containsKey("content-type")) headers.put("content-type", "text/plain");
    headers.put("content-length", String.valueOf(body.length));
    respond(output, status, headers);
    if (!head && body.length > 0) {
      output.write(body);
      output.flush();
    }
  }

  static String statusText(int status) {
    switch (status) {
      case 200: return "OK";
      case 206: return "Partial Content";
      case 304: return "Not Modified";
      case 400: return "Bad Request";
      case 404: return "Not Found";
      case 405: return "Method Not Allowed";
      case 416: return "Range Not Satisfiable";
      case 500: return "Internal Server Error";
      default: return "Response";
    }
  }

  static boolean matchesIfModifiedSince(long lastModified, String value) {
    try {
      long since = HTTP_DATE_FORMAT.get().parse(value.trim()).getTime();
      return lastModified / 1000 <= since / 1000;
    } catch (ParseException error) {
      return false;
    }
  }

  static String formatHttpDate(long timestamp) {
    return HTTP_DATE_FORMAT.get().format(new java.util.Date(timestamp));
  }
}
