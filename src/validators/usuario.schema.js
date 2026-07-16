import Joi from 'joi'

export const createUsuarioSchema = Joi.object({
  usuario: Joi.string().trim().min(3).max(255).required().messages({
    'string.min': 'El nombre de usuario debe tener al menos {#limit} caracteres',
    'string.max': 'El nombre de usuario no debe exceder {#limit} caracteres',
    'any.required': 'El nombre de usuario es requerido'
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'El correo electrónico no es válido',
    'any.required': 'El correo electrónico es requerido'
  }),
  nombre: Joi.string().trim().min(2).max(50).required().messages({
    'string.min': 'El nombre debe tener al menos {#limit} caracteres',
    'string.max': 'El nombre no debe exceder {#limit} caracteres',
    'any.required': 'El nombre es requerido'
  }),
  password: Joi.string().min(8).max(250).required().messages({
    'string.min': 'La contraseña debe tener al menos {#limit} caracteres',
    'string.max': 'La contraseña no debe exceder {#limit} caracteres',
    'any.required': 'La contraseña es requerida'
  }),
  rol: Joi.string().trim().required().messages({
    'any.required': 'El rol es requerido'
  }),
  empresa: Joi.string().trim().required().messages({
    'any.required': 'La empresa es requerida'
  }),
  ranchos: Joi.string().trim().allow('').optional(),
  variedad: Joi.string().trim().allow('', null).optional()
})

export const loginSchema = Joi.object({
  user: Joi.string().trim().required().messages({
    'any.required': 'El usuario es requerido'
  }),
  password: Joi.string().required().messages({
    'any.required': 'La contraseña es requerida'
  })
})

export const updateUsuarioSchema = Joi.object({
  nombre: Joi.string().trim().min(2).max(50).optional(),
  email: Joi.string().email().optional().messages({
    'string.email': 'El correo electrónico no es válido'
  }),
  empresa: Joi.string().trim().optional()
}).min(1).messages({
  'object.min': 'Debe enviar al menos un campo para actualizar'
})

export const changePasswordSchema = Joi.object({
  contrasenaRes: Joi.string().min(8).max(250).required().messages({
    'string.min': 'La contraseña debe tener al menos {#limit} caracteres',
    'string.max': 'La contraseña no debe exceder {#limit} caracteres',
    'any.required': 'La contraseña es requerida'
  }),
  contrasenaRepRes: Joi.string().valid(Joi.ref('contrasenaRes')).required().messages({
    'any.only': 'Las contraseñas no coinciden',
    'any.required': 'La confirmación de contraseña es requerida'
  })
})

export const setupPasswordSchema = Joi.object({
  token: Joi.string().required().messages({
    'any.required': 'El token es requerido'
  }),
  password: Joi.string().min(8).max(250).required().messages({
    'string.min': 'La contraseña debe tener al menos {#limit} caracteres',
    'string.max': 'La contraseña no debe exceder {#limit} caracteres',
    'any.required': 'La contraseña es requerida'
  })
})
