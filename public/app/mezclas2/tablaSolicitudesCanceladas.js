/* eslint-disable no-undef */
import { mostrarMensaje } from '../utils/mensajes.js'
import { iniciarProductosReceta, verProductosReceta } from './productos.js'
import { showSpinner, hideSpinner } from '../utils/spinner.js'
// Función para obtener mezclas solicitadas
async function fetchApi ({ url, type, body = null }) {
  try {
    const response = await fetch(url, {
      method: type,
      headers: {
        'Content-Type': 'application/json'
      },
      body: body ? JSON.stringify(body) : null
    })
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    return data
  } catch (error) {
    mostrarMensaje({ msg: error.message, type: 'error' })
    console.error('Error fetching solicitudes:', error)
    throw error
  }
}

// Iniciar proceso de mezclas
const iniciarCanceladas = async () => {
  try {
    showSpinner()
    const data = await obtenerProceso()
    // Validar que tenemos datos
    if (!Array.isArray(data.data)) {
      console.error('Los datos no son un array:', data)
      hideSpinner()
      return
    }

    // Validar que los datos no esten vacios
    if (data.data.length === 0) {
      mostrarMensaje({
        msg: 'No hay solicitudes para mostrar',
        type: 'info'
      })
      hideSpinner()
    }

    const table = $('#tbCanceladas').DataTable()
    table.clear().rows.add(data.data).draw()
  } catch (error) {
    console.error('Error al iniciar proceso:', error)
    // Opcional: mostrar mensaje de error al usuario
    mostrarMensaje('No se pudieron cargar las mezclas', error.message)
  } finally {
    hideSpinner()
  }
}

// Obtener mezclas en proceso
const obtenerProceso = async () => {
  try {
    return await fetchApi({ url: '/api/mezclas/solicitadas/Cancelada', type: 'GET' })
  } catch (error) {
    console.error('Error al obtener proceso:', error)
    throw error
  }
}

// Configuración de tabla de solicitudes
const verCanceladas = () => {
  $('#tbCanceladas').DataTable({
    paging: false,
    order: [[0, 'desc']],
    responsive: true,
    pageLength: -1,
    searching: false,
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
      { targets: 0, data: 'id' },
      {
        targets: 1,
        data: 'usuario',
        render: function (data, type, row) {
          return `
            <button 
              type="button" 
              class="btn btn-primary mostrar-solicitud"
              data-row='${JSON.stringify(row).replace(/'/g, '&apos;')}'
            >
              Ver Solicitud
            </button>`
        }
      },
      { targets: 2, data: 'FolioReceta', render: function (data, type, row) { return data || 'sin folio' } },
      { targets: 3, data: 'motivoCancelacion', render: function (data, type, row) { return data || 'sin motivo' } },
      { targets: 4, data: 'fechaSolicitud', render: function (data, type, row) { return data ? new Date(data).toLocaleDateString() : 'sin fecha' } },
      { targets: 5, data: 'empresa' },
      { targets: 6, data: 'ranchoDestino' },
      { targets: 7, data: 'centroCoste' },
      { targets: 8, data: 'temporada' },
      {
        targets: 9,
        data: 'id',
        render: function (data, type, row) {
          const rol = document.getElementById('rol').value
          if (rol === 'solicita' || rol === 'admin' || rol === 'master' || rol === 'adminMezclador') {
            return `
          <div class="btn-group">
           <button class="btn btn-sm btn-success btnReactivate me-2" 
            data-id="${data}" 
            title="Reactivar solicitud">
              <i class="fas fa-redo"></i>
              <span class="d-none d-md-inline ms-1">Reactivar</span>
           </button>
           <button class="btn btn-sm btn-danger btnDelete" 
            data-id="${data}" 
            title="Eliminar solicitud">
              <i class="fas fa-trash-alt"></i>
              <span class="d-none d-md-inline ms-1">Eliminar</span>
           </button>
          </div>
        `
          }
          return 'Sin Autorización'
        }
      }
    ]
  })
  configurarEditarSolicitud()
  eliminar()
}

