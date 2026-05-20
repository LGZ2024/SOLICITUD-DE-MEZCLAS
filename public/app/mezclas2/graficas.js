/* eslint-disable no-undef */
import { hideSpinner, showSpinner } from '../utils/spinner.js'
import { mostrarMensaje } from '../utils/funciones.js'

// Variable global para almacenar el conjunto de datos original sin filtrar
let datosOriginales = []

// Variables globales para los gráficos
let centroCosteChart, temporadaChart, empresaChart

// ✅ Patrón reutilizable para crear gráficas
const crearGrafica = (canvasId, tipo, datos, opciones = {}) => {
  const canvas = document.getElementById(canvasId)
  if (!canvas) {
    console.warn(`Canvas ${canvasId} no encontrado`)
    return null
  }

  // Destruir gráfica anterior si existe
  if (window[`${canvasId}_instance`]) {
    window[`${canvasId}_instance`].destroy()
  }

  // Crear nueva gráfica
  window[`${canvasId}_instance`] = new Chart(canvas, {
    type: tipo,
    data: datos,
    options: { responsive: true, maintainAspectRatio: true, ...opciones }
  })

  return window[`${canvasId}_instance`]
}

// configuracion para solicitudes
const CONFIGURACION = {
  solicitudes: {
    titulos: {
      pageTitle: 'Dashboard - Solicitudes de Mezcla',
      totalRegistros: 'Total Solicitudes',
      totalCantidadPresentacion: 'Total Cantidad Por Presentación',
      promedioRegistros: 'Promedio por Solicitud',
      almacenesActivos: 'Ranchos Activos'
    },
    graficas: {
      metodo: 'Solicitudes por Método de Aplicación',
      producto: 'Top Productos Solicitados',
      timeline: 'Análisis Temporal de Solicitudes',
      centroCoste: 'Solicitudes por Centro de Coste',
      temporada: 'Solicitudes por Temporada',
      tipoAplicacion: 'Solicitudes por Tipo de Aplicación',
      aplicacion: 'Solicitudes por Aplicación',
      convencional: 'Solicitudes Convencionales vs No Convencionales'
    },
    filtros: [
      'fechaInicio', 'fechaFin', 'rancho', 'centroCoste', 'empresa',
      'metodoAplicacion', 'presentacion', 'temporada', 'producto',
      'tipo', 'usuario', 'status', 'tipoAplicacion', 'aplicacion', 'convencional'
    ],
    campos: {
      fecha: 'fechaSolicitud',
      fechaEntrega: 'fechaEntrega',
      cantidadNormalizada: 'cantidad_normalizada',
      rancho: 'ranchoDestino',
      centroCoste: 'centroCoste',
      empresa: 'empresa',
      metodoAplicacion: 'metodoAplicacion',
      presentacion: 'presentacion',
      temporada: 'temporada',
      producto: 'nombre_producto',
      tipo: 'tipo_mezcla',
      usuario: 'nombre',
      cantidad: 'cantidad',
      cantidadSolicitada: 'cantidad_solicitada',
      status: 'status',
      variedad: 'variedad',
      tipoAplicacion: 'TipoAplicacion',
      aplicacion: 'aplicacion',
      convencional: 'convencional'
    },
    // Identificador único compuesto para manejar duplicados correctamente
    uniqueKey: ['id', 'id_sap'], // Combinación de ID solicitud + ID producto
    alertas: {
      tiempoEntregaAlto: 7, // días
      eficienciaBaja: 80 // porcentaje
    }
  },

  activos: {
    titulos: {
      pageTitle: 'Dashboard - Activos Fijos',
      totalRegistros: 'Total Activos',
      departamentosActivos: 'Departamentos'
    },
    graficas: {
      empresa: 'Activos por Empresa',
      ubicacion: 'Activos por Ubicación/Rancho',
      estado: 'Activos por Estado',
      tipoEquipo: 'Activos por Tipo de Equipo'
    },
    filtros: ['fechaInicio', 'fechaFin', 'centroCoste', 'empresa', 'estado', 'tipoEquipo', 'ubicacion'],
    campos: {
      equipo: 'equipo',
      empresa: 'empresa_pertenece',
      centroCoste: 'centro_coste',
      estado: 'status',
      departamento: 'departamento',
      ubicacion: 'ubicacion'
    }
  }

}
// Colores predefinidos para las gráficas
const chartColors = {
  primary: ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#F44336', '#00BCD4', '#795548', '#607D8B'],
  secondary: ['#81C784', '#64B5F6', '#FFB74D', '#BA68C8', '#E57373', '#4DD0E1', '#A1887F', '#90A4AE']
}
// Campos comunes para el valor a sumar
const camposDeValor = ['cantidad_normalizada', 'cantidad', 'existencia', 'volumen', 'kg_total', 'kg_por_ha']

