import Joi from 'joi'

export const idSolicitudParamSchema = Joi.object({
  idSolicitud: Joi.number().integer().positive().required().messages({
    'number.base': 'El ID de solicitud debe ser un número',
    'number.integer': 'El ID de solicitud debe ser un número entero',
    'number.positive': 'El ID de solicitud debe ser un número positivo',
    'any.required': 'El ID de solicitud es requerido'
  })
})

export const statusParamSchema = Joi.object({
  status: Joi.string().trim().min(1).required().messages({
    'string.min': 'El status es requerido',
    'any.required': 'El status es requerido'
  })
})
