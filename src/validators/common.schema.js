import Joi from 'joi'

export const idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    'number.base': 'El ID debe ser un número',
    'number.integer': 'El ID debe ser un número entero',
    'any.required': 'El ID es requerido'
  })
})

export const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort: Joi.string().optional(),
  order: Joi.string().valid('ASC', 'DESC').optional()
})

export const usuarioAlmacenParamsSchema = Joi.object({
  idUsuario: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID de usuario es requerido' }),
  idAlmacen: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID del almacén es requerido' })
})

export const usuarioRanchoParamsSchema = Joi.object({
  idUsuario: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID de usuario es requerido' }),
  idRancho: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID del rancho es requerido' })
})

export const usuarioRanchoCultivoParamsSchema = Joi.object({
  idUsuario: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID de usuario es requerido' }),
  idRancho: Joi.alternatives().try(
    Joi.number().integer().positive(),
    Joi.string().trim().min(1)
  ).required()
    .messages({ 'any.required': 'El ID o nombre del rancho es requerido' }),
  cultivo: Joi.string().trim().min(1).required()
    .messages({ 'any.required': 'El cultivo es requerido' })
})
