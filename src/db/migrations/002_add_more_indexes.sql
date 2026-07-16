-- Migration 002: Additional indexes for query performance
-- Run manually: mysql -u <user> -p <database> < 002_add_more_indexes.sql
-- MySQL 8+: CREATE INDEX with ALGORITHM=INPLACE LOCK=NONE is non-blocking

-- solicitudes: columnas de filtrado frecuente en queries
CREATE INDEX idx_solicitudes_confirmacion ON solicitudes(confirmacion) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX idx_solicitudes_fechaProgramada ON solicitudes(fechaProgramadaValidacion) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX idx_solicitudes_idUsuarioValida ON solicitudes(idUsuarioValida) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX idx_solicitudes_idAlmacen ON solicitudes(idAlmacen) ALGORITHM=INPLACE LOCK=NONE;

-- usuarios: búsquedas por email + rol, y por status
CREATE INDEX idx_usuarios_email_rol ON usuarios(email, rol) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX idx_usuarios_status ON usuarios(status) ALGORITHM=INPLACE LOCK=NONE;

-- almacenes_usuarios: FK lookups para notificaciones
CREATE INDEX idx_almacenes_usuarios_id_almacen ON almacenes_usuarios(id_almacen) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX idx_almacenes_usuarios_id_usuario ON almacenes_usuarios(id_usuario) ALGORITHM=INPLACE LOCK=NONE;

-- solicitantes_almacenes: FK lookups en validación
CREATE INDEX idx_solicitantes_almacenes_id_usuario ON solicitantes_almacenes(id_usuario) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX idx_solicitantes_almacenes_id_almacen ON solicitantes_almacenes(id_almacen) ALGORITHM=INPLACE LOCK=NONE;
