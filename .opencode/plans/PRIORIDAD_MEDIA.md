# Prioridad Media — Plan de Implementación

## Estructura

Cada hallazgo tiene:
- **Archivos a modificar**
- **Cambios exactos** (qué tocar y cómo)
- **Verificación**: `node --check` + `npm run lint`

Después de cada grupo se ejecuta `npm run lint` y `node --check` para no acumular errores.

---

## 🚀 Quick Wins (HW1–HW8) — <30 min c/u

### HW1 — `console.warn` → `logger.warn` en fallback CSRF

| Campo | Valor |
|-------|-------|
| Archivo | `src/server/server.mjs:248` |
| Cambio | `console.warn('CSRF token fallback usado:', err.message)` → `loggerWiston.warn('CSRF token fallback usado:', { error: err.message })` |
| Verificación | `node --check src/server/server.mjs` |

---

### HW2 — Reducir body parser 10mb → 1mb

| Campo | Valor |
|-------|-------|
| Archivo | `src/server/server.mjs:258-262` |
| Cambio | `limit: '10mb'` → `limit: '1mb'` en ambos `bodyParser.json()` y `bodyParser.urlencoded()` |
| Razón | 10mb innecesario para formularios típicos. Si se requiere más (ej. imágenes base64), se configura por ruta. |
| Verificación | `node --check src/server/server.mjs` |

---

### HW3 — Rechazar `origin: null` en CORS

| Campo | Valor |
|-------|-------|
| Archivo | `src/middlewares/cors.js:11` |
| Cambio | `if (!origin) return callback(null, true)` → `if (!origin) return callback(null, false)` |
| Razón | `origin: null` permite peticiones desde `file://` o Postman sin restricción |
| Verificación | `node --check src/middlewares/cors.js` |

---

### HW4 — `extended: false` en urlencoded parser

| Campo | Valor |
|-------|-------|
| Archivo | `src/server/server.mjs:261` |
| Cambio | `extended: true` → `extended: false` en `bodyParser.urlencoded()` |
| Razón | `extended: true` permite objetos anidados (qs library), innecesario para formularios simples. Reduce superficie de ataque. |
| Verificación | `node --check src/server/server.mjs` |

---

### HW5 — Fix `throw ValidationError(...)` sin `new`

| Campo | Valor |
|-------|-------|
| Archivos | `src/models/mezclas.models.js:1369`, `src/models/centro.models.js:185`, `src/models/centro.models.js:208` |
| Cambio | `throw ValidationError('...')` → `throw new ValidationError('...')` en los 3 lugares |
| Razón | Llamar a un constructor sin `new` funciona en V8 moderno pero es no-estándar y puede fallar en otros runtimes |
| Verificación | `node --check src/models/mezclas.models.js src/models/centro.models.js` |

---

### HW6 — Nodemailer `debug: true` solo en development

| Campo | Valor |
|-------|-------|
| Archivo | `src/config/smtp.js:22` |
| Cambio | `debug: true` → `debug: envs.MODE === 'development'` |
| Razón | `debug: true` imprime credenciales SMTP en producción |
| Verificación | `node --check src/config/smtp.js` |

---

### HW7 — Pool acquire 180s → 30s, `min: 0` → `min: 2`

| Campo | Valor |
|-------|-------|
| Archivo | `src/db/db.js:22-24` |
| Cambio | `min: 0` → `min: 2` (producción), `acquire: 180000` → `acquire: 30000` (30s) |
| Razón | `min: 0` causa recreación constante de conexiones bajo carga. 180s acquire timeout es excesivo. |
| Verificación | `node --check src/db/db.js` |

---

### HW8 — CentroController: early return si cultivos vacío

| Campo | Valor |
|-------|-------|
| Archivo | `src/controller/centro.controller.js:59-61` |
| Cambio | `if (cultivos.length === 0) { centroCoste = [] }` → `if (cultivos.length === 0) { return res.json([]) }` |
| Razón | Sin early return, la línea 63 ejecuta `cultivos.rancho` sobre `undefined` causando TypeError |
| Verificación | `node --check src/controller/centro.controller.js` |

