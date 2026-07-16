# Grandes Refactors y Pendientes Finales

## Resumen de esfuerzo

| Grupo | Items | Esfuerzo | Riesgo |
|-------|-------|----------|--------|
| GR3 | 14 endpoints REST | 4-6 hrs | 🔴 Crítico |
| GR1 | Split mezclas.models.js | 3-4 hrs | 🔴 Alto |
| GR4 | Swagger docs | 2-3 hrs | 🟢 Bajo |
| GR5 | Correlation ID | 1-2 hrs | 🟢 Bajo |
| GR2 | Frontend bundling | 1-2 días | 🟡 Medio |
| RM6 F2/F3 | Try/catch en modelos | 2 hrs | 🟡 Medio |
| Cleanup | camelcase + paginationSchema | 15 min | 🟢 Bajo |

---

## GR3 — REST Cleanup (14 endpoints)

**Regla:** Cada cambio toca backend (ruta + controller) y frontend (fetch) en el mismo paso. Probar pantalla después de cada uno.

### Fase 1: POST → DELETE (4 endpoints)

| Paso | Ruta actual | Controller | Frontend |
|------|-------------|------------|----------|
| 3.1 | `POST /api/almacenes/quitar` → `DELETE /api/almacenes/asignacion/:idUsuario/:idAlmacen` | `almacenes.routes.js` + `almacen.controller.js` | `tablaAlmacenes.js:315` cambiar method `'DELETE'`, URL con params |
| 3.2 | `POST /api/almacenes/usuario/quitar` → `DELETE /api/almacenes/usuario/:idUsuario/:idAlmacen` | `almacenes.routes.js` + `almacen.controller.js` | `tablaAlmacenes.js:374` cambiar method `'DELETE'`, URL con params |
| 3.3 | `POST /api/usuarios-ranchos/quitar` → `DELETE /api/usuarios-ranchos/:idUsuario/:idRancho` | `usuario_ranchos.routes.js` + `usuario_rancho.controller.js` | `tablaRancho.js:281` cambiar method `'DELETE'`, URL con params |
| 3.4 | `POST /api/usuarios-permisos/quitar` → `DELETE /api/usuarios-permisos/:idUsuario/:idRancho/:cultivo` | `usuario_permisos.routes.js` + `usuario_permiso.controller.js` | `tablaPermisos.js:186` cambiar method `'DELETE'`, URL con params |

### Fase 2: PUT → PATCH (9 endpoints)

| Paso | Ruta actual | Controller | Frontend |
|------|-------------|------------|----------|
| 3.5 | `PUT /api/mezclas/cerrar/:idSolicitud` → `PATCH` | `mezclas.routes.js` | `cerrarMezcla.js:199` |
| 3.6 | `PUT /api/equipo/estado/:id` → `PATCH` | `equipos.routes.js` | `activos/main.js:1263,1304,1365` |
| 3.7 | `PUT /api/equipo/:id` (agregarFoto) → `PATCH` | `equipos.routes.js` | `activos/main.js:1050` |
| 3.8 | `PUT /api/equipo/factura/:id` → `PATCH` | `equipos.routes.js` | `activos/main.js:1214` |
| 3.9 | `PUT /api/equipo/baja/:id` → `PATCH` | `equipos.routes.js` | `activos/main.js:1121` |
| 3.10 | `PUT /api/asignaciones/responsiva/:id` → `PATCH` | `asignaciones.routes.js` | `activos/main.js:1637` |
| 3.11 | `PUT /api/equipos/editar/:id` → `PATCH` | `equipos.routes.js` | `activos/main.js:1288` |
| 3.12 | `PUT /api/asignaciones/:id` → `PATCH` | `asignaciones.routes.js` | `activos/main.js:1510` |
| 3.13 | `POST /api/centros_coste/porcentaje_variedad` → `PATCH` | `centro.routes.js` | `mezclas2/main.js:1528` |

### Fase 3: GET → POST (1 endpoint)

| Paso | Ruta actual | Controller | Frontend |
|------|-------------|------------|----------|
| 3.14 | `GET /protected/cerrarSesion` → `POST /api/auth/logout` | `protected.routes.js` | Vista EJS: link `<a>` → formulario POST con CSRF |

**Verificación por paso:** `node --check` + refrescar pantalla y probar funcionalidad.

---

## GR1 — Split `mezclas.models.js`

### Archivo actual: `src/models/mezclas.models.js` (1926 líneas activas, 43 métodos)

### Estructura destino

```
src/models/mezclas/
├── helpers.js           ← 11 helpers privados (# → _ prefijo, export functions internas)
├── crud.js              ← create, registrarSolicitud, getAll, obtenerTablaMezclasId, update, delete, duplicar
├── workflow.js          ← cerrarSolicitud, validacion, validaciones, cancelar, mezclaConfirmar, estadoProceso, mensajeSolicita, programacion, revalidacion
├── queries.js           ← Las 16 queries (obtenerStatusId, obtenerMezclasMichoacan, etc.)
│                          Más: catalogoSolicitudes, obtenerPorcentajes, obtenerDatosSolicitud
└── index.js             ← import + re-export como class MezclaModel { static ... }
```

### Estrategia de importación

Cada submódulo exporta un objeto plano con métodos. `index.js` construye la clase:

