#!/usr/bin/env node

// Script para depurar variables de entorno en el servidor
console.log('=== DEPURACIÓN DE VARIABLES DE ENTORNO ===')
console.log('NODE_ENV:', process.env.NODE_ENV)
console.log('PORT:', process.env.PORT)
console.log('DB_HOST:', process.env.DB_HOST)
console.log('DB_USER:', process.env.DB_USER)
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***CONFIGURADO***' : 'NO CONFIGURADO')
console.log('DB_NAME:', process.env.DB_NAME)
console.log('EMAIL_USER:', process.env.EMAIL_USER)
console.log('EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '***CONFIGURADO***' : 'NO CONFIGURADO')
console.log('SECRET_JWT_KEY:', process.env.SECRET_JWT_KEY ? '***CONFIGURADO***' : 'NO CONFIGURADO')
console.log('PUBLIC_KEY:', process.env.PUBLIC_KEY ? '***CONFIGURADO***' : 'NO CONFIGURADO')
console.log('PRIVATE_KEY:', process.env.PRIVATE_KEY ? '***CONFIGURADO***' : 'NO CONFIGURADO')
console.log('PLESK_MODE:', process.env.PLESK_MODE)
console.log('Directorio actual:', process.cwd())
console.log('=== FIN DEPURACIÓN ===')

process.exit(0)
