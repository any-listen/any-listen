package cn.toside.anylisten.mobile.modules.proxyserver;

import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

final class ProxyServerCache {
  private static final Pattern RANGE_PATTERN = Pattern.compile("bytes=(\\d*)-(\\d*)");
  private static final Map<String, String> MIME_TYPES = new HashMap<>();
  static {
    MIME_TYPES.put("mp3", "audio/mpeg");
    MIME_TYPES.put("flac", "audio/x-flac");
    MIME_TYPES.put("ogg", "audio/ogg");
    MIME_TYPES.put("oga", "audio/ogg");
    MIME_TYPES.put("wav", "audio/wav");
    MIME_TYPES.put("m4a", "audio/mp4");
    MIME_TYPES.put("jpg", "image/jpeg");
    MIME_TYPES.put("jpeg", "image/jpeg");
    MIME_TYPES.put("gif", "image/gif");
    MIME_TYPES.put("png", "image/png");
    MIME_TYPES.put("webp", "image/webp");
  }

  private final File cacheDir;
  private final String tempFileExtension;
  private final long cacheMaxAgeSeconds;
  private final Set<String> activeWrites = ConcurrentHashMap.newKeySet();
  private final Object lock = new Object();
  private long generation;

  ProxyServerCache(File cacheDir, String tempFileExtension, long cacheMaxAgeSeconds) throws IOException {
    this.cacheDir = cacheDir;
    this.tempFileExtension = tempFileExtension;
    this.cacheMaxAgeSeconds = cacheMaxAgeSeconds;
    if (!cacheDir.isDirectory() && !cacheDir.mkdirs()) throw new IOException("Cannot create cache directory");
    File[] files = cacheDir.listFiles();
    if (files != null) for (File file : files) if (file.getName().endsWith(tempFileExtension)) file.delete();
  }

  File lookup(String name) {
    File file = file(name);
    if (!file.isFile()) return null;
    try {
      return isSymlink(file) ? null : file;
    } catch (IOException error) {
      return null;
    }
  }

  private File file(String name) {
    return new File(cacheDir, name);
  }

  File tempFile(String name) {
    return new File(cacheDir, name + tempFileExtension);
  }

  long tryBeginWrite(String name, boolean eligible) {
    if (!eligible) return -1;
    synchronized (lock) {
      if (!activeWrites.add(name)) return -1;
      return generation;
    }
  }

  void finishWrite(String name) {
    activeWrites.remove(name);
  }

  void commitWrite(File temp, String name, long writeGeneration) {
    synchronized (lock) {
      if (writeGeneration == generation && !temp.renameTo(file(name))) temp.delete();
    }
  }

  long size() throws IOException {
    File[] files = cacheDir.listFiles();
    if (files == null) throw new IOException("Cannot read cache directory");
    long size = 0;
    for (File file : files) {
      if (!file.isFile() || isSymlink(file) || file.getName().endsWith(tempFileExtension)) continue;
      size += file.length();
    }
    return size;
  }

  void clear() throws IOException {
    synchronized (lock) {
      generation++;
      File[] files = cacheDir.listFiles();
      if (files == null) throw new IOException("Cannot read cache directory");
      for (File file : files) if (!file.getName().endsWith(tempFileExtension)) delete(file);
    }
  }

