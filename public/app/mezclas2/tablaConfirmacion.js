/* eslint-disable no-undef */
import { iniciarProductosReceta, verProductosReceta } from './productos.js'
import { mostrarMensaje } from '../utils/mensajes.js'
import { showSpinner, hideSpinner } from '../utils/spinner.js'
// Funciones de fetch con mejor manejo de errores
async function fechTbSolicitadas () {
  try {
    const response = await fetch('/api/mezclas/confirmar')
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
const iniciarConfimaciones = async () => {
  try {
    showSpinner()
    // Obtener datos primero
    const data = await obtenerSolicitudes()

    // Validar que tenemos datos
    if (!Array.isArray(data)) {
      console.error('Los datos no son un array:', data)
      hideSpinner()
      return
    }

    // Validar que los datos no esten vacios
    if (data.length === 0) {
      mostrarMensaje({
        msg: 'No hay solicitudes para confirmar',
        type: 'info'
      })
      hideSpinner()
    }

    // Destruir tabla existente si existe
    if ($.fn.DataTable.isDataTable('#tbConfirmacion')) {
      $('#tbConfirmacion').DataTable().destroy()
      $('#tbConfirmacion tbody').empty()
    }

    // Inicializar nueva tabla con los datos
    $('#tbConfirmacion').DataTable({
      data, // Pasar datos directamente
      destroy: true,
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
      columns: [
        { data: 'id', title: 'Solicitud' },
        {
          data: 'Solicita',
          title: 'Solicitante',
          render: function (data, type, row) {
            return `
              <p>${data}</p>
              <hr>
              <button 
                type="button" 
                class="btn btn-primary mostrar-solicitud" 
                data-row='${JSON.stringify(row).replace(/'/g, '&apos;')}'>
                Mostrar Solicitud
              </button>`
          }
        },
        { data: 'fechaSolicitud', title: 'Fecha' },
        { data: 'ranchoDestino', title: 'Rancho' },
        { data: 'empresa', title: 'Empresa' },
        {
          data: 'id',
          title: 'Confirmación',
          render: function (data, type, row) {
            return `
              <div class="form-check form-switch m-3 align-items-center">
                <input class="form-check-input" 
                    type="checkbox" 
                    role="switch"
                    name="producto_${data}" 
                    id="check_${data}"
                    style="cursor: pointer; transform: scale(1.2);">
                <label class="form-check-label ms-2 text-primary" 
                    for="check_${data}">
                  <i class="bi bi-check-circle"></i> Confirmar
                </label>
              </div>`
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

// Obtener solicitudes
const obtenerSolicitudes = async () => {
  try {
    return await fechTbSolicitadas()
  } catch (error) {
    console.error('Error al obtener solicitudes:', error)
    throw error
  }
}

// Configurar edición de solicitud con delegación de eventos
const configurarFomulario = () => {
  $(document).on('click', '.mostrar-solicitud', async function (event) {
    event.preventDefault()

    const rowData = JSON.parse($(this).attr('data-row'))
    // Usar función para establecer valores
    establecerValoresSolicitud({ data: rowData })
    // Ocultar/mostrar secciones
    $('#modalInformacion').modal('show')
  })
}

// Función para establecer valores en el formulario
const establecerValoresSolicitud = async ({ data }) => {
  console.log(data)
  document.getElementById('idSolicit').value = data.id
  document.getElementById('id').value = data.id
  document.getElementById('solicita').value = data.Solicita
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
  document.getElementById('FolioReceta').value = data.FolioReceta
  document.getElementById('temporada').value = data.temporada
  document.getElementById('temporada').disabled = true
  document.getElementById('cantidad').value = data.cantidad
  document.getElementById('presentacion').value = data.prensetacion
  document.getElementById('presentacion').disabled = true
  document.getElementById('metodoAplicacion').value = data.metodoAplicacion
  document.getElementById('metodoAplicacion').disabled = true
  document.getElementById('descripcion').value = data.descripcion
  document.getElementById('intervalo').value = data.intervalo || 0
  document.getElementById('intervalo').readOnly = true
  // Convertir fecha de aplicación al formato yyyy-MM-dd para el input date
  if (data.fechaAplicacion) {
    const fechaAplicacion = new Date(data.fechaAplicacion.split('/').reverse().join('-'))
    const fechaAplicacionFormateada = fechaAplicacion.toISOString().split('T')[0]
    document.getElementById('fecha_de_aplicacion').value = fechaAplicacionFormateada
  } else {
    document.getElementById('fecha_de_aplicacion').value = ''
  }

  // Limpiar y agregar opción de aplicación
  const aplicacionSelect = document.getElementById('aplicacion')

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

  if (data.tipoAplicacion) {
    const option = new Option(data.tipoAplicacion.nombre, data.tipoAplicacion.id, true, true)
    tipoAplicacionSelect.add(option)
    tipoAplicacionSelect.disabled = true
  } else {
    tipoAplicacionSelect.add(new Option('No aplica', '', true, true))
    tipoAplicacionSelect.disabled = true
  }

  iniciarProductosReceta(data.id)
  await verProductosReceta({
    eliminarUltimaColumna: true,
    columnaAEliminar: -1, // Última columna
    depuracion: true
  })
  document.getElementsByClassName('convecional')[0].style.display = 'none'

  // obtenemos usuario de local storage
  const userRaw = localStorage.getItem('user')
  const user = userRaw ? JSON.parse(userRaw) : null

  // Configurar botones dinámicos del modal (en esta vista se ocultan todos por defecto)
  const modalButtons = []

  modalButtons.push({
    id: 'btnCancelarAdmin',
    text: 'Cancelar',
    icon: 'mdi-close',
    class: 'btn-danger',
    style: 'margin-left: .5rem;'
  })
  modalButtons.push({
    id: 'btnConfirmacion',
    text: 'Confirmar',
    icon: 'mdi-check',
    class: 'btn-success',
    style: 'margin-left: .5rem;'
  })

  if (user.empresa === 'Lugar Agricola') {
    modalButtons.push({
      id: 'btnEditar',
      text: 'Editar',
      icon: 'mdi-pencil-outline',
      class: 'btn-warning',
      style: 'margin-left: .5rem;'
    })
    modalButtons.push({
      id: 'btnGuardarEdicion',
      text: 'Guardar Cambios',
      icon: 'mdi-check-circle-outline',
      class: 'btn-primary',
      style: 'margin-left: .5rem; display: none;'
    })
    document.getElementsByClassName('convecional')[0].style.display = 'block'

    // si convencional es false activamos el checkbox
    if (!data.convencional) {
      document.getElementById('convencional').checked = true
    }
    document.getElementById('convencional').disabled = true
  }
  window.setupModalButtons(modalButtons)
}

// Exportar funciones
export { iniciarConfimaciones }
