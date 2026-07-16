import { Router } from 'express'
import { EmpleadosController } from '../controller/empleados.controller.js'
import { validate } from '../validators/validate.middleware.js'
import { createEmpleadoSchema, updateEmpleadoSchema } from '../validators/empleado.schema.js'

export const createEmpleadosRouter = ({ empleadosModel }) => {
  const router = Router()

  const empleadosController = new EmpleadosController({ empleadosModel })

  /**
   * @openapi
   * /api/empleados:
   *   get:
   *     tags: [Empleados]
   *     summary: Obtener todos los empleados
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de empleados obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/empleados', empleadosController.getAllEmpleados)
  /**
   * @openapi
   * /api/empleados/tabla:
   *   get:
   *     tags: [Empleados]
   *     summary: Obtener empleados para tabla
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Datos de empleados obtenidos exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/empleados/tabla', empleadosController.AllEmpleados)
  /**
   * @openapi
   * /api/empleados:
   *   post:
   *     tags: [Empleados]
   *     summary: Agregar un nuevo empleado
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
   *               email:
   *                 type: string
   *               telefono:
   *                 type: string
   *               puesto:
   *                 type: string
   *     responses:
   *       201:
   *         description: Empleado agregado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/empleados', validate(createEmpleadoSchema), empleadosController.agregarUsuario)
  /**
   * @openapi
   * /api/empleados/{empleado_id}:
   *   patch:
   *     tags: [Empleados]
   *     summary: Editar un empleado
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: empleado_id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del empleado
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *               email:
   *                 type: string
   *               telefono:
   *                 type: string
   *               puesto:
   *                 type: string
   *     responses:
   *       200:
   *         description: Empleado actualizado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Empleado no encontrado
   */
  router.patch('/empleados/:empleado_id', validate(updateEmpleadoSchema), empleadosController.editarUsuario)

  return router
}