  void serve(File file, Map<String, String> requestHeaders, boolean head, OutputStream output) throws IOException {
    long size = file.length();
    long lastModified = file.lastModified();
    String ifNoneMatch = requestHeaders.get("if-none-match");
    if (ifNoneMatch != null) {
      if (ifNoneMatch.trim().equals("*")) {
        respondNotModified(output, lastModified);
        return;
      }
    } else if (lastModified > 0) {
      String ifModifiedSince = requestHeaders.get("if-modified-since");
      if (ifModifiedSince != null && ProxyServerHttp.matchesIfModifiedSince(lastModified, ifModifiedSince)) {
        respondNotModified(output, lastModified);
        return;
      }
    }
    long[] parsedRange = parseRange(requestHeaders.get("range"), size);
    boolean partial = parsedRange != null;
    long start = 0, end = size - 1;
    if (partial) {
      if (parsedRange[0] >= 0) {
        if (parsedRange[0] >= size) {
          sendRangeNotSatisfiable(output, size, head);
          return;
        }
        start = parsedRange[0];
      }
      if (parsedRange[1] >= 0) end = Math.min(end, parsedRange[1]);
      if (end < start) {
        sendRangeNotSatisfiable(output, size, head);
        return;
      }
    }
    Map<String, String> headers = new LinkedHashMap<>();
    if (partial) headers.put("content-range", "bytes " + start + "-" + end + "/" + size);
    headers.put("accept-ranges", "bytes");
    headers.put("content-length", String.valueOf(partial ? end - start + 1 : Math.max(0, size)));
    headers.put("content-type", getMimeType(file.getName()));
    headers.put("cache-control", "public, max-age=" + cacheMaxAgeSeconds + ", immutable");
    if (lastModified > 0) headers.put("last-modified", ProxyServerHttp.formatHttpDate(lastModified));
    ProxyServerHttp.respond(output, partial ? 206 : 200, headers);
    if (!head && size > 0) try (RandomAccessFile input = new RandomAccessFile(file, "r")) {
      input.seek(start);
      byte[] buffer = new byte[ProxyServerHttp.STREAM_BUFFER_SIZE];
      long remaining = end - start + 1;
      while (remaining > 0) {
        int count = input.read(buffer, 0, (int) Math.min(buffer.length, remaining));
        if (count < 0) break;
        output.write(buffer, 0, count);
        remaining -= count;
      }
      output.flush();
    }
  }

  private void respondNotModified(OutputStream output, long lastModified) throws IOException {
    Map<String, String> headers = new LinkedHashMap<>();
    headers.put("accept-ranges", "bytes");
    headers.put("cache-control", "public, max-age=" + cacheMaxAgeSeconds + ", immutable");
    if (lastModified > 0) headers.put("last-modified", ProxyServerHttp.formatHttpDate(lastModified));
    ProxyServerHttp.respond(output, 304, headers);
  }

  private static void sendRangeNotSatisfiable(OutputStream output, long size, boolean head) throws IOException {
    ProxyServerHttp.sendText(output, 416, "Range Not Satisfiable\n", head,
        Collections.singletonMap("content-range", "bytes */" + size));
  }

  private static long[] parseRange(String range, long total) {
    if (range == null) return null;
    range = range.trim();
    if (range.indexOf(',') >= 0) return null;
    Matcher matcher = RANGE_PATTERN.matcher(range);
    if (!matcher.matches()) return null;
    String startText = matcher.group(1), endText = matcher.group(2);
    if (startText.isEmpty() && endText.isEmpty()) return null;
    long start = -1, end = -1;
    if (!startText.isEmpty()) {
      start = parseRangeNumber(startText);
      if (!endText.isEmpty()) end = parseRangeNumber(endText);
    } else {
      long suffix = parseRangeNumber(endText);
      if (suffix == 0) return new long[] { total, -1 };
      return new long[] { Math.max(0, total - suffix), -1 };
    }
    return new long[] { start, end };
  }

  private static long parseRangeNumber(String digits) {
    try {
      return Long.parseLong(digits);
    } catch (NumberFormatException error) {
      return Long.MAX_VALUE;
    }
  }

  private static String getMimeType(String name) {
    int dot = name.lastIndexOf('.');
    if (dot >= 0 && dot < name.length() - 1) {
      String type = MIME_TYPES.get(name.substring(dot + 1).toLowerCase(Locale.ROOT));
      if (type != null) return type;
    }
    String guessed = java.net.URLConnection.guessContentTypeFromName(name);
    return guessed == null ? "application/octet-stream" : guessed;
  }

  private void delete(File file) throws IOException {
    if (!isSymlink(file) && file.isDirectory()) {
      File[] children = file.listFiles();
      if (children == null) throw new IOException("Cannot read directory");
      for (File child : children) delete(child);
    }
    if (!file.delete()) throw new IOException("Cannot delete " + file);
  }

  private static boolean isSymlink(File file) throws IOException {
    File parent = file.getParentFile();
    if (parent == null) return false;
    File fileInCanonicalParent = new File(parent.getCanonicalFile(), file.getName());
    return !fileInCanonicalParent.getCanonicalFile().equals(fileInCanonicalParent.getAbsoluteFile());
  }
}
