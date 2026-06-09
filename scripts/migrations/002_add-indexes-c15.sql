-- C15: Índices faltantes críticos (Auditoría Fase 1)
-- Usa INFORMATION_SCHEMA para compatibilidad MySQL (no soporta IF NOT EXISTS en CREATE INDEX)

SET @dbname = DATABASE();

SET @table = 'solicitudes';
SET @index = 'idx_solicitudes_status';
SET @columns = 'status';
SET @stmt = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @table AND INDEX_NAME = @index) > 0, 'SELECT 1', CONCAT('CREATE INDEX ', @index, ' ON ', @table, ' (', @columns, ')')));
PREPARE stmt FROM @stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @table = 'solicitudes';
SET @index = 'idx_solicitudes_empresa';
SET @columns = 'empresa';
SET @stmt = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @table AND INDEX_NAME = @index) > 0, 'SELECT 1', CONCAT('CREATE INDEX ', @index, ' ON ', @table, ' (', @columns, ')')));
PREPARE stmt FROM @stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @table = 'solicitudes';
SET @index = 'idx_solicitudes_idUsuarioSolicita';
SET @columns = 'idUsuarioSolicita';
SET @stmt = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @table AND INDEX_NAME = @index) > 0, 'SELECT 1', CONCAT('CREATE INDEX ', @index, ' ON ', @table, ' (', @columns, ')')));
PREPARE stmt FROM @stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @table = 'solicitudes';
SET @index = 'idx_solicitudes_ranchoDestino';
SET @columns = 'ranchoDestino';
SET @stmt = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @table AND INDEX_NAME = @index) > 0, 'SELECT 1', CONCAT('CREATE INDEX ', @index, ' ON ', @table, ' (', @columns, ')')));
PREPARE stmt FROM @stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @table = 'solicitudes';
SET @index = 'idx_solicitudes_empresa_status';
SET @columns = 'empresa, status';
SET @stmt = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @table AND INDEX_NAME = @index) > 0, 'SELECT 1', CONCAT('CREATE INDEX ', @index, ' ON ', @table, ' (', @columns, ')')));
PREPARE stmt FROM @stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @table = 'solicitud_receta';
SET @index = 'idx_solicitud_receta_id_solicitud';
SET @columns = 'id_solicitud';
SET @stmt = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @table AND INDEX_NAME = @index) > 0, 'SELECT 1', CONCAT('CREATE INDEX ', @index, ' ON ', @table, ' (', @columns, ')')));
PREPARE stmt FROM @stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @table = 'centrocoste';
SET @index = 'idx_centrocoste_rancho';
SET @columns = 'rancho';
SET @stmt = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @table AND INDEX_NAME = @index) > 0, 'SELECT 1', CONCAT('CREATE INDEX ', @index, ' ON ', @table, ' (', @columns, ')')));
PREPARE stmt FROM @stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @table = 'almacenes_usuarios';
SET @index = 'idx_almacenes_usuarios_id_almacen';
SET @columns = 'id_almacen';
SET @stmt = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @table AND INDEX_NAME = @index) > 0, 'SELECT 1', CONCAT('CREATE INDEX ', @index, ' ON ', @table, ' (', @columns, ')')));
PREPARE stmt FROM @stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @table = 'solicitantes_almacenes';
SET @index = 'idx_solicitantes_almacenes_id_usuario';
SET @columns = 'id_usuario';
SET @stmt = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @table AND INDEX_NAME = @index) > 0, 'SELECT 1', CONCAT('CREATE INDEX ', @index, ' ON ', @table, ' (', @columns, ')')));
PREPARE stmt FROM @stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;