// Configurar edición de solicitud con delegación de eventos
const configurarEditarSolicitud = () => {
  $(document).on('click', '.mostrar-solicitud', async function (event) {
    event.preventDefault()

    const rowData = JSON.parse($(this).attr('data-row'))
    // Usar función para establecer valores
    establecerValoresSolicitud({ data: rowData })
    $('#modalInformacion').modal('show')
  })
}

const eliminar = async () => {
  $(document).on('click', '.btnDelete', async function () {
    try {
      const id = $(this).data('id')
      if (!id) throw new Error('ID del producto no encontrado')

      // Confirmación con SweetAlert2
      const result = await Swal.fire({
        title: '¿Estás seguro?',
        text: '¿Deseas eliminar esta solicitud?',
        icon: 'warning',
        showDenyButton: true,
        confirmButtonText: 'Eliminar',
        denyButtonText: 'Cancelar',
        confirmButtonColor: '#d33',
        denyButtonColor: '#3085d6'
      })

      if (result.isConfirmed) {
        // Loading state
        Swal.fire({
          title: 'Eliminando...',
          text: 'Por favor espere',
          allowOutsideClick: false,
          allowEscapeKey: false,
          showConfirmButton: false,
          didOpen: () => Swal.showLoading()
        })

        // Eliminar producto
        const response = await fetchApi({ url: `/api/mezclas/registro/${id}`, type: 'delete' })

        // Obtener datos actualizados
        const nuevaData = await obtenerProceso()

        // Actualizar tabla existente sin reinicializar
        const table = $('#tbCanceladas').DataTable()
        table
          .clear()
          .rows.add(nuevaData)
          .draw(false) // false para mantener la página actual

        // Mensaje de éxito
        await Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: response.message,
          timer: 1500,
          showConfirmButton: false
        })
      } else if (result.isDenied) {
        Swal.fire({
          title: 'Eliminación Cancelada',
          icon: 'info',
          timer: 1500,
          showConfirmButton: false
        })
      }
    } catch (error) {
      console.error('Error en eliminación:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Error al eliminar el producto',
        confirmButtonColor: '#d33'
      })
    }
  })
}

// Reactivar solicitud desde tabla (botón en la fila)
$(document).on('click', '.btnReactivate', async function () {
  try {
    const id = $(this).data('id')
    if (!id) throw new Error('ID de solicitud no encontrado')

    const result = await Swal.fire({
      title: `¿Reactivar solicitud ${id}? `,
      text: 'Esta acción pondrá la solicitud en estado Validacion para reutilizarla.',
      icon: 'question',
      showDenyButton: true,
      confirmButtonText: 'Reactivar',
      denyButtonText: 'Cancelar',
      confirmButtonColor: '#28a745',
      denyButtonColor: '#3085d6'
    })

    if (result.isConfirmed) {
      showSpinner()
      const url = `/api/mezclas/revalidacion/${id}`
      const response = await fetch(url, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) })
      if (!response.ok) throw new Error('Error reactivando solicitud')

      // Actualizar tabla de canceladas
      iniciarCanceladas()

      // Intentar actualizar tabla de validación si existe
      try {
        if ($.fn.DataTable.isDataTable('#tbValidacion')) {
          const resp2 = await fetch('/api/mezclas/solicitadas/Validacion')
          const dataValid = await resp2.json()
          if (dataValid && dataValid.length > 0) {
            mostrarMensaje({
              type: 'success',
              title: 'Solicitud reactivada',
              text: 'La solicitud ha sido reactivada y está lista para ser procesada nuevamente.'
            })
          }
          const tableValid = $('#tbValidacion').DataTable()
          tableValid.clear().rows.add(dataValid).draw(false)
        }
      } catch (err) {
        console.warn('No fue posible refrescar tabla de validación:', err.message)
      }

      const responseData = await response.json()
      mostrarMensaje({
        type: 'success',
        msg: responseData.message || 'La solicitud ha sido reactivada y está lista para ser procesada nuevamente.'
      })
    }
    hideSpinner()
  } catch (error) {
    console.error('Error reactivando solicitud:', error)
    Swal.fire({ icon: 'error', title: 'Error', text: error.message || 'No fue posible reactivar' })
    hideSpinner()
  } finally {
    hideSpinner()
  }
})

