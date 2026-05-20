import { existsSync, readFileSync } from 'fs'
import { join } from 'path'
import { execSync } from 'child_process'

console.log('🔍 Verificación completa para despliegue en Plesk')
console.log('==========================================')

const errors = []
const warnings = []

// 1. Verificar versión de Node.js
const nodeVersion = process.version
console.log(`✅ Node.js: ${nodeVersion}`)

if (!nodeVersion.startsWith('v24')) {
  errors.push(`Se requiere Node.js v24.14.0, actual: ${nodeVersion}`)
}

// 2. Verificar archivos críticos
const criticalFiles = [
  '_passenger.cjs',
  'package.json',
  'dist/bundle.mjs',
  'src/server/server.mjs',
  'src/config/env.mjs',
  '.htaccess'
]

console.log('\n📁 Verificando archivos críticos:')
criticalFiles.forEach(file => {
  const filePath = join(process.cwd(), file)
  if (existsSync(filePath)) {
    console.log(`✅ ${file}`)
  } else {
    errors.push(`❌ Archivo crítico faltante: ${file}`)
  }
})

// 3. Verificar directorios importantes
const requiredDirs = [
  'dist',
  'public',
  'src/views',
  'logs',
  'scripts'
]

console.log('\n📂 Verificando directorios:')
requiredDirs.forEach(dir => {
  const dirPath = join(process.cwd(), dir)
  if (existsSync(dirPath)) {
    console.log(`✅ ${dir}/`)
  } else {
    errors.push(`❌ Directorio faltante: ${dir}/`)
  }
})

// 4. Verificar configuración de package.json
try {
  const packageJson = JSON.parse(readFileSync('package.json', 'utf8'))

  if (packageJson.plesk?.node_version !== '24.14.0') {
    warnings.push('⚠️ Versión de Node.js en package.json no es 24.14.0')
  }

  if (packageJson.engines?.node && !packageJson.engines.node.includes('24.14.0')) {
    warnings.push('⚠️ engines.node no incluye 24.14.0')
  }

  console.log('✅ package.json configurado')
} catch (error) {
  errors.push('❌ Error leyendo package.json')
}

// 5. Verificar variables de entorno críticas
const criticalEnvVars = [
  'NODE_ENV',
  'PORT',
  'DB_HOST',
  'DB_USER',
  'DB_NAME',
  'SECRET_JWT_KEY'
]

console.log('\n🌍 Verificando variables de entorno:')
criticalEnvVars.forEach(envVar => {
  if (process.env[envVar]) {
    console.log(`✅ ${envVar}`)
  } else {
    warnings.push(`⚠️ Variable de entorno no definida: ${envVar}`)
  }
})

// 6. Verificar dependencias
try {
  execSync('npm list --depth=0', { stdio: 'pipe' })
  console.log('✅ Dependencias instaladas')
} catch (error) {
  errors.push('❌ Error en dependencias: ejecuta npm ci')
}

// 7. Verificar configuración de Passenger
try {
  const passengerConfig = readFileSync('_passenger.cjs', 'utf8')
  if (passengerConfig.includes('bundle.mjs')) {
    console.log('✅ Configuración de Passenger correcta')
  } else {
    errors.push('❌ Configuración de Passenger incorrecta')
  }
} catch (error) {
  errors.push('❌ Error leyendo _passenger.cjs')
}

// 8. Verificar build
try {
  const bundlePath = join(process.cwd(), 'dist', 'bundle.mjs')
  if (existsSync(bundlePath)) {
    const stats = require('fs').statSync(bundlePath)
    console.log(`✅ Bundle generado (${Math.round(stats.size / 1024)}KB)`)
  } else {
    errors.push('❌ Bundle no encontrado - ejecuta npm run build:prod')
  }
} catch (error) {
  errors.push('❌ Error verificando bundle')
}

// Resultados
console.log('\n==========================================')
console.log('📊 Resultados de la verificación:')

if (errors.length > 0) {
  console.log('\n❌ ERRORES (deben resolverse):')
  errors.forEach(error => console.log(`   ${error}`))
}

if (warnings.length > 0) {
  console.log('\n⚠️ ADVERTENCIAS (revisar recomendado):')
  warnings.forEach(warning => console.log(`   ${warning}`))
}

if (errors.length === 0 && warnings.length === 0) {
  console.log('\n🎉 ¡Todo está listo para despliegue!')
  console.log('\n📋 Próximos pasos:')
  console.log('   1. Sube archivos al servidor Plesk')
  console.log('   2. Configura variables de entorno en Plesk')
  console.log('   3. Ejecuta: npm run deploy:plesk')
  console.log('   4. Passenger iniciará automáticamente')
} else if (errors.length === 0) {
  console.log('\n✅ Sistema listo para despliegue con advertencias')
} else {
  console.log('\n❌ Resuelve los errores antes de desplegar')
  process.exit(1)
}
