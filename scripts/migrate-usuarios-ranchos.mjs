import '../src/config/env.mjs'
import db from '../src/db/db.js'

try {
  const [r] = await db.query(
    `INSERT IGNORE INTO usuarios_ranchos (id_usuario, id_rancho)
     SELECT DISTINCT u.id, r.id
     FROM usuarios u
     JOIN ranchos r ON FIND_IN_SET(r.rancho, u.ranchos) > 0
     WHERE u.ranchos IS NOT NULL AND u.ranchos != ''`
  )
  console.log('Filas insertadas:', r.affectedRows)
  const [c] = await db.query('SELECT COUNT(*) as cnt FROM usuarios_ranchos')
  console.log('Total en usuarios_ranchos:', c[0].cnt)
} catch (e) {
  console.error('Error:', e.message)
}
process.exit(0)
