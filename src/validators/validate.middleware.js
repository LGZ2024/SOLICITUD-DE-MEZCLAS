import { ValidationError } from '../utils/CustomError.js'

export const validate = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source], {
    abortEarly: false,
    stripUnknown: true,
    allowUnknown: false
  })

  if (error) {
    const errors = error.details.map(d => ({
      field: d.path.join('.'),
      message: d.message
    }))
    return next(new ValidationError('Datos inválidos', { errors }))
  }

  req[source] = value
  next()
}
