/**
 * validarCantidad.js
 * Valida un string de cantidad antes de enviarlo a la base de datos.
 * Retorna { ok: boolean, valor: number|null, error: string|null }
 */

import { mostrarMensaje } from './mensajes'

const UNICODE_MAP = { '½': 0.5, '¼': 0.25, '¾': 0.75 }
const DENOMINADORES_VALIDOS = new Set([2, 3, 4, 6, 8])

const PATRONES = [
  /^\d+$/, // entero: "3"
  /^\d+\.\d+$/, // decimal: "1.5"
  /^\d+\/\d+$/, // fracción simple: "3/4"
  /^\d+ \d+\/\d+$/, // fracción mixta: "1 3/4"
  /^\d+ [½¼¾]$/, // entero + unicode: "2 ½"
  /^[½¼¾]$/, // unicode solo: "½"
  /^\d+ y \d+\/\d+$/, // "2 y 1/2"
  /^\d+ y [½¼¾]$/, // "2 y ½"
  /^\d+\/\d+ y \d+\/\d+$/, // "3/4 y 3/4"
  /^\d+\/\d+, \d+\/\d+$/, // "3/4, 3/4"
  /^\d+, \d+\/\d+$/, // "1, 1/2"
  /^[½¼¾] y [½¼¾]$/ // "½ y ½"
]

function _parseFraccion (str) {
  const [n, d] = str.split('/').map(Number)
  if (isNaN(n) || isNaN(d) || d === 0) return null
  return { n, d }
}

function _aDecimal (s) {
  if (/^\d+\.?\d*$/.test(s)) return parseFloat(s)
  if (UNICODE_MAP[s] != null) return UNICODE_MAP[s]

  if (/^\d+\/\d+$/.test(s)) {
    const f = _parseFraccion(s)
    return f ? f.n / f.d : null
  }
  if (/^\d+ [½¼¾]$/.test(s)) {
    const [whole, uni] = s.split(' ')
    return parseInt(whole) + (UNICODE_MAP[uni] ?? 0)
  }
  if (/^\d+ \d+\/\d+$/.test(s)) {
    const [whole, frac] = s.split(' ')
    const f = _parseFraccion(frac)
    return f ? parseInt(whole) + f.n / f.d : null
  }
  if (/^\d+ y /.test(s)) {
    const [whole, rest] = s.split(' y ')
    const uni = UNICODE_MAP[rest.trim()]
    if (uni != null) return parseInt(whole) + uni
    const f = _parseFraccion(rest.trim())
    return f ? parseInt(whole) + f.n / f.d : null
  }

  const sep = s.includes(' y ') ? ' y ' : ', '
  const mitades = s.split(sep)
  if (mitades.length === 2) {
    const toVal = (p) => {
      p = p.trim()
      if (p.includes('/')) { const f = _parseFraccion(p); return f ? f.n / f.d : null }
      return parseFloat(p)
    }
    const a = toVal(mitades[0])
    const b = toVal(mitades[1])
    if (a != null && b != null) return a + b
  }
  return null
}

/**
 * @param {string} raw  - valor crudo del input
 * @param {object} [opts]
 * @param {number} [opts.min=0]   - valor mínimo permitido (exclusivo)
 * @param {number} [opts.max=99]  - valor máximo permitido (inclusivo)
 * @returns {{ ok: boolean, valor: number|null, error: string|null }}
 */
function validarCantidad (raw, opts = {}) {
  const { min = 0, max = 99 } = opts

  const s = String(raw).trim().toLowerCase()

  if (!s) {
    return { ok: false, valor: null, error: 'El campo cantidad es obligatorio.' }
  }

  const formatoValido = PATRONES.some((p) => p.test(s))
  if (!formatoValido) {
    return {
      ok: false,
      valor: null,
      error: 'Formato no reconocido. Usa enteros, decimales, fracciones (1/2) o fracciones mixtas (1 1/2).'
    }
  }

  // Validar denominadores
  for (const m of s.matchAll(/\d+\/(\d+)/g)) {
    const d = parseInt(m[1])
    if (d === 0) return { ok: false, valor: null, error: 'El denominador no puede ser cero.' }
    if (!DENOMINADORES_VALIDOS.has(d)) {
      return {
        ok: false,
        valor: null,
        error: `Denominador /${d} no permitido. Usa /2, /3, /4, /6 u /8.`
      }
    }
  }

  const valor = _aDecimal(s)
  if (valor === null) {
    return { ok: false, valor: null, error: 'No se pudo interpretar el valor numérico.' }
  }
  if (valor <= min) {
    return { ok: false, valor: null, error: `La cantidad debe ser mayor a ${min}.` }
  }
  if (valor > max) {
    return { ok: false, valor: null, error: `La cantidad no puede superar ${max}.` }
  }

  return { ok: true, valor: parseFloat(valor.toFixed(3)), error: null }
}

/* ─── Integración con tu formulario ──────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('cantidad') // ajusta el id
  const form = document.querySelector('form')

  if (!input) return

  // Validación en tiempo real (con debounce)
  let timer
  input.addEventListener('input', () => {
    clearTimeout(timer)
    timer = setTimeout(() => mostrarEstado(input.value), 350)
  })

  // Validación al perder el foco
  input.addEventListener('blur', () => mostrarEstado(input.value))

  // Bloquear envío si hay error
  if (form) {
    form.addEventListener('submit', (e) => {
      const result = validarCantidad(input.value)
      if (!result.ok) {
        e.preventDefault()
        mostrarEstado(input.value)
        input.focus()
      }
      // result.valor tiene el decimal listo para enviar
    })
  }

  function mostrarEstado (raw) {
    const result = validarCantidad(raw)
    if (!result.ok) {
      mostrarMensaje({
        msg: result.error,
        type: 'error'
      })
    }
  }
})
