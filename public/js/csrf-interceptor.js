;(function () {
  const origFetch = window.fetch
  window.fetch = function (url, opts) {
    opts = opts || {}
    const method = (opts.method || 'GET').toUpperCase()
    if (method !== 'GET' && method !== 'HEAD') {
      opts.headers = opts.headers || {}
      const meta = document.querySelector('meta[name="csrf-token"]')
      if (meta) {
        opts.headers['X-CSRF-Token'] = meta.getAttribute('content')
      }
    }
    return origFetch.call(this, url, opts)
  }
})()
