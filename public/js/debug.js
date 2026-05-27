;(function () {
  const DEBUG = window.DEBUG === true || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'

  if (DEBUG) return

  const noop = function () {}

  window.console.log = noop
  window.console.debug = noop
  window.console.info = noop
  window.console.warn = noop
  window.console.error = noop
})()
