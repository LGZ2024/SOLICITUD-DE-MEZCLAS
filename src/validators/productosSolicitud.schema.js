import Joi from 'joi'

export const agregarProductoSchema = Joi.object({
  idSolicitud: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID de solicitud es requerido' }),
  producto: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID de producto es requerido' }),
  unidadMedida: Joi.string().trim().required()
    .messages({ 'any.required': 'La unidad de medida es requerida' }),
  cantidad: Joi.number().positive().required()
    .messages({ 'any.required': 'La cantidad es requerida', 'number.positive': 'La cantidad debe ser mayor a 0' })
}).options({ stripUnknown: true })

export const actualizarEstadoProductosSchema = Joi.object({
  estados: Joi.array().items(
    Joi.object({
      id_receta: Joi.number().integer().positive().required()
        .messages({ 'any.required': 'El ID de receta es requerido en cada estado' }),
      existe: Joi.boolean().truthy(1).falsy(0).required()
        .messages({ 'any.required': 'El campo existe es requerido en cada estado' })
    })
  ).min(1).required()
    .messages({ 'any.required': 'La lista de estados es requerida', 'array.min': 'Debe enviar al menos un estado' }),
  mensaje: Joi.string().trim().max(500).optional().allow(''),
  motivo: Joi.string().trim().max(500).optional().allow('')
}).options({ stripUnknown: true })
