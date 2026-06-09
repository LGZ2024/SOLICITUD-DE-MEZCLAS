/* eslint-disable no-undef */
import { iniciarProductosReceta, verProductosReceta } from './productos.js'
import { mostrarMensaje } from '../utils/mensajes.js'
import { showSpinner, hideSpinner } from '../utils/spinner.js'

// Funciones de fetch con mejor manejo de errores
async function fechTbSolicitadas () {
  try {
    const status = 'Pendiente'
    const url = `/api/mezclas/solicitadas/${status}`
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error fetching solicitudes:', error)
    throw error
  }
}

// Iniciar solicitudes con mejor manejo de errores
const iniciarPendiente = async () => {
  try {
    showSpinner()
    const data = await obtenerTickets()

    // Validar que los datos no esten vacios
    if (data.data.length === 0) {
      mostrarMensaje({
        msg: 'No hay solicitudes pendientes',
        type: 'info'
      })
      hideSpinner()
      return
    }

    const table = $('#tbPendientes').DataTable()
    table.clear().rows.add(data.data).draw()
  } catch (error) {
    console.error('Error al iniciar solicitudes:', error)
    // Opcional: Mostrar mensaje de error al usuario
    mostrarMensaje({
      msg: 'No se pudieron cargar las solicitudes',
      type: 'error'
    })
  }
}

// Obtener solicitudes
const obtenerTickets = async () => {
  try {
    return await fechTbSolicitadas()
  } catch (error) {
    console.error('Error al obtener solicitudes:', error)
    throw error
  }
}

// Configuración de tabla de solicitudes
const verPendiente = async () => {
  try {
    if ($.fn.DataTable.isDataTable('#tbPendientes')) {
      $('#tbPendientes').DataTable().destroy()
    }
    $('#tbPendientes').DataTable({
      paging: true,
      order: [[0, 'desc']],
      responsive: true,
      dom: '<"d-flex justify-content-between m-4"fl>t<"d-flex justify-content-between "ip>',
      pageLength: 10,
      lengthMenu: [10, 25, 50, 100],
      searching: true,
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
        {
          targets: 0,
          data: 'id',
          render: function (data) {
            return `<span data-label="Solicitud">${data}</span>`
          }
        },
        {
          targets: 1,
          data: 'id',
          render: function (data, type, row) {
            return `
            <div data-label="Solicita">
              <p>${row.usuario}</p>
              <hr>
              <button 
                type="button" 
                class="btn btn-primary mostrar-solicitud touch-target" 
                data-row='${JSON.stringify(row).replace(/'/g, '&apos;')}'>
                Mostrar Solicitud
              </button>
            </div>`
          }
        },
        {
          targets: 2,
          data: 'fechaSolicitud',
          render: function (data) {
            if (!data) return '<span data-label="Fecha de Solicitud">Sin fecha</span>'
            return `<span data-label="Fecha de Solicitud">${data}</span>`
          }
        },
        {
          targets: 3,
          data: 'fechaAplicacion',
          render: function (data) {
            if (!data) return '<span data-label="Fecha de Aplicación">Sin fecha</span>'
            return `<span data-label="Fecha de Aplicación">${data}</span>`
          }
        },
        {
          targets: 4,
          data: 'ranchoDestino',
          render: function (data) {
            return `<span data-label="Rancho destino">${data}</span>`
          }
        },
        {
          targets: 5,
          data: 'empresa',
          render: function (data) {
            return `<span data-label="Empresa">${data}</span>`
          }
        }
      ]
    })
    configurarFomulario()
    hideSpinner()
  } catch (error) {
    hideSpinner()
    mostrarMensaje({
      msg: 'Error al iniciar solicitudes',
      type: 'error'
    })
    console.error('Error al iniciar solicitudes:', error)
  }
}

// Configurar edición de solicitud con delegación de eventos
const configurarFomulario = () => {
  $(document).on('click', '.mostrar-solicitud', async function (event) {
    event.preventDefault()

    const rowData = JSON.parse($(this).attr('data-row'))
    // Usar función para establecer valores
    await establecerValoresSolicitud({ data: rowData })
    // Ocultar/mostrar secciones
    $('#modalInformacion').modal('show')
  })
}