---

## 🔧 Bajo Esfuerzo (BE1–BE9) — 0.5-1 día

### BE1 — Mover rate limiter ANTES del body parser

| Campo | Valor |
|-------|-------|
| Archivo | `src/server/server.mjs` |
| Cambio | Mover app.use(apiLimiter) (línea 266) ANTES de bodyParser (líneas 258-262). El body parser consume recursos; rate limiter debe rechazar temprano. |
| Razón | Evita procesar bodies grandes de peticiones que serán rate-limited |
| Orden final: | correlation → compression → nonce → helmet → permissions-policy → cookieParser → CSRF → validateJSON → cors → **apiLimiter (MOVED)** → bodyParser → routes |
| Verificación | `node --check src/server/server.mjs` |

---

### BE2 — Add `Cache-Control: 7d` a static assets

| Campo | Valor |
|-------|-------|
| Archivo | `src/server/server.mjs:311` |
| Cambio | `app.use(express.static(paths.public))` → `app.use(express.static(paths.public, { maxAge: '7d', immutable: true }))` |
| Razón | Los assets estáticos (CSS/JS/img) no cambian frecuentemente |
| Verificación | `node --check src/server/server.mjs` |

---

### BE3 — Token setup-password: 7d → 24h

| Campo | Valor |
|-------|-------|
| Archivo | `src/controller/usuario.controller.js:89` |
| Cambio | `{ expiresIn: '7d' }` → `{ expiresIn: '24h' }` |
| Razón | 7 días es demasiado para un token de setup; 24h es estándar |
| Verificación | `node --check src/controller/usuario.controller.js` |
| ⚠️ | También actualizar el texto en `src/config/smtp.js:168` de "7 días" a "24 horas" |

---

### BE4 — Status codes: 200 → 201 en creates (6 endpoints)

Se identificaron 14 endpoints POST que retornan 200 implícito (res.json) en vez de 201. Aplicar:

| Archivo | Línea | Cambio |
|---------|-------|--------|
| `src/controller/centro.controller.js` | 24 | `res.json(...)` → `res.status(201).json(...)` |
| `src/controller/catalogo_corporativo.controller.js` | 15, 46, 77, 108, 139, 160, 194 | `res.json(...)` → `res.status(201).json(...)` |
| `src/controller/almacen.controller.js` | 138 | `res.json(...)` → `res.status(201).json(...)` |
| `src/controller/empleados.controller.js` | 31 | `res.json(...)` → `res.status(201).json(...)` |
| `src/controller/equipos.controller.js` | 30 | `res.json(...)` → `res.status(201).json(...)` |
| `src/controller/unidad.controller.js` | 22 | `res.json(...)` → `res.status(201).json(...)` |
| `src/controller/usuario.controller.js` | 93 | `res.json(...)` → `res.status(201).json(...)` |
| `src/controller/productos.controller.js` | 24 | `res.status(200).json(...)` → `res.status(201).json(...)` |
| `src/controller/productosSolicitud.controller.js` | 75 | `res.json(...)` → `res.status(201).json(...)` |
| `src/controller/asignaciones.controller.js` | 23 | `res.json(...)` → `res.status(201).json(...)` |
| `src/controller/mezclas.controller.js` | 46 | `res.json(...)` → `res.status(201).json(...)` |

**Razón**: POST de creación debe retornar 201 Created según REST.

---

### BE5 — CORS: devolver mensaje de error en vez de `false`

| Campo | Valor |
|-------|-------|
| Archivo | `src/middlewares/cors.js:17` |
| Cambio | `return callback(null, false)` → `return callback(new Error('Origin no permitido por CORS'))` |
| Razón | `callback(null, false)` devuelve 500 sin mensaje claro al cliente |
| Verificación | `node --check src/middlewares/cors.js` |

---

### BE6 — Logger: usar `loggerConfig.levels` en vez de ternario hardcoded

