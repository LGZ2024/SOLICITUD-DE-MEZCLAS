import webpush from 'web-push'
import dotenv from 'dotenv'
import { PushSubscriptionModel } from '../src/models/pushSubscription.models.js'
import sequelize from '../src/db/db.js'

dotenv.config()

async function testPush() {
    console.log('--- Iniciando Test de Notificaciones Push ---')

    // 1. Verificar llaves VAPID
    const publicKey = process.env.PUBLIC_KEY
    const privateKey = process.env.PRIVATE_KEY
    const mailto = process.env.MAILTO || 'mailto:admin@example.com'

    if (!publicKey || !privateKey) {
        console.error('❌ Error: PUBLIC_KEY o PRIVATE_KEY no encontradas en .env')
        process.exit(1)
    }

    console.log('✅ Llaves VAPID encontradas')

    try {
        webpush.setVapidDetails(mailto, publicKey, privateKey)
        console.log('✅ web-push configurado correctamente')
    } catch (error) {
        console.error('❌ Error al configurar web-push:', error.message)
    }

    // 2. Probar el Modelo (Mock de base de datos si es necesario, o usar una transacción que haga rollback)
    try {
        await sequelize.authenticate()
        console.log('✅ Conexión a base de datos exitosa')

        const mockSubscription = {
            endpoint: 'https://fcm.googleapis.com/fcm/send/mock-token',
            keys: {
                p256dh: 'BNcR6S9M_K6JNvShpS-S_S_S_S_S_S_S_S_S_S_S_S_S_S_S_S_S_S_S_S_S_S_S_S_S_S_M',
                auth: 'S_S_S_S_S_S_S_S_S_S_S_W'
            }
        }

        // Usar el modelo para guardar (esto fallará si la tabla no existe, lo cual es un buen test)
        console.log('Intentando guardar suscripción mock...')
        // Simulamos un ID de usuario existente (por ejemplo, el 2)
        try {
            const res = await PushSubscriptionModel.subscribe({ userId: 2, subscription: mockSubscription })
            console.log('✅ Resultado del modelo:', res.message)

            // Limpiar el mock
            await PushSubscriptionModel.unsubscribe({ endpoint: mockSubscription.endpoint })
            console.log('✅ Suscripción mock eliminada para limpieza')
        } catch (dbError) {
            console.warn('⚠️ Nota: El test del modelo puede fallar si el usuario ID 1 no existe o la tabla no está sincronizada aún:', dbError.message)
        }
    } catch (error) {
        console.error('❌ Error general en el test:', error.message)
    } finally {
        await sequelize.close()
        console.log('--- Test finalizado ---')
    }
}

testPush()
