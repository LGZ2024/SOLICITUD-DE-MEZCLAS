import Joi from 'joi'

export const createEmpleadoSchema = Joi.object({
  empleado_id: Joi.string().trim().min(3).max(50).required()
    .messages({ 'any.required': 'El número de empleado es requerido' }),
  nombre: Joi.string().trim().min(3).max(50).required()
    .messages({ 'any.required': 'El nombre es requerido' }),
  apellido_paterno: Joi.string().trim().min(3).max(50).required()
    .messages({ 'any.required': 'El apellido paterno es requerido' }),
  apellido_materno: Joi.string().trim().max(50).optional().allow(''),
  departamento: Joi.string().trim().max(50).optional().allow(''),
  puesto: Joi.string().trim().max(50).optional().allow(''),
  estado: Joi.string().trim().max(50).optional()
}).options({ stripUnknown: true })

export const updateEmpleadoSchema = Joi.object({
  nombre: Joi.string().trim().min(3).max(50).optional(),
  apellido_paterno: Joi.string().trim().min(3).max(50).optional(),
  apellido_materno: Joi.string().trim().max(50).optional().allow(''),
  departamento: Joi.string().trim().max(50).optional().allow(''),
  puesto: Joi.string().trim().max(50).optional().allow(''),
  estado: Joi.string().trim().max(50).optional()
}).options({ stripUnknown: true }).min(1).messages({ 'object.min': 'Debe enviar al menos un campo para actualizar' })