// Función para establecer valores en el formulario
const establecerValoresSolicitud = async ({ data }) => {
  document.getElementById('idSolicit').value = data.id
  document.getElementById('id').value = data.id
  document.getElementById('solicita').value = data.usuario
  document.getElementById('intervalo').value = data.intervalo || 0
  document.getElementById('intervalo').readOnly = true

  document.getElementsByClassName('convecional')[0].style.display = 'none'
  // Convertir fecha al formato yyyy-MM-dd para el input date
  if (data.fechaSolicitud) {
    const fecha = new Date(data.fechaSolicitud.split('/').reverse().join('-'))
    const fechaFormateada = fecha.toISOString().split('T')[0]
    document.getElementById('fechaSolicitud').value = fechaFormateada
  } else {
    document.getElementById('fechaSolicitud').value = ''
  }
  document.getElementById('ranchoDestino').value = data.ranchoDestino
  document.getElementById('empresa').value = data.empresa
  document.getElementById('centroCoste').value = data.centroCoste
  document.getElementById('variedad').value = data.variedad
  // Convertir fecha de aplicación al formato yyyy-MM-dd para el input date
  if (data.fechaAplicacion && data.fechaAplicacion !== 'Fecha no encontrada') {
    const fechaAplicacion = new Date(data.fechaAplicacion.split('/').reverse().join('-'))
    const fechaAplicacionFormateada = fechaAplicacion.toISOString().split('T')[0]
    document.getElementById('fecha_de_aplicacion').value = fechaAplicacionFormateada
  } else {
    document.getElementById('fecha_de_aplicacion').value = ''
  }
  document.getElementById('FolioReceta').value = data.FolioReceta
  document.getElementById('cantidad').value = data.cantidad
  document.getElementById('presentacion').value = data.prensetacion
  document.getElementById('descripcion').value = data.descripcion
  // Deshabilitar campos
  const metodo = document.getElementById('metodoAplicacion')
  metodo.value = data.metodoAplicacion
  metodo.disabled = true

  const temporada = document.getElementById('temporada')
  temporada.value = data.temporada
  temporada.disabled = true

  // Limpiar y agregar opción de aplicación
  const aplicacionSelect = document.getElementById('aplicacion')
  aplicacionSelect.innerHTML = '' // Limpiar opciones existentes
  document.getElementsByClassName('convecional')[0].style.display = 'none'

  if (data.aplicacion) {
    const option = new Option(data.aplicacion.aplicacion, data.aplicacion.id, true, true)
    aplicacionSelect.add(option)
    aplicacionSelect.disabled = true
  } else {
    aplicacionSelect.add(new Option('No aplica', '', true, true))
    aplicacionSelect.disabled = true
  }

  // Limpiar y agregar opción de tipo de aplicación
  const tipoAplicacionSelect = document.getElementById('tipoAplicacion')
  tipoAplicacionSelect.innerHTML = '' // Limpiar opciones existentes

  if (data.tipoAplicacion) {
    const option = new Option(data.tipoAplicacion.nombre, data.tipoAplicacion.id, true, true)
    tipoAplicacionSelect.add(option)
    tipoAplicacionSelect.disabled = true
  } else {
    tipoAplicacionSelect.add(new Option('No aplica', '', true, true))
    tipoAplicacionSelect.disabled = true
  }

  document.getElementById('presentacion').disabled = true

  // Mostrar productos de la receta

  iniciarProductosReceta(data.id)
  await verProductosReceta({
    eliminarUltimaColumna: true,
    depuracion: true
  })

  // Configurar botones dinámicos del modal
  const modalButtons = []

  if (data.status === 'Cancelada') {
    modalButtons.push({
      id: 'btnReactivar',
      text: 'Reactivar Solicitud',
      icon: 'mdi-redo',
      class: 'btn-success',
      style: 'margin-left: .5rem;'
    })
  }

  window.setupModalButtons(modalButtons)
}
export { iniciarCanceladas, verCanceladas }
