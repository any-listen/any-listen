package cn.toside.anylisten.mobile.modules.proxyserver;

public final class ProxyServerConfig {
  final long maxCacheBodyBytes, resourceTtlMs, cacheMaxAgeSeconds;
  final int maxConnections, headerTimeoutMs, maxResources, startPort, startAttempts;
  final String tempFileExtension;

  public ProxyServerConfig(long maxCacheBodyBytes, int maxConnections, int headerTimeoutMs, long resourceTtlMs,
      int maxResources, String tempFileExtension, int startPort, int startAttempts, long cacheMaxAgeSeconds) {
    if (maxCacheBodyBytes < 0 || maxConnections < 1 || maxConnections > 1024 || headerTimeoutMs < 1 ||
        resourceTtlMs < 1 || maxResources < 1 || startPort < 1 || startPort > 65535 || startAttempts < 1 ||
        startAttempts > 65536 - startPort || cacheMaxAgeSeconds < 0 || tempFileExtension == null ||
        !tempFileExtension.matches("\\.[A-Za-z0-9_]+")) throw new IllegalArgumentException("Invalid proxy configuration");
    this.maxCacheBodyBytes = maxCacheBodyBytes;
    this.maxConnections = maxConnections;
    this.headerTimeoutMs = headerTimeoutMs;
    this.resourceTtlMs = resourceTtlMs;
    this.maxResources = maxResources;
    this.tempFileExtension = tempFileExtension;
    this.startPort = startPort;
    this.startAttempts = startAttempts;
    this.cacheMaxAgeSeconds = cacheMaxAgeSeconds;
  }
}
