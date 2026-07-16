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
import { RANCHOS_CONFIRMACION } from '../config/ranchRules.js'
import { ReporteFertilizacionService } from './reporte_fertilizacion.service.js'
import { Ranchos } from '../schema/ranchos.js'

export class SchedulerService {
  static _isRunning = false

  static init () {
    const cronJob = envs.CRON_JOB_VALIDACIONES_PROGRAMADAS || '*/5 * * * *'
    logger.info('✅ Scheduler Service inicializado correctamente')
    logger.info(`⏰ Cron job configurado para ejecutarse cada ${cronJob === '*/5 * * * *' ? '5 minutos' : cronJob === '*/15 * * * *' ? '15 minutos' : cronJob === '* * * * *' ? '1 minuto' : cronJob}`)

    cron.schedule(cronJob, async () => {
      if (SchedulerService._isRunning) {
        logger.warn('⚠️ Cron anterior aún ejecutándose — saltando este ciclo')
        return
      }
      SchedulerService._isRunning = true
      const timeout = setTimeout(() => {
        SchedulerService._isRunning = false
        logger.error('⚠️ Scheduler timeout liberado después de 30 minutos')
      }, 30 * 60 * 1000)
      try {
        logger.info('🔄 Ejecutando verificación de validaciones programadas...')
        await SchedulerService.procesarValidacionesProgramadas()
      } finally {
        clearTimeout(timeout)
        SchedulerService._isRunning = false
      }
    }, {
      scheduled: true,
      timezone: 'America/Mexico_City'
    })
  }

  static async generarYEnviarReportesMensuales () {
    try {
      const hoy = new Date()
      const mesAnterior = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1)
      const mes = mesAnterior.getMonth() + 1
      const anio = mesAnterior.getFullYear()

      logger.info(`Generando reportes para Mes: ${mes}, Año: ${anio}`)

      const ranchos = await Ranchos.findAll({ where: { status: 1 } })

      for (const rancho of ranchos) {
        try {
          logger.info(`Procesando rancho: ${rancho.rancho} (ID: ${rancho.id})`)
          const htmlReport = await ReporteFertilizacionService.generarReporteMensual(rancho.id, mes, anio)

          if (htmlReport.includes('No se encontraron registros')) {
            logger.info(`Sin datos para rancho ${rancho.rancho}, omitiendo envío.`)
            continue
          }

          const destinatarios = await NotificationService.determinarDestinatarios({
            rancho: rancho.rancho,
            empresa: rancho.nombre_empresa,
            user: { rol: 'system' }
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

      const solicitudes = await Solicitud.findAll({
        where: {
          fechaProgramadaValidacion: {
            [Op.lte]: now,
            [Op.ne]: null
          },
          status: 'Validacion'
        },
        limit: 10
      })

      if (solicitudes.length > 0) {
        logger.info(`✅ Encontradas ${solicitudes.length} solicitud(es) para validación automática`)
        logger.info('⚡ Procesando en lotes de 3 (concurrencia máxima)')

        for (let i = 0; i < solicitudes.length; i += 3) {
          const batch = solicitudes.slice(i, i + 3)
          await Promise.allSettled(
            batch.map(s =>
              SchedulerService.validarSolicitud(s).catch(error => {
                logger.error(`❌ Error validando solicitud ${s.id}:`, error.message)
                return null
              })
            )
          )
        }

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
      const idUsuarioSolicita = solicitud.idUsuarioSolicita
      const userSolicita = await UsuarioModel.getOneId({ id: idUsuarioSolicita })

      if (!userSolicita) {
        logger.warn(`⚠️ No se encontró usuario solicitante para solicitud ${solicitud.id}`)
        return
      }

      logger.info(`🔄 Validando automáticamente solicitud ID: ${solicitud.id}`)

      if (RANCHOS_CONFIRMACION.includes(solicitud.ranchoDestino)) {
        if (userSolicita.rol === 'adminMezclador') {
          await solicitud.update({ status: 'Pendiente' })
        } else {
          await solicitud.update({ status: 'Confirmacion' })
        }
      } else {
        await solicitud.update({ status: 'Pendiente' })
      }

      logger.info(`✅ Solicitud ${solicitud.id} marcada como validada en BD`)

      // Notificar (inline, con try/catch propio)
      try {
        logger.info(`📧 Determinando destinatarios para solicitud ${solicitud.id}...`)

        let destinatarios = []

        if (solicitud.idAlmacen) {
          destinatarios = await AlmacenModel.getUsuariosByAlmacen(solicitud.idAlmacen)
          logger.info(`📦 Usando almacen ${solicitud.idAlmacen}: ${destinatarios.length} destinatario(s)`)
        } else {
          destinatarios = await NotificationService.determinarDestinatarios({
            rancho: solicitud.ranchoDestino,
            empresa: solicitud.empresa,
            user: userSolicita
          })
        }

        logger.info(`📧 ${destinatarios.length} destinatario(s) encontrado(s)`)

        await NotificationService.enviarCorreoNotificacion({
          ress: destinatarios,
          solicitud: solicitud.id,
          user: userSolicita,
          requestData: solicitud.toJSON(),
          logger
        })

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
