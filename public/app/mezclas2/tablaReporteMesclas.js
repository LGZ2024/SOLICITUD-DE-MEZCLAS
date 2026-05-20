/* eslint-disable no-undef */
import { fetchApi, mostrarMensaje } from '../utils/funciones.js'
import { hideSpinner, showSpinner } from '../utils/spinner.js'

/* funciones para inicializar tabla  de mezclas solicitadas */
/* inicializar tabla solicitada */
const iniciarReporteMezcla = async () => {
  try {
    // Solo inicializar la DataTable si no existe
    if (!$.fn.dataTable.isDataTable('#tbReporteMezcla')) {
      await verReporteMezcla()
    }
  } catch (error) {
    console.error('Error al inicializar tabla:', error)
  }
}
/* obtener mezclas */
const obtenerRegistro = async (filtros = {}) => {
  try {
    // Construir query string con filtros
    const queryParams = new URLSearchParams()
    if (filtros.usuario) queryParams.append('usuario', filtros.usuario)
    if (filtros.empresa) queryParams.append('empresa', filtros.empresa)
    if (filtros.rancho) queryParams.append('rancho', filtros.rancho)
    if (filtros.temporada) queryParams.append('temporada', filtros.temporada)
    if (filtros.folio) queryParams.append('folio', filtros.folio)
    if (filtros.centroCoste) queryParams.append('centroCoste', filtros.centroCoste)
    if (filtros.variedad) queryParams.append('variedad', filtros.variedad)
    if (filtros.convencional && filtros.convencional !== 'todos') queryParams.append('convencional', filtros.convencional)
    if (filtros.fechaInicio) queryParams.append('fechaInicio', filtros.fechaInicio)
    if (filtros.fechaFinal) queryParams.append('fechaFinal', filtros.fechaFinal)

    const url = queryParams.toString() ? `/api/solicitudReporte?${queryParams.toString()}` : '/api/solicitudReporte'
    const response = await fetchApi(url, 'GET')
    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error:', error)
    throw error
  }
}

/* cargar opciones únicas en los selects de filtros */
const cargarOpcionesFiltros = async ({ data }) => {
  try {
    if (!data) {
      const response = await fetch('/api/mezclas/catalogo')
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const catalogo = await response.json()
      data = catalogo
    }

    // Llenar selects
    const llenarSelect = (id, opciones) => {
      const select = document.getElementById(id)
      if (!select) return
      // Mantener la primera opción (Todos/Todas)
      const primeraOpcion = select.options[0]
      select.innerHTML = ''
      select.appendChild(primeraOpcion)
      // Filtrar valores únicos y eliminar undefined/null
      const opcionesUnicas = [...new Set(opciones.filter(op => op != null && op !== ''))]
      opcionesUnicas.forEach(opcion => {
        const option = document.createElement('option')
        option.value = opcion
        option.textContent = opcion
        select.appendChild(option)
      })
    }

    llenarSelect('filtroUsuario', data.usuarios || [])
    llenarSelect('filtroEmpresa', data.empresas || [])
    llenarSelect('filtroRancho', data.ranchos || [])
    llenarSelect('filtroTemporada', data.temporadas || [])
    llenarSelect('filtroCentroCoste', data.centrosCoste || [])
    llenarSelect('filtroVariedad', data.variedades || [])
  } catch (error) {
    console.error('Error al cargar catálogo:', error)
  }
}

/* aplicar filtros y recargar tabla */
const aplicarFiltros = async () => {
  try {
    showSpinner()
    const filtros = {
      usuario: document.getElementById('filtroUsuario').value,
      empresa: document.getElementById('filtroEmpresa').value,
      rancho: document.getElementById('filtroRancho').value,
      temporada: document.getElementById('filtroTemporada').value,
      folio: document.getElementById('filtroFolio').value,
      centroCoste: document.getElementById('filtroCentroCoste').value,
      convencional: document.getElementById('filtroConvencional').value,
      fechaInicio: document.getElementById('filtroFechaInicio').value,
      fechaFinal: document.getElementById('filtroFechaFinal').value
    }

    const data = await obtenerRegistro(filtros)
    const table = $('#tbReporteMezcla').DataTable()
    table.clear().rows.add(data)
    table.columns.adjust().draw()
    // valores unicos para los filtros
    const catalogo = {
      usuarios: data.filter(item => item.usuario).map(item => item.usuario),
      empresas: data.filter(item => item.empresa).map(item => item.empresa),
      ranchos: data.filter(item => item.rancho).map(item => item.rancho),
      temporadas: data.filter(item => item.temporada).map(item => item.temporada),
      centrosCoste: data.filter(item => item.centroCoste).map(item => item.centroCoste)
    }

    cargarOpcionesFiltros({ data: catalogo })
  } catch (error) {
    mostrarMensaje('error', 'Error al aplicar filtros', error)
    console.error('Error al aplicar filtros:', error)
  } finally {
    hideSpinner()
  }
}

