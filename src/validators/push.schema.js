import Joi from 'joi'

const endpointSchema = Joi.string().uri().required()
  .messages({ 'any.required': 'El endpoint es requerido', 'string.uri': 'El endpoint debe ser una URL válida' })

export const subscribeSchema = Joi.object({
  endpoint: endpointSchema,
  keys: Joi.object({
    p256dh: Joi.string().required()
      .messages({ 'any.required': 'La clave p256dh es requerida' }),
    auth: Joi.string().required()
      .messages({ 'any.required': 'La clave auth es requerida' })
  }).required().messages({ 'any.required': 'El objeto keys es requerido' })
}).options({ stripUnknown: true })

export const unsubscribeSchema = Joi.object({
  endpoint: endpointSchema
}).options({ stripUnknown: true })

export const validateSubscriptionSchema = Joi.object({
  endpoint: endpointSchema
}).options({ stripUnknown: true })