const establecerValoresSolicitud = async ({ data }) => {
  document.getElementById('idSolicit').value = data.id
  document.getElementById('id').value = data.id
  document.getElementById('solicita').value = data.usuario
  // Convertir fecha al formato yyyy-MM-dd para el input date
  if (data.fechaSolicitud) {
    const fecha = new Date(data.fechaSolicitud.split('/').reverse().join('-'))
    const fechaFormateada = fecha.toISOString().split('T')[0]
    document.getElementById('fechaSolicitud').value = fechaFormateada
  } else {
    document.getElementById('fechaSolicitud').value = ''
  }
  // Convertir fecha de aplicación al formato yyyy-MM-dd para el input date
  if (data.fechaAplicacion && data.fechaAplicacion !== 'No aplica') {
    const fechaAplicacion = new Date(data.fechaAplicacion.split('/').reverse().join('-'))
    const fechaAplicacionFormateada = fechaAplicacion.toISOString().split('T')[0]
    document.getElementById('fecha_de_aplicacion').value = fechaAplicacionFormateada
  } else {
    document.getElementById('fecha_de_aplicacion').value = ''
  }
  document.getElementById('ranchoDestino').value = data.ranchoDestino
  document.getElementById('empresa').value = data.empresa
  document.getElementById('centroCoste').value = data.centroCoste
  document.getElementById('variedad').value = data.variedad
  document.getElementById('temporada').value = data.temporada
  document.getElementById('metodoAplicacion').value = data.metodoAplicacion
  document.getElementById('intervalo').value = data.intervalo || 0
  document.getElementById('intervalo').readOnly = true

  document.getElementsByClassName('convecional')[0].style.display = 'none'
  // Limpiar y agregar opción de aplicación
  const aplicacionSelect = document.getElementById('aplicacion')
  aplicacionSelect.innerHTML = '' // Limpiar opciones existentes

  if (data.aplicacion) {
    const option = new Option(data.aplicacion.aplicacion, data.aplicacion.id, true, true)
    aplicacionSelect.add(option)
  } else {
    aplicacionSelect.add(new Option('No aplica', '', true, true))
  }

  // Limpiar y agregar opción de tipo de aplicación
  const tipoAplicacionSelect = document.getElementById('tipoAplicacion')
  tipoAplicacionSelect.innerHTML = '' // Limpiar opciones existentes

  if (data.tipoAplicacion) {
    const option = new Option(data.tipoAplicacion.nombre, data.tipoAplicacion.id, true, true)
    tipoAplicacionSelect.add(option)
  } else {
    tipoAplicacionSelect.add(new Option('No aplica', '', true, true))
  }
  // ocultar

  // desabilitar
  document.getElementById('temporada').disabled = true
  document.getElementById('presentacion').disabled = true
  document.getElementById('metodoAplicacion').disabled = true
  document.getElementById('tipoAplicacion').disabled = true
  document.getElementById('aplicacion').disabled = true

  document.getElementById('descripcion').value = data.descripcion
  if (!data.FolioReceta && !data.cantidad && !data.prensetacion) {
    document.getElementById('FolioReceta').hidden = true
    document.getElementById('cantidad').hidden = true
    document.getElementById('presentacion').hidden = true
    // Ocultar divs
    document.getElementById('divFolioReceta').style.display = 'none'
    document.getElementById('divCantidad').style.display = 'none'
    document.getElementById('divPresentacion').style.display = 'none'
  } else {
    // Mostrar divs
    document.getElementById('divFolioReceta').style.display = 'block'
    document.getElementById('divCantidad').style.display = 'block'
    document.getElementById('divPresentacion').style.display = 'block'
    // Mostrar valores
    document.getElementById('FolioReceta').value = data.FolioReceta
    document.getElementById('cantidad').value = data.cantidad
    document.getElementById('presentacion').value = data.prensetacion
    // mostrar inputs
    document.getElementById('FolioReceta').hidden = false
    document.getElementById('cantidad').hidden = false
    document.getElementById('presentacion').hidden = false
  }
  // Configurar botones dinámicos del modal
  const rol = document.getElementById('rol').value
  const modalButtons = []

  if (['mezclador', 'administrativo', 'master'].includes(rol)) {
    iniciarProductosReceta(data.id)
    await verProductosReceta({
      eliminarUltimaColumna: false,
      depuracion: false,
      columnaAEliminar: -1,
      esTablaValidacion: true,
      ocultarBotonesEliminar: true, // Ocultar botones de eliminar
      ocultarSeleccionesValidacion: false // Ocultar selecciones de validacion
    })
    modalButtons.push({
      id: 'btnCancelarAdmin',
      text: 'Cancelar Solicitud',
      icon: 'mdi-cancel',
      class: 'btn-danger'
    })
    // Botón descargar
    modalButtons.push({
      id: 'btnDescargar',
      text: 'Descargar',
      icon: 'mdi-download',
      class: 'btn-primary touch-target '
    })
    // Botón enviar a estado o confirmar solicitud
    modalButtons.push({
      id: 'btnEnviarEstado',
      text: 'Enviar a estado',
      icon: 'mdi-send',
      class: 'btn-primary'
    })
    // editar
    modalButtons.push({
      id: 'btnEditar',
      text: 'Editar',
      icon: 'mdi-pencil-outline',
      class: 'btn-warning',
      style: 'margin-left: .5rem;'
    })

    // boton guardar cambios
    modalButtons.push({
      id: 'btnGuardarEdicion',
      text: 'Guardar Cambios',
      icon: 'mdi-check-circle-outline',
      class: 'btn-primary',
      style: 'margin-left: .5rem; display: none;'
    })

    const btnSelectAll = document.getElementById('btnSelectAllAvailable')
    if (btnSelectAll) btnSelectAll.style.display = 'block'
  } else {
    const btnSelectAll = document.getElementById('btnSelectAllAvailable')
    if (btnSelectAll) btnSelectAll.style.display = 'none'
    iniciarProductosReceta(data.id)
    await verProductosReceta({
      eliminarUltimaColumna: true,
      columnaAEliminar: -1,
      depuracion: true,
      ocultarBotonesEliminar: true, // Ocultar botones de eliminar
      ocultarSeleccionesValidacion: false // Mostrar selecciones de validacion
    })
  }

  window.setupModalButtons(modalButtons)
}
export { iniciarPendiente, verPendiente }
