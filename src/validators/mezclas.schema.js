import Joi from 'joi'

export const createMezclaSchema = Joi.object({
  tipo: Joi.string().valid('Mezcla', 'Fertilizantes').required().messages({
    'any.only': 'El tipo debe ser Mezcla o Fertilizantes',
    'any.required': 'El tipo es requerido'
  }),
  cantidad: Joi.when('tipo', {
    is: 'Mezcla',
    then: Joi.number().positive().required().messages({
      'number.base': 'La cantidad debe ser un número',
      'number.positive': 'La cantidad debe ser mayor a 0',
      'any.required': 'La cantidad es requerida para mezclas'
    }),
    otherwise: Joi.optional()
  }),
  centroCoste: Joi.number().integer().required().messages({
    'number.base': 'El centro de coste debe ser un número',
    'any.required': 'El centro de coste es requerido'
  }),
  empresaPertece: Joi.string().required().messages({
    'any.required': 'La empresa es requerida'
  }),
  folio: Joi.string().allow('').optional(),
  metodoAplicacion: Joi.when('tipo', {
    is: 'Mezcla',
    then: Joi.string().required().messages({
      'any.required': 'El método de aplicación es requerido para mezclas'
    }),
    otherwise: Joi.optional()
  }),
  presentacion: Joi.when('tipo', {
    is: 'Mezcla',
    then: Joi.string().required().messages({
      'any.required': 'La presentación es requerida para mezclas'
    }),
    otherwise: Joi.optional()
  }),
  rancho: Joi.string().required().messages({
    'any.required': 'El rancho es requerido'
  }),
  temporada: Joi.string().required().messages({
    'any.required': 'La temporada es requerida'
  }),
  variedad: Joi.string().required().messages({
    'any.required': 'La variedad es requerida'
  }),
  productos: Joi.array().min(1).required().messages({
    'array.min': 'Debe seleccionar al menos un producto',
    'any.required': 'Los productos son requeridos'
  }),
  idTipoAplicacion: Joi.number().integer().required().messages({
    'any.required': 'El tipo de aplicación es requerido'
  }),
  idAplicacion: Joi.number().integer().required().messages({
    'any.required': 'La aplicación es requerida'
  }),
  descripcion: Joi.string().allow('', null).optional(),
  convencional: Joi.boolean().optional().default(true),
  intervalo: Joi.string().allow('', null).optional().default('0'),
  porcentajes: Joi.string().allow('').optional()
})

export const registrarMezclaSchema = Joi.object({
  tipo: Joi.string().valid('Mezcla', 'Fertilizantes').required().messages({
    'any.only': 'El tipo debe ser Mezcla o Fertilizantes',
    'any.required': 'El tipo es requerido'
  }),
  cantidad: Joi.when('tipo', {
    is: 'Mezcla',
    then: Joi.number().positive().required(),
    otherwise: Joi.optional()
  }),
  centroCoste: Joi.number().integer().required(),
  empresaPertece: Joi.string().required(),
  folio: Joi.string().required(),
  metodoAplicacion: Joi.when('tipo', {
    is: 'Mezcla',
    then: Joi.string().required(),
    otherwise: Joi.optional()
  }),
  presentacion: Joi.when('tipo', {
    is: 'Mezcla',
    then: Joi.string().required(),
    otherwise: Joi.optional()
  }),
  rancho: Joi.string().required(),
  temporada: Joi.string().required(),
  variedad: Joi.string().required(),
  productos: Joi.array().min(1).required(),
  TipoAplicacion: Joi.string().required(),
  aplicacion: Joi.string().required(),
  fechaAplicacion: Joi.string().required().messages({
    'any.required': 'La fecha de aplicación es requerida'
  }),
  fechaEntrega: Joi.string().required().messages({
    'any.required': 'La fecha de entrega es requerida'
  }),
  fecha_de_solicitud: Joi.string().required().messages({
    'any.required': 'La fecha de solicitud es requerida'
  }),
  listaDeUsuarios: Joi.number().integer().required().messages({
    'any.required': 'El solicitante es requerido'
  }),
  descripcion: Joi.string().allow('', null).optional(),
  convencional: Joi.boolean().optional().default(true),
  intervalo: Joi.string().allow('', null).optional().default('0')
})

export const estadoProcesoSchema = Joi.object({
  status: Joi.string().valid('Pendiente', 'Proceso', 'Completado', 'Cancelado').required().messages({
    'any.only': 'Estado no válido',
    'any.required': 'El estado es requerido'
  }),
  observaciones: Joi.when('status', {
    is: Joi.valid('Cancelado', 'Completado'),
    then: Joi.string().required().messages({
      'any.required': 'Las observaciones son requeridas para este estado'
    }),
    otherwise: Joi.allow('', null).optional()
  }),
  tipo: Joi.string().optional(),
  productos: Joi.array().optional()
})

export const validarSolicitudSchema = Joi.object({
  idAlmacen: Joi.number().integer().positive().optional()
})

export const cancelarSolicitudSchema = Joi.object({
  motivo: Joi.string().min(1).max(100).required().messages({
    'string.min': 'El motivo de cancelación es requerido',
    'string.max': 'El motivo no debe exceder {#limit} caracteres',
    'any.required': 'El motivo de cancelación es requerido'
  })
})

export const confirmarMezclaSchema = Joi.object({
  comentarios: Joi.string().allow('', null).optional()
})

export const programarMezclaSchema = Joi.object({
  fechaProgramacion: Joi.string().optional(),
  fechaAplicacion: Joi.string().optional()
}).min(1).messages({
  'object.min': 'Debe enviar al menos una fecha para programar'
})

export const actualizarSolicitudSchema = Joi.object({
  descripcion: Joi.string().allow('', null).optional(),
  cantidad: Joi.string().allow('', null).optional(),
  presentacion: Joi.string().allow('').optional(),
  metodoAplicacion: Joi.string().allow('', null).optional(),
  folio: Joi.string().allow('').optional(),
  notaMezcla: Joi.string().allow('', null).optional(),
  observaciones: Joi.string().allow('', null).optional(),
  temporada: Joi.string().allow('').optional(),
  idTipoAplicacion: Joi.number().integer().optional(),
  idAplicacion: Joi.number().integer().optional(),
  convencional: Joi.boolean().optional(),
  intervalo: Joi.string().allow('').optional(),
  ranchoDestino: Joi.string().allow('').optional(),
  idCentroCoste: Joi.number().integer().optional(),
  variedad: Joi.string().allow('').optional()
}).min(1).messages({
  'object.min': 'Debe enviar al menos un campo para actualizar'
})

const itemValidacionSchema = Joi.object({
  id_solicitud: Joi.number().integer().positive().required().messages({
    'any.required': 'El id de solicitud es requerido'
  }),
  idAlmacen: Joi.number().integer().positive().optional()
})

export const batchValidacionSchema = Joi.array()
  .items(itemValidacionSchema)
  .min(1)
  .required()
  .messages({
    'array.min': 'Debe enviar al menos una solicitud',
    'any.required': 'El listado de solicitudes es requerido'
  })