// Función debounce para optimizar filtros
const debounce = (func, wait) => {
  let timeout
  return function executedFunction (...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Sistema de cache para datos procesados
const cache = new Map()
// const getCachedData = (key, processor, data) => {
//   if (!cache.has(key)) {
//     cache.set(key, processor(data))
//   }
//   return cache.get(key)
// }

// Función para limpiar cache cuando cambien los datos
const limpiarCache = () => {
  cache.clear()
}

// Función para generar colores consistentes
const getColor = (index) => {
  return chartColors.primary[index % chartColors.primary.length]
}

// Función auxiliar para obtener la clase de color según el status
const getStatusColor = (status) => {
  // Esta función parece específica para 'solicitudes', se puede eliminar si no se usa en otros lados.
  return ''
}
// Función para obtener la configuración según el tipo
const getConfig = (tipo) => CONFIGURACION[tipo] || CONFIGURACION.solicitudes

// Función para limpiar strings (eliminar espacios y tabulaciones)
const limpiarString = (texto) => {
  if (texto == null) return 'sin especificar' // ✅ CORREGIDO: Minúscula consistente
  return String(texto)
    .toLowerCase() // ✅ Aplicar primero para garantizar consistencia
    .trim()
    .replace(/[\t\n\r]/g, ' ') // Reemplazar tabs y enters con espacios
    .replace(/\s+/g, ' ') // Consolidar espacios múltiples a uno
    .replace(/[^\w\s-áéíóúñüáéíóúñü]/g, '') // Eliminar caracteres especiales (mantener guiones, números, letras)
    .trim() // Trim final para eliminar espacios al inicio/final después de regex
}

// Función para validar datos antes de procesarlos
const prepararYValidarDatos = (datos, tipo) => {
  if (!Array.isArray(datos)) {
    console.error('Los datos no son un array válido')
    return []
  }

  const config = getConfig(tipo)

  // Helper para parsear fechas de forma robusta
  const parsearFecha = (fechaStr) => {
    if (!fechaStr || fechaStr === '0000-00-00' || fechaStr === '') return null

    // Intenta formato DD/MM/YYYY
    const partes = String(fechaStr).match(/^(\d{2})\/(\d{2})\/(\d{4})/)
    if (partes) {
      // Formato DD/MM/YYYY -> YYYY-MM-DD para que `new Date` sea consistente
      return new Date(`${partes[3]}-${partes[2]}-${partes[1]}T00:00:00Z`)
    }

    // Para formatos YYYY-MM-DD y otros compatibles con new Date
    const fecha = new Date(fechaStr)
    // Si la fecha es válida, la retornamos. Si no, null.
    return !isNaN(fecha.getTime()) ? fecha : null
  }

  // Helper para encontrar un campo de cantidad válido
  const obtenerCantidad = (item) => {
    // Buscar en el orden de preferencia de campos de cantidad
    for (const campo of camposDeValor) {
      if (item[campo] !== undefined && item[campo] !== null && item[campo] !== '') {
        const valor = parseFloat(item[campo])
        if (!isNaN(valor) && valor > 0) {
          return valor
        }
      }
    }
    return null
  }

  const datosNormalizados = datos.map(item => {
    const itemNormalizado = { ...item }
    // 1. Normaliza la fecha a un objeto Date o null
    const fechaParsada = parsearFecha(item[config.campos.fecha])

    // Normalizar campos de texto
    itemNormalizado.centroCosteNormalizado = limpiarString(item.centroCoste || item.centro_coste || item.centro_costos || 'sin especificar')
    itemNormalizado.empresaNormalizada = limpiarString(item.empresa || item.empresa_pertenece || 'sin especificar')

    // 2. Obtener cantidad válida de cualquier campo disponible
    if (tipo !== 'activos') itemNormalizado.cantidadValida = obtenerCantidad(item)
    // 3. Normalizar campos para filtros - TODOS los campos de filtro se normalizan aquí
    if (tipo !== 'activos') itemNormalizado.fechaNormalizada = fechaParsada || new Date() // Usar fecha actual como fallback si no hay fecha válida
    if (tipo === 'solicitudes' || tipo === 'activos') itemNormalizado.ubicacionNormalizada = limpiarString(item.ranchoDestino || item.almacen || item.ubicacion || item.rancho || 'sin especificar')
    if (tipo === 'solicitudes') itemNormalizado.temporadaNormalizada = limpiarString(item.temporada || 'sin especificar')
    if (tipo === 'solicitudes') itemNormalizado.productoNormalizado = limpiarString(item.nombre_producto || 'sin especificar')
    if (tipo === 'solicitudes' || tipo === 'activos') itemNormalizado.statusNormalizado = limpiarString(item.status || 'sin especificar')
    if (tipo === 'solicitudes') {
      itemNormalizado.tipoAplicacionNormalizado = limpiarString(item.TipoAplicacion || 'sin especificar')
      itemNormalizado.aplicacionNormalizada = limpiarString(item.aplicacion || 'sin especificar')
      itemNormalizado.convencionalNormalizado = item.convencional != null ? String(item.convencional) : 'sin especificar'
    }
    if (tipo === 'activos') itemNormalizado.equipoNormalizado = limpiarString(item.equipo || 'sin especificar')
    if (tipo === 'activos') itemNormalizado.departamentoNormalizado = limpiarString(item.departamento || 'sin especificar')
    return itemNormalizado
  })

  // Para poblar filtros, incluir TODOS los registros normalizados (incluso sin cantidad)
  // Para gráficas/análisis, filtrar solo los que tienen cantidad válida
  const datosFiltradosPorCantidad = datosNormalizados.filter(item => {
    const tieneCantidad = item.cantidadValida !== null && item.cantidadValida !== undefined
    return tieneCantidad
  })

  if (datosFiltradosPorCantidad.length === 0 && datosNormalizados.length > 0) {
    console.warn('⚠️ Aviso: Todos los registros fueron filtrados. Revisando primeros registros:')
  }

  // Retornar datos normalizados (sin filtrar) para que poblarFiltros() tenga acceso a todos
  return datosNormalizados
}

// Función para formatear números
const formatearNumero = (numero) => {
  const num = parseFloat(numero)
  if (isNaN(num)) return '0'
  return new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(num)
}

// Función para actualizar títulos del dashboard según el tipo de datos
const actualizarTitulosDashboard = (config) => {
  const tipoDatos = localStorage.getItem('dashboardTipo')

  // Actualizar título de la página
  if (config.titulos && config.titulos.pageTitle) {
    document.title = config.titulos.pageTitle
  }

  // Actualizar títulos de las estadísticas
  const totalRegistrosLabel = document.querySelector('h6.text-muted.font-weight-normal')
  if (totalRegistrosLabel && config.titulos && config.titulos.totalRegistros) {
    totalRegistrosLabel.textContent = config.titulos.totalRegistros
  }

  // Función auxiliar para actualizar título de una gráfica de forma segura
  const actualizarTituloGrafica = (canvasId, titulo) => {
    const canvas = document.getElementById(canvasId)
    if (canvas && titulo) {
      const cardTitle = canvas.closest('.card')?.querySelector('.card-title')
      if (cardTitle) {
        cardTitle.textContent = titulo
      }
    }
  }

  // Actualizar títulos comunes según el tipo
  actualizarTituloGrafica('centroCosteChart', config.graficas.centroCoste)

  if (tipoDatos === 'solicitudes') {
    actualizarTituloGrafica('temporadaChart', config.graficas.temporada)
  }
}

// Función para poblar los menús desplegables de los filtros
const poblarFiltros = (datos, config) => {
  try {
    const tipoDatos = localStorage.getItem('dashboardTipo')

    if (!config || !config.campos) {
      console.error('Configuración no válida:', config)
      return
    }

    // Sets para valores únicos
    const conjuntos = {
      centroCoste: new Set(),
      empresa: new Set(),
      rancho: new Set()
    }

    // Agregar temporada para solicitudes
    if (tipoDatos === 'solicitudes') {
      conjuntos.temporada = new Set()
    }

    // Agregar filtros específicos para solicitudes
    if (tipoDatos === 'solicitudes') {
      conjuntos.tipo = new Set()
      conjuntos.presentacion = new Set()
      conjuntos.metodoAplicacion = new Set()
      conjuntos.producto = new Set()
      conjuntos.usuario = new Set()
      conjuntos.status = new Set()
      conjuntos.tipoAplicacion = new Set()
      conjuntos.aplicacion = new Set()
      conjuntos.convencional = new Set()
    }
    if (tipoDatos === 'activos') {
      conjuntos.estado = new Set()
      conjuntos.tipoActivo = new Set()
      conjuntos.departamento = new Set()
      conjuntos.ubicacion = new Set()
    }

    // Poblar los conjuntos con valores de los datos
    datos.forEach(item => {
      // Centro de coste - usar campo ya normalizado
      if (item.centroCosteNormalizado && item.centroCosteNormalizado !== 'sin especificar') {
        conjuntos.centroCoste.add(item.centroCosteNormalizado)
      }

      // Empresa - usar campo ya normalizado
      if (item.empresaNormalizada && item.empresaNormalizada !== 'sin especificar') {
        conjuntos.empresa.add(item.empresaNormalizada)
      }

      // Rancho (para solicitudes) - usar campo ya normalizado
      if (tipoDatos === 'solicitudes') {
        if (item.ubicacionNormalizada && item.ubicacionNormalizada !== 'sin especificar') {
          conjuntos.rancho.add(item.ubicacionNormalizada)
        }
      }

      // Temporada - usar campo ya normalizado
      if (tipoDatos === 'solicitudes') {
        if (item.temporadaNormalizada && item.temporadaNormalizada !== 'sin especificar') {
          conjuntos.temporada.add(item.temporadaNormalizada)
        }
      }

      // Filtros específicos para solicitudes
      if (tipoDatos === 'solicitudes') {
        const tipo = limpiarString(item.tipo_mezcla || '')
        if (tipo && tipo !== 'sin especificar') conjuntos.tipo.add(tipo)

        const presentacion = limpiarString(item.presentacion || '')
        if (presentacion && presentacion !== 'sin especificar') conjuntos.presentacion.add(presentacion)

        const metodo = limpiarString(item.metodoAplicacion || '')
        if (metodo && metodo !== 'sin especificar') conjuntos.metodoAplicacion.add(metodo)

        const producto = limpiarString(item.nombre_producto || '')
        if (producto && producto !== 'sin especificar') conjuntos.producto.add(producto)

        const usuario = limpiarString(item.nombre || '')
        if (usuario && usuario !== 'sin especificar') conjuntos.usuario.add(usuario)

        const status = limpiarString(item.status || '')
        if (status && status !== 'sin especificar') conjuntos.status.add(status)

        if (item.tipoAplicacionNormalizado && item.tipoAplicacionNormalizado !== 'sin especificar') conjuntos.tipoAplicacion.add(item.tipoAplicacionNormalizado)
        if (item.aplicacionNormalizada && item.aplicacionNormalizada !== 'sin especificar') conjuntos.aplicacion.add(item.aplicacionNormalizada)
        if (item.convencionalNormalizado && item.convencionalNormalizado !== 'sin especificar') conjuntos.convencional.add(item.convencionalNormalizado)
      }

      // Filtros específicos para activos
      if (tipoDatos === 'activos') {
        if (item.statusNormalizado && item.statusNormalizado !== 'sin especificar') conjuntos.estado.add(item.statusNormalizado)
        if (item.equipoNormalizado && item.equipoNormalizado !== 'sin especificar') conjuntos.tipoActivo.add(item.equipoNormalizado)
        if (item.departamentoNormalizado && item.departamentoNormalizado !== 'sin especificar') conjuntos.departamento.add(item.departamentoNormalizado)
        if (item.ubicacionNormalizada && item.ubicacionNormalizada !== 'sin especificar') conjuntos.ubicacion.add(item.ubicacionNormalizada)
      }
    })

    // Poblar los selectores - mapear correctamente los nombres de los filtros
    const mapeoFiltros = {
      centroCoste: 'filtroCentroCoste',
      empresa: 'filtroEmpresa',
      rancho: 'filtroRancho',
      temporada: 'filtroTemporada',
      tipo: 'filtroTipo',
      presentacion: 'filtroPresentacion',
      metodoAplicacion: 'filtroMetodoAplicacion',
      producto: 'filtroProducto',
      usuario: 'filtroUsuario',
      status: 'filtroStatus',
      tipoAplicacion: 'filtroTipoAplicacion',
      aplicacion: 'filtroAplicacion',
      convencional: 'filtroConvencional',
      estado: 'filtroEstado',
      tipoActivo: 'filtroTipoActivo',
      departamento: 'filtroDepartamentos',
      ubicacion: 'filtroUbicacion'
    }

    Object.entries(conjuntos).forEach(([campo, valores]) => {
      const selectId = mapeoFiltros[campo]
      if (selectId) {
        poblarSelect(selectId, valores)
      }
    })
  } catch (error) {
    console.error('Error al poblar filtros:', error)
  }
}

// Función auxiliar para poblar un select
const poblarSelect = (selectId, valores) => {
  const select = document.getElementById(selectId)
  if (!select) return

  // Convertir a array de strings únicos y limpiar cualquier valor nulo/undefined
  const uniqueValues = Array.from(new Set(Array.from(valores || [])
    .map(v => String(v).trim())
    .filter(v => v !== '' && v !== 'undefined' && v !== 'null')))
    .sort()

  // Guardar valor actual
  const valorActual = select.value

  // Limpiar y agregar opción por defecto
  select.innerHTML = ''
  const optionDefault = document.createElement('option')
  optionDefault.value = ''
  optionDefault.textContent = selectId.toLowerCase().includes('empresa') || selectId.toLowerCase().includes('variedad') ? 'Todas' : 'Todos'
  select.appendChild(optionDefault)

  // Agregar valores únicos
  uniqueValues.forEach(valor => {
    const option = document.createElement('option')
    option.value = valor
    // Capitalizar primera letra para mejorar visualización
    option.textContent = valor.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
    select.appendChild(option)
  })

  // Restaurar valor si aún existe
  if (uniqueValues.includes(valorActual)) {
    select.value = valorActual
  }
}

// Función para contar solicitudes únicas sin perder los datos de los productos para cálculos.
const obtenerSolicitudesUnicas = (datos) => {
  // Usamos un Map para quedarnos con la primera aparición de cada 'id' de solicitud.
  // Esto es solo para contar, no para procesar los productos.
  return Array.from(new Map(datos.map(item => [item.id, item])).values())
}

// Función para aplicar los filtros seleccionados al conjunto de datos
const aplicarFiltros = () => {
  const tipoDatos = localStorage.getItem('dashboardTipo')

  try {
    // 1. Obtenemos los valores actuales de cada filtro
    const fechaInicio = document.getElementById('filtroFechaInicio')?.value || ''
    const fechaFin = document.getElementById('filtroFechaFin')?.value || ''
    const rancho = (tipoDatos === 'solicitudes') ? (document.getElementById('filtroRancho')?.value || '') : ''
    const temporada = (tipoDatos === 'solicitudes') ? (document.getElementById('filtroTemporada')?.value || '') : ''
    const empresa = document.getElementById('filtroEmpresa')?.value || ''
    const centroCoste = document.getElementById('filtroCentroCoste')?.value || ''
    const eficiencia = document.getElementById('filtroEficiencia')?.value || ''
    const tiempoEntrega = document.getElementById('filtroTiempoEntrega')?.value || ''

    // Filtros específicos para solicitudes
    const tipo = tipoDatos === 'solicitudes' ? (document.getElementById('filtroTipo')?.value || '') : ''
    const presentacion = tipoDatos === 'solicitudes' ? (document.getElementById('filtroPresentacion')?.value || '') : ''
    const metodoAplicacion = tipoDatos === 'solicitudes' ? (document.getElementById('filtroMetodoAplicacion')?.value || '') : ''
    const producto = tipoDatos === 'solicitudes' ? (document.getElementById('filtroProducto')?.value || '') : ''
    const usuario = tipoDatos === 'solicitudes' ? (document.getElementById('filtroUsuario')?.value || '') : ''
    const status = tipoDatos === 'solicitudes' ? (document.getElementById('filtroStatus')?.value || '') : ''
    const tipoAplicacion = tipoDatos === 'solicitudes' ? (document.getElementById('filtroTipoAplicacion')?.value || '') : ''
    const aplicacion = tipoDatos === 'solicitudes' ? (document.getElementById('filtroAplicacion')?.value || '') : ''
    const convencional = tipoDatos === 'solicitudes' ? (document.getElementById('filtroConvencional')?.value || '') : ''

    // Filtros específicos para activos
    const estado = tipoDatos === 'activos' ? (document.getElementById('filtroEstado')?.value || '') : ''
    const tipoActivo = tipoDatos === 'activos' ? (document.getElementById('filtroTipoActivo')?.value || '') : ''
    const departamento = tipoDatos === 'activos' ? (document.getElementById('filtroDepartamentos')?.value || '') : ''
    const ubicacion = tipoDatos === 'activos' ? (document.getElementById('filtroUbicacion')?.value || '') : ''

    // 2. Usamos .filter() sobre los datos originales
    const datosFiltrados = datosOriginales.filter(item => {
      // Primero filtrar por cantidad válida (para gráficas y análisis) - NO para activos
      if (tipoDatos !== 'activos' && (item.cantidadValida === null || item.cantidadValida === undefined)) return false

      // Filtro por Fecha (usando el campo normalizado)
      if (fechaInicio && (!item.fechaNormalizada || item.fechaNormalizada < new Date(fechaInicio + 'T00:00:00Z'))) return false
      if (fechaFin && (!item.fechaNormalizada || item.fechaNormalizada > new Date(fechaFin + 'T00:00:00Z'))) return false

      // Filtro por Rancho (si hay un valor seleccionado)
      // Usamos el campo normalizado 'ubicacionNormalizada'
      if (rancho && item.ubicacionNormalizada !== rancho) return false

      if (tipoDatos === 'solicitudes' && temporada && item.temporadaNormalizada !== temporada) return false

      // Filtro por Empresa - usar campo normalizado
      if (empresa && item.empresaNormalizada !== empresa) return false

      // Filtro por Centro de Coste
      // Usamos el campo normalizado 'centroCosteNormalizado'
      if (centroCoste && item.centroCosteNormalizado !== centroCoste) return false

      // Filtros específicos para solicitudes
      if (tipoDatos === 'solicitudes') {
        if (tipo && limpiarString(item.tipo_mezcla || '') !== tipo) return false
        if (presentacion && limpiarString(item.presentacion || '') !== presentacion) return false
        if (metodoAplicacion && limpiarString(item.metodoAplicacion || '') !== metodoAplicacion) return false
        if (producto && limpiarString(item.nombre_producto || '') !== producto) return false
        if (usuario && limpiarString(item.nombre || '') !== usuario) return false
        if (status && limpiarString(item.status || '') !== status) return false
        if (tipoAplicacion && item.tipoAplicacionNormalizado !== tipoAplicacion) return false
        if (aplicacion && item.aplicacionNormalizada !== aplicacion) return false
        if (convencional && item.convencionalNormalizado !== convencional) return false
      }

      // Filtros específicos para activos
      if (tipoDatos === 'activos') {
        if (estado && item.statusNormalizado !== estado) {
          return false
        }
        if (tipoActivo && item.equipoNormalizado !== tipoActivo) {
          return false
        }
        if (ubicacion && item.ubicacionNormalizada !== ubicacion) {
          return false
        }
        if (departamento && item.departamentoNormalizado !== departamento) {
          return false
        }
      }

      // Filtro de eficiencia
      if (eficiencia) {
        const eficienciaCalculada = (item.cantidad / item.cantidad_solicitada) * 100
        switch (eficiencia) {
          case 'alta':
            if (eficienciaCalculada <= 95) return false
            break
          case 'media':
            if (eficienciaCalculada < 80 || eficienciaCalculada > 95) return false
            break
          case 'baja':
            if (eficienciaCalculada >= 80) return false
            break
        }
      }
      // Filtro de tiempo de entrega
      if (tiempoEntrega && item.fechaEntrega && item.fechaSolicitud) {
        const dias = Math.floor(
          (new Date(item.fechaEntrega) - new Date(item.fechaSolicitud)) /
          (1000 * 60 * 60 * 24)
        )
        if (dias > parseInt(tiempoEntrega)) return false
      }
      return true
    })
    // VERIFICAR ALERTAS
    verificarAlertas(datosFiltrados)

    // VERIFICAR ALERTAS
    verificarAlertas(datosFiltrados)

    // Limpiar cache cuando se aplican filtros
    limpiarCache()

    return datosFiltrados
  } catch (error) {
    console.error('Error al aplicar filtros:', error)
    mostrarMensaje('Error al aplicar filtros. Por favor, inténtalo de nuevo.', 'danger')
    return datosOriginales
  }
}

// 🚀 SISTEMA DE ALERTAS AUTOMÁTICAS
const verificarAlertas = (datos) => {
  const config = getConfig(localStorage.getItem('dashboardTipo'))
  if (!config.alertas) return

  // Verificar consumo alto
  const consumoTotal = datos.reduce((acc, item) => {
    return acc + (parseFloat(item.cantidad || item.existencia || 0))
  }, 0)

  if (consumoTotal > config.alertas.consumoAlto) {
    mostrarMensaje(`⚠️ Consumo alto detectado: ${formatearNumero(consumoTotal.toFixed(2))} L`, 'warning')
  }

  // Verificar rendimiento bajo (solo para activos)
  if (localStorage.getItem('dashboardTipo') === 'activos') {
    const rendimientoPromedio = datos.reduce((acc, item) => {
      return acc + (parseFloat(item.rendimiento || 0)) // ✅ Corregido: rendimiento
    }, 0) / datos.length

    if (rendimientoPromedio < config.alertas.rendimientoBajo) {
      mostrarMensaje(`⚠️ Rendimiento bajo detectado: ${rendimientoPromedio.toFixed(2)} km/L`,
        'warning')
    }
  }
}

// funcion para destruir graficas
const destruirGraficas = () => {
  try {
    // Destruir gráficas locales
    [almacenChart, centroCosteChart, temporadaChart,
      empresaChart, unidadChart, rendimientoChart].forEach(chart => {
      try {
        if (chart && typeof chart.destroy === 'function') {
          chart.destroy()
        }
      } catch (err) {
        console.debug('Error destroying local chart:', err.message)
      }
    })

    // Destruir gráficas de solicitudes almacenadas en window
    const graficasSolicitudes = [
      'eficienciaChart', 'tiempoEntregaChart', 'metodoChart',
      'variedadChart', 'statusChart', 'timelineChart', 'productoChart',
      'tipoAplicacionChart', 'aplicacionChart', 'convencionalChart'
    ]
    graficasSolicitudes.forEach(nombreGrafica => {
      try {
        const chart = window[nombreGrafica]
        // Validar que sea un objeto con método destroy
        if (chart && typeof chart === 'object' && typeof chart.destroy === 'function') {
          chart.destroy()
        }
      } catch (err) {
        console.debug(`Error destroying ${nombreGrafica}:`, err.message)
      }
      // Limpiar referencia
      try {
        if (window[nombreGrafica]) {
          delete window[nombreGrafica]
        }
      } catch (err) {
        // Ignorar si no se puede borrar
      }
    })
  } catch (err) {
    console.debug('Error in destruirGraficas:', err.message)
  }
}
// Función que actualiza todas las visualizaciones con los datos proporcionados
const actualizarVistas = (datos) => {
  const tipoDatos = localStorage.getItem('dashboardTipo')
  const config = getConfig(tipoDatos)

  // Destruir gráficas existentes
  destruirGraficas()

  // Actualizar estadísticas
  actualizarEstadisticas(datos, config)

  //

  // Crear gráficas según el tipo
  switch (tipoDatos) {
    case 'solicitudes':
      crearGraficaCentroCoste(datos)
      crearGraficaEmpresa(datos)
      crearGraficaTemporada(datos)
      crearGraficaMetodoAplicacion(datos)
      crearGraficaTiempoEntrega(datos)
      crearGraficaVariedad(datos)
      crearGraficaEficiencia(datos)
      crearGraficaProducto(datos)
      crearGraficaEmpresaTipo(datos)
      crearGraficaTipoAplicacion(datos)
      crearGraficaAplicacion(datos)
      crearGraficaConvencional(datos)
      break
    case 'activos':
      crearGraficaEmpresaActivos(datos)
      crearGraficaUbicacion(datos)
      crearGraficaEstadoActivos(datos)
      crearGraficaTipoEquipo(datos)
      crearGraficaDepartamento(datos)
      break
  }
}

// Función genérica para procesar y agrupar datos
const procesarDatosAgrupados = (datos, { keyFields, valueFields, topN = null }) => {
  const agrupacion = {}
  datos.forEach(item => {
    // Encontrar el primer campo de clave válido o usar 'Sin especificar'
    const key = keyFields.map(k => item[k]).find(val => val) || 'Sin especificar'
    const label = limpiarString(key.trim())

    // Encontrar el primer campo de valor válido o usar 0
    const value = valueFields.map(v => item[v]).find(val => val !== undefined) || 0
    const cantidad = parseFloat(value)

    if (agrupacion[label]) {
      agrupacion[label] += cantidad
    } else {
      agrupacion[label] = cantidad
    }
  })

  let sorted = Object.entries(agrupacion)

  // Ordenar y cortar si se especifica topN
  if (topN) {
    sorted = sorted.sort(([, a], [, b]) => b - a).slice(0, topN)
  }

  return {
    labels: sorted.map(([label]) => label),
    data: sorted.map(([, value]) => value),
    colors: sorted.map((_, index) => getColor(index))
  }
}

// Función específica para contar activos (no sumar valores)
const procesarDatosActivosConteo = (datos, { keyFields, topN = null }) => {
  const agrupacion = {}
  datos.forEach(item => {
    // Encontrar el primer campo de clave válido o usar 'Sin especificar'
    const key = keyFields.map(k => item[k]).find(val => val) || 'Sin especificar'
    const label = limpiarString(key.trim())

    // Simplemente contar: cada registro = 1 activo
    if (agrupacion[label]) {
      agrupacion[label] += 1
    } else {
      agrupacion[label] = 1
    }
  })

  let sorted = Object.entries(agrupacion)

  // Ordenar y cortar si se especifica topN
  if (topN) {
    sorted = sorted.sort(([, a], [, b]) => b - a).slice(0, topN)
  }

  return {
    labels: sorted.map(([label]) => label),
    data: sorted.map(([, value]) => value),
    colors: sorted.map((_, index) => getColor(index))
  }
}

const procesarDatosCentroCoste = (datos) => {
  return procesarDatosAgrupados(datos, { keyFields: ['centroCosteNormalizado'], valueFields: camposDeValor, topN: 10 })
}

const procesarDatosTemporada = (datos) => {
  return procesarDatosAgrupados(datos, { keyFields: ['temporadaNormalizada'], valueFields: camposDeValor })
}
const procesarDatosEmpresa = (datos) => {
  return procesarDatosAgrupados(datos, {
    keyFields: ['empresaNormalizada'],
    valueFields: camposDeValor,
    topN: 8
  })
}

const procesarEmpresaTipo = (datos) => {
  const agrupacion = {} // { empresa: { tipo: count } }
  const tiposSet = new Set()

  datos.forEach(d => {
    const empresa = d.empresaNormalizada || 'sin especificar'
    const tipo = d.tipo_mezcla || 'sin especificar'
    tiposSet.add(tipo)

    if (!agrupacion[empresa]) agrupacion[empresa] = {}
    agrupacion[empresa][tipo] = (agrupacion[empresa][tipo] || 0) + 1
  })

  // Ordenar empresas por volumen total para que se vea mejor
  const empresas = Object.keys(agrupacion).sort((a, b) => {
    const totalA = Object.values(agrupacion[a]).reduce((acc, val) => acc + val, 0)
    const totalB = Object.values(agrupacion[b]).reduce((acc, val) => acc + val, 0)
    return totalB - totalA
  }).slice(0, 10) // Top 10 empresas

  const tipos = Array.from(tiposSet).sort()

  const datasets = tipos.map((tipo, idx) => {
    return {
      label: tipo.charAt(0).toUpperCase() + tipo.slice(1).toLowerCase(),
      data: empresas.map(empresa => agrupacion[empresa][tipo] || 0),
      backgroundColor: getColor(idx),
      borderWidth: 1
    }
  })

  return { labels: empresas.map(e => e.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')), datasets }
}

const procesarDatosProducto = (datos) => {
  return procesarDatosAgrupados(datos, {
    keyFields: ['productoNormalizado'],
    valueFields: camposDeValor,
    topN: 10
  })
}

const procesarDatosTipoAplicacion = (datos) => {
  return procesarDatosAgrupados(datos, { keyFields: ['tipoAplicacionNormalizado'], valueFields: camposDeValor })
}

const procesarDatosAplicacion = (datos) => {
  return procesarDatosAgrupados(datos, { keyFields: ['aplicacionNormalizada'], valueFields: camposDeValor })
}

const procesarDatosConvencional = (datos) => {
  const procesado = procesarDatosAgrupados(datos, { keyFields: ['convencionalNormalizado'], valueFields: camposDeValor })
  procesado.labels = procesado.labels.map(label => label === '1' ? 'Sí' : (label === '0' ? 'No' : label))
  return procesado
}
// Función para actualizar estadísticas
const actualizarEstadisticas = (datos) => {
  const tipoDatos = localStorage.getItem('dashboardTipo')
  // variables globales funcion
  let totalRegistros
  let datosParaCalculo
  // Calcular totales y promedios
  if (tipoDatos === 'solicitudes') {
    // Para contar el número de tarjetas de solicitud, contamos los IDs únicos.
    totalRegistros = obtenerSolicitudesUnicas(datos).length
    datosParaCalculo = datos // Usamos todos los datos (productos) para los cálculos
  } else {
    totalRegistros = datos.length
  }

  if (tipoDatos === 'solicitudes') {
    // calcular cantidad por presentacion
    const cantidadPorPresentacion = datosParaCalculo.reduce((acc, item) => {
      const presentacion = limpiarString(item.presentacion)
      const cantidad = parseFloat(item.cantidad_normalizada) || 0
      if (presentacion) {
        if (!acc[presentacion]) {
          acc[presentacion] = 0
        }
        acc[presentacion] += cantidad
      }
      return acc
    }, {})
    // Dentro de actualizarEstadisticas, después de calcular cantidadPorPresentacion
    const presentacionesFiltradas = Object.entries(cantidadPorPresentacion)
      .filter(([presentacion, cantidad]) =>
        presentacion !== 'Sin especificar' && presentacion !== 'No aplica' && cantidad > 0
      )
      .sort((a, b) => b[1] - a[1]) // Opcional: ordenar por cantidad

    const contenedorPresentacion = document.getElementById('presentacionTotales')
    contenedorPresentacion.innerHTML = '' // Limpiar contenido previo

    presentacionesFiltradas.forEach(([presentacion, cantidad]) => {
      const elemento = document.createElement('div')
      elemento.className = 'mb-2'
      elemento.innerHTML = `
    <h4 class="mb-0">${formatearNumero(cantidad.toFixed(2))}</h4>
    <p class="text-muted font-weight-normal small text-capitalize">${presentacion.toLowerCase()}</p>
  `
      contenedorPresentacion.appendChild(elemento)
    })

    // Calcular totales por tipo
    const totalesPorTipo = datosParaCalculo.reduce((acc, item) => {
      const tipo = item.tipo_mezcla || 'Sin especificar'
      acc[tipo] = (acc[tipo] || 0) + 1
      return acc
    }, {})

    // Actualizar el total general
    const totalElement = document.getElementById('totalSalidas')
    totalElement.innerHTML = `
        <h3 class="mb-0">${formatearNumero(totalRegistros)}</h3>
    `

    // Actualizar los totales por tipo
    const tipoElement = document.getElementById('totalPorTipo')
    if (tipoElement) {
      tipoElement.innerHTML = Object.entries(totalesPorTipo)
        .sort((a, b) => b[1] - a[1]) // Ordenar por cantidad
        .map(([tipo, cantidad]) => `
                <div class="text-muted">
                    <span class="text-capitalize">${tipo.toLowerCase()}</span>: 
                    <span class="font-weight-bold">${formatearNumero(cantidad)}</span>
                </div>
            `).join('')
    }

    // Calcular totales por status
    const statusPorTipo = datosParaCalculo.reduce((acc, item) => {
      const status = item.status || 'Sin especificar'
      acc[status] = (acc[status] || 0) + 1
      return acc
    }, {})

    // Actualizar el contenedor de status
    const statusElement = document.getElementById('statusTotales')
    if (statusElement) {
      const ordenStatus = ['Proceso', 'Completada', 'Pendiente', 'Cancelada']
      statusElement.innerHTML = Object.entries(statusPorTipo)
        .sort((a, b) => {
          const indexA = ordenStatus.indexOf(a[0])
          const indexB = ordenStatus.indexOf(b[0])
          return indexA - indexB
        })
        .map(([status, cantidad]) => `
                    <div class="mb-2">
                        <h4 class="mb-0 ${getStatusColor(status)}">${formatearNumero(cantidad)}</h4>
                        <p class="text-muted font-weight-normal small">${status}</p>
                    </div>
                `).join('')
    }

    // Actualizar estadísticas de tiempo
    const stats = calcularEstadisticasTiempo(datos)
    const tiempoElement = document.getElementById('tiempoEntregaTotales')
    if (tiempoElement) {
      tiempoElement.innerHTML = `
        <div class="mb-2">
            <h4 class="mb-0">${stats.promedioDias} días</h4>
            <p class="text-muted font-weight-normal">Promedio General</p>
        </div>
        ${stats.porTipo.map(t => `
            <div class="mt-2">
                <small class="text-muted">${t.tipo}: ${t.promedio} días</small>
            </div>
        `).join('')}
    `

      // Actualizar eficiencia
      const eficiencia = calcularEficiencia(datos)
      const eficienciaElement = document.getElementById('eficienciaTotales')
      if (eficienciaElement) {
        const porcentajeEficiencia = (eficiencia.totalEntregado / eficiencia.totalSolicitado * 100).toFixed(1)
        eficienciaElement.innerHTML = `
        <div class="mb-2">
            <h4 class="mb-0">${porcentajeEficiencia}%</h4>
            <p class="text-muted font-weight-normal">Eficiencia Global</p>
        </div>
        <div class="mt-2">
            <small class="text-muted">
                Entregado: ${formatearNumero(eficiencia.totalEntregado)}
                <br>
                Solicitado: ${formatearNumero(eficiencia.totalSolicitado)}
            </small>
        </div>
    `
      }
    }
    calcularEstadisticasTemporales(datos)
  }

  if (tipoDatos === 'activos') {
    // Calcular estadísticas para activos

    // Calcular el número de departamentos únicos
    const departamentosUnicos = new Set(datos.map(item => item.departamentoNormalizado).filter(d => d !== 'sin especificar')).size

    totalRegistros = datos.length

    // Actualizar estadísticas generales
    const totalSalidasEl = document.getElementById('totalSalidas')
    if (totalSalidasEl) totalSalidasEl.textContent = formatearNumero(totalRegistros)

    const totalDeptosEl = document.getElementById('totalDepartamentos')
    if (totalDeptosEl) totalDeptosEl.textContent = formatearNumero(departamentosUnicos)
  }
}
// Función para calcular estadísticas de tiempo
const calcularEstadisticasTiempo = (datos) => {
  const solicitudesUnicas = obtenerSolicitudesUnicas(datos)

  const tiempos = solicitudesUnicas.reduce((acc, item) => {
    if (item.fechaEntrega && item.fechaSolicitud) {
      const entrega = new Date(item.fechaEntrega)
      const solicitud = new Date(item.fechaSolicitud)
      const dias = Math.floor((entrega - solicitud) / (1000 * 60 * 60 * 24))

      acc.totalDias += dias
      acc.count++
      acc.porTipo[item.tipo_mezcla] = acc.porTipo[item.tipo_mezcla] ||
        { total: 0, count: 0 }
      acc.porTipo[item.tipo_mezcla].total += dias
      acc.porTipo[item.tipo_mezcla].count++
    }
    return acc
  }, { totalDias: 0, count: 0, porTipo: {} })

  return {
    promedioDias: tiempos.count > 0
      ? (tiempos.totalDias / tiempos.count).toFixed(1)
      : 0,
    porTipo: Object.entries(tiempos.porTipo).map(([tipo, data]) => ({
      tipo,
      promedio: (data.total / data.count).toFixed(1)
    }))
  }
}

// Función para calcular eficiencia
const calcularEficiencia = (datos) => {
  // Para la eficiencia, sí necesitamos todos los productos, no las solicitudes únicas.
  // La lógica anterior que usaba `eliminarDuplicados` era incorrecta.
  return datos.reduce((acc, item) => {
    const solicitado = parseFloat(item.cantidad_solicitada) || 0
    const entregado = parseFloat(item.cantidad) || 0

    if (solicitado > 0) {
      acc.totalSolicitado += solicitado
      acc.totalEntregado += entregado
      acc.count++
    }
    return acc
  }, { totalSolicitado: 0, totalEntregado: 0, count: 0 })
}

const obtenerSemana = (fecha) => {
  if (!fecha) return null
  const date = new Date(fecha)
  date.setHours(0, 0, 0, 0)
  // Thursday in current week decides the year.
  date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7)
  // January 4 is always in week 1.
  const week1 = new Date(date.getFullYear(), 0, 4)
  // Adjust to Thursday in week 1 and count number of weeks from date to week1.
  return 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7)
}

const calcularEstadisticasTemporales = (datos) => {
  const stats = {
    promedioTiempoEntrega: 0,
    medianaEntrega: 0,
    tendenciasSemana: {},
    puntosMaximos: [],
    estacionalidad: {}
  }

  datos.forEach(item => {
    // Cálculos de estadísticas temporales
    const semana = obtenerSemana(item.fechaSolicitud)
    stats.tendenciasSemana[semana] = (stats.tendenciasSemana[semana] || 0) + 1
  })

  return stats
}

// Función para crear gráfica de productos
const crearGraficaProducto = (datos) => {
  const ctx = document.getElementById('productoChart')
  if (!ctx) return

  const procesado = procesarDatosProducto(datos)

  if (window.productoChart) {
    try {
      if (typeof window.productoChart.destroy === 'function') {
        window.productoChart.destroy()
      }
    } catch (err) { }
    try { delete window.productoChart } catch (e) { }
  }

  window.productoChart = crearGrafica('productoChart', 'bar', {
    labels: procesado.labels,
    datasets: [{
      label: 'Cantidad Solicitada',
      data: procesado.data,
      backgroundColor: procesado.colors,
      borderColor: procesado.colors.map(color => color.replace('0.8', '1')),
      borderWidth: 1
    }]
  }, {
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `${context.label}: ${formatearNumero(context.parsed.x)}`
          }
        }
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        ticks: {
          callback: function (value) {
            return formatearNumero(value)
          }
        }
      }
    }
  })
}