| Campo | Valor |
|-------|-------|
| Archivo | `src/utils/logger.js:118` |
| Cambio | `level: envs.MODE === 'development' ? 'debug' : 'info'` → `level: loggerConfig.levels[envs.MODE] || 'info'` |
| Razón | Elimina el desajuste entre `loggerConfig.levels` (que define `production: 'warn'`) y el código que usa `'info'` |
| ⚠️ | Decidir si production debe ser `'warn'` (como dice config) o `'info'` (como está ahora). Sugiero mantener `'warn'` en producción y ajustar loggerConfig si es necesario. |
| Verificación | `node --check src/utils/logger.js` |

---

### BE7 — Scheduler: agregar timeout a `_isRunning` (30 min)

| Campo | Valor |
|-------|-------|
| Archivo | `src/services/scheduler.service.js:28-33` |
| Cambio | Envolver el bloque try/finally con un timeout que libere `_isRunning` después de 30 min si el proceso se cuelga |
| Implementación | Usar `AbortController` con `setTimeout` de 30 min que force el release de `_isRunning` |
| Verificación | `node --check src/services/scheduler.service.js` |

---

### BE8 — Rate limiter específico para uploads (10 req/min)

| Campo | Valor |
|-------|-------|
| Archivo | `src/routes/uploads.routes.js` |
| Cambio | Agregar rate limiter de 10 req/min a la ruta POST `/images` (las imágenes base64 pesan) |
| Implementación | `import { rateLimit } from 'express-rate-limit'` y crear `uploadLimiter` con `windowMs: 1*60*1000, max: 10` |
| Verificación | `node --check src/routes/uploads.routes.js` |

---

### BE9 — Error handler: unificar forma de respuesta

| Campo | Valor |
|-------|-------|
| Archivos | `src/middlewares/error500Middleware.js`, `src/middlewares/rateLimit.js` |
| Cambio | Unificar formato de error en ambos: `{ success: false, error: { code: string, message: string } }` |
| Detalle | Actualmente `CustomError` retorna `{ error, message, details, timestamp }` (error500:23-28). Rate limit retorna `{ error: 'Demasiadas...' }`. Sequelize retorna `{ error: 'VALIDATION_ERROR', message, details }`. El error 500 genérico retorna `{ error: 'INTERNAL_SERVER_ERROR', message, timestamp }`. |
| Propuesta | Todos los errores API deben retornar: `{ success: false, error: { code: 'ERROR_CODE', message: 'Human msg' } }` |
| ⚠️ | Verificar frontend no depende del formato actual (`error` como string vs objeto) |
| Verificación | `node --check` + revisar `public/app/` si referencia `response.error` como string |

---

## 🛠️ Mediano Esfuerzo (ME1–ME7) — 1-2 días

### ME1 — Migration 002: agregar 10 índices faltantes

| Campo | Valor |
|-------|-------|
| Archivo | `src/db/migrations/002_add_more_indexes.sql` |
| Índices a crear | - `idx_solicitudes_confirmacion` ON `solicitudes(confirmacion)`<br>- `idx_solicitudes_fechaProgramada` ON `solicitudes(fechaProgramadaValidacion)`<br>- `idx_solicitudes_idUsuarioValida` ON `solicitudes(id_usuario_valida)`<br>- `idx_solicitudes_idAlmacen` ON `solicitudes(id_almacen)`<br>- `idx_usuarios_email_rol` ON `usuarios(email, rol)` — índice compuesto<br>- `idx_usuarios_status` ON `usuarios(status)`<br>- `idx_almacenes_usuarios_id_almacen` ON `almacenes_usuarios(id_almacen)`<br>- `idx_almacenes_usuarios_id_usuario` ON `almacenes_usuarios(id_usuario)`<br>- `idx_solicitantes_almacenes_id_usuario` ON `solicitantes_almacenes(id_usuario)`<br>- `idx_solicitantes_almacenes_id_almacen` ON `solicitantes_almacenes(id_almacen)` |
| Formato | Usar `ALTER TABLE ... ADD INDEX ... ALGORITHM=INPLACE LOCK=NONE` |
| ⚠️ | Verificar que cada índice no exista antes de crear |
| Verificación | Ejecutar contra DB de desarrollo |

