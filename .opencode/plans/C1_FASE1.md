# C1 Fase 1 — Plan de Ejecución

## Objetivo
Extraer includes Sequelize y formatters duplicados de `mezclas.models.js` (~3992 lines) en dos nuevos archivos, reduciendo ~632 lines (~16%).

## Archivos a crear

### 1. `src/models/mezclas.includes.js`

```js
import { Usuario } from '../schema/usuarios.js'
import { Centrocoste } from '../schema/centro.js'
import { Aplicaciones } from '../schema/aplicaciones.js'
import { TipoAplicacion } from '../schema/tipo_aplicacion.js'

/**
 * Include completo: Usuario + Centrocoste + Aplicaciones + TipoAplicacion
 * @param {boolean} withIds  — si true, incluye también 'id' en attributes de Aplicaciones y TipoAplicacion
 * @param {boolean} idFirst  — si true (y withIds), orden 'id' primero (solo relevante para Variante 1C)
 */
export function includeFull(withIds = false, idFirst = false) {
  const appAttrs = withIds
    ? (idFirst ? ['id', 'aplicacion'] : ['aplicacion', 'id'])
    : ['aplicacion']
  const tipoAttrs = withIds
    ? (idFirst ? ['id', 'nombre'] : ['nombre', 'id'])
    : ['nombre']
  return [
    { model: Usuario, attributes: ['nombre'] },
    { model: Centrocoste, attributes: ['centroCoste'] },
    { model: Aplicaciones, attributes: appAttrs },
    { model: TipoAplicacion, attributes: tipoAttrs, as: 'tipo_aplicacion' }
  ]
}

/**
 * Include mínimo: solo Usuario + Centrocoste
 */
export function includeMinimal() {
  return [
    { model: Usuario, attributes: ['nombre'] },
    { model: Centrocoste, attributes: ['centroCoste'] }
  ]
}
```

### 2. `src/models/mezclas.formatters.js`

```js
/**
 * Formateador base para una mezcla (objeto plano de toJSON())
 * @param {object} m     — mezcla.toJSON()
 * @param {object} extra — campos adicionales a incluir via spread
 */
export function formatMezcla(m, extra = {}) {
  return {
    id: m.id,
    Solicita: m.usuario?.nombre || 'Usuario no encontrado',
    fechaSolicitud: m.fechaSolicitud,
    fechaAplicacion: m.fechaAplicacion,
    ranchoDestino: m.ranchoDestino,
    notaMezcla: m.notaMezcla,
    empresa: m.empresa,
    centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',
    variedad: m.variedad,
    FolioReceta: m.folio,
    temporada: m.temporada,
    cantidad: m.cantidad,
    prensetacion: m.presentacion,
    metodoAplicacion: m.metodoAplicacion,
    tipoAplicacion: m.tipo_aplicacion?.nombre || 'Tipo no encontrado',
    aplicacion: m.aplicacione?.aplicacion || 'Aplicacion no encontrada',
    imagenEntrega: m.imagenEntrega,
    descripcion: m.descripcion,
    fechaEntrega: m.fechaEntrega,
    status: m.status,
    ...extra
  }
}
```

**NOTA**: El campo `aplicacion` usa `m.aplicacione?.aplicacion` (no `m.aplicacion`). Sequelize pluraliza automáticamente `idAplicacion` → `aplicacione`. Donde los métodos originales usaban `m.aplicacion?.aplicacion` (incorrecto, líneas 1004, 1176, 1468), se unifica a `aplicacione`.

---

## Archivo a modificar

### 3. `src/models/mezclas.models.js` — Ediciones

Orden de edición: de menor riesgo a mayor. Después de CADA edición, ejecutar `node --check`.

---

#### PASO 1: Agregar imports (al inicio del archivo, tras importaciones existentes)

Insertar después de la línea 4 (`import { TipoAplicacion } from '../schema/tipo_aplicacion.js'`):
```js
import { includeFull, includeMinimal } from './mezclas.includes.js'
import { formatMezcla } from './mezclas.formatters.js'
```

---

#### PASO 2: Reemplazar includes — Variante 1C (id primero)