// Función para crear gráfica de centro de coste
const crearGraficaCentroCoste = (datos) => {
  const ctx = document.getElementById('centroCosteChart')
  if (!ctx) return

  const procesado = procesarDatosCentroCoste(datos)
  if (centroCosteChart) {
    centroCosteChart.destroy()
  }

  centroCosteChart = crearGrafica('centroCosteChart', 'bar', {
    labels: procesado.labels,
    datasets: [{
      label: 'Consumo (L)',
      data: procesado.data,
      backgroundColor: procesado.colors,
      borderColor: procesado.colors.map(color => color.replace('0.8', '1')),
      borderWidth: 1
    }]
  }, {
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `${context.label}: ${formatearNumero(context.parsed.x)} L`
          }
        }
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        ticks: {
          callback: function (value) {
            return formatearNumero(value) + ' L'
          }
        }
      }
    }
  })
}

// Función para crear gráfica de temporada
const crearGraficaTemporada = (datos) => {
  const ctx = document.getElementById('temporadaChart')
  if (!ctx) return

  const procesado = procesarDatosTemporada(datos)
  if (temporadaChart) {
    temporadaChart.destroy()
  }

  temporadaChart = crearGrafica('temporadaChart', 'pie', {
    labels: procesado.labels,
    datasets: [{
      data: procesado.data,
      backgroundColor: procesado.colors,
      borderWidth: 2,
      borderColor: '#fff'
    }]
  }, {
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 15,
          usePointStyle: true
        }
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0)
            const percentage = ((context.parsed / total) * 100).toFixed(1)
            return `${context.label}: ${formatearNumero(context.parsed)} L (${percentage}%)`
          }
        }
      }
    }
  })
}

