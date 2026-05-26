import '../src/config/env.mjs'
import db from '../src/db/db.js'

try {
  console.log('Creando tabla usuarios_permisos...')
  await db.query(`
    CREATE TABLE IF NOT EXISTS usuarios_permisos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      id_usuario INT NOT NULL,
      id_rancho INT NOT NULL,
      cultivo VARCHAR(50) NOT NULL,
      UNIQUE KEY uk_usuario_rancho_cultivo (id_usuario, id_rancho, cultivo),
      FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE,
      FOREIGN KEY (id_rancho) REFERENCES ranchos(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `)

  console.log('Poblando desde usuarios_ranchos + usuarios.variedad...')
  const [r] = await db.query(`
    INSERT IGNORE INTO usuarios_permisos (id_usuario, id_rancho, cultivo)
    SELECT DISTINCT ur.id_usuario, ur.id_rancho,
      CASE
        WHEN u.variedad IS NULL OR u.variedad = '' OR u.variedad = 'General' THEN 'General'
        ELSE u.variedad
      END
    FROM usuarios_ranchos ur
    JOIN usuarios u ON u.id = ur.id_usuario
  `)
  console.log('Filas insertadas en usuarios_permisos:', r.affectedRows)

  const [c] = await db.query('SELECT COUNT(*) as cnt FROM usuarios_permisos')
  console.log('Total en usuarios_permisos:', c[0].cnt)
} catch (e) {
  console.error('Error:', e.message)
}
process.exit(0)
