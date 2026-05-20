import sequelize from '../db/db.js'
import { crearExcel, crearSolicitud, reporteSolicitudV2, reporteSolicitudv3 } from '../config/excel.js'
import { MezclaModel } from '../models/mezclas.models.js'
// utils
import { NotFoundError, ValidationError, DatabaseError, CustomError, ConflictError } from '../utils/CustomError.js'
import logger from '../utils/logger.js'
import { DbHelper } from '../utils/dbHelper.js'
// eschema
import { SolicitudProductos } from '../schema/solicitud_receta.js'
import { Productos } from '../schema/productos.js'
export class ProduccionModel {
  // extraer todo este metodo y usar el de controlador
  static async produccionReporte () {
    return await DbHelper.executeQuery(async () => {
      try {
        const data = []
        // Obtener datos de las vistas
        const mezclas = await sequelize.query(
          'SELECT `id`,`cantidad_normalizada`, `centroCoste`, `empresa`, `fechaSolicitud`, `nombre`, `metodoAplicacion`, `presentacion`, `ranchoDestino`, `status`, `temporada`, `variedad`, `fechaEntrega`, `porcentajes` FROM `vista_mezclas_normalizada`',
          { type: sequelize.QueryTypes.SELECT } // Esto devolverá un array simple
        )
        const resultadoMezclas = await this.desgloseSolicitudes([mezclas], 'MEZCLAS')
        data.push(...resultadoMezclas)

        return data
      } catch (error) {
        if (error instanceof NotFoundError) throw error
        throw new DatabaseError('Error al obtener Solicitudes')
      }
    })
  }

  static async ObtenerGastoUsuario ({ tipo }) {
    // comprobar que el objeto tipo tenga alguno de los siguientes datos Usuario,temporada, empresa entre otros antes de proceder a la consulta
    const permitidos = ['usuario', 'temporada', 'empresa', 'centroCoste', 'rancho', 'variedad']
    const valido = permitidos.includes(tipo)
    try {
      if (valido) {
        const data = await sequelize.query(
          `SELECT ${tipo} , SUM(precio_cantidad) AS precio_cantidad FROM vista_solicitudes GROUP BY ${tipo}`
        )
        // Verifica si hay duplicados
        const uniqueData = Array.from(new Map(data.map(item => [valido, item])).values())
        // Si llegamos aquí, la ejecución fue exitosa
        return uniqueData
      }
    } catch (error) {
      // Manejo de errores
      console.error('Error al procesar producto:', error)
      return {
        status: 'error',
        message: error.message || 'Error desconocido'
      }
    }
  }

  static async getAsignacionesActivos () {
    try {
      const data = await sequelize.query(
        'SELECT * FROM total_precio_cantidad_solicitud'
      )
      // Verificamos que se hayan obtenido datos
      if (!data || data.length === 0) {
        throw new NotFoundError('No se encontraron datos para el usuario solicitante')
      }

      return data
    } catch (error) {
      if (error instanceof CustomError) throw error
      throw new DatabaseError('Error al procesar datos de solicitudes')
    }
  }