// Agregar función para crear gráfica de empresa
const crearGraficaEmpresa = (datos) => {
  const ctx = document.getElementById('empresaChart')
  if (!ctx) return

  const procesado = procesarDatosEmpresa(datos)

  if (empresaChart) {
    empresaChart.destroy()
  }

  empresaChart = crearGrafica('empresaChart', 'bar', {
    labels: procesado.labels,
    datasets: [{
      label: 'Consumo (L)',
      data: procesado.data,
      backgroundColor: procesado.colors,
      borderColor: procesado.colors.map(color => color.replace('0.8', '1')),
      borderWidth: 1
    }]
  }, {
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `${context.label}: ${formatearNumero(context.parsed.x)} L`
          }
        }
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        ticks: {
          callback: function (value) {
            return formatearNumero(value) + ' L'
          }
        }
      }
    }
  })
}

// A) GRÁFICA DE EFICIENCIA DE CUMPLIMIENTO
const crearGraficaEficiencia = (datos) => {
  const ctx = document.getElementById('eficienciaChart')
  if (!ctx) {
    return
  }

  try {
    // Calcular eficiencia por tipo de mezcla
    const eficienciaPorTipo = datos.reduce((acc, item) => {
      const tipo = item.tipo_mezcla || 'Sin especificar'
      const solicitado = parseFloat(item.cantidad_solicitada) || 0
      const entregado = parseFloat(item.cantidad) || 0

      if (!acc[tipo]) {
        acc[tipo] = { totalSolicitado: 0, totalEntregado: 0 }
      }

      acc[tipo].totalSolicitado += solicitado
      acc[tipo].totalEntregado += entregado

      return acc
    }, {})

    // Calcular porcentajes de eficiencia
    const datosGrafica = Object.entries(eficienciaPorTipo)
      .filter(([, data]) => data.totalSolicitado > 0) // Filtrar divisiones por cero
      .map(([tipo, data]) => ({
        tipo,
        eficiencia: Math.min(100, (data.totalEntregado / data.totalSolicitado * 100).toFixed(1))
      }))

    if (datosGrafica.length === 0) {
      console.debug('No hay datos válidos para eficiencia')
      return
    }

    if (window.eficienciaChart) {
      try {
        if (typeof window.eficienciaChart.destroy === 'function') {
          window.eficienciaChart.destroy()
        } else {
          console.debug('window.eficienciaChart exists but has no destroy(), cleaning reference', window.eficienciaChart)
        }
      } catch (err) {
        console.debug('Error destroying window.eficienciaChart:', err.message)
      }
      try { delete window.eficienciaChart } catch (e) { }
    }

    window.eficienciaChart = crearGrafica('eficienciaChart', 'bar', {
      labels: datosGrafica.map(d => d.tipo),
      datasets: [{
        label: 'Eficiencia de Cumplimiento (%)',
        data: datosGrafica.map(d => d.eficiencia),
        backgroundColor: datosGrafica.map((_, i) => getColor(i)),
        borderWidth: 1
      }]
    }, {
      maintainAspectRatio: false,
      plugins: {
        tooltip: {
          callbacks: {
            label: (context) => `${context.label}: ${context.raw}% de eficiencia`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            callback: value => value + '%'
          }
        }
      }
    })
  } catch (err) {
    console.error('Error creando gráfica de eficiencia:', err.message)
  }
}

