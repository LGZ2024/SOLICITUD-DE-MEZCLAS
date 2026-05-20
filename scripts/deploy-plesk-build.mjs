#!/usr/bin/env node
/**
 * deploy-plesk-build.mjs
 * 
 * Script de despliegue para Plesk.
 * Solo construye el bundle de producción.
 * 
 * La aplicación es iniciada por Plesk Passenger automáticamente
 * con las variables de entorno configuradas en el panel de Plesk.
 * 
 * Uso:
 *   npm run deploy:plesk:build
 * 
 * Después de correr este script, ve al panel de Plesk y presiona
 * el botón "Reiniciar app" para que Passenger cargue el nuevo bundle.
 */

import { execSync } from 'child_process'
import { existsSync, mkdirSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '..')

const log = (msg) => console.log(`\n✅ ${msg}`)
const warn = (msg) => console.warn(`\n⚠️  ${msg}`)
const error = (msg) => { console.error(`\n❌ ${msg}`); process.exit(1) }

const run = (cmd, label) => {
  log(`${label}...`)
  try {
    execSync(cmd, { stdio: 'inherit', cwd: ROOT })
  } catch (err) {
    error(`Falló: ${label}\n${err.message}`)
  }
}

// ─── 1. Verificar entorno ────────────────────────────────────────────────────
log('Iniciando deploy de build para Plesk')
console.log(`   Directorio raíz: ${ROOT}`)
console.log(`   NODE_ENV:        ${process.env.NODE_ENV || '(no definido, se usará production)'}`)

// Forzar variables mínimas para el build
process.env.NODE_ENV = 'production'
process.env.PLESK_MODE = 'true'

// ─── 2. Limpiar dist anterior ────────────────────────────────────────────────
run('npx rimraf dist', 'Limpiando carpeta dist')

// ─── 3. Asegurar que existe carpeta logs ────────────────────────────────────
const logsDir = path.join(ROOT, 'logs')
if (!existsSync(logsDir)) {
  mkdirSync(logsDir, { recursive: true })
  log('Carpeta logs creada')
}

// ─── 4. Construir bundle de producción ──────────────────────────────────────
run(
  'npx cross-env NODE_ENV=production PLESK_MODE=true npx webpack --config webpack.config.mjs --mode production',
  'Construyendo bundle de producción con Webpack'
)

// ─── 5. Verificar que el bundle fue creado ──────────────────────────────────
const bundlePath = path.join(ROOT, 'dist', 'bundle.mjs')
if (!existsSync(bundlePath)) {
  error('El bundle no fue creado correctamente en dist/bundle.mjs')
}

// ─── 6. Fin ──────────────────────────────────────────────────────────────────
console.log('\n')
console.log('═══════════════════════════════════════════════════════════')
console.log('✅  BUILD COMPLETADO EXITOSAMENTE')
console.log('═══════════════════════════════════════════════════════════')
console.log('')
console.log('  El bundle se encuentra en: dist/bundle.mjs')
console.log('')
console.log('  👉 SIGUIENTE PASO:')
console.log('     Ve al Panel de Plesk → Node.js → "Reiniciar app"')
console.log('     Plesk Passenger iniciará la app con tus variables')
console.log('     de entorno configuradas en el panel.')
console.log('')
console.log('  URL de la aplicación:')
console.log('     https://mezclas.portalrancho.com.mx')
console.log('═══════════════════════════════════════════════════════════')