/* limpiar filtros y recargar tabla con todos los datos */
const limpiarFiltros = async () => {
  try {
    showSpinner()
    // Limpiar todos los selects e inputs
    document.getElementById('filtroUsuario').value = ''
    document.getElementById('filtroEmpresa').value = ''
    document.getElementById('filtroRancho').value = ''
    document.getElementById('filtroTemporada').value = ''
    document.getElementById('filtroFolio').value = ''
    document.getElementById('filtroCentroCoste').value = ''
    document.getElementById('filtroConvencional').value = 'todos'
    document.getElementById('filtroFechaInicio').value = ''
    document.getElementById('filtroFechaFinal').value = ''

    // Limpiar tabla sin recargar datos
    const table = $('#tbReporteMezcla').DataTable()
    table.clear().draw()

    // Restablecer opciones de filtros desde el catálogo
    await cargarOpcionesFiltros({})
  } catch (error) {
    mostrarMensaje('error', 'Error al limpiar filtros', error)
    console.error('Error al limpiar filtros:', error)
  } finally {
    hideSpinner()
  }
}
/* mostrar tala de mezclas Solicitada */
const verReporteMezcla = async () => {
  showSpinner()
  try {
    cargarOpcionesFiltros({})

    if (!$.fn.dataTable.isDataTable('#tbReporteMezcla')) {
      $('#tbReporteMezcla').DataTable({
        data: [],
        paging: true,
        orderCellsTop: true,
        fixedHeader: true,
        order: [[0, 'desc']],
        searching: true,
        dom: '<"d-flex justify-content-between"l>t<"d-xl-flex justify-content-between align-items-center"ip><"clear">',
        responsive: true,
        pageLength: 5,
        lengthMenu: [[5, 10, 20, -1], [5, 10, 20, 'Todos']],
        language: {
          lengthMenu: 'Mostrar _MENU_ registros',
          zeroRecords: 'No se encontraron resultados',
          info: 'Mostrando registros del _START_ al _END_ de un total de _TOTAL_ registros',
          infoEmpty: 'Mostrando registros del 0 al 0 de un total de 0 registros',
          infoFiltered: '(filtrado de un total de _MAX_ registros)',
          sSearch: 'Buscar:',
          oPaginate: {
            sFirst: 'Primero',
            sLast: 'Último',
            sNext: 'Siguiente',
            sPrevious: 'Anterior'
          },
          sProcessing: 'Procesando...'
        },
        columnDefs: [
          { targets: 0, data: 'id_solicitud' },
          { targets: 1, data: 'usuario' },
          { targets: 2, data: 'empresa' },
          { targets: 3, data: 'rancho' },
          { targets: 4, data: 'temporada' },
          {
            targets: 5,
            data: 'descripcion',
            render: function (data, type, row) {
              return '<span class="text-wrap">' + (data == null || data === '' || data === undefined ? 'N/A' : data) + '</span>'
            }
          },
          {
            targets: 6,
            data: 'folio',
            render: function (data, type, row) {
              return '<span class="text-wrap">' + (data == null || data === '' || data === undefined ? 'N/A' : data) + '</span>'
            }
          },
          { targets: 7, data: 'centroCoste' },
          { targets: 8, data: 'variedad' },
          { targets: 9, data: 'fechaSolicitud' },
          { targets: 10, data: 'fechaEntrega' }
        ]
      })

      // Event listeners para botones de filtros
      const btnAplicarFiltros = document.getElementById('aplicarFiltros')
      const btnLimpiarFiltros = document.getElementById('limpiarFiltros')

      if (btnAplicarFiltros) {
        btnAplicarFiltros.addEventListener('click', aplicarFiltros)
      }

      if (btnLimpiarFiltros) {
        btnLimpiarFiltros.addEventListener('click', limpiarFiltros)
      }
    }
  } catch (error) {
    mostrarMensaje('error', 'Error al mostrar registros', error)
    console.error('Error al mostrar registros:', error)
  } finally {
    hideSpinner()
  }
}

export { iniciarReporteMezcla, verReporteMezcla }
// Función para obtener los precios de la columna 'precio_cantidad' de los datos filtrados
