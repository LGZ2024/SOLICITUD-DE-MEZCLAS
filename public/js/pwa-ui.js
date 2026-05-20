(function () {
  const ensureElement = (tag, id, className, parent) => {
    let el = document.getElementById(id)
    if (el) return el

    el = document.createElement(tag)
    el.id = id
    if (className) el.className = className
    parent.appendChild(el)
    return el
  }

  const init = () => {
    const parent = document.body || document.documentElement

    ensureElement('div', 'connectionToast', 'connection-toast hide', parent)

    const installBtn = ensureElement('button', 'installPwa', 'install-button', parent)
    installBtn.setAttribute('aria-label', 'Instalar aplicación')
    if (!installBtn.textContent) installBtn.textContent = 'Instalar aplicación'

    document.dispatchEvent(new CustomEvent('pwa-ui-ready'))
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true })
  } else {
    init()
  }
})()
