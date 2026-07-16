import Joi from 'joi'

export const createAlmacenSchema = Joi.object({
  nombre: Joi.string().trim().min(3).max(50).required()
    .messages({ 'any.required': 'El nombre del almacén es requerido' }),
  id_empresa: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID de la empresa es requerido', 'number.base': 'El ID de la empresa debe ser un número' })
}).options({ stripUnknown: true })

export const updateAlmacenSchema = Joi.object({
  nombre: Joi.string().trim().min(3).max(50).optional(),
  id_empresa: Joi.number().integer().positive().optional()
}).options({ stripUnknown: true }).min(1).messages({ 'object.min': 'Debe enviar al menos un campo para actualizar' })

export const asignarAlmacenSchema = Joi.object({
  idUsuario: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID de usuario es requerido' }),
  idAlmacen: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID del almacén es requerido' })
}).options({ stripUnknown: true })
