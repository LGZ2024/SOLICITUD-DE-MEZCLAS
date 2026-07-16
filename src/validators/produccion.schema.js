import Joi from 'joi'

export const descargarExcelSchema = Joi.object({
  datos: Joi.array().items(
    Joi.object({
      id_solicitud: Joi.any(),
      usuario: Joi.any(),
      fechaSolicitud: Joi.any(),
      fechaEntrega: Joi.any(),
      empresa: Joi.any(),
      rancho: Joi.any(),
      temporada: Joi.any(),
      folio: Joi.any(),
      centroCoste: Joi.any(),
      variedad: Joi.any()
    })
  ).optional()
}).options({ stripUnknown: true })

export const descargarSolicitudSchema = Joi.object({
  id_solicitud: Joi.any(),
  folio: Joi.any(),
  solicita: Joi.any(),
  fecha_solicitud: Joi.any(),
  tipo_aplicacion: Joi.any(),
  aplicacion: Joi.any(),
  fecha_aplicacion: Joi.any(),
  rancho_destino: Joi.any(),
  centro_coste: Joi.any(),
  variedad: Joi.any(),
  empresa: Joi.any(),
  temporada: Joi.any(),
  cantidad: Joi.any(),
  presentacion: Joi.any(),
  metodo_aplicacion: Joi.any(),
  descripcion: Joi.any(),
  intervalo: Joi.any()
}).options({ stripUnknown: true })

const reporteItemSchema = Joi.object({
  id_solicitud: Joi.any(),
  id: Joi.any(),
  folio: Joi.any(),
  usuario: Joi.any(),
  fechaSolicitud: Joi.any(),
  fechaEntrega: Joi.any(),
  rancho: Joi.any(),
  ranchoDestino: Joi.any(),
  centroCoste: Joi.any(),
  centro_coste: Joi.any(),
  variedad: Joi.any(),
  empresa: Joi.any(),
  temporada: Joi.any(),
  descripcion: Joi.any()
})

export const descargarReporteSchema = Joi.alternatives().try(
  Joi.array().items(reporteItemSchema),
  Joi.object({
    datos: Joi.array().items(reporteItemSchema).required()
  }).options({ stripUnknown: true })
)

export const descargarReporteV2Schema = Joi.alternatives().try(
  Joi.array().items(reporteItemSchema),
  Joi.object({
    datos: Joi.array().items(reporteItemSchema).required()
  }).options({ stripUnknown: true })
)
