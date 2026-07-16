import { envs } from '../config/env.mjs'
import nodemailer from 'nodemailer'
import logger from '../utils/logger.js'
import { ValidationError } from '../utils/CustomError.js'
import { getStatusColor, getAdditionalDetails } from './helpers.js'
import { statusTemplate } from './templates/status.template.js'
import { usuarioTemplate } from './templates/usuario.template.js'
import { solicitudTemplate } from './templates/solicitud.template.js'
import { notificacionTemplate } from './templates/notificacion.template.js'
import { respuestaSolicitanteTemplate } from './templates/respuestaSolicitante.template.js'
import { cancelacionTemplate } from './templates/cancelacion.template.js'
import { aprobadaTemplate } from './templates/aprobada.template.js'
import { confirmacionInicialTemplate } from './templates/confirmacionInicial.template.js'
import { reevaluacionTemplate } from './templates/reevaluacion.template.js'
import { devolucionTemplate } from './templates/devolucion.template.js'
import { reporteMensualFertilizacionTemplate } from './templates/reporteMensualFertilizacion.template.js'

const createTransporter = () => {
  const transporter = nodemailer.createTransport({
    host: 'portalrancho.com.mx',
    port: 465,
    secure: true,
    auth: {
      user: envs.EMAIL_USER,
      pass: envs.EMAIL_PASSWORD
    },
    tls: {
      rejectUnauthorized: true,
      minVersion: 'TLSv1.2'
    },
    pool: true,
    debug: envs.MODE === 'development',
    logger: false
  })

  transporter.verify((error, success) => {
    if (error) {
      logger.error('Error en verificación SMTP:', error)
    } else {
      logger.info('Servidor SMTP listo')
    }
  })

  return transporter
}

const sendMail = async (message) => {
  const transporter = createTransporter()

  try {
    const info = await transporter.sendMail(message)
    logger.info('Correo enviado:', {
      messageId: info.messageId,
      response: info.response
    })
    return info
  } catch (error) {
    logger.error('Error al enviar correo:', {
      error: error.message,
      code: error.code,
      command: error.command,
      response: error.response
    })
    throw error
  }
}

const validateEmailData = (type, data) => {
  const requiredFields = {
    status: ['email', 'nombre', 'solicitudId', 'status'],
    solicitud: ['email', 'nombre', 'solicitudId', 'fechaSolicitud', 'usuario', 'data'],
    notificacion: ['email', 'nombre', 'solicitudId', 'data'],
    usuario: ['email', 'password'],
    respuestaSolicitante: ['email', 'nombre', 'solicitudId', 'data', 'usuario'],
    cancelacion: ['email', 'nombre', 'solicitudId', 'data', 'usuario'],
    aprobada: ['email', 'nombre', 'solicitudId', 'data', 'usuario'],
    confirmacionInicial: ['email', 'nombre', 'solicitudId', 'data', 'usuario'],
    devolucion: ['email', 'nombre', 'usuario', 'data'],
    reporteMensualFertilizacion: ['email', 'nombre', 'data']
  }

  const fields = requiredFields[type] || []
  const missing = fields.filter(field => !data[field])

  if (missing.length > 0) {
    throw new ValidationError(`Faltan campos requeridos para el tipo ${type}: ${missing.join(', ')}`)
  }
}

const templateFns = {
  status: statusTemplate,
  usuario: usuarioTemplate,
  solicitud: solicitudTemplate,
  notificacion: notificacionTemplate,
  respuestaSolicitante: respuestaSolicitanteTemplate,
  cancelacion: cancelacionTemplate,
  aprobada: aprobadaTemplate,
  confirmacionInicial: confirmacionInicialTemplate,
  reevaluacion: reevaluacionTemplate,
  devolucion: devolucionTemplate,
  reporteMensualFertilizacion: reporteMensualFertilizacionTemplate
}

export const enviarCorreo = async (params) => {
  const {
    type,
    email,
    token = '',
    fechaSolicitud = '',
    nombre = 'Usuario',
    solicitudId = '',
    status = '',
    usuario = {},
    data = {}
  } = params

  const DEV_EMAIL = 'zaragoza051@lgfrutas.com.mx'
  const PRODUCTION_MODE = 'production'

  validateEmailData(type, params)

  if (!email || !type) {
    throw new ValidationError('Email y tipo de mensaje son requeridos')
  }

  const templateFn = templateFns[type]
  if (!templateFn) {
    throw new ValidationError(`Tipo de mensaje "${type}" no válido`)
  }

  logger.debug('Enviando correo con los siguientes datos:', {
    MODE: envs.MODE,
    type,
    to: envs.MODE !== PRODUCTION_MODE
      ? DEV_EMAIL
      : email
  })

  const template = templateFn({
    nombre,
    solicitudId,
    status,
    fechaSolicitud,
    token,
    usuario,
    data,
    getStatusColor,
    getAdditionalDetails
  })

  const message = {
    ...template,
    to: envs.MODE !== PRODUCTION_MODE
      ? DEV_EMAIL
      : email
  }

  try {
    const result = await sendMail(message)
    return {
      success: true,
      messageId: result.messageId
    }
  } catch (error) {
    logger.error('Error en enviarCorreo:', error)
    throw error
  }
}
