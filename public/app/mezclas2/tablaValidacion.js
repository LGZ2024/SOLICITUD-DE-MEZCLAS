/* eslint-disable no-undef */
import { iniciarProductosReceta, verProductosReceta } from './productos.js'
import { mostrarMensaje } from '../utils/mensajes.js'
import { showSpinner, hideSpinner } from '../utils/spinner.js'

// Funciones de fetch con mejor manejo de errores
async function fechTbSolicitadas () {
  try {
    const response = await fetch('/api/mezclas/solicitadas/Validacion')
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error fetching solicitudes:', error)
    mostrarMensaje('Error fetching solicitudes:', 'error')
    throw error
  }
}
const iniciarValidacion = async () => {
  try {
    showSpinner()
    // Obtener datos primero
    const data = await obtenerSolicitudes()

    // Validar que los datos no esten vacios
    if (!data.data.length) {
      mostrarMensaje({
        msg: 'No hay solicitudes para validar',
        type: 'info'
      })
      hideSpinner()
    }

    // Destruir tabla existente si existe
    if ($.fn.DataTable.isDataTable('#tbValidacion')) {
      $('#tbValidacion').DataTable().destroy()
      $('#tbValidacion tbody').empty()
    }

    const dataTabla = data.data
    // Inicializar nueva tabla con los datos
    $('#tbValidacion').DataTable({
      data: dataTabla, // Pasar datos directamente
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
          data: 'usuario',
          title: 'Solicitante',
          render: function (data, type, row) {
            return `
              <button 
                type="button" 
                class="btn btn-primary mostrar-solicitud" 
                data-row='${JSON.stringify(row).replace(/'/g, '&apos;')}'>
                Mostrar Solicitud
              </button>`
          }
        },
        { data: 'variedad', title: 'Variedad' },
        { data: 'ranchoDestino', title: 'Rancho' },
        { data: 'empresa', title: 'Empresa' },
        {
          data: 'fechaProgramadaValidacion',
          title: 'Fecha Programada',
          render: function (data, type, row) {
            if (data === null) {
              return 'No Programada'
            }
            if (!data) return 'No Programada'

            // Parsear ISO/UTC y formatear a hora local legible (12h con AM/PM)
            const dt = new Date(data)
            if (isNaN(dt.getTime())) return data

            // Para ordenamiento, devolver timestamp numérico
            if (type === 'sort') return dt.getTime()

            const pad = (n) => String(n).padStart(2, '0')
            const day = pad(dt.getDate())
            const month = pad(dt.getMonth() + 1)
            const year = dt.getFullYear()
            const hours24 = dt.getHours()
            const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12
            const minutes = pad(dt.getMinutes())
            const ampm = hours24 >= 12 ? 'PM' : 'AM'

            return `${day}/${month}/${year} ${pad(hours12)}:${minutes} ${ampm}`
          }
        }
      ]
    })

    configurarFomulario()
    hideSpinner()
  } catch (error) {
    hideSpinner()
    mostrarMensaje('Error al iniciar solicitudes')
    console.error('Error al iniciar solicitudes:', error)
  }
}

