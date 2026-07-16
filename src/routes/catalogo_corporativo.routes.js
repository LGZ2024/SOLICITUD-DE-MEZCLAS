import { Router } from 'express'
import { CatalogoController } from '../controller/catalogo_corporativo.controller.js'
import { validate } from '../validators/validate.middleware.js'
import { idParamSchema } from '../validators/common.schema.js'
import {
  createEmpresaSchema, updateEmpresaSchema,
  createDepartamentoSchema, updateDepartamentoSchema,
  createRolSchema, updateRolSchema,
  createRanchoSchema, updateRanchoSchema,
  createTemporadaSchema, updateTemporadaSchema,
  createTipoAplicacionSchema, updateTipoAplicacionSchema,
  createAplicacionSchema, updateAplicacionSchema
} from '../validators/catalogo.schema.js'

export const createCatalogoRouter = ({ catalogoModel }) => {
  const router = Router()

  const catalogoController = new CatalogoController({ catalogoModel })

  /**
   * @openapi
   * /api/catalogos/empresas:
   *   post:
   *     tags: [Catálogos Corporativos]
   *     summary: Agregar una empresa
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *     responses:
   *       201:
   *         description: Empresa agregada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/catalogos/empresas', validate(createEmpresaSchema), catalogoController.agregarEmpresa)
  /**
   * @openapi
   * /api/catalogos/empresas/{id}:
   *   patch:
   *     tags: [Catálogos Corporativos]
   *     summary: Actualizar una empresa
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la empresa
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *     responses:
   *       200:
   *         description: Empresa actualizada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Empresa no encontrada
   */
  router.patch('/catalogos/empresas/:id', validate(idParamSchema, 'params'), validate(updateEmpresaSchema), catalogoController.actualizarEmpresa)
  /**
   * @openapi
   * /api/catalogos/empresas:
   *   get:
   *     tags: [Catálogos Corporativos]
   *     summary: Obtener todas las empresas
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de empresas obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/catalogos/empresas', catalogoController.obtenerEmpresas)

  /**
   * @openapi
   * /api/catalogos/departamentos:
   *   post:
   *     tags: [Catálogos Corporativos]
   *     summary: Agregar un departamento
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *               id_empresa:
   *                 type: integer
   *     responses:
   *       201:
   *         description: Departamento agregado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/catalogos/departamentos', validate(createDepartamentoSchema), catalogoController.agregarDepartamento)
  /**
   * @openapi
   * /api/catalogos/departamentos/{id}:
   *   patch:
   *     tags: [Catálogos Corporativos]
   *     summary: Actualizar un departamento
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del departamento
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *     responses:
   *       200:
   *         description: Departamento actualizado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Departamento no encontrado
   */
  router.patch('/catalogos/departamentos/:id', validate(idParamSchema, 'params'), validate(updateDepartamentoSchema), catalogoController.actualizarDepartamento)
  /**
   * @openapi
   * /api/catalogos/departamentos:
   *   get:
   *     tags: [Catálogos Corporativos]
   *     summary: Obtener todos los departamentos
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de departamentos obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/catalogos/departamentos', catalogoController.obtenerDepartamentos)

  /**
   * @openapi
   * /api/catalogos/roles:
   *   post:
   *     tags: [Catálogos Corporativos]
   *     summary: Agregar un rol
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *               descripcion:
   *                 type: string
   *     responses:
   *       201:
   *         description: Rol agregado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/catalogos/roles', validate(createRolSchema), catalogoController.agregarRol)
  /**
   * @openapi
   * /api/catalogos/roles/{id}:
   *   patch:
   *     tags: [Catálogos Corporativos]
   *     summary: Actualizar un rol
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del rol
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *     responses:
   *       200:
   *         description: Rol actualizado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Rol no encontrado
   */
  router.patch('/catalogos/roles/:id', validate(idParamSchema, 'params'), validate(updateRolSchema), catalogoController.actualizarRol)
  /**
   * @openapi
   * /api/catalogos/roles:
   *   get:
   *     tags: [Catálogos Corporativos]
   *     summary: Obtener todos los roles
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de roles obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/catalogos/roles', catalogoController.obtenerRoles)

  /**
   * @openapi
   * /api/catalogos/ranchos:
   *   post:
   *     tags: [Catálogos Corporativos]
   *     summary: Agregar un rancho
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *               id_empresa:
   *                 type: integer
   *     responses:
   *       201:
   *         description: Rancho agregado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/catalogos/ranchos', validate(createRanchoSchema), catalogoController.agregarRancho)
  /**
   * @openapi
   * /api/catalogos/ranchos/{id}:
   *   patch:
   *     tags: [Catálogos Corporativos]
   *     summary: Actualizar un rancho
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del rancho
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *     responses:
   *       200:
   *         description: Rancho actualizado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Rancho no encontrado
   */
  router.patch('/catalogos/ranchos/:id', validate(idParamSchema, 'params'), validate(updateRanchoSchema), catalogoController.actualizarRancho)
  /**
   * @openapi
   * /api/catalogos/ranchos:
   *   get:
   *     tags: [Catálogos Corporativos]
   *     summary: Obtener todos los ranchos
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de ranchos obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/catalogos/ranchos', catalogoController.obtenerRanchos)

  /**
   * @openapi
   * /api/catalogos/temporadas:
   *   post:
   *     tags: [Catálogos Corporativos]
   *     summary: Agregar una temporada
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *     responses:
   *       201:
   *         description: Temporada agregada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/catalogos/temporadas', validate(createTemporadaSchema), catalogoController.agregarTemporada)
  /**
   * @openapi
   * /api/catalogos/temporadas/{id}:
   *   patch:
   *     tags: [Catálogos Corporativos]
   *     summary: Actualizar una temporada
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la temporada
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *     responses:
   *       200:
   *         description: Temporada actualizada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Temporada no encontrada
   */
  router.patch('/catalogos/temporadas/:id', validate(idParamSchema, 'params'), validate(updateTemporadaSchema), catalogoController.actualizarTemporada)
  /**
   * @openapi
   * /api/catalogos/temporadas:
   *   get:
   *     tags: [Catálogos Corporativos]
   *     summary: Obtener todas las temporadas
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de temporadas obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/catalogos/temporadas', catalogoController.obtenerTemporadas)

  /**
   * @openapi
   * /api/catalogos/tipos_aplicacion:
   *   post:
   *     tags: [Catálogos Corporativos]
   *     summary: Agregar un tipo de aplicación
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *     responses:
   *       201:
   *         description: Tipo de aplicación agregado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/catalogos/tipos_aplicacion', validate(createTipoAplicacionSchema), catalogoController.agregarTipoAplicacion)
  /**
   * @openapi
   * /api/catalogos/tipos_aplicacion/{id}:
   *   patch:
   *     tags: [Catálogos Corporativos]
   *     summary: Actualizar un tipo de aplicación
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del tipo de aplicación
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *     responses:
   *       200:
   *         description: Tipo de aplicación actualizado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Tipo de aplicación no encontrado
   */
  router.patch('/catalogos/tipos_aplicacion/:id', validate(idParamSchema, 'params'), validate(updateTipoAplicacionSchema), catalogoController.actualizarTipoAplicacion)
  /**
   * @openapi
   * /api/catalogos/tipos_aplicacion:
   *   get:
   *     tags: [Catálogos Corporativos]
   *     summary: Obtener todos los tipos de aplicación
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de tipos de aplicación obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/catalogos/tipos_aplicacion', catalogoController.obtenerTiposAplicacion)
  /**
   * @openapi
   * /api/catalogos/tipos_aplicacion/{id}:
   *   get:
   *     tags: [Catálogos Corporativos]
   *     summary: Obtener un tipo de aplicación por ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del tipo de aplicación
   *     responses:
   *       200:
   *         description: Tipo de aplicación obtenido exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Tipo de aplicación no encontrado
   */
  router.get('/catalogos/tipos_aplicacion/:id', catalogoController.obtenerTipoAplicacionPorId)

  /**
   * @openapi
   * /api/catalogos/aplicaciones:
   *   post:
   *     tags: [Catálogos Corporativos]
   *     summary: Agregar una aplicación
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *               id_tipo_aplicacion:
   *                 type: integer
   *     responses:
   *       201:
   *         description: Aplicación agregada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/catalogos/aplicaciones', validate(createAplicacionSchema), catalogoController.agregarAplicacion)
  /**
   * @openapi
   * /api/catalogos/aplicaciones/{id}:
   *   patch:
   *     tags: [Catálogos Corporativos]
   *     summary: Actualizar una aplicación
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la aplicación
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *     responses:
   *       200:
   *         description: Aplicación actualizada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Aplicación no encontrada
   */
  router.patch('/catalogos/aplicaciones/:id', validate(idParamSchema, 'params'), validate(updateAplicacionSchema), catalogoController.actualizarAplicacion)
  /**
   * @openapi
   * /api/catalogos/aplicaciones:
   *   get:
   *     tags: [Catálogos Corporativos]
   *     summary: Obtener todas las aplicaciones
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de aplicaciones obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/catalogos/aplicaciones', catalogoController.obtenerAplicaciones)
  /**
   * @openapi
   * /api/catalogos/aplicaciones/{id}:
   *   get:
   *     tags: [Catálogos Corporativos]
   *     summary: Obtener una aplicación por ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la aplicación
   *     responses:
   *       200:
   *         description: Aplicación obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Aplicación no encontrada
   */
  router.get('/catalogos/aplicaciones/:id', catalogoController.obtenerAplicacionesPorId)

  return router
}
