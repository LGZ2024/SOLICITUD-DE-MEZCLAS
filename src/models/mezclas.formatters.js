export function formatMezclaStatus (m) {
  return {
    id: m.id,
    usuario: m.usuario?.nombre || 'Usuario no encontrado',
    idUsuarioSolicita: m.idUsuarioSolicita,
    fechaSolicitud: m.fechaSolicitud,
    fechaAplicacion: m.fechaAplicacion,
    ranchoDestino: m.ranchoDestino,
    notaMezcla: m.notaMezcla,
    empresa: m.empresa,
    centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',
    variedad: m.variedad,
    FolioReceta: m.folio,
    temporada: m.temporada,
    cantidad: m.cantidad,
    prensetacion: m.presentacion,
    metodoAplicacion: m.metodoAplicacion,
    tipoAplicacion: m.tipo_aplicacion,
    aplicacion: m.aplicacione,
    imagenEntrega: m.imagenEntrega,
    descripcion: m.descripcion,
    fechaEntrega: m.fechaEntrega,
    status: m.status,
    intervalo: m.intervalo,
    convencional: m.convencional,
    fechaProgramadaValidacion: m.fechaProgramadaValidacion,
    ...(m.status === 'Cancelada' && { motivoCancelacion: m.motivoCancelacion })
  }
}

export function formatMezclaId (m) {
  return {
    id: m.id,
    Solicita: m.usuario?.nombre || 'Usuario no encontrado',
    fechaSolicitud: m.fechaSolicitud,
    ranchoDestino: m.ranchoDestino,
    empresa: m.empresa,
    centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',
    variedad: m.variedad,
    FolioReceta: m.folio,
    temporada: m.temporada,
    cantidad: m.cantidad,
    prensetacion: m.presentacion,
    metodoAplicacion: m.metodoAplicacion,
    imagen: m.imagenEntrega,
    descripcion: m.descripcion,
    status: m.status
  }
}

export function formatMezclaOne (solicitud) {
  return {
    id: solicitud.id,
    Solicita: solicitud.usuario?.nombre || 'Usuario no encontrado',
    fechaSolicitud: solicitud.fechaSolicitud,
    ranchoDestino: solicitud.ranchoDestino,
    empresa: solicitud.empresa,
    centroCoste: solicitud.centrocoste?.centroCoste || 'Centro no encontrado',
    variedad: solicitud.variedad,
    FolioReceta: solicitud.folio,
    temporada: solicitud.temporada,
    cantidad: solicitud.cantidad,
    prensetacion: solicitud.presentacion,
    metodoAplicacion: solicitud.metodoAplicacion,
    descripcion: solicitud.descripcion,
    respuestaSolicitud: solicitud.respuestaSolicitud,
    respuestaMezclador: solicitud.respuestaMezclador
  }
}

export function formatMezcla (m, extra = {}) {
  return {
    id: m.id,
    Solicita: m.usuario?.nombre || 'Usuario no encontrado',
    fechaSolicitud: m.fechaSolicitud,
    fechaAplicacion: m.fechaAplicacion,
    ranchoDestino: m.ranchoDestino,
    notaMezcla: m.notaMezcla,
    empresa: m.empresa,
    centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',
    variedad: m.variedad,
    FolioReceta: m.folio,
    temporada: m.temporada,
    cantidad: m.cantidad,
    prensetacion: m.presentacion,
    metodoAplicacion: m.metodoAplicacion,
    tipoAplicacion: m.tipo_aplicacion?.nombre || 'Tipo no encontrado',
    aplicacion: m.aplicacione?.aplicacion || 'Aplicacion no encontrada',
    imagenEntrega: m.imagenEntrega,
    descripcion: m.descripcion,
    fechaEntrega: m.fechaEntrega,
    status: m.status,
    ...extra
  }
}
