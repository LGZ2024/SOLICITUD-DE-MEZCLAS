(function () {
  var INSTALL_DISMISSED_KEY = 'pwa_install_dismissed'

  var hasInstallBeenDismissed = function () {
    try {
      return localStorage.getItem(INSTALL_DISMISSED_KEY) === 'true'
    } catch (e) {
      return false
    }
  }

  var markInstallDismissed = function () {
    try {
      localStorage.setItem(INSTALL_DISMISSED_KEY, 'true')
    } catch (e) { }
  }

  var ensureElement = function (tag, id, className, parent) {
    var el = document.getElementById(id)
    if (el) return el

    el = document.createElement(tag)
    el.id = id
    if (className) el.className = className
    parent.appendChild(el)
    return el
  }

  var init = function () {
    var parent = document.body || document.documentElement

    ensureElement('div', 'connectionToast', 'connection-toast hide', parent)

    if (hasInstallBeenDismissed()) {
      document.dispatchEvent(new CustomEvent('pwa-ui-ready'))
      return
    }

    var container = ensureElement('div', 'installPwa', 'install-pwa-container', parent)
    container.setAttribute('aria-label', 'Instalar aplicación')

    var textSpan = document.createElement('span')
    textSpan.id = 'installPwaText'
    textSpan.textContent = 'Instalar aplicación'
    container.appendChild(textSpan)

    var closeBtn = document.createElement('span')
    closeBtn.className = 'install-close'
    closeBtn.innerHTML = '&times;'
    closeBtn.setAttribute('aria-label', 'Cerrar')
    closeBtn.onclick = function (e) {
      e.stopPropagation()
      container.style.display = 'none'
      markInstallDismissed()
    }
    container.appendChild(closeBtn)

    document.dispatchEvent(new CustomEvent('pwa-ui-ready'))
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true })
  } else {
    init()
  }
})()