// B) GRÁFICA DE TIEMPO DE ENTREGA
const crearGraficaTiempoEntrega = (datos) => {
  const ctx = document.getElementById('tiempoEntregaChart')
  if (!ctx) {
    return
  }

  try {
    // Obtener solicitudes únicas (por ID) para calcular tiempos
    const solicitudesUnicas = obtenerSolicitudesUnicas(datos)

    const tiemposEntrega = solicitudesUnicas
      .filter(item => item.fechaEntrega && item.fechaSolicitud)
      .map(item => {
        const solicitud = new Date(item.fechaSolicitud)
        const entrega = new Date(item.fechaEntrega)
        const dias = Math.floor((entrega - solicitud) / (1000 * 60 * 60 * 24))

        return {
          tipo: item.tipo_mezcla,
          dias: isNaN(dias) ? 0 : dias,
          status: item.status
        }
      })

    if (tiemposEntrega.length === 0) {
      return
    }

    // Agrupar por rangos de días
    const rangos = {
      '0-1 días': 0,
      '2-3 días': 0,
      '4-7 días': 0,
      '8-15 días': 0,
      '16+ días': 0
    }

    tiemposEntrega.forEach(item => {
      if (item.dias <= 1) rangos['0-1 días']++
      else if (item.dias <= 3) rangos['2-3 días']++
      else if (item.dias <= 7) rangos['4-7 días']++
      else if (item.dias <= 15) rangos['8-15 días']++
      else rangos['16+ días']++
    })

    if (window.tiempoEntregaChart) {
      try {
        if (typeof window.tiempoEntregaChart.destroy === 'function') {
          window.tiempoEntregaChart.destroy()
        } else {
          console.debug('window.tiempoEntregaChart exists but has no destroy(), cleaning reference', window.tiempoEntregaChart)
        }
      } catch (err) {
        console.debug('Error destroying window.tiempoEntregaChart:', err.message)
      }
      try { delete window.tiempoEntregaChart } catch (e) { }
    }

    window.tiempoEntregaChart = crearGrafica('tiempoEntregaChart', 'doughnut', {
      labels: Object.keys(rangos),
      datasets: [{
        data: Object.values(rangos),
        backgroundColor: [
          '#4CAF50', // Verde para rápido
          '#8BC34A', // Verde claro
          '#FFC107', // Amarillo para moderado
          '#FF9800', // Naranja
          '#F44336' // Rojo para lento
        ]
      }]
    }, {
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              const total = context.dataset.data.reduce((a, b) => a + b, 0)
              const percentage = ((context.raw / total) * 100).toFixed(1)
              return `${context.label}: ${context.raw} solicitudes (${percentage}%)`
            }
          }
        }
      }
    })
  } catch (err) {
    console.error('Error creando gráfica de tiempo de entrega:', err.message)
  }
}

