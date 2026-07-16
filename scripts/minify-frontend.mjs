import { execSync } from 'child_process'
import { resolve } from 'path'

const entryPoints = [
  'public/app/main.js',
  'public/app/activos/main.js',
  'public/app/mezclas2/main.js',
  'public/js/session-manager.js',
  'public/js/auth-check.js',
  'public/js/app.js',
  'public/js/csrf-interceptor.js',
  'public/js/pwa-ui.js',
  'public/js/session-persistence.js'
]

const projectRoot = resolve(import.meta.dirname, '..')

entryPoints.forEach(file => {
  const fullPath = resolve(projectRoot, file)
  const outFile = fullPath.replace(/\.js$/, '.min.js')
  console.log(`Minifying: ${file} -> ${file.replace('.js', '.min.js')}`)
  try {
    execSync(`npx terser "${fullPath}" -o "${outFile}" --compress --mangle`, {
      stdio: 'inherit',
      cwd: projectRoot
    })
    console.log(`  OK: ${outFile}`)
  } catch (err) {
    console.error(`  FAIL: ${file} - ${err.message}`)
    process.exitCode = 1
  }
})

if (!process.exitCode) {
  console.log('Minification complete.')
}
