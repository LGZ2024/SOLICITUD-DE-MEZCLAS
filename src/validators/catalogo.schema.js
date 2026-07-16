import Joi from 'joi'

const statusField = Joi.string().valid('activo', 'inactivo').optional()

const nameField = (label, min = 3, max = 50) =>
  Joi.string().trim().min(min).max(max).required()
    .messages({ 'any.required': `El ${label} es requerido`, 'string.empty': `El ${label} no puede estar vacío` })

const optionalNameField = (label, min = 3, max = 50) =>
  Joi.string().trim().min(min).max(max).optional()

/* Empresa */
export const createEmpresaSchema = Joi.object({
  razon_social: nameField('nombre de la empresa', 3, 100),
  nombre_comercial: Joi.string().trim().min(3).max(100).required()
    .messages({ 'any.required': 'El nombre comercial es requerido' }),
  rfc: Joi.string().trim().min(12).max(13).required()
    .messages({ 'any.required': 'El RFC es requerido', 'string.min': 'El RFC debe tener al menos 12 caracteres', 'string.max': 'El RFC debe tener máximo 13 caracteres' }),
  status: statusField
}).options({ stripUnknown: true })

export const updateEmpresaSchema = Joi.object({
  razon_social: optionalNameField('nombre de la empresa', 3, 100),
  nombre_comercial: Joi.string().trim().min(3).max(100).optional(),
  rfc: Joi.string().trim().min(12).max(13).optional(),
  status: statusField
}).options({ stripUnknown: true }).min(1).messages({ 'object.min': 'Debe enviar al menos un campo para actualizar' })

/* Departamento */
export const createDepartamentoSchema = Joi.object({
  departamento: nameField('departamento'),
  status: statusField
}).options({ stripUnknown: true })

export const updateDepartamentoSchema = Joi.object({
  departamento: optionalNameField('departamento'),
  status: statusField
}).options({ stripUnknown: true }).min(1).messages({ 'object.min': 'Debe enviar al menos un campo para actualizar' })

/* Rol */
export const createRolSchema = Joi.object({
  rol: Joi.alternatives().try(
    Joi.string().trim().min(2).max(50),
    Joi.number()
  ).required().messages({ 'any.required': 'El rol es requerido' }),
  descripcion: Joi.string().trim().max(255).optional().allow(''),
  status: statusField
}).options({ stripUnknown: true })

export const updateRolSchema = Joi.object({
  rol: Joi.alternatives().try(
    Joi.string().trim().min(2).max(50),
    Joi.number()
  ).optional(),
  descripcion: Joi.string().trim().max(255).optional().allow(''),
  status: statusField
}).options({ stripUnknown: true }).min(1).messages({ 'object.min': 'Debe enviar al menos un campo para actualizar' })

/* Rancho */
export const createRanchoSchema = Joi.object({
  rancho: nameField('rancho'),
  status: statusField
}).options({ stripUnknown: true })

export const updateRanchoSchema = Joi.object({
  rancho: optionalNameField('rancho'),
  status: statusField
}).options({ stripUnknown: true }).min(1).messages({ 'object.min': 'Debe enviar al menos un campo para actualizar' })

/* Temporada */
export const createTemporadaSchema = Joi.object({
  temporada: nameField('temporada'),
  status: statusField
}).options({ stripUnknown: true })

export const updateTemporadaSchema = Joi.object({
  temporada: optionalNameField('temporada'),
  status: statusField
}).options({ stripUnknown: true }).min(1).messages({ 'object.min': 'Debe enviar al menos un campo para actualizar' })

/* Tipo Aplicación */
export const createTipoAplicacionSchema = Joi.object({
  tipo_aplicacion: nameField('tipo de aplicación'),
  status: statusField
}).options({ stripUnknown: true })

export const updateTipoAplicacionSchema = Joi.object({
  tipo_aplicacion: optionalNameField('tipo de aplicación'),
  status: statusField
}).options({ stripUnknown: true }).min(1).messages({ 'object.min': 'Debe enviar al menos un campo para actualizar' })

/* Aplicación */
export const createAplicacionSchema = Joi.object({
  aplicacion: nameField('aplicación'),
  id_tipo_aplicacion: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'El ID del tipo de aplicación es requerido' }),
  status: statusField
}).options({ stripUnknown: true })

export const updateAplicacionSchema = Joi.object({
  aplicacion: optionalNameField('aplicación'),
  id_tipo_aplicacion: Joi.number().integer().positive().optional(),
  status: statusField
}).options({ stripUnknown: true }).min(1).messages({ 'object.min': 'Debe enviar al menos un campo para actualizar' })