// C) GRÁFICA DE MÉTODOS DE APLICACIÓN
const crearGraficaMetodoAplicacion = (datos) => {
  const ctx = document.getElementById('metodoChart')
  if (!ctx) {
    console.debug('Canvas metodoChart no encontrado')
    return
  }

  try {
    const metodos = datos.reduce((acc, item) => {
      const metodo = item.metodoAplicacion || 'Sin especificar'
      const cantidad = parseFloat(item.cantidad_normalizada) || 0

      if (cantidad > 0) {
        if (acc[metodo]) {
          acc[metodo] += cantidad
        } else {
          acc[metodo] = cantidad
        }
      }
      return acc
    }, {})

    const datosOrdenados = Object.entries(metodos)
      .sort((a, b) => b[1] - a[1])

    if (datosOrdenados.length === 0) {
      console.debug('No hay datos válidos para método de aplicación')
      return
    }

    if (window.metodoChart) {
      try {
        if (typeof window.metodoChart.destroy === 'function') {
          window.metodoChart.destroy()
        } else {
          console.debug('window.metodoChart exists but has no destroy(), cleaning reference', window.metodoChart)
        }
      } catch (err) {
        console.debug('Error destroying window.metodoChart:', err.message)
      }
      try { delete window.metodoChart } catch (e) { }
    }

    window.metodoChart = crearGrafica('metodoChart', 'bar', {
      labels: datosOrdenados.map(([metodo]) => metodo),
      datasets: [{
        label: 'Cantidad Total',
        data: datosOrdenados.map(([, cantidad]) => cantidad),
        backgroundColor: datosOrdenados.map((_, i) => getColor(i)),
        borderWidth: 1
      }]
    }, {
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => `${context.label}: ${formatearNumero(context.raw)}`
          }
        }
      }
    })
  } catch (err) {
    console.error('Error creando gráfica de método de aplicación:', err.message)
  }
}

