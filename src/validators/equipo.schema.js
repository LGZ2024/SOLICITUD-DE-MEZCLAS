import Joi from 'joi'

export const createEquipoSchema = Joi.object({
  no_economico: Joi.string().trim().min(1).max(50).required()
    .messages({ 'any.required': 'El número económico es requerido' }),
  equipo: Joi.string().trim().min(3).max(50).required()
    .messages({ 'any.required': 'El equipo es requerido' }),
  marca: Joi.string().trim().min(2).max(50).required()
    .messages({ 'any.required': 'La marca es requerida' }),
  modelo: Joi.string().trim().min(1).max(50).required()
    .messages({ 'any.required': 'El modelo es requerido' }),
  ns: Joi.string().trim().min(1).max(50).required()
    .messages({ 'any.required': 'El número de serie (ns) es requerido' }),
  tag: Joi.string().trim().min(1).max(50).required()
    .messages({ 'any.required': 'El service tag es requerido' }),
  descripcion: Joi.string().trim().max(255).optional().allow(''),
  estado: Joi.string().trim().max(50).optional()
}).options({ stripUnknown: true })

export const editarEquipoSchema = Joi.object({
  equipo: Joi.string().trim().min(3).max(50).optional(),
  marca: Joi.string().trim().min(2).max(50).optional(),
  modelo: Joi.string().trim().min(1).max(50).optional(),
  ns: Joi.string().trim().min(1).max(50).optional(),
  tag: Joi.string().trim().min(1).max(50).optional(),
  descripcion: Joi.string().trim().max(255).optional().allow(''),
  estado: Joi.string().trim().max(50).optional()
}).options({ stripUnknown: true }).min(1).messages({ 'object.min': 'Debe enviar al menos un campo para actualizar' })

export const cambiarEstadoEquipoSchema = Joi.object({
  estado: Joi.string().trim().required()
    .messages({ 'any.required': 'El estado es requerido' }),
  motivo: Joi.string().trim().max(500).optional().allow('')
}).options({ stripUnknown: true })

export const eliminarEquipoSchema = Joi.object({
  estado: Joi.string().valid('disponible').required()
    .messages({ 'any.required': 'El estado es requerido', 'any.only': 'Solo se puede eliminar un equipo con estado disponible' })
}).options({ stripUnknown: true })
