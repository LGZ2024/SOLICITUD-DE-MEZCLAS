import Joi from 'joi'

export const createCentroSchema = Joi.object({
  centroCoste: Joi.string().trim().min(3).max(50).required()
    .messages({ 'any.required': 'El centro de coste es requerido' }),
  cultivo: Joi.string().trim().min(8).max(100).required()
    .messages({ 'any.required': 'El cultivo es requerido', 'string.min': 'El cultivo debe tener al menos 8 caracteres' }),
  empresa: Joi.string().trim().min(3).max(50).required()
    .messages({ 'any.required': 'La empresa es requerida' }),
  rancho: Joi.string().trim().min(3).max(50).required()
    .messages({ 'any.required': 'El rancho es requerido' }),
  variedad: Joi.string().trim().min(3).max(50).required()
    .messages({ 'any.required': 'La variedad es requerida' }),
  porcentajes: Joi.string().required()
    .messages({ 'any.required': 'Los porcentajes son requeridos' })
}).options({ stripUnknown: true })

export const porcentajeVariedadSchema = Joi.object({
  centroCoste: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID del centro de coste es requerido', 'number.base': 'El ID del centro de coste debe ser un número' }),
  porcentajes: Joi.any().required()
    .messages({ 'any.required': 'Los porcentajes son requeridos' })
}).options({ stripUnknown: true })