// D) GRÁFICA DE ANÁLISIS POR VARIEDAD
const crearGraficaVariedad = (datos) => {
  const ctx = document.getElementById('variedadChart')
  if (!ctx) {
    return
  }

  try {
    const variedades = datos.reduce((acc, item) => {
      const variedad = item.variedad || 'Sin especificar'
      const cantidad = parseFloat(item.cantidad_normalizada) || 0

      if (cantidad > 0) {
        if (acc[variedad]) {
          acc[variedad] += cantidad
        } else {
          acc[variedad] = cantidad
        }
      }
      return acc
    }, {})

    const top8 = Object.entries(variedades)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)

    if (top8.length === 0) {
      console.debug('No hay datos válidos para variedades')
      return
    }

    if (window.variedadChart) {
      try {
        if (typeof window.variedadChart.destroy === 'function') {
          window.variedadChart.destroy()
        } else {
          console.debug('window.variedadChart exists but has no destroy(), cleaning reference', window.variedadChart)
        }
      } catch (err) {
        console.debug('Error destroying window.variedadChart:', err.message)
      }
      try { delete window.variedadChart } catch (e) { }
    }

    window.variedadChart = crearGrafica('variedadChart', 'pie', {
      labels: top8.map(([variedad]) => variedad),
      datasets: [{
        data: top8.map(([, cantidad]) => cantidad),
        backgroundColor: top8.map((_, i) => getColor(i))
      }]
    }, {
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: { padding: 15 }
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              const total = context.dataset.data.reduce((a, b) => a + b, 0)
              const percentage = ((context.raw / total) * 100).toFixed(1)
              return `${context.label}: ${formatearNumero(context.raw)} (${percentage}%)`
            }
          }
        }
      }
    })
  } catch (err) {
    console.error('Error creando gráfica de variedad:', err.message)
  }
}

const crearGraficaEmpresaTipo = (datos) => {
  const ctx = document.getElementById('empresaTipoChart')
  if (!ctx) return

  const procesado = procesarEmpresaTipo(datos)

  crearGrafica('empresaTipoChart', 'bar', {
    labels: procesado.labels,
    datasets: procesado.datasets
  }, {
    maintainAspectRatio: false,
    scales: {
      x: { stacked: true },
      y: {
        stacked: true,
        beginAtZero: true,
        ticks: { stepSize: 1 }
      }
    },
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        mode: 'index',
        intersect: false
      }
    }
  })
}

const crearGraficaTipoAplicacion = (datos) => {
  const ctx = document.getElementById('tipoAplicacionChart')
  if (!ctx) return
  const procesado = procesarDatosTipoAplicacion(datos)
  crearGrafica('tipoAplicacionChart', 'doughnut', {
    labels: procesado.labels,
    datasets: [{
      data: procesado.data,
      backgroundColor: procesado.colors
    }]
  }, { maintainAspectRatio: false })
}

const crearGraficaAplicacion = (datos) => {
  const ctx = document.getElementById('aplicacionChart')
  if (!ctx) return
  const procesado = procesarDatosAplicacion(datos)
  crearGrafica('aplicacionChart', 'pie', {
    labels: procesado.labels,
    datasets: [{
      data: procesado.data,
      backgroundColor: procesado.colors
    }]
  }, { maintainAspectRatio: false })
}

const crearGraficaConvencional = (datos) => {
  const ctx = document.getElementById('convencionalChart')
  if (!ctx) return
  const procesado = procesarDatosConvencional(datos)
  crearGrafica('convencionalChart', 'bar', {
    labels: procesado.labels,
    datasets: [{
      label: 'Cantidad',
      data: procesado.data,
      backgroundColor: procesado.colors
    }]
  }, { maintainAspectRatio: false })
}

// Funciones para tipo 'activos'
// realiza grafica del estatus de los activos por equipo
// Funciones para tipo 'activos'
const crearGraficaEmpresaActivos = (datos) => {
  const procesado = procesarDatosActivosConteo(datos, {
    keyFields: ['empresaNormalizada']
  })

  crearGrafica('empresaChart', 'pie', {
    labels: procesado.labels,
    datasets: [{
      data: procesado.data,
      backgroundColor: procesado.colors,
      borderColor: '#fff',
      borderWidth: 2
    }]
  }, { responsive: true, maintainAspectRatio: true })
}

const crearGraficaUbicacion = (datos) => {
  const procesado = procesarDatosActivosConteo(datos, {
    keyFields: ['ubicacionNormalizada'],
    topN: 10
  })

  crearGrafica('ubicacionChart', 'bar', {
    labels: procesado.labels,
    datasets: [{
      label: 'Cantidad de Activos',
      data: procesado.data,
      backgroundColor: procesado.colors,
      borderColor: '#90CAF9',
      borderWidth: 1
    }]
  }, {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: true,
    scales: {
      x: {
        beginAtZero: true,
        ticks: { stepSize: 1 }
      }
    }
  })
}

const crearGraficaEstadoActivos = (datos) => {
  const procesado = procesarDatosActivosConteo(datos, {
    keyFields: ['statusNormalizado']
  })

  crearGrafica('estadoChart', 'doughnut', {
    labels: procesado.labels,
    datasets: [{
      data: procesado.data,
      backgroundColor: procesado.colors,
      borderColor: '#fff',
      borderWidth: 2
    }]
  }, { responsive: true, maintainAspectRatio: true })
}

const crearGraficaTipoEquipo = (datos) => {
  const procesado = procesarDatosActivosConteo(datos, {
    keyFields: ['equipoNormalizado']
  })

  crearGrafica('tipoEquipoChart', 'bar', {
    labels: procesado.labels,
    datasets: [{
      label: 'Cantidad de Equipos',
      data: procesado.data,
      backgroundColor: 'rgba(76, 175, 80, 0.7)',
      borderColor: 'rgba(76, 175, 80, 1)',
      borderWidth: 1
    }]
  }, {
    indexAxis: 'x',
    responsive: true,
    maintainAspectRatio: true,
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 }
      }
    }
  })
}

