-- Migración: Poblar usuarios_ranchos desde usuarios.ranchos (string separado por comas)
-- Fecha: 2026-05-22
-- Descripción: Copia los ranchos existentes del campo STRING a la nueva tabla intermedia

INSERT IGNORE INTO usuarios_ranchos (id_usuario, id_rancho)
SELECT DISTINCT u.id, r.id
FROM usuarios u
JOIN ranchos r ON FIND_IN_SET(r.rancho, u.ranchos) > 0
WHERE u.ranchos IS NOT NULL AND u.ranchos != '';

-- Verificar resultado
SELECT
  COUNT(*) AS total_asignaciones
FROM usuarios_ranchos;
