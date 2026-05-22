/* eslint-disable no-undef */
import cron from 'node-cron'
import { Solicitud } from '../schema/mezclas.js'
import { Op } from 'sequelize'
import { NotificationService } from './notification.service.js'
import { PushService } from './push.service.js'

import logger from '../utils/logger.js'
import { UsuarioModel } from '../models/usuario.models.js'
import { AlmacenModel } from '../models/almacen.models.js'
import { envs } from '../config/env.mjs'
import { ReporteFertilizacionService } from './reporte_fertilizacion.service.js'
import { Ranchos } from '../schema/ranchos.js'

export class SchedulerService {
  static init () {
    const cronJob = envs.CRON_JOB_VALIDACIONES_PROGRAMADAS || '*/5 * * * *'
    logger.info('✅ Scheduler Service inicializado correctamente')
    logger.info(`⏰ Cron job configurado para ejecutarse cada ${cronJob === '*/5 * * * *' ? '5 minutos' : cronJob === '*/15 * * * *' ? '15 minutos' : cronJob === '* * * * *' ? '1 minuto' : cronJob}`)

    // Ejecutar cada 5 minutos (*/5 = cada 5, */15 = cada 15, * = cada 1)
    cron.schedule(cronJob, async () => {
      logger.info('🔄 Ejecutando verificación de validaciones programadas...')
      // Ejecutar en background para no bloquear el event loop
      setImmediate(async () => {
        await this.procesarValidacionesProgramadas()
      })
    }, {
      scheduled: true,
      timezone: 'America/Mexico_City'
    })
  }