**2a — `obtenerStatusId()` primer include, líneas 131–152**
Reemplazar:
```js
      include: [
        {
          model: Usuario,
          attributes: ['nombre']
        },
        {
          model: Centrocoste,
          attributes: ['centroCoste']
        },
        {
          model: Aplicaciones,
          attributes: ['id', 'aplicacion']
        },
        {
          model: TipoAplicacion,
          attributes: ['id', 'nombre'],
          as: 'tipo_aplicacion'
        }
      ],
```
con:
```js
      include: includeFull(true, true),
```

**2b — `obtenerStatusId()` segundo include (admin), líneas 163–182** — mismo reemplazo.

**2c — `obtenerTablaMezclasCancelada()` include, líneas 2195–2212** — mismo reemplazo. PERO: el original NO tiene `as: 'tipo_aplicacion'`, que es necesario para `m.tipo_aplicacion?.nombre` en su formatter. Al usar `includeFull(true, true)` se agrega el `as` correctamente, arreglando el bug.

**2d — `obtenerTablaMezclasUsuario()` include, líneas 2054–2090** — mismo reemplazo.

---

#### PASO 3: Reemplazar includes — Variante 1B (con ids, orden normal)

**3a — `obtenerTablaMezclasEmpresa()` include, líneas 1239–1257**
Reemplazar con: `include: includeFull(true, false),`

**3b — `obtenerTablaMezclasRancho()` include, líneas 1726–1762** — mismo reemplazo.

**3c — `obtenerTablaMezclasAll()` include, líneas 1899–1935** — mismo reemplazo.

---

#### PASO 4: Reemplazar includes — Variante 1A (sin ids)

**4a — `getAll()` include, líneas 917–953**
Reemplazar con: `include: includeFull(),`

**4b — `obtenerMezclasMichoacan()` include, líneas 1073–1109** — mismo reemplazo.

**4c — `obtenerTablaMezclasValidados()` include, líneas 1341–1377** — mismo reemplazo.

**4d — `getAllGeneral()` include, líneas 3080–3116** — mismo reemplazo.

---

#### PASO 5: Reemplazar includes — Variante Minimal

**5a — `obtenerTablaMezclasValidadosMichoacan()` include, líneas 1566–1584**
Reemplazar con: `include: includeMinimal(),`

**5b — `obtenerTablaMezclasId()` include, líneas 2341–2359** — mismo reemplazo.

**5c — `getOneMezclador()` include, líneas 2922–2940** — mismo reemplazo.

**5d — `obtenerTablaMezclasJalisco()` include, líneas 2510–2528** — mismo reemplazo.

---

#### PASO 6: Reemplazar formatters — Formateador A (completo con `m.toJSON()`)

Para CADA método, reemplazar el bloque `.map(mezcla => { const m = mezcla.toJSON(); return { ... } })` con `.map(m => formatMezcla(m, { campoExtra: valor }))`.

| Método | Líneas | Reemplazo |
|--------|--------|-----------|
| `getAll()` | 969–1015 | `.map(m => formatMezcla(m.toJSON()))` |
| `obtenerMezclasMichoacan()` | 1133–1187 | `.map(m => formatMezcla(m.toJSON()))` |
| `obtenerTablaMezclasValidados()` | 1433–1481 | `.map(m => formatMezcla(m.toJSON(), { respuestaSolicitud: m.respuestaSolicitud }))` |

**`obtenerTablaMezclasEmpresa()` (líneas 1271–1300):**
> Usa `m.aplicacione` (sin `.aplicacion`, objeto entero) y `m.tipo_aplicacion` (sin `.nombre`, objeto entero)
```js
.map(m => formatMezcla(m.toJSON(), {
  tipoAplicacion: m.tipo_aplicacion || 'Tipo no encontrado',
  aplicacion: m.aplicacione || 'Aplicacion no encontrada',
  idAplicacion: m.idAplicacion,
  idTipoAplicacion: m.idTipoAplicacion,
  convencional: m.convencional,
  intervalo: m.intervalo,
  respuestaSolicitud: m.respuestaSolicitud
}))
```

