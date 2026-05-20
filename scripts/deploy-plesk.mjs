import { execSync } from 'child_process'
import { existsSync, mkdirSync } from 'fs'
import { join } from 'path'

console.log('🚀 Iniciando despliegue para Plesk con Node.js 24.14.0')

try {
  // 1. Verificar versión de Node.js
  const nodeVersion = process.version
  console.log(`✅ Versión de Node.js: ${nodeVersion}`)

  if (!nodeVersion.startsWith('v24')) {
    throw new Error(`Se requiere Node.js v24.14.0, versión actual: ${nodeVersion}`)
  }

  // 2. Crear directorio de logs si no existe
  const logsDir = join(process.cwd(), 'logs')
  if (!existsSync(logsDir)) {
    mkdirSync(logsDir, { recursive: true })
    console.log('✅ Directorio de logs creado')
  }

  // 3. Limpiar build anterior (solo si hay permisos)
  console.log('🧹 Verificando si se puede limpiar build anterior...')
  try {
    execSync('npm run clean', { stdio: 'inherit' })
    console.log('✅ Build anterior limpiado')
  } catch (error) {
    console.warn('⚠️  No se pudo limpiar build anterior, continuando...')
    console.warn('   Error:', error.message)
  }

  // 4. Instalar dependencias de producción
  console.log('📦 Instalando dependencias de producción...')
  execSync('npm ci --only=production', { stdio: 'inherit' })

  // 5. Construir para producción
  console.log('🔨 Construyendo para producción...')
  execSync('npm run build:prod', { stdio: 'inherit' })

  // 6. Verificar bundle
  const bundlePath = join(process.cwd(), 'dist', 'bundle.mjs')
  if (!existsSync(bundlePath)) {
    throw new Error('Bundle no encontrado en dist/bundle.mjs')
  }
  console.log('✅ Bundle verificado')

  // 7. Verificar configuración de Passenger
  const passengerPath = join(process.cwd(), '_passenger.cjs')
  if (!existsSync(passengerPath)) {
    throw new Error('Archivo _passenger.cjs no encontrado')
  }
  console.log('✅ Configuración de Passenger verificada')

  // 8. Ejecutar verificación de Plesk
  console.log('🔍 Verificando configuración de Plesk...')
  execSync('npm run verify:plesk', { stdio: 'inherit' })

  console.log('🎉 Despliegue completado exitosamente!')
  console.log('📋 Resumen:')
  console.log('   - Node.js: 24.14.0')
  console.log('   - Entorno: Producción')
  console.log('   - Bundle: dist/bundle.mjs')
  console.log('   - Startup: _passenger.cjs')
  console.log('')
  console.log('🌐 Para iniciar en Plesk: npm run start:plesk')
} catch (error) {
  console.error('❌ Error durante el despliegue:', error.message)
  process.exit(1)
}
