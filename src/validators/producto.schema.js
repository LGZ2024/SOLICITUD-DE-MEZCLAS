import Joi from 'joi'

export const createProductoSchema = Joi.object({
  id_sap: Joi.string().trim().min(3).max(50).required()
    .messages({ 'any.required': 'El ID SAP es requerido', 'string.empty': 'El ID SAP no puede estar vacío', 'string.min': 'El ID SAP debe tener al menos 3 caracteres', 'string.max': 'El ID SAP debe tener máximo 50 caracteres' }),
  nombre: Joi.string().trim().min(3).max(50).required()
    .messages({ 'any.required': 'El nombre del producto es requerido', 'string.empty': 'El nombre no puede estar vacío' }),
  descripcion: Joi.string().trim().max(50).optional().allow(''),
  unidad_medida: Joi.string().valid('Litro', 'Kilogramo', 'Unidad').required()
    .messages({ 'any.required': 'La unidad de medida es requerida', 'any.only': 'La unidad de medida debe ser Litro, Kilogramo o Unidad' })
}).options({ stripUnknown: true })

export const updateProductoSchema = Joi.object({
  id_sap: Joi.string().trim().min(3).max(50).optional(),
  nombre: Joi.string().trim().min(3).max(50).optional(),
  descripcion: Joi.string().trim().max(50).optional().allow(''),
  unidad_medida: Joi.string().valid('Litro', 'Kilogramo', 'Unidad').optional()
}).options({ stripUnknown: true }).min(1).messages({ 'object.min': 'Debe enviar al menos un campo para actualizar' })
