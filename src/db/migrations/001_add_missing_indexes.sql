-- Migration 001: Add missing indexes on foreign key columns
-- In MySQL 8+, CREATE INDEX with ALGORITHM=INPLACE, LOCK=NONE is non-blocking

-- solicitudes table: FK columns used in every JOIN
CREATE INDEX idx_solicitudes_idCentroCoste ON solicitudes(idCentroCoste) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX idx_solicitudes_idUsuarioMezcla ON solicitudes(idUsuarioMezcla) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX idx_solicitudes_idUsuarioValida ON solicitudes(idUsuarioValida) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX idx_solicitudes_idTipoAplicacion ON solicitudes(idTipoAplicacion) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX idx_solicitudes_idAplicacion ON solicitudes(idAplicacion) ALGORITHM=INPLACE LOCK=NONE;

-- historial_equipo table: FK used in views
CREATE INDEX idx_historial_equipo_id_equipo ON historial_equipo(id_equipo) ALGORITHM=INPLACE LOCK=NONE;