```js
import { crudMethods } from './crud.js'
import { workflowMethods } from './workflow.js'
import { queryMethods } from './queries.js'
import { helpers } from './helpers.js'

class MezclaModel {}
Object.assign(MezclaModel, helpers, crudMethods, workflowMethods, queryMethods)
export { MezclaModel }
```

### Mapeo de helpers

| Helper | Usado por | Destino |
|--------|-----------|---------|
| `#validarDatos` | create, registrarSolicitud, validacion, obtenerTablaMezclasEmpresa | helpers.js |
| `#ejecutarTransaccion` | create, registrarSolicitud, cerrarSolicitud, programacion, revalidacion | helpers.js |
| `#procesarVariedades` | create, registrarSolicitud | helpers.js |
| `#filtrarVariedades` | create, registrarSolicitud | helpers.js |
| `#procesarProductos` | create, registrarSolicitud, duplicar | helpers.js |
| `#crearSolicitudBase` | create, duplicar | helpers.js |
| `#crearSolicitudBaseAdmin` | registrarSolicitud | helpers.js |
| `#buscarSolicitud` | cerrarSolicitud, programacion, revalidacion | helpers.js |
| `#actualizarSolicitud` | cerrarSolicitud | helpers.js |
| `#procesarSolicitud` | validacion | helpers.js |
| `#ejecutarConsulta` | obtenerTablaMezclasEmpresa | helpers.js |

### Verificación
- `node --check src/models/mezclas/*.js`
- `node --check` en todos los archivos que importan `MezclaModel`
- Probar: crear solicitud, validar, cancelar, cerrar, obtener tabla

---

## GR4 — Swagger Docs

### Archivos a modificar
- `src/routes/mezclas.routes.js` — documentar las rutas principales
- `src/routes/usuario.routes.js` — login, registro, perfil
- `src/routes/almacenes.routes.js` — warehouse CRUD
- Opcional: equipos, produccion

### Formato JSDoc
```js
/**
 * @openapi
 * /api/mezclas:
 *   post:
 *     tags: [Mezclas]
 *     summary: Crear nueva solicitud de mezcla
 *     security: [{ cookieAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateMezcla' }
 *     responses:
 *       201:
 *         description: Solicitud creada
 */
```

### Prioridad
1. Rutas de mezclas (POST, PATCH, GET principales)
2. Autenticación (login, logout, registro)
3. Catálogos (almacenes, productos, equipos)
4. Reportes (PDF, Excel)

**Verificación:** Navegar a `/api-docs` en development y ver endpoints documentados.

---

## GR5 — Correlation ID

### Problema
Múltiples métodos en `src/models/` y `src/services/` crean su propio `logContext` sin `correlationId`.

### Plan
1. **Helper `generateCorrelationId()`** en `src/utils/logger.js`:
   ```js
   export function generateCorrelationId() {
     return crypto.randomUUID()
   }
   ```
2. **Buscar todos los `logContext` sin `correlationId`**:
   - `src/models/mezclas.models.js` — métodos que crean logContext internamente
   - `src/services/scheduler.service.js` — crea logContext sin req
   - `src/services/notification.service.js` — lo mismo
3. **Agregar `correlationId`** a cada logContext que no lo tenga
4. En métodos llamados desde un request (con `req`), usar `req.correlationId`
5. En métodos background (scheduler), generar uno nuevo

**Verificación:** Revisar logs tengan correlationId consistente.

---

## GR2 — Frontend Bundling

### Fase A (~2 hrs): Sin webpack, cambios de bajo riesgo
1. Agregar `defer` a todos los `<script>` en:
   - `src/views/templates/master/scripts.ejs`
   - `src/views/templates/mezclas/scripts.ejs`
2. Eliminar duplicados:
   - jQuery solo en `master/scripts.ejs` (mezclas hereda de master)
   - Bootstrap solo en `vendor.bundle.base.js` (quitar `bootstrap.bundle.min.js` de mezclas)
   - Select2 solo en `vendors/select2/` (quitar el duplicado de mezclas)
3. Minificar `public/app/**/*.js` con terser

### Fase B (~1 día): Webpack frontend (opcional)
1. Crear `webpack.frontend.mjs`
2. Entry points: `master`, `mezclas`, `login`
3. `splitChunks` para vendor común
4. Lazy-load `pdfmake` (solo en páginas que exportan PDF)
5. `[contenthash]` en outputs
6. Output a `public/dist/`

---

## RM6 Fase 2/3 — Try/catch en modelos

**Deferido** hasta tener tests. Los modelos tienen manejo de errores más complejo (rollbacks, errores específicos de negocio).

---

## Cleanup

| Item | Archivo | Cambio |
|------|---------|--------|
| camelcase | `almacen.controller.js:131-136` | Renombrar variables o agregar exceptions a ESLint |
| paginationSchema | `src/validators/common.schema.js` | Eliminar schema no usado |

---

## Orden de Implementación

```
1. GR3 Fase 1 (POST→DELETE)
2. GR3 Fase 2 (PUT→PATCH)
3. GR3 Fase 3 (GET→POST logout)
4. GR5 (Correlation ID)
5. GR1 (Split mezclas.models)
6. GR4 (Swagger)
7. Cleanup (camelcase + paginationSchema)
8. GR2 Fase A (defer + minificar)
9. GR2 Fase B (webpack frontend) — opcional
```
