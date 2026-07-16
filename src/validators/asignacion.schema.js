import Joi from 'joi'

export const asignarPermisoSchema = Joi.object({
  idUsuario: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID de usuario es requerido' }),
  idRancho: Joi.alternatives().try(
    Joi.number().integer().positive(),
    Joi.string().trim().min(1)
  ).required()
    .messages({ 'any.required': 'El ID o nombre del rancho es requerido' }),
  cultivo: Joi.string().trim().min(1).required()
    .messages({ 'any.required': 'El cultivo es requerido' })
}).options({ stripUnknown: true })

export const quitarPermisoSchema = Joi.object({
  idUsuario: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID de usuario es requerido' }),
  idRancho: Joi.alternatives().try(
    Joi.number().integer().positive(),
    Joi.string().trim().min(1)
  ).required()
    .messages({ 'any.required': 'El ID o nombre del rancho es requerido' }),
  cultivo: Joi.string().trim().min(1).required()
    .messages({ 'any.required': 'El cultivo es requerido' })
}).options({ stripUnknown: true })

export const asignarRanchoSchema = Joi.object({
  idUsuario: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID de usuario es requerido' }),
  idRancho: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID del rancho es requerido' })
}).options({ stripUnknown: true })

export const quitarRanchoSchema = Joi.object({
  idUsuario: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID de usuario es requerido' }),
  idRancho: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID del rancho es requerido' })
}).options({ stripUnknown: true })

export const agregarAsignacionSchema = Joi.object({
  id_empleado: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID del empleado es requerido' }),
  id_equipo: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID del equipo es requerido' }),
  fecha_asignacion: Joi.date().iso().required()
    .messages({ 'any.required': 'La fecha de asignación es requerida' }),
  ubicacion: Joi.string().trim().allow('').optional(),
  observaciones: Joi.string().trim().allow('').optional()
}).options({ stripUnknown: true })

export const editarAsignacionSchema = Joi.object({
  estadoTabEdit: Joi.string().valid('cambio', 'recepcion').required()
    .messages({ 'any.required': 'El estado de edición es requerido', 'any.only': 'Estado debe ser "cambio" o "recepcion"' })
}).options({ stripUnknown: true })
