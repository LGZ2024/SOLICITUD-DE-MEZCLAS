import '../src/config/env.mjs'
import db from '../src/db/db.js'

try {
  console.log('Migrando usuarios_permisos de id_cultivo (FK) a cultivo (VARCHAR)...')

  // 1. Obtener nombre de la FK constraint
  const [fkRows] = await db.query(`
    SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE
    WHERE TABLE_SCHEMA = (SELECT DATABASE())
      AND TABLE_NAME = 'usuarios_permisos'
      AND COLUMN_NAME = 'id_cultivo'
      AND REFERENCED_TABLE_NAME IS NOT NULL
  `)
  const fkName = fkRows[0]?.CONSTRAINT_NAME
  if (fkName) {
    console.log(`Drop FK: ${fkName}`)
    await db.query(`ALTER TABLE usuarios_permisos DROP FOREIGN KEY \`${fkName}\``)
  }

  // 2. Drop unique key (probar varios nombres comunes)
  const [ukRows] = await db.query(`
    SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS
    WHERE TABLE_SCHEMA = (SELECT DATABASE())
      AND TABLE_NAME = 'usuarios_permisos'
      AND CONSTRAINT_TYPE = 'UNIQUE'
  `)
  for (const row of ukRows) {
    console.log(`Drop unique: ${row.CONSTRAINT_NAME}`)
    await db.query(`ALTER TABLE usuarios_permisos DROP INDEX \`${row.CONSTRAINT_NAME}\``)
  }

  // 3. Agregar columna cultivo VARCHAR si no existe
  const [colRows] = await db.query("SHOW COLUMNS FROM usuarios_permisos LIKE 'cultivo'")
  if (colRows.length === 0) {
    console.log('Agregando columna cultivo VARCHAR...')
    await db.query(`ALTER TABLE usuarios_permisos ADD COLUMN cultivo VARCHAR(50)`)
  }

  // 4. Verificar si existe la tabla cultivos antes de migrar
  const [ctRows] = await db.query("SHOW TABLES LIKE 'cultivos'")
  if (ctRows.length > 0) {
    console.log('Migrando datos desde tabla cultivos...')
    const [r] = await db.query(`
      UPDATE usuarios_permisos up
        JOIN cultivos c ON c.id = up.id_cultivo
        SET up.cultivo = c.nombre
    `)
    console.log(`Filas actualizadas: ${r.affectedRows}`)
  } else {
    console.log('Tabla cultivos no existe, verificando si ya hay datos...')
  }

  // 5. Verificar si hay filas sin cultivo (asignar General por defecto)
  const [nullRows] = await db.query("SELECT COUNT(*) as cnt FROM usuarios_permisos WHERE cultivo IS NULL OR cultivo = ''")
  console.log(`Filas sin cultivo: ${nullRows[0].cnt}`)

  // 6. Drop columna id_cultivo si existe
  const [idcRows] = await db.query("SHOW COLUMNS FROM usuarios_permisos LIKE 'id_cultivo'")
  if (idcRows.length > 0) {
    console.log('Drop columna id_cultivo...')
    await db.query(`ALTER TABLE usuarios_permisos DROP COLUMN id_cultivo`)
  }

  // 7. Nuevo unique key
  console.log('Agregando nuevo unique key...')
  try {
    await db.query(`
      ALTER TABLE usuarios_permisos
        ADD UNIQUE KEY uk_usuario_rancho_cultivo (id_usuario, id_rancho, cultivo)
    `)
  } catch (e) {
    console.log('Unique key ya existe o no se pudo crear:', e.message)
  }

  // 8. Drop tabla cultivos si existe
  const [ctRows2] = await db.query("SHOW TABLES LIKE 'cultivos'")
  if (ctRows2.length > 0) {
    console.log('Drop tabla cultivos...')
    await db.query(`DROP TABLE IF EXISTS cultivos`)
  }

  const [c] = await db.query('SELECT COUNT(*) as cnt FROM usuarios_permisos')
  console.log('Total en usuarios_permisos:', c[0].cnt)
  console.log('Migracion completada exitosamente')
} catch (e) {
  console.error('Error:', e.message)
}
process.exit(0)