  static async generarYEnviarReportesMensuales () {
    try {
      // Obtener el mes anterior (ya que el reporte se corre el día 1 del mes siguiente)
      const hoy = new Date()
      const mesAnterior = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1)
      const mes = mesAnterior.getMonth() + 1 // 1-12
      const anio = mesAnterior.getFullYear()

      logger.info(`Generando reportes para Mes: ${mes}, Año: ${anio}`)

      // Obtener lista de ranchos activos (lo ideal es consultarlo de BD, pero usaré una lista quemada o consulta simple)
      // Importaremos el modelo de Ranchos si es necesario, por ahora simulo consulta o uso modelo
      // TODO: Importar RanchosModel
      const ranchos = await Ranchos.findAll({ where: { status: 1 } })

      for (const rancho of ranchos) {
        try {
          logger.info(`Procesando rancho: ${rancho.rancho} (ID: ${rancho.id})`)
          const htmlReport = await ReporteFertilizacionService.generarReporteMensual(rancho.id, mes, anio)

          // Si no hay datos (retorna mensaje simple), tal vez no queramos enviar correo o sí para informar
          if (htmlReport.includes('No se encontraron registros')) {
            logger.info(`Sin datos para rancho ${rancho.rancho}, omitiendo envío.`)
            continue
          }

          // Determinar destinatarios (usando lógica similar a notificaciones)
          // Para reportes mensuales, enviamos a Admin y Mezcladores de ese rancho
          const destinatarios = await NotificationService.determinarDestinatarios({
            rancho: rancho.rancho,
            empresa: rancho.nombre_empresa, // Necesitamos confirmar si tenemos este dato
            user: { rol: 'system' } // Usuario sistema
          })

          if (destinatarios && destinatarios.length > 0) {
            await NotificationService.enviarReporteMensual({
              rancho: rancho.rancho,
              htmlReport,
              emails: destinatarios
            })
          } else {
            logger.warn(`No se encontraron destinatarios para rancho ${rancho.rancho}`)
          }
        } catch (errRancho) {
          logger.error(`Error procesando reporte para rancho ${rancho.rancho}:`, errRancho)
        }
      }
      logger.info('✅ Generación de reportes mensuales completada')
    } catch (error) {
      logger.error('❌ Error general en cron de reportes mensuales:', error)
    }
  }

  static async procesarValidacionesProgramadas () {
    const startTime = Date.now()
    try {
      const now = new Date()
      logger.info(`🔍 Buscando solicitudes programadas hasta: ${now.toLocaleString('es-MX')}`)

      // Buscar solicitudes pendientes de validar y que su fecha programada ya pasó
      const solicitudes = await Solicitud.findAll({
        where: {
          fechaProgramadaValidacion: {
            [Op.lte]: now, // Fecha programada menor o igual a ahora
            [Op.ne]: null // Que no sea nula
          },
          status: 'Validacion'
        },
        limit: 50 // Limitar para no sobrecargar
      })

      if (solicitudes.length > 0) {
        logger.info(`✅ Encontradas ${solicitudes.length} solicitud(es) para validación automática`)

        // Procesar en paralelo con límite de concurrencia
        const promises = solicitudes.map(solicitud =>
          this.validarSolicitud(solicitud).catch(error => {
            logger.error(`❌ Error validando solicitud ${solicitud.id}:`, error.message)
            return null
          })
        )

        await Promise.allSettled(promises)

        const duration = Date.now() - startTime
        logger.info(`✅ Procesamiento completado: ${solicitudes.length} solicitud(es) validadas en ${duration}ms`)
      } else {
        logger.info('ℹ️  No hay solicitudes programadas pendientes de validar')
      }
    } catch (error) {
      const duration = Date.now() - startTime
      logger.error('❌ Error en el cron job de validación programada:', {
        error: error.message,
        stack: error.stack,
        duration: `${duration}ms`
      })
    }
  }

  static async validarSolicitud (solicitud) {
    const startTime = Date.now()
    try {
      logger.info(`🔄 Validando automáticamente solicitud ID: ${solicitud.id}`)

      if (solicitud.ranchoDestino === 'Atemajac' || solicitud.ranchoDestino === 'Seccion 7 Fresas') {
        const idUsuarioSolicita = solicitud.idUsuarioSolicita
        const userSolicita = await UsuarioModel.getOneId({ id: idUsuarioSolicita })

        if (!userSolicita) {
          logger.warn(`⚠️  No se encontró usuario solicitante para solicitud ${solicitud.id}`)
          return
        }
        if (userSolicita.rol === 'adminMezclador') {
          await solicitud.update({ status: 'Pendiente' })
        } else {
          await solicitud.update({ status: 'Confirmacion' })
        }
      } else {
        await solicitud.update({ status: 'Pendiente' })
      }

      logger.info(`✅ Solicitud ${solicitud.id} marcada como validada en BD`)

      // Obtener usuario solicita y enviar notificación en background
      setImmediate(async () => {
        try {
          const idUsuarioSolicita = solicitud.idUsuarioSolicita
          const userSolicita = await UsuarioModel.getOneId({ id: idUsuarioSolicita })

          if (!userSolicita) {
            logger.warn(`⚠️  No se encontró usuario solicitante para solicitud ${solicitud.id}`)
            return
          }

          // Determinar destinatarios
          logger.info(`📧 Determinando destinatarios para solicitud ${solicitud.id}...`)

          let destinatarios = []

          if (solicitud.idAlmacen) {
            // Nuevo flujo: usar usuarios del almacen
            destinatarios = await AlmacenModel.getUsuariosByAlmacen(solicitud.idAlmacen)
            logger.info(`📦 Usando almacen ${solicitud.idAlmacen}: ${destinatarios.length} destinatario(s)`)
          } else {
            // Fallback: logica anterior por empresa/rancho
            destinatarios = await NotificationService.determinarDestinatarios({
              rancho: solicitud.ranchoDestino,
              empresa: solicitud.empresa,
              user: userSolicita
            })
          }

          logger.info(`📧 ${destinatarios.length} destinatario(s) encontrado(s)`)

          // Enviar notificaciones
          await NotificationService.enviarCorreoNotificacion({
            ress: destinatarios,
            solicitud: solicitud.id,
            user: userSolicita,
            requestData: solicitud.toJSON(),
            logger
          })

          // enviar notificacion push a solicitante
          await PushService.enviarPush({
            userIds: userSolicita.id,
            type: 'envioConfirmacion',
            data: {
              solicitudId: solicitud.id
            }
          })
          logger.info(`✅ Solicitud ${solicitud.id} validada y notificada exitosamente`)
        } catch (error) {
          logger.error(`❌ Error en notificación para solicitud ${solicitud.id}:`, error.message)
        }
      })

      const duration = Date.now() - startTime
      logger.info(`✅ Solicitud ${solicitud.id} validada en ${duration}ms`)
      return true
    } catch (error) {
      const duration = Date.now() - startTime
      logger.error(`❌ Error al procesar solicitud ${solicitud.id}:`, {
        error: error.message,
        duration: `${duration}ms`
      })
      return false
    }
  }
}
