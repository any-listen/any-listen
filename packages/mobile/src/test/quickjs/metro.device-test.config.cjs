const config = require('../../../metro.config')

config.server = {
  ...config.server,
  enhanceMiddleware(middleware) {
    return (request, response, next) => {
      if (/^\/index\.bundle(?:\?|$)/.test(request.url)) {
        request.url = request.url.replace('/index.bundle', '/src/test/quickjs/device-entry.bundle')
      }
      return middleware(request, response, next)
    }
  },
}

module.exports = config
