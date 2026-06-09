-- C15: Índices faltantes críticos (Auditoría Fase 1)
CREATE INDEX IF NOT EXISTS idx_solicitudes_status ON solicitudes(status);
CREATE INDEX IF NOT EXISTS idx_solicitudes_empresa ON solicitudes(empresa);
CREATE INDEX IF NOT EXISTS idx_solicitudes_idUsuarioSolicita ON solicitudes(idUsuarioSolicita);
CREATE INDEX IF NOT EXISTS idx_solicitudes_ranchoDestino ON solicitudes(ranchoDestino);
CREATE INDEX IF NOT EXISTS idx_solicitudes_empresa_status ON solicitudes(empresa, status);
CREATE INDEX IF NOT EXISTS idx_solicitud_receta_id_solicitud ON solicitud_receta(id_solicitud);
CREATE INDEX IF NOT EXISTS idx_centrocoste_rancho ON centrocoste(rancho);
CREATE INDEX IF NOT EXISTS idx_almacenes_usuarios_id_almacen ON almacenes_usuarios(id_almacen);
CREATE INDEX IF NOT EXISTS idx_solicitantes_almacenes_id_usuario ON solicitantes_almacenes(id_usuario);