---

### ME2 — Duplicar query `getOneId` en scheduler → reusar variable

| Campo | Valor |
|-------|-------|
| Archivo | `src/services/scheduler.service.js:138,158` |
| Cambio | La query `UsuarioModel.getOneId({ id: idUsuarioSolicita })` se hace 2 veces (línea 138 y 158). Guardar resultado en variable y reusar. |
| Razón | Reduce query duplicada a la DB |
| Verificación | `node --check src/services/scheduler.service.js` |

---

### ME3 — Scheduler: batch de 10 en vez de 50 paralelos + concurrency limit

| Campo | Valor |
|-------|-------|
| Archivo | `src/services/scheduler.service.js:101,107-114` |
| Cambio | 1. Reducir `limit: 50` → `limit: 10`<br>2. Reemplazar `Promise.allSettled(promises)` con un `p-limit` o `Promise.mapSeries` para limitar concurrencia a 3 |
| Razón | 50 promesas paralelas saturan DB. Batch de 10 con concurrencia 3 es más seguro. |
| ⚠️ | Si `p-limit` no está en package.json, usar implementación manual con `async pool` |
| Verificación | `node --check src/services/scheduler.service.js` |

---

### ME4 — Agregar validación Joi a endpoints sin cubrir

| Campo | Valor |
|-------|-------|
| Hallazgo | Varias rutas POST/PUT/PATCH no tienen validación de schema Joi (solo authenticate) |
| Rutas candidatas | Verificar `src/routes/` para encontrar rutas sin middleware de validación |
| Implementación | Por cada endpoint: 1. Crear schema en `src/validators/` si no existe. 2. Agregar `validate(schema)` middleware antes del controller. 3. Seguir patrón de `usuario.schema.js`. |
| Priorizar | POST/PUT/PATCH antes que GET |
| ⚠️ | No romper endpoints existentes — validar campos requeridos vs opcionales |
| Verificación | `node --check` + pruebas manuales |

---

### ME5 — Granular includes: crear `includeWithUserAndCentro()`

| Campo | Valor |
|-------|-------|
| Archivos | `src/models/mezclas.includes.js` |
| Cambio | Agregar factory `includeWithUserAndCentro()` que solo incluya usuario y centro (sin tipo_aplicacion, productos, etc.) |
| Razón | `includeFull()` trae 5+ joins. Para queries que solo necesitan usuario+centro, se evitan joins innecesarios. |
| Verificación | `node --check src/models/mezclas.includes.js` |

---

### ME6 — Fix `findAll({where:{id}})` → `findByPk` en 3 métodos

| Campo | Valor |
|-------|-------|
| Nota | El scan no encontró `findAll({where:{id}})` con PK directa. Pero se verificarán manualmente: `src/models/almacen.models.js`, `src/models/centro.models.js`, `src/models/unidad.models.js` |
| Cambio | Si se encuentra `Model.findAll({ where: { id: someId } })` usando columna PK `id`, reemplazar con `Model.findByPk(someId)` |
| Razón | `findByPk` es semánticamente correcto y más eficiente |
| Verificación | `node --check` |

---

### ME7 — Remove read-only SELECTs de transacciones

| Campo | Valor |
|-------|-------|
| Archivos | `src/models/*.models.js` |
| Cambio | Si un método solo hace SELECTs (no writes), debe usar `DbHelper.executeQuery` en vez de `DbHelper.withTransaction` |
| Buscar | Patrón: `DbHelper.withTransaction(async (t) => { await Model.findAll(...) })` sin updates/creates |
| ⚠️ | No cambiar si hay reads+write en el mismo método |
| Verificación | `node --check` |

---

## 🏗️ Refactors Mayores (RM1–RM6) — 2-5 días

### RM1 — Extraer templates de email de `smtp.js` → `src/emails/templates/`