  static async solicitudReporte ({ empresa, rol, idUsuario, logger, logContext, filtros = {} }) {
    return await DbHelper.executeQuery(async () => {
      let data
      try {
        // Verificar si se proporcionaron los parámetros requeridos
        if (!empresa || !rol || !idUsuario) {
          throw new ValidationError('Datos requeridos no proporcionados')
        }

        // Construir cláusula WHERE base según el rol
        let whereClause = ''
        const replacements = {}

        if (rol === 'master' || (rol === 'administrativo' && empresa === 'General')) {
          whereClause = '1=1'
        } else if (rol === 'administrativo' && !empresa) {
          whereClause = '1=1'
        } else if (rol === 'administrativo' && empresa) {
          whereClause = '`empresa` = :empresa'
          replacements.empresa = empresa
        } else if (rol === 'adminMezclador') {
          if (empresa === 'Bioagricultura') {
            whereClause = '`empresa` = :empresa1 OR `empresa` = :empresa2'
            replacements.empresa1 = 'Bioagricultura'
            replacements.empresa2 = 'Moras Finas'
          } else if (empresa === 'General') {
            whereClause = '1=1'
          } else if (empresa) {
            whereClause = '`empresa` = :empresa'
            replacements.empresa = empresa
          }
        } else {
          whereClause = 'empresa = :empresa'
          replacements.empresa = empresa
        }

        // Aplicar filtros adicionales si se proporcionan
        const filterConditions = []
        if (filtros.usuario) {
          filterConditions.push('`usuario` LIKE :usuario')
          replacements.usuario = `%${filtros.usuario}%`
        }
        if (filtros.empresa) {
          filterConditions.push('`empresa` = :filtroEmpresa')
          replacements.filtroEmpresa = filtros.empresa
        }
        if (filtros.rancho) {
          filterConditions.push('`rancho` = :rancho')
          replacements.rancho = filtros.rancho
        }
        if (filtros.temporada) {
          filterConditions.push('`temporada` = :temporada')
          replacements.temporada = filtros.temporada
        }
        if (filtros.folio) {
          filterConditions.push('`folio` LIKE :folio')
          replacements.folio = `%${filtros.folio}%`
        }
        if (filtros.centroCoste) {
          filterConditions.push('`centroCoste` = :centroCoste')
          replacements.centroCoste = filtros.centroCoste
        }
        if (filtros.variedad) {
          filterConditions.push('`variedad` = :variedad')
          replacements.variedad = filtros.variedad
        }
        if (filtros.convencional !== undefined && filtros.convencional !== '' && filtros.convencional !== 'todos') {
          filterConditions.push('`convencional` = :convencional')
          replacements.convencional = filtros.convencional === 'true' || filtros.convencional === '1' ? 1 : 0
        }
        if (filtros.fechaInicio) {
          filterConditions.push('DATE(fechaSolicitud) >= :fechaInicio')
          replacements.fechaInicio = filtros.fechaInicio
        }
        if (filtros.fechaFinal) {
          filterConditions.push('DATE(fechaSolicitud) <= :fechaFinal')
          replacements.fechaFinal = filtros.fechaFinal
        }

        // Combinar condiciones
        if (filterConditions.length > 0) {
          whereClause = `(${whereClause}) AND (${filterConditions.join(' AND ')})`
        }

        // Ejecutar consulta con filtros
        data = await sequelize.query(
          `SELECT * FROM total_precio_cantidad_solicitud WHERE ${whereClause}`,
          {
            replacements,
            type: sequelize.QueryTypes.SELECT
          }
        )

        // Verificamos que se hayan obtenido datos
        if (!data || data.length === 0) {
          // Devolver array vacío en lugar de lanzar error cuando no hay resultados de filtro
          return []
        }
        // Verifica si hay duplicados
        const uniqueData = Array.from(new Map(data.map(item => [item.id_solicitud, item])).values())

        return uniqueData
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })
        if (error instanceof CustomError) throw error
        throw new DatabaseError('Error al procesar datos de solicitudes')
      }
    })
  }

  static async descargarEcxel ({ datos }) {
    try {
      if (!datos || Array.isArray(datos)) {
        throw new ValidationError('datos invalidos, se requiere un arreglo de datos filtrados.')
      }
      const excel = await crearExcel(datos)
      return excel
    } catch (error) {
      logger.error({
        message: 'Error al procesar producto',
        error: error.message,
        stack: error.stack,
        method: 'ProduccionModel.descargarEcxel'
      })
      if (error instanceof CustomError) throw error
      throw new DatabaseError('Error al procesar datos de solicitudes')
    }
  }

  static async descargarSolicitud ({ datos }) {
    try {
      if (!datos || Array.isArray(datos)) {
        throw new ValidationError('datos invalidos, se requiere un arreglo de datos.')
      }
      const excel = await crearSolicitud(datos)
      return excel
    } catch (error) {
      if (error instanceof CustomError) throw error
      throw new DatabaseError('Error al procesar datos para el reporte')
    }
  }

  // uso
  static async descargarReporte ({ datos, logContext, logger }) {
    try {
      if (!datos || Array.isArray(datos[0])) {
        throw new ValidationError('Datos invalidos, se requiere un arreglo de datos.')
      }
      const excel = await reporteSolicitudv3(datos)
      return excel
    } catch (error) {
      logger.logError(error, {
        ...logContext,
        stack: error.stack
      })
      if (error instanceof CustomError) throw error
      throw new ConflictError('Error al Procesar los Datos')
    }
  }

  static async descargarReporteV2 ({ datos }) {
    try {
      if (!datos || Array.isArray(datos[0])) {
        throw new ValidationError('Datos invalidos, se requiere un arreglo de datos.')
      }
      const excel = await reporteSolicitudV2(datos)
      return excel
    } catch (error) {
      logger.error({
        message: 'Error al procesar producto',
        error: error.message,
        stack: error.stack,
        method: 'ProduccionModel.descargarReporteV2'
      })
      if (error instanceof CustomError) throw error
      throw new ConflictError('Error al Procesar los Datos')
    }
  }

  // uso
  static async descargarReportePendientes ({ empresa, logger, logContext }) {
    try {
      if (!empresa) {
        throw new ValidationError('Se requiere especificar una empresa')
      }

      const datos = await MezclaModel.obtenerTablaMezclasEmpresa({ status: 'Pendiente', empresa, confirmacion: 'Confirmada', logger, logContext })

      // Validar que hay datos para procesar
      if (!datos) {
        throw new NotFoundError('No se encontraron datos para esta empresa')
      }

      console.log('Datos para el reporte:', datos)
      const excel = await reporteSolicitudv3(datos)

      return excel
    } catch (error) {
      logger.error('Error al obtener datos para el reporte', {
        ...logContext,
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
          code: error.code
        }
      })
      if (error instanceof NotFoundError) throw error
      throw new DatabaseError('Error al buscar Reporte')
    }
  }

  // uso
  static async descargarReportePendientesCompleto ({ logger, logContext }) {
    try {
      const datos = await MezclaModel.getAllGeneral({ status: 'Pendiente', confirmacion: 'Confirmada', logger, logContext })

      // Validar que hay datos para procesar
      if (!datos) {
        throw new NotFoundError('No se encontraron datos para esta empresa')
      }

      const excel = await reporteSolicitudv3(datos)

      return excel
    } catch (error) {
      logger.error('Error al obtener datos para el reporte', {
        ...logContext,
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
          code: error.code
        }
      })
      if (error instanceof NotFoundError) throw error
      throw new DatabaseError('Error al buscar Reporte')
    }
  }

  static async ObtenerGasto ({ data }) {
    try {
      // Llamar al procedimiento almacenado
      await sequelize.query(
        'CALL sp_calcular_precio_solicitud(:idSolicitud, :idProducto, :unidadMedida, :cantidad)',
        {
          replacements: {
            idSolicitud: data.idSolicitud,
            idProducto: data.producto,
            unidadMedida: data.unidadMedida,
            cantidad: data.cantidad
          },
          type: sequelize.QueryTypes.RAW
        }
      )

      // Si llegamos aquí, la ejecución fue exitosa
      return {
        status: 'success',
        message: 'Producto procesado exitosamente'
      }
    } catch (error) {
      // Manejo de errores
      console.error(`Error al procesar producto ${data.producto}:`, error)
      return {
        status: 'error',
        message: error.message || 'Error desconocido'
      }
    }
  }

  static async ObtenerReceta () {
    try {
      const data = await sequelize.query(
        'SELECT * FROM vista_recetas_costos'
      )
      const uniqueData = Array.from(new Map(data.map(item => [item.id_receta, item])).values())
      // Si llegamos aquí, la ejecución fue exitosa
      return uniqueData
    } catch (error) {
      // Manejo de errores
      console.error('Error al procesar producto', error)
      return {
        status: 'error',
        message: error.message || 'Error desconocido'
      }
    }
  }

  static async ObtenerActivosFijos () {
    return await DbHelper.executeQuery(async () => {
      try {
        const data = await sequelize.query(
          "SELECT * FROM activos_fijos where status <> 'baja'"
        )
        const uniqueData = Array.from(new Map(data.map(item => [item.id, item])).values())
        // Si llegamos aquí, la ejecución fue exitosa
        return uniqueData
      } catch (error) {
        // Manejo de errores
        console.error('Error al procesar activos fijos', error)
        return {
          status: 'error',
          message: error.message || 'Error desconocido'
        }
      }
    })
  }

  static async ObtenerActivosFijosGraficas () {
    return await DbHelper.executeQuery(async () => {
      try {
        const data = await sequelize.query(
          'SELECT id,equipo,empresa_pertenece,status,ubicacion,departamento,centro_coste FROM activos_fijos'
        )
        const uniqueData = Array.from(new Map(data.map(item => [item.id, item])).values())
        // Si llegamos aquí, la ejecución fue exitosa
        return uniqueData[0] || uniqueData || []
      } catch (error) {
        // Manejo de errores
        console.error('Error al procesar activos fijos', error)
        return {
          status: 'error',
          message: error.message || 'Error desconocido'
        }
      }
    })
  }

  static async ObtenerAsignacionActivos () {
    return await DbHelper.executeQuery(async () => {
      try {
        const data = await sequelize.query(
          "SELECT * FROM `aignacionesactivo` WHERE status='asignado'",
          { type: sequelize.QueryTypes.SELECT }
        )
        if (!data) {
          throw new NotFoundError('No se encontraron asignaciones')
        }

        return data
      } catch (error) {
        logger.error({
          message: 'Error al obtener asignaciones de activos',
          error
        })
        if (error instanceof CustomError) throw error
        throw new DatabaseError('Error al obtener asignaciones de activos')
      }
    })
  }

  static async ObtenerActivosBaja () {
    return await DbHelper.executeQuery(async () => {
      try {
        const data = await sequelize.query(
          'SELECT * FROM activosbaja'
        )
        const uniqueData = Array.from(new Map(data.map(item => [item.id, item])).values())
        // Si llegamos aquí, la ejecución fue exitosa
        return uniqueData
      } catch (error) {
        // Manejo de errores
        console.error('Error al procesar activos fijos', error)
        return {
          status: 'error',
          message: error.message || 'Error desconocido'
        }
      }
    })
  }

  static async ObtenerAsignacionHistorial () {
    return await DbHelper.executeQuery(async () => {
      try {
        const data = await sequelize.query(
          'SELECT * FROM historial_asigancion'
        )
        const uniqueData = Array.from(new Map(data.map(item => [item.id, item])).values())
        // Si llegamos aquí, la ejecución fue exitosa
        return uniqueData
      } catch (error) {
        // Manejo de errores
        console.error('Error al procesar activos fijos', error)
        return {
          status: 'error',
          message: error.message || 'Error desconocido'
        }
      }
    })
  }

  static async ObtenerEquipoHistorial () {
    return await DbHelper.executeQuery(async () => {
      try {
        const data = await sequelize.query(
          'SELECT * FROM historial_equipo_vista'
        )
        const uniqueData = Array.from(new Map(data.map(item => [item.id, item])).values())
        // Si llegamos aquí, la ejecución fue exitosa
        return uniqueData
      } catch (error) {
        // Manejo de errores
        console.error('Error al procesar activos fijos', error)
        return {
          status: 'error',
          message: error.message || 'Error desconocido'
        }
      }
    })
  }

  static async ObtenerSolicitudes ({ logger, logContext }) {
    return await DbHelper.executeQuery(async () => {
      logger.info('Obteniendo solicitudes de producción', { logContext })
      try {
        const data = []
        let mezclas = []
        let fertilizantes = []
        let nsc = []

        let mezclasAdmin = []
        let fertilizantesAdmin = []
        let nscAdmin = []

        if ((logContext.userRol === 'administrativo' || logContext.userRol === 'adminMezclador') && logContext.userEmpresa !== 'General') {
          logger.info('Admin Mezclador', { logContext })
          if (logContext.userRol === 'adminMezclador') {
            mezclasAdmin = await sequelize.query(
              `SELECT \`id\`,\`cantidad_normalizada\`, \`centroCoste\`, \`empresa\`, \`fechaSolicitud\`, \`nombre\`, \`metodoAplicacion\`, \`presentacion\`, \`ranchoDestino\`, \`status\`, \`temporada\`, \`variedad\`, \`fechaEntrega\`, \`porcentajes\`,\`TipoAplicacion\`, \`aplicacion\`, \`convencional\` FROM \`vista_mezclas_normalizada\` WHERE \`idUsuarioSolicita\`="${logContext.userId}"`,
              { type: sequelize.QueryTypes.SELECT } // Esto devolverá un array simple
            )
            fertilizantesAdmin = await sequelize.query(
              `SELECT \`id\`, \`centroCoste\`, \`empresa\`, \`fechaSolicitud\`, \`nombre\`, \`metodoAplicacion\`, \`ranchoDestino\`, \`status\`, \`temporada\`, \`variedad\`, \`fechaEntrega\`, \`porcentajes\`,\`TipoAplicacion\`, \`aplicacion\`, \`convencional\` FROM \`vista_fertilizantes_normalizadas\` WHERE \`idUsuarioSolicita\`="${logContext.userId}"`,
              { type: sequelize.QueryTypes.SELECT } // Esto devolverá un array simple
            )
            nscAdmin = await sequelize.query(
              `SELECT \`id\`,\`cantidad_normalizada\`, \`centroCoste\`, \`empresa\`, \`fechaSolicitud\`, \`nombre\`, \`metodoAplicacion\`,\`presentacion\`, \`ranchoDestino\`, \`status\`, \`temporada\`, \`variedad\`, \`fechaEntrega\`, \`porcentajes\`,\`TipoAplicacion\`, \`aplicacion\`, \`convencional\` FROM \`vista_nsc_nomrmalizada\` WHERE \`idUsuarioSolicita\`="${logContext.userId}"`,
              { type: sequelize.QueryTypes.SELECT } // Esto devolverá un array simple
            )
          }
          mezclas = await sequelize.query(
            `SELECT \`id\`,\`cantidad_normalizada\`, \`centroCoste\`, \`empresa\`, \`fechaSolicitud\`, \`nombre\`, \`metodoAplicacion\`, \`presentacion\`, \`ranchoDestino\`, \`status\`, \`temporada\`, \`variedad\`, \`fechaEntrega\`, \`porcentajes\`,\`TipoAplicacion\`, \`aplicacion\`, \`convencional\` FROM \`vista_mezclas_normalizada\` WHERE \`empresa\`="${logContext.userEmpresa}"`,
            { type: sequelize.QueryTypes.SELECT } // Esto devolverá un array simple
          )
          fertilizantes = await sequelize.query(
            `SELECT \`id\`, \`centroCoste\`, \`empresa\`, \`fechaSolicitud\`, \`nombre\`, \`metodoAplicacion\`, \`ranchoDestino\`, \`status\`, \`temporada\`, \`variedad\`, \`fechaEntrega\`, \`porcentajes\`,\`TipoAplicacion\`, \`aplicacion\`, \`convencional\` FROM \`vista_fertilizantes_normalizadas\` WHERE \`empresa\`="${logContext.userEmpresa}"`,
            { type: sequelize.QueryTypes.SELECT } // Esto devolverá un array simple
          )
          nsc = await sequelize.query(
            `SELECT \`id\`,\`cantidad_normalizada\`, \`centroCoste\`, \`empresa\`, \`fechaSolicitud\`, \`nombre\`, \`metodoAplicacion\`,\`presentacion\`, \`ranchoDestino\`, \`status\`, \`temporada\`, \`variedad\`, \`fechaEntrega\`, \`porcentajes\`,\`TipoAplicacion\`, \`aplicacion\`, \`convencional\` FROM \`vista_nsc_nomrmalizada\` WHERE \`empresa\`="${logContext.userEmpresa}"`,
            { type: sequelize.QueryTypes.SELECT } // Esto devolverá un array simple
          )

          if (mezclasAdmin.length > 0 && fertilizantesAdmin.length > 0 && nscAdmin.length > 0) {
            mezclas = [...mezclas, ...mezclasAdmin]
          }
          if (fertilizantesAdmin.length > 0) {
            fertilizantes = [...fertilizantes, ...fertilizantesAdmin]
          }
          if (nscAdmin.length > 0) {
            nsc = [...nsc, ...nscAdmin]
          }
        } else {
          mezclas = await sequelize.query(
            'SELECT `id`,`cantidad_normalizada`, `centroCoste`, `empresa`, `fechaSolicitud`, `nombre`, `metodoAplicacion`, `presentacion`, `ranchoDestino`, `status`, `temporada`, `variedad`, `fechaEntrega`, `porcentajes`, `TipoAplicacion`, `aplicacion`, `convencional` FROM `vista_mezclas_normalizada`',
            { type: sequelize.QueryTypes.SELECT } // Esto devolverá un array simple
          )
          fertilizantes = await sequelize.query(
            'SELECT `id`, `centroCoste`, `empresa`, `fechaSolicitud`, `nombre`, `metodoAplicacion`, `ranchoDestino`, `status`, `temporada`, `variedad`, `fechaEntrega`, `porcentajes`, `TipoAplicacion`, `aplicacion`, `convencional` FROM `vista_fertilizantes_normalizadas`',
            { type: sequelize.QueryTypes.SELECT } // Esto devolverá un array simple
          )
          nsc = await sequelize.query(
            'SELECT `id`,`cantidad_normalizada`, `centroCoste`, `empresa`, `fechaSolicitud`, `nombre`, `metodoAplicacion`,`presentacion`, `ranchoDestino`, `status`, `temporada`, `variedad`, `fechaEntrega`, `porcentajes`, `TipoAplicacion`, `aplicacion`, `convencional` FROM `vista_nsc_nomrmalizada`',
            { type: sequelize.QueryTypes.SELECT } // Esto devolverá un array simple
          )
        }
        // Desglosar las solicitudes
        const resultadoNsc = await this.desgloseSolicitudes([nsc], 'NSC')
        const resultadoMezclas = await this.desgloseSolicitudes([mezclas], 'MEZCLAS')
        const resultadoFertilizantes = await this.desgloseSolicitudes([fertilizantes], 'FERTILIZANTES')

        logger.info('Desglose de solicitudes', { resultadoMezclasLength: resultadoMezclas.length, resultadoFertilizantesLength: resultadoFertilizantes.length, resultadoNscLength: resultadoNsc.length })
        data.push(...resultadoMezclas || [], ...resultadoFertilizantes || [], ...resultadoNsc || [])

        // eliminar diplicados
        const uniqueData = Array.from(new Map(data.map(item => [item.id, item])).values())

        return uniqueData
      } catch (error) {
        logger.error('Error al obtener solicitudes de producción', {
          ...logContext,
          error: error.message
        })
        if (error instanceof NotFoundError) throw error
        throw new DatabaseError('Error al obtener Solicitudes')
      }
    })
  }

  static async desgloseSolicitudes (mezclas, tipo) {
    return await DbHelper.executeQuery(async () => {
      try {
        if (!mezclas || !Array.isArray(mezclas[0])) {
          throw new ValidationError('Datos insuficientes o inválidos para desglosar solicitudes')
        }

        const resultadoMezclas = []
        // Usamos la primera posición del array ya que sequelize.query devuelve [results, metadata]
        const mezclasData = mezclas[0]

        // Obtener todos los IDs
        const mezclaIds = mezclasData.map(m => m.id).filter(id => id != null)
        if (mezclaIds.length === 0) return []

        // Consulta optimizada en bloque para todas las recetas asociadas
        const allRecetas = await SolicitudProductos.findAll({
          include: [
            {
              model: Productos,
              attributes: ['id_sap', 'nombre']
            }
          ],
          where: { id_solicitud: mezclaIds },
          attributes: ['id_solicitud', 'unidad_medida', 'cantidad']
        })

        // Agrupar recetas por id_solicitud en memoria (O(1) lookup)
        const recetasPorId = {}
        for (const item of allRecetas) {
          const m = item.toJSON()
          const id = m.id_solicitud
          if (!recetasPorId[id]) recetasPorId[id] = []
          recetasPorId[id].push(m)
        }

        // Procesar cada mezcla
        for (const mezclaData of mezclasData) {
          if (!mezclaData.id) continue

          // Obtener de memoria en vez de hacer query
          const recetaRaw = recetasPorId[mezclaData.id]

          if (!recetaRaw || recetaRaw.length === 0) {
            console.warn(`No se encontró receta para la mezcla ID: ${mezclaData.id}`)
            continue
          }
          // Transformar datos de receta
          const productos = recetaRaw.map(m => {
            return {
              unidad_medida_receta: m.unidad_medida,
              cantidad: parseFloat(m.cantidad),
              id_sap: m.producto ? m.producto.id_sap : null,
              nombre_producto: m.producto ? m.producto.nombre : 'Sin Producto'
            }
          })

          // Procesar variedades y porcentajes de manera segura
          const variedades = mezclaData.variedad?.split(',').map(v => v.trim()) || []
          const porcentajes = mezclaData.porcentajes?.split(',').map(p => p.trim()) || []
          // Validar que tengamos datos válidos
          if (!variedades.length || !porcentajes.length ||
            variedades.length !== porcentajes.length) {
            console.warn(`Datos incompletos para mezcla ID: ${mezclaData.id}`)
            continue
          }

          // Procesar cada producto para cada variedad
          productos.forEach(producto => {
            variedades.forEach((variedad, index) => {
              const porcentaje = parseFloat(porcentajes[index].replace(',', '.')) || 0
              const cantidadBase = producto.cantidad || 0
              const cantidadCalculada = (cantidadBase * porcentaje) / 100

              // Desestructuramos mezclaData excluyendo porcentajes
              const { porcentajes: _, ...mezclaDataSinPorcentajes } = mezclaData

              resultadoMezclas.push({
                ...mezclaDataSinPorcentajes,
                unidad_medida_receta: producto.unidad_medida_receta,
                id_sap: producto.id_sap,
                nombre_producto: producto.nombre_producto,
                cantidad: Number(cantidadCalculada.toFixed(2)),
                cantidad_solicitada: cantidadBase,
                tipo_mezcla: tipo,
                variedad: variedad.trim()
              })
            })
          })
        }

        return resultadoMezclas
      } catch (error) {
        console.error('Error en desgloseSolicitudes:', error)
        throw error instanceof CustomError
          ? error
          : new DatabaseError('Error al desglosar solicitudes')
      }
    })
  }
} // fin modelo
