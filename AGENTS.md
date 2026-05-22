# AGENTS.md - MezclasLG

## Project Overview
Express.js + EJS + Sequelize (MySQL) web app for managing fertilizer mix ("mezclas") requests. Deployed on Plesk at `mezclas.portalrancho.com.mx`.

## Critical Constraints

- **Node.js v24.14.0 required** — enforced in `src/config/env.mjs`. Will throw if not v24.
- **`"type": "module`** in package.json, but some files are `.js` and some `.mjs`. Entry point is `src/app.mjs`.
- **`.npmrc`**: `engine-strict=true`, `save-exact=true`. Do not use `^` or `~` ranges.

## Commands

```
npm run dev          # Dev with --watch (uses .env.development or .env)
npm run dev:no-pwa   # Dev without PWA (preferred for faster iteration)
npm run debug:no-pwa # Dev with --inspect for debugger
npm run build:prod   # Webpack → dist/bundle.mjs
npm run start        # Run bundled dist/bundle.mjs
npm run start:plesk  # Run via _passenger.cjs (Plesk mode)
npm run deploy:plesk # Deploy to Plesk (runs verify first)
npm run lint         # ESLint src/**/*.{js,mjs}
npm run test         # Jest (no test files exist yet)
```

**Verification scripts:**
```
node scripts/verify-all.mjs     # Env + DB check
node scripts/check-port.mjs     # Port availability
node scripts/check-version.mjs  # Node version check
node scripts/health-check.mjs   # Server health
```

## Architecture

```
src/app.mjs                  # Entry: bootstrap, scheduler init, startServer
src/server/server.mjs        # Express app setup, middleware, routes, DB sync
src/config/env.mjs           # Loads .env + .env.{NODE_ENV}, validates Node v24
src/config/paths.js          # Path constants (views, public, uploads)
src/db/db.js                 # Sequelize singleton (auto-authenticates on import)
src/models/                  # Sequelize model definitions (CRUD helpers)
src/schema/                  # Sequelize model.define() calls (table schemas)
src/routes/                  # Route factories (createXxxRouter)
src/middlewares/             # Auth, CORS, rate-limit, error, upload, validation
src/services/                # Business logic: scheduler, push, notifications, reports
src/views/                   # EJS templates
src/uploads/                 # User-uploaded files (images, PDFs)
public/                      # Static assets (served at /)
dist/bundle.mjs              # Webpack production output
_passenger.cjs               # Plesk startup file (loads dist/bundle.mjs)
```

### Request Flow
1. `src/app.mjs` → `SchedulerService.init()` → `startServer()`
2. `src/server/server.mjs` sets up middleware chain, routes, then `sequelize.sync()`
3. All `/api/*` routes (except `/api/` push router) require `authenticate` middleware
4. Auth reads JWT from `req.cookies.access_token`

### Key Middleware Order (server.mjs)
correlation → compression → nonce → helmet(CSP) → permissions-policy → cookieParser → validateJSON → cors → bodyParser(50mb) → rateLimit(prod only)

## Environment

- Env files: `.env` (base), `.env.development`, `.env.production` — loaded in that order
- Critical env vars: `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `SECRET_JWT_KEY`, `PORT`, `MODE`
- `MODE=production` in `.env` (default is production mode even locally)
- DB: MySQL, Sequelize with `timestamps: false`, `freezeTableName: true`, `underscored: true`
- Plesk mode: `PLESK_MODE=true` — uses server env vars, falls back to `.env`

## Conventions

- **Lint**: ESLint Standard config. Prettier: no semicolons, single quotes, 2-space indent, 120 printWidth.
- **Lint-staged**: `prettier --write` then `eslint --fix` on `*.{js,mjs}`.
- **Mixed extensions**: Routes, models, schema, middlewares use `.js`. Entry, server, config use `.mjs`.
- **Route pattern**: Factory functions `createXxxRouter({ Model })` exported from route files.
- **Model pattern**: Static methods on model classes (e.g., `UsuarioModel.getOneId()`).
- **Associations**: Defined in `src/models/modelAssociations.js`, called after all models imported.

## Deployment

- **Build**: `npm run build:prod` → `dist/bundle.mjs` (webpack, externals node_modules)
- **Plesk startup**: `_passenger.cjs` (CommonJS, imports `dist/bundle.mjs`)
- **Deploy**: `npm run deploy:plesk` (predeploy runs `npm run verify`)
- **Logs**: `logs/` directory with daily rotation (`npm run logs:rotate`)

## Gotchas

- **No tests exist** — Jest is configured but `__tests__/` and `*.test.js` files are absent.
- **DB sync on every start** — `sequelize.sync()` runs in server.mjs, no migrations.
- **Swagger docs** only available in development mode at `/api-docs`.
- **Rate limiting** disabled in development mode.
- **Push notifications** use web-push with keys in `.env` (`PUBLIC_KEY`, `PRIVATE_KEY`).
- **Scheduler cron** runs every 5-15 min (configurable via `CRON_JOB_VALIDACIONES_PROGRAMADAS`), timezone `America/Mexico_City`.
- **`public/` dir** is at project root, not inside `src/`.
- **Uploads** stored in `src/uploads/`, served authenticated at `/api/uploads/`.

## Warehouse System (Almacenes)

### Overview
Warehouse selection occurs during validation step (not creation). Replaces hardcoded company-based notification routing with warehouse-targeted notifications.

### Database Tables
- **`almacenes`** - Warehouse definitions with `id_empresa`
- **`almacenes_usuarios`** - Maps warehouse staff (receives notifications)
- **`solicitantes_almacenes`** - Maps requesting users to allowed warehouses (dropdown options)
- **`solicitudes.almacen`** - INT column storing selected warehouse ID

### Validation Flow
1. Validator opens solicitud in validation modal
2. Frontend calls `GET /api/mezclas/almacenes/:idUsuario` → returns warehouses from `solicitantes_almacenes`
3. User selects warehouse from dropdown in `modalFechaAplicacion.ejs`
4. On submit, `PATCH /api/mezclas/validacion/:idSolicitud` sends `{ ..., idAlmacen }`
5. `#procesarSolicitud` saves `solicitud.almacen` and sends notifications to `almacenes_usuarios` staff
6. Fallback: if no `idAlmacen`, uses legacy company-based routing

### Key Files
- `src/schema/solicitantes_almacenes.js` - Many-to-many user-warehouse mapping
- `src/models/almacen.models.js` - CRUD + `getAlmacenesByUsuario()`, `getUsuariosByAlmacen()`
- `src/controller/almacen.controller.js` - Admin CRUD + assignment endpoints
- `src/routes/almacenes.routes.js` - Admin routes at `/api/almacenes` (authenticated)
- `src/routes/mezclas.routes.js` - Added `GET /mezclas/almacenes/:idUsuario`
- `public/app/mezclas2/tablaValidacion.js` - `cargarAlmacenesUsuario()` loads dropdown
- `public/app/mezclas2/main.js` - `handleGuardarFechaAplicacion` validates & sends `idAlmacen`

### Migration
Run `scripts/migrate-almacen.sql` to add `solicitudes.almacen INT` column with index.