// Obtener solicitudes
const obtenerSolicitudes = async () => {
  try {
    return await fechTbSolicitadas()
  } catch (error) {
    hideSpinner()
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

const selectOptionByText = (select, text) => {
  if (!select) return false
  const opt = Array.from(select.options).find(o => o.text === text)
  if (opt) {
    select.value = opt.value
    return true
  }
  return false
}

const establecerValoresSolicitud = async ({ data }) => {
  const userRaw = localStorage.getItem('user')
  const usuario = userRaw ? JSON.parse(userRaw) : null

  // --- Valores básicos ---
  document.getElementById('idSolicit').value = data.id
  document.getElementById('id').value = data.id
  document.getElementById('idUsuarioSolicita').value = usuario.id
  document.getElementById('solicita').value = data.usuario
  document.getElementById('empresa').value = data.empresa
  document.getElementById('FolioReceta').value = data.FolioReceta
  document.getElementById('cantidad').value = data.cantidad
  document.getElementById('descripcion').value = data.descripcion || 'No Aplica'

  // --- Rancho Destino ---
  const ranchoSelect = document.getElementById('ranchoDestino')
  selectOptionByText(ranchoSelect, data.ranchoDestino)
  const ranchoId = ranchoSelect.value || ''

  // --- Centro de Coste (poblar vía API) ---
  const centroCosteSelect = document.getElementById('centroCoste')
  centroCosteSelect.innerHTML = '<option value="">Cargando centros de coste...</option>'

  if (ranchoId) {
    try {
      const res = await fetch(`/api/centros_coste/${ranchoId}/cc`)
      if (res.ok) {
        const dataCC = await res.json()
        centroCosteSelect.innerHTML = ''
        centroCosteSelect.append(new Option('Selecciona Centro de Coste', ''))
        dataCC.forEach(doc => {
          centroCosteSelect.append(new Option(doc.centroCoste, doc.id))
        })
        selectOptionByText(centroCosteSelect, data.centroCoste)
      }
    } catch (e) {
      console.error('Error cargando centros de coste:', e)
    }
  }
  if (!centroCosteSelect.value) {
    centroCosteSelect.innerHTML = ''
    centroCosteSelect.append(new Option(data.centroCoste || 'Centro no encontrado', data.centroCoste || ''))
    centroCosteSelect.value = data.centroCoste || ''
  }

  // --- Variedad (poblar vía API) ---
  const variedadSelect = document.getElementById('variedad')
  variedadSelect.innerHTML = '<option value="">Cargando variedades...</option>'

  const centroCosteVal = centroCosteSelect.value
  if (centroCosteVal) {
    try {
      const res = await fetch(`/api/centros_coste/${centroCosteVal}/variedades`)
      if (res.ok) {
        const dataVar = await res.json()
        variedadSelect.innerHTML = ''
        variedadSelect.append(new Option('Seleccione una variedad', ''))
        if (dataVar.length) {
          const variedades = dataVar[0].variedad
          const porcentajes = dataVar[0].porcentajes
          variedadSelect.dataset.variedad = variedades
          variedadSelect.dataset.porcentajes = porcentajes
          variedades.split(',').forEach(el => {
            variedadSelect.append(new Option(el, el))
          })
          variedadSelect.append(new Option('Todas las variedades', 'todo'))
          selectOptionByText(variedadSelect, data.variedad)
        }
      }
    } catch (e) {
      console.error('Error cargando variedades:', e)
    }
  }
  if (!variedadSelect.value) {
    variedadSelect.innerHTML = ''
    variedadSelect.append(new Option(data.variedad || 'Variedad no encontrada', data.variedad || ''))
    variedadSelect.value = data.variedad || ''
  }

  // --- Temporada, Presentación, Método ---
  document.getElementById('temporada').value = data.temporada
  document.getElementById('presentacion').value = data.prensetacion
  document.getElementById('metodoAplicacion').value = data.metodoAplicacion

  // --- Aplicación ---
  const aplicacionSelect = document.getElementById('aplicacion')
  if (data.aplicacion) {
    aplicacionSelect.innerHTML = ''
    aplicacionSelect.append(new Option(data.aplicacion.aplicacion, data.aplicacion.id, true, true))
  } else {
    aplicacionSelect.innerHTML = ''
    aplicacionSelect.append(new Option('No aplica', '', true, true))
  }

  // --- Tipo de Aplicación ---
  const tipoAplicacionSelect = document.getElementById('tipoAplicacion')
  if (data.tipoAplicacion) {
    tipoAplicacionSelect.innerHTML = ''
    tipoAplicacionSelect.append(new Option(data.tipoAplicacion.nombre, data.tipoAplicacion.id, true, true))
  } else {
    tipoAplicacionSelect.innerHTML = ''
    tipoAplicacionSelect.append(new Option('No aplica', '', true, true))
  }

  // --- Deshabilitar TODOS los campos editables ---
  const disableFields = [
    'temporada', 'metodoAplicacion', 'presentacion', 'aplicacion', 'tipoAplicacion',
    'ranchoDestino', 'centroCoste', 'variedad', 'convencional'
  ]
  disableFields.forEach(id => {
    const el = document.getElementById(id)
    if (el) el.disabled = true
  })
  ;['FolioReceta', 'cantidad', 'descripcion', 'intervalo', 'fecha_de_aplicacion'].forEach(id => {
    const el = document.getElementById(id)
    if (el) el.readOnly = true
  })

  // Ocultar secciones no relevantes
  document.getElementById('campoFechaSolicitud').style.display = 'none'
  document.getElementById('campoFechaAplicacion').style.display = 'none'
  document.getElementById('rowInformacion').style.display = 'none'

  // Ajustar columnas
  document.getElementById('campoIdSolicit').classList.remove('col-md-4')
  document.getElementById('campoIdSolicit').classList.add('col-md-6')
  document.getElementById('campoSolicita').classList.remove('col-md-4')
  document.getElementById('campoSolicita').classList.add('col-md-6')
  document.getElementById('campoVariedad').classList.remove('col-md-4')
  document.getElementById('campoVariedad').classList.add('col-md-6')
  document.getElementById('divFolioReceta').classList.remove('col-md-4')
  document.getElementById('divFolioReceta').classList.add('col-md-6')

  // --- Botones dinámicos ---
  const rol = usuario.rol ? usuario.rol.toLowerCase() : ''
  const modalButtons = []

  if (['solicita', 'solicita2', 'adminMezclador'].includes(rol)) {
    modalButtons.push({
      id: 'btnProgramar',
      text: 'Programar',
      icon: 'mdi-calendar-clock',
      class: 'btn-info',
      style: 'margin-left: .5rem;'
    })
    modalButtons.push({
      id: 'btnConfirmacionSolicitud',
      text: 'Confirmar Solicitud',
      icon: 'mdi-check-circle-outline',
      class: 'btn-primary',
      style: 'margin-left: .5rem;'
    })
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
    modalButtons.push({
      id: 'btnCancelar',
      text: 'Cancelar',
      icon: 'mdi-close-circle-outline',
      class: 'btn-danger',
      style: 'margin-left: .5rem;'
    })
  }

  iniciarProductosReceta(data.id)
  await verProductosReceta({
    eliminarUltimaColumna: true,
    depuracion: true,
    esTablaValidacion: true
  })

  window.setupModalButtons(modalButtons)
}

// Cargar almacenes del usuario solicitante en el select indicado
const cargarAlmacenesUsuario = async (options = {}) => {
  try {
    const selectId = options.selectId || 'almacen_validacion'
    const select = document.getElementById(selectId)
    if (!select) return

    select.innerHTML = '<option value="">Cargando almacenes...</option>'
    select.disabled = true

    const response = await fetch('/api/mezclas/almacenes')
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    const almacenes = data.almacenes || []

    select.innerHTML = '<option value="">Selecciona un almacén</option>'

    if (almacenes.length === 0) {
      select.innerHTML = '<option value="">No hay almacenes asignados</option>'
      select.disabled = true
      return
    }

    almacenes.forEach(almacen => {
      const opt = document.createElement('option')
      opt.value = almacen.id
      opt.textContent = almacen.nombre
      select.appendChild(opt)
    })

    select.disabled = false
    select.required = true
  } catch (error) {
    console.error('Error cargando almacenes:', error)
    const select = document.getElementById(selectId)
    if (select) {
      select.innerHTML = '<option value="">Error cargando almacenes</option>'
      select.disabled = true
    }
  }
}

// Exportar funciones
export { iniciarValidacion, cargarAlmacenesUsuario }
