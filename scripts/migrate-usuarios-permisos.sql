-- Migración: Crear tabla usuarios_permisos
-- Fecha: 2026-05-22
-- Descripción: Tabla de permisos usuario-rancho-cultivo (cultivo como VARCHAR directo)

CREATE TABLE IF NOT EXISTS usuarios_permisos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  id_rancho INT NOT NULL,
  cultivo VARCHAR(50) NOT NULL,
  UNIQUE KEY uk_usuario_rancho_cultivo (id_usuario, id_rancho, cultivo),
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (id_rancho) REFERENCES ranchos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Poblar desde usuarios_ranchos + usuarios.variedad
INSERT IGNORE INTO usuarios_permisos (id_usuario, id_rancho, cultivo)
SELECT DISTINCT ur.id_usuario, ur.id_rancho,
  CASE
    WHEN u.variedad IS NULL OR u.variedad = '' OR u.variedad = 'General' THEN 'General'
    ELSE u.variedad
  END
FROM usuarios_ranchos ur
JOIN usuarios u ON u.id = ur.id_usuario;

-- Verificar resultado
SELECT COUNT(*) AS total_permisos FROM usuarios_permisos;
