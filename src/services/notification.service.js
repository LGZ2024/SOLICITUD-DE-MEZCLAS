import { UsuarioModel } from '../models/usuario.models.js'
import { enviarCorreo } from '../config/smtp.js'
import { PushService } from './push.service.js'
import { format } from 'date-fns'
import loggerWiston from '../utils/logger.js'

export class NotificationService {
  static async determinarDestinatarios ({ rancho, empresa, user }) {
    let ress = []
    try {
      loggerWiston.debug('Determinando destinatarios de notificación iniciada')
      // configuracion para atemaja
      if (rancho === 'Atemajac' || rancho === 'Seccion 7 Fresas') {
        if (user.rol === 'adminMezclador') {
          const r1 = await UsuarioModel.getUserEmailRanchoRol({ rol: 'mezclador', rancho: 'Atemajac' })
          ress = [...r1]
        } else {
          const r3 = await UsuarioModel.getUserEmailEmpresa({ rol: 'adminMezclador', empresa })
          ress = [...r3]
        }
      } else if (['Moras Finas', 'Bayas del Centro'].includes(empresa)) {
        let r3 = []
        r3 = await UsuarioModel.getUserEmailEmpresa({ rol: 'mezclador', empresa })
        ress = [...r3]
      } else if (rancho === 'Ahualulco') {
        const r2 = await UsuarioModel.getUserEmailRanchoRol({ rol: 'mezclador', rancho: 'Ahualulco' })
        ress = [...r2]
      } else {
        const r2 = await UsuarioModel.getOneId({ id: user.id }) // master
        ress = [...r2]
      }
      loggerWiston.debug('Determinando destinatarios de notificación finalizada', { count: ress.length })
      return ress
    } catch (error) {
      loggerWiston.error('Error al determinar destinatarios', { error: error.message })
      throw error
    }
  }

  static async enviarCorreoNotificacion ({ ress, solicitud, user, requestData, logger = loggerWiston }) {
    logger.info('Enviando correo de notificación iniciado')

    const solicitudId = solicitud?.idSolicitud || solicitud.solicitud?.id || solicitud
    const rancho = requestData?.rancho || requestData?.ranchoDestino || requestData?.solicitud?.ranchoDestino

    // Función auxiliar para enviar un correo individual
    const enviarIndividual = async (usuario, type, dataEspecifica) => {
      logger.info(`Enviando a nombre:${usuario.nombre}, correo:${usuario.email}`)
      return await enviarCorreo({
        type,
        email: usuario.email,
        nombre: usuario.nombre,
        solicitudId,
        fechaSolicitud: format(new Date(requestData?.fechaSolicitud || new Date()), 'dd/MM/yyyy HH:mm:ss'),
        data: dataEspecifica || requestData,
        usuario: {
          nombre: user.nombre,
          empresa: user.empresa,
          ranchos: requestData.rancho || requestData?.ranchoDestino
        }
      })
    }

    let emailType = 'solicitud'

    if (user.rol === 'adminMezclador') {
      for (const usuario of ress) {
        await enviarIndividual(usuario, 'solicitud', requestData)
      }
      emailType = 'solicitud'
    } else if (['Atemajac', 'Seccion 7 Fresas'].includes(rancho)) {
      for (const usuario of ress) {
        const dataConfirmacion = {
          folio: requestData?.folio || requestData?.solicitud?.folio,
          cantidad: requestData?.cantidad || requestData?.solicitud?.cantidad,
          presentacion: requestData?.presentacion || requestData?.solicitud?.presentacion,
          metodoAplicacion: requestData?.metodoAplicacion || requestData?.solicitud?.metodoAplicacion,
          descripcion: requestData?.descripcion || requestData?.solicitud?.descripcion
        }
        await enviarIndividual(usuario, 'confirmacionInicial', dataConfirmacion)
      }
      emailType = 'confirmacionInicial'
    } else {
      for (const usuario of ress) {
        await enviarIndividual(usuario, 'solicitud', requestData)
      }
      emailType = 'solicitud'
    }

    // ── Notificación push en paralelo (no bloquea el flujo) ──
    PushService.enviarPushADestinatarios({
      destinatarios: ress,
      type: emailType,
      data: { solicitudId, rancho, usuario: user.nombre }
    }).catch(err => logger.error('[NotificationService] Error en push paralelo:', { error: err.message }))

    logger.info('Proceso de envío de correos completado')
  }

  static async enviarReporteMensual ({ rancho, htmlReport, emails }) {
    try {
      loggerWiston.info(`Enviando reporte mensual de fertilización para rancho: ${rancho}`)

      for (const email of emails) {
        await enviarCorreo({
          type: 'reporteMensualFertilizacion',
          email: email.email,
          nombre: email.nombre || 'Usuario',
          data: {
            rancho,
            mes: new Date().toLocaleString('es-MX', { month: 'long', year: 'numeric' }),
            htmlContent: htmlReport
          }
        })
      }
      loggerWiston.info(`Reporte mensual enviado a ${emails.length} destinatarios`)
    } catch (error) {
      loggerWiston.error('Error enviando reporte mensual:', error)
      throw error
    }
  }
}