const crearGraficaDepartamento = (datos) => {
  const procesado = procesarDatosActivosConteo(datos, {
    keyFields: ['departamentoNormalizado'],
    topN: 10
  })

  crearGrafica('departamentoChart', 'bar', {
    labels: procesado.labels,
    datasets: [{
      label: 'Cantidad de Activos',
      data: procesado.data,
      backgroundColor: procesado.colors,
      borderColor: '#90CAF9',
      borderWidth: 1
    }]
  }, {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: true,
    scales: {
      x: {
        beginAtZero: true,
        ticks: { stepSize: 1 }
      }
    }
  })
}
// Función para actualizar el dashboard
const configurarEventListenersFiltros = () => {
  const tipoDatos = localStorage.getItem('dashboardTipo')
  const idsFiltros = [
    'filtroFechaInicio',
    'filtroFechaFin',
    'filtroEmpresa',
    'filtroCentroCoste'
  ]
  // Agregar filtros específicos para solicitudes
  if (tipoDatos === 'solicitudes') {
    idsFiltros.push('filtroRancho')
    idsFiltros.push('filtroTipo')
    idsFiltros.push('filtroPresentacion')
    idsFiltros.push('filtroMetodoAplicacion')
    idsFiltros.push('filtroProducto')
    idsFiltros.push('filtroUsuario')
    idsFiltros.push('filtroStatus')
    idsFiltros.push('filtroTemporada')
    idsFiltros.push('filtroTipoAplicacion')
    idsFiltros.push('filtroAplicacion')
    idsFiltros.push('filtroConvencional')
  }

  if (tipoDatos === 'activos') {
    idsFiltros.push('filtroEstado')
    idsFiltros.push('filtroTipoActivo')
    idsFiltros.push('filtroDepartamentos')
    idsFiltros.push('filtroUbicacion')
  }

  // 🚀 Aplicar debounce a los event listeners
  const actualizarConDebounce = debounce(() => {
    showSpinner()
    try {
      const datosFiltrados = aplicarFiltros()
      actualizarVistas(datosFiltrados)
    } catch (error) {
      console.error('Error en actualización de vistas:', error)
    } finally {
      hideSpinner()
    }
  }, 300) // 300ms de delay

  idsFiltros.forEach(id => {
    const elemento = document.getElementById(id)
    if (elemento) {
      elemento.addEventListener('change', actualizarConDebounce)
    }
  })

  // Botón para resetear todos los filtros
  const btnReset = document.getElementById('btnResetFiltros')
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      showSpinner()
      try {
        idsFiltros.forEach(id => {
          const elemento = document.getElementById(id)
          if (elemento) elemento.value = ''
        })
        limpiarCache() // Limpiar cache al resetear
        actualizarVistas(datosOriginales)
        mostrarMensaje('Filtros restablecidos', 'success')
      } catch (error) {
        console.error('Error al resetear filtros:', error)
        mostrarMensaje('Error al resetear filtros', 'danger')
      } finally {
        hideSpinner()
      }
    })
  }
}

// 🚀 MEJORA 12: EXPORTACIÓN DE DATOS - Nueva funcionalidad
const exportarDatos = (datos, formato = 'csv', nombre = 'dashboard_data') => {
  try {
    let contenido, tipo, extension

    switch (formato) {
      case 'csv':
        contenido = convertirACSV(datos)
        tipo = 'text/csv'
        extension = 'csv'
        break
      case 'json':
        contenido = JSON.stringify(datos, null, 2)
        tipo = 'application/json'
        extension = 'json'
        break
      case 'xlsx':
        contenido = convertirAXLSX(datos)
        tipo = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        extension = 'xlsx'
        break
      default:
        throw new Error('Formato no soportado')
    }

    if (formato === 'xlsx') {
      // SheetJS ya maneja la descarga en convertirAXLSX
      return
    }

    const blob = new Blob([contenido], { type: tipo })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${nombre}_${new Date().toISOString().split('T')[0]}.${extension}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    mostrarNotificacion(`Datos exportados como ${formato.toUpperCase()}`, 'success')
  } catch (error) {
    console.error('Error al exportar:', error)
    mostrarNotificacion('Error al exportar datos', 'danger')
  }
}

const convertirACSV = (datos) => {
  if (!datos.length) return ''

  const headers = Object.keys(datos[0])
  const csv = [
    headers.join(','),
    ...datos.map(row =>
      headers.map(field => {
        const value = row[field]
        return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value
      }).join(',')
    )
  ].join('\n')

  return csv
}

const convertirAXLSX = (datos) => {
  if (!datos.length) return

  const tipoDashboard = localStorage.getItem('dashboardTipo')
  let dataToExport = []

  dataToExport = datos

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(dataToExport)
  XLSX.utils.book_append_sheet(wb, ws, 'Datos')

  const nombre = `${tipoDashboard}_dashboard_${new Date().toISOString().split('T')[0]}.xlsx`
  XLSX.writeFile(wb, nombre)
}

// Función principal para inicializar el dashboard
const inicializarDashboard = async () => {
  try {
    // Mostrar loading
    showSpinner()

    // ✅ Validar tipo de datos del dashboard
    const tipoDatos = localStorage.getItem('dashboardTipo')
    if (!tipoDatos || !['solicitudes', 'activos'].includes(tipoDatos)) {
      hideSpinner()
      throw new Error(`Tipo de dashboard inválido: ${tipoDatos}. Debe ser: solicitudes o activos`)
    }

    // ✅ Cargar datos desde la API según el tipo
    let datosRaw = []
    try {
      let url = ''
      if (tipoDatos === 'fertilizacion') {
        url = '/api/fertilizacion/reportes/kpi-npk'
      } else {
        url = `/api/dashboard/data/${tipoDatos}`
      }

      const response = await fetch(url)
      const result = await response.json()

      if (result.success) {
        datosRaw = result.data
      } else {
        throw new Error(result.message || 'Error al cargar datos')
      }
    } catch (error) {
      console.error('Error cargando datos:', error)
      mostrarMensaje('Error al cargar datos del dashboard', 'error')
      hideSpinner()
      return
    }

    if (!Array.isArray(datosRaw)) {
      hideSpinner()
      throw new Error('dashboardData no es un array válido en localStorage. Verifica que los datos se pasen correctamente desde el servidor.')
    }
    if (datosRaw.length === 0) {
      console.warn('⚠️ Aviso: dashboardData está vacío en localStorage. El dashboard no mostrará datos.')
    }

    // Prepara, valida y normaliza los datos en un solo paso
    datosOriginales = prepararYValidarDatos(datosRaw, tipoDatos)
    const config = getConfig(tipoDatos)

    // Actualizar títulos según configuración
    actualizarTitulosDashboard(config)

    if (datosOriginales.length === 0) {
      console.warn('No se encontraron datos para mostrar')
      mostrarMensaje('No se encontraron datos para mostrar', 'warning')
      hideSpinner()
      return
    }

    // 1. Llenar los filtros con las opciones disponibles
    poblarFiltros(datosOriginales, config)

    // 2. Mostrar el estado inicial del dashboard con todos los datos
    actualizarVistas(datosOriginales, config)

    // 3. Configurar los eventos para que los filtros funcionen
    configurarEventListenersFiltros(config)

    // 4. Configurar botones de exportación si existen
    configurarExportacion()

    mostrarMensaje('Dashboard cargado correctamente', 'success', 3000)
    // Ocultar loading
    hideSpinner()
  } catch (error) {
    console.error('Error al inicializar dashboard:', error)
    mostrarMensaje('Error al cargar el dashboard. Por favor, inténtalo de nuevo más tarde.', 'error')
    // Ocultar loading
    hideSpinner()
  }
}

const configurarExportacion = () => {
  // Botón exportar CSV
  const btnExportarCSV = document.getElementById('btnExportarCSV')
  if (btnExportarCSV) {
    btnExportarCSV.addEventListener('click', () => {
      showSpinner()
      try {
        const datosFiltrados = aplicarFiltros()
        exportarDatos(datosFiltrados, 'csv', `${localStorage.getItem('dashboardTipo')}_dashboard`)
      } catch (error) {
        console.error('Error al exportar CSV:', error)
      } finally {
        hideSpinner()
      }
    })
  }

  // Botón exportar JSON
  const btnExportarJSON = document.getElementById('btnExportarJSON')
  if (btnExportarJSON) {
    btnExportarJSON.addEventListener('click', () => {
      showSpinner()
      try {
        const datosFiltrados = aplicarFiltros()
        exportarDatos(datosFiltrados, 'json', `${localStorage.getItem('dashboardTipo')}_dashboard`)
      } catch (error) {
        console.error('Error al exportar JSON:', error)
      } finally {
        hideSpinner()
      }
    })
  }
}

// Exportar función para uso externo
export { inicializarDashboard, exportarDatos }
// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicializarDashboard)
} else {
  inicializarDashboard()
}