| Archivos | `src/config/smtp.js` (actual), crear `src/emails/templates/` |
|----------|-------------------------------------------------------------|
| Cambio | 1. Crear `src/emails/templates/` con un archivo por tipo: `status.template.js`, `usuario.template.js`, etc.<br>2. Cada template exporta `{ from, subject, html({nombre, solicitudId, data, ...}) }`<br>3. `smtp.js` importa los templates y los llama por tipo<br>4. `smtp.js` se mantiene como orquestador (transporter + sendMail + routing por tipo) |
| Razón | `smtp.js` tiene 632 líneas con 10 templates inline. Extraerlos mejora mantenibilidad y testabilidad. |
| Verificación | `node --check` + probar envío en desarrollo con `DEV_EMAIL` |

---

### RM2 — Unificar `DbHelper` con `transactionUtils` (integrar retry + circuit breaker)

| Archivos | `src/utils/dbHelper.js`, `src/utils/transactionUtils.js` |
|----------|----------------------------------------------------------|
| Cambio | 1. Centralizar toda la lógica de transacciones en `src/utils/transactionUtils.js`<br>2. Migrar `DbHelper.executeQuery` y `DbHelper.withTransaction` a `transactionUtils` con los mismos nombres de exportación para mantener compatibilidad<br>3. Integrar `retryOperation.js` como wrapper opcional<br>4. `DbHelper` pasa a ser un re-export (wrapper delgado) |
| Razón | Dos implementaciones de transacciones paralelas es fuente de bugs y divergencia |
| Verificación | `node --check` + revisar que todos los `import { DbHelper }` funcionen |

---

### RM3 — Extraer orquestación de notificaciones del controller a servicios

| Archivos | `src/controller/mezclas.controller.js` |
|----------|----------------------------------------|
| Cambio | En `cancelar()`, `mezclaConfirmar()`, `cerrarSolicitud()`, `validacion()` hay lógica de notificaciones post-model. Extraer a `src/services/notification-orchestrator.service.js` |
| Razón | Controllers deben ser delgados. La orquestación de notificaciones (a quién, cómo, cuándo) es responsabilidad del servicio. |
| Verificación | `node --check` + probar flujo de validación/confirmación/cancelación |

---

### RM4 — Centralizar reglas de negocio hardcodeadas (ranchos, empresas) en DB

| Archivos | `src/services/scheduler.service.js:136` y otros |
|----------|-------------------------------------------------|
| Cambio | `if (solicitud.ranchoDestino === 'Atemajac' || solicitud.ranchoDestino === 'Seccion 7 Fresas')` → mover esta lógica a la DB (ej. columna `validacion_automatica` en ranchos o tabla de reglas) |
| Razón | Reglas de negocio hardcodeadas requieren deploy para cambiar |
| ⚠️ | Puede requerir migration SQL + schema + consulta lookup |
| Verificación | `node --check` + pruebas de scheduler en desarrollo |

---

### RM5 — DI consistente: inyectar dependencias en todos los controllers via constructor

| Archivos | Todos los `src/controller/*.js` |
|----------|----------------------------------|
| Cambio | Verificar que todos los controllers usen inyección de dependencias via constructor (patrón existente en `mezclas.controller.js`). Algunos controllers usan `new Model()` directo dentro del constructor o métodos. |
| Razón | Consistencia + testabilidad |
| Verificación | `node --check` |

---

### RM6 — Eliminar try/catch redundantes (el asyncHandler + errorHandler ya capturan)

| Archivos | `src/models/*.models.js`, `src/controller/*.js` |
|----------|-------------------------------------------------|
| Cambio | Buscar y eliminar try/catch que solo hacen `logger.error + throw` o `logger.error + res.status(500).json(...)` — el `asyncHandler` + `errorHandler` global ya capturan y registran errores. |
| Razón | Código muerto (dead code) que añade ruido |
| ⚠️ | No eliminar try/catch que tengan lógica de negocio o rollback |
| Verificación | `node --check` + revisar logs que sigan registrando errores |

---

## 🗃️ Grandes Refactors (GR1–GR5) — 5+ días