**`obtenerTablaMezclasRancho()` (líneas 1790–1839):**
```js
.map(m => formatMezcla(m.toJSON(), {
  aplicacion: m.aplicacione || 'Aplicacion no encontrada',
  convencional: m.convencional,
  intervalo: m.intervalo
}))
```

**`obtenerTablaMezclasAll()` (líneas 1953–2003):**
```js
.map(m => formatMezcla(m.toJSON(), {
  aplicacion: m.aplicacione || 'Aplicacion no encontrada',
  convencional: m.convencional,
  intervalo: m.intervalo
}))
```

**`obtenerTablaMezclasUsuario()` (líneas 2108–2163):**
```js
.map(m => formatMezcla(m.toJSON(), {
  respuestaMezclador: m.respuestaMezclador,
  fechaProgramadaValidacion: m.fechaProgramadaValidacion,
  convencional: m.convencional,
  intervalo: m.intervalo
}))
```

**`obtenerTablaMezclasCancelada()` (líneas 2239–2293):**
```js
.map(m => formatMezcla(m.toJSON(), {
  motivoCancelacion: m.motivoCancelacion,
  confirmacion: m.confirmacion,
  tipoAplicacion: `${m.idTipoAplicacion} - ${m.tipo_aplicacion?.nombre}`,
  aplicacion: m.aplicacione?.aplicacion || 'Aplicacion no encontrada',
  idAplicacion: m.idAplicacion,
  idTipoAplicacion: m.idTipoAplicacion
}))
```

**`obtenerStatusId()` (líneas 196–226):**
> Revisar condicionales exactos del map. El original tiene lógica condicional para `status === 'Cancelada'` etc.
```js
.map(m => formatMezcla(m.toJSON(), {
  ...(m.status === 'Cancelada' && { motivoCancelacion: m.motivoCancelacion }),
  ...(m.status === 'Proceso' && { imagenEntrega: m.imagenEntrega }),
  aplicacion: m.aplicacione
}))
```

**`getAllGeneral()` (líneas 3132–3178):**
```js
.map(m => formatMezcla(m.toJSON()))
```

---

#### PASO 7: Reemplazar formatters — Métodos con includeMinimal

**`obtenerTablaMezclasValidadosMichoacan()` (líneas 1610–1662):**
```js
.map(m => formatMezcla(m.toJSON(), { respuestaSolicitud: m.respuestaSolicitud }))
```

**`obtenerTablaMezclasJalisco()` (líneas 2576–2628):**
```js
.map(m => formatMezcla(m.toJSON(), { respuestaSolicitud: m.respuestaSolicitud }))
```

**`obtenerTablaMezclasId()` (líneas 2383–2429):**
> Caso especial: renombra `imagenEntrega` → `imagen`, omite `fechaAplicacion`, `notaMezcla`. Se deja inline.
> Opcional: se puede crear `formatMezclaMinimal(m)` si se desea. Dejar sin cambios.

**`getOneMezclador()` (líneas 2992–3024):**
> Caso especial: resultado único, no array, estructura con `respuestaSolicitud`, `respuestaMezclador`. Dejar sin cambios.

---

#### PASO 8: Verificación final

```bash
node --check src/app.mjs
npm run lint
```

Solo deben quedar los 3 errores preexistentes: `almacen.controller.js:131,134,136` (camelcase).

---

## Bugs corregidos durante el refactor

1. **`obtenerTablaMezclasCancelada`**: Falta `as: 'tipo_aplicacion'` → se corrige automáticamente al usar `includeFull(true, true)`.
2. **Inconsistencia `aplicacion` vs `aplicacione`**: Se unifica a `aplicacione?.aplicacion` en `formatMezcla()`. Donde un método usaba `m.aplicacione` (objeto entero), se pasa como campo extra para preservar comportamiento.

---

## Resumen

| Paso | Qué se hace | Líneas ahorradas |
|------|------------|-----------------|
| 1 | Agregar imports | +2 |
| 2–5 | Reemplazar 15 includes con factories | ~270 |
| 6–7 | Reemplazar 10 formatters con `formatMezcla()` | ~230 |
| 8 | Verificar | — |
| Crear | `mezclas.includes.js` + `mezclas.formatters.js` | +120 |
| **Total** | **`mezclas.models.js`: 3992 → ~3360** | **~632** |