### GR1 — Dividir `mezclas.models.js` en módulos: crud, queries, workflow

| Archivos | `src/models/mezclas.models.js` (2993 líneas) |
|----------|---------------------------------------------|
| Estructura propuesta | `src/models/mezclas/`<br>├── `index.js` — re-export / namespace<br>├── `crud.js` — `create`, `update`, `delete`<br>├── `queries.js` — `obtenerTablaMezclas*`, `getOneId`<br>└── `workflow.js` — `cancelar`, `validacion`, `mezclaConfirmar`, `cerrarSolicitud` |
| Razón | 33% de la app en un solo archivo. División lógica reduce complejidad. |
| ⚠️ | No cambiar nombres de métodos ni firmas. Los `import { MezclaModel }` deben seguir funcionando. |
| Verificación | `node --check` + probar cada flujo de negocio |

---

### GR2 — Frontend: `defer` en scripts, bundle vendor libs, preload CSS

| Archivos | `src/views/`, `public/` |
|----------|--------------------------|
| Cambio | 1. Agregar `defer` a todos los `<script src="...">` en plantillas EJS<br>2. Mover vendor libs (jQuery, Bootstrap, etc.) a bundle separado con webpack<br>3. Agregar `<link rel="preload">` para CSS crítico |
| Razón | Performance: render blocking scripts + múltiples requests individuales |
| ⚠️ | Verificar dependencias de ejecución síncrona entre scripts |
| Verificación | Lighthouse audit |

---

### GR3 — REST cleanup: `POST /quitar` → `DELETE /:id`, `PUT` → `PATCH` en parciales

| Archivos | `src/routes/`, `src/controller/` |
|----------|----------------------------------|
| Hallazgo | Varios endpoints usan POST para acciones destructivas o PUT para actualizaciones parciales |
| Cambio | Por cada ruta: actualizar método HTTP + ruta + frontend que llama a esa ruta |
| ⚠️ | **CRÍTICO**: Actualizar TODOS los llamados frontend (`fetch`, `$.ajax`) en `public/` |
| Verificación | Recorrer cada pantalla afectada manualmente |

---

### GR4 — Swagger: documentar rutas vía JSDoc

| Archivos | `src/routes/*.js`, `src/utils/swagger.js` |
|----------|--------------------------------------------|
| Cambio | Agregar comentarios JSDoc a cada ruta con `@openapi` o similar (según librería que se use) |
| Razón | Solo disponible en development pero actualmente vacío |
| Verificación | Navegar a `/api-docs` en development y ver endpoints documentados |

---

### GR5 — Correlation ID: propagar a todos los métodos que crean logContext propio

| Archivos | `src/models/*.models.js` y `src/services/*.js` |
|----------|-------------------------------------------------|
| Hallazgo | Varios métodos crean su propio `logContext` sin correlationId (ej. `src/models/mezclas.models.js` múltiples métodos) |
| Cambio | Asegurar que todo `logContext` incluya `correlationId` desde el request o genere uno |
| Verificación | Revisar logs tengan correlationId consistente en cada operación |

---

## Resumen de esfuerzo

| Grupo | Items | Esfuerzo estimado |
|-------|-------|-------------------|
| Quick Wins (HW) | 8 | < 4 horas |
| Bajo Esfuerzo (BE) | 9 | 0.5-1 día |
| Mediano (ME) | 7 | 1-2 días |
| Refactors Mayores (RM) | 6 | 2-5 días |
| Grandes Refactors (GR) | 5 | 5+ días |
| **Total** | **35** | **~15-25 días hábiles** |

## Dependencias

- **BE9** depende de verificar frontend (puede bloquear si hay contratos API rotos)
- **ME1** (índices) puede ejecutarse en paralelo con cualquier otro grupo
- **RM1 + RM2 + RM3** comparten archivos base — hacerlos secuencialmente en ese orden
- **GR3** (REST cleanup) debe hacerse después de BE4 (status codes) por los mismos archivos
- **GR1** debe hacerse al final o congelar cambios en mezclas.models.js durante el proceso
