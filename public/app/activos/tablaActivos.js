/* eslint-disable no-undef */
import { obtenerDocumento, MensajeEliminacion, mostrarMensaje } from '../utils/funciones.js'

async function fechTbSolicitadas () {
  try {
    const response = await fetch('/api/activos_fijos')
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

const iniciarActivos = async () => {
  try {
    const data = await obtenerTickets()
    const table = $('#tbActivos').DataTable()
    console.log('Datos obtenidos:', data)
    table.clear().rows.add(data[0]).draw()
  } catch (error) {
    console.error('Error al iniciar solicitudes:', error)
  }
}

const obtenerTickets = async () => {
  try {
    return await fechTbSolicitadas()
  } catch (error) {
    console.error('Error al obtener solicitudes:', error)
    throw error
  }
}

const verActivos = async () => {
  let rol = ''
  if (!document.getElementById('rol')) {
    console.error('Elemento tbActivos no encontrado')
  } else {
    rol = document.getElementById('rol').value.trim()
  }

  if ($.fn.DataTable.isDataTable('#tbActivos')) {
    $('#tbActivos').DataTable().destroy()
  }

  $('#tbActivos').DataTable({
    paging: true,
    order: [[0, 'desc']],
    responsive: true,
    buttons: [
      {
        extend: 'copyHtml5',
        text: '<a class="mdi mdi-content-copy icon"></a>',
        titleAttr: 'Copiar'
      },
      {
        extend: 'excelHtml5',
        text: '<a class="mdi mdi-file-excel icon"></a>',
        titleAttr: 'Excel'
      },
      {
        extend: 'csvHtml5',
        text: '<a class="mdi mdi-file-excel-box icon"></a>',
        titleAttr: 'CSV'
      }
    ],
    dom: '<"d-flex justify-content-between m-4"fBl>t<"d-flex justify-content-between "ip>',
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
      { targets: 0, data: 'id' },
      {
        targets: 1,
        data: 'no_economico',
        render: function (data, type, row) {
          if (!data || data.trim() === '') return 'Sin Asignar'
          return data.trim().toUpperCase()
        }
      },
      {
        targets: 2,
        data: 'equipo',
        render: function (data, type, row) {
          if (!data || data.trim() === '') return 'No disponible'
          return data.trim().toUpperCase()
        }
      },
      {
        targets: 3,
        data: 'empresa_pertenece',
        render: function (data, type, row) {
          if (typeof data !== 'string') data = String(data || '')
          if (!data || data.trim() === '') return 'No disponible'
          return data.trim().toUpperCase()
        }
      },
      {
        targets: 4,
        data: 'centro_coste',
        render: function (data, type, row) {
          if (typeof data !== 'string') {
            console.warn('El valor de centro_coste no es una cadena:', data)
            data = String(data || '')
          }
          if (!data || data.trim() === '') return 'No disponible'
          return data
        }
      },
      {
        targets: 5,
        data: 'marca',
        render: function (data, type, row) {
          if (!data || data.trim() === '') return 'No disponible'
          return data.trim().toUpperCase()
        }
      },
      {
        targets: 6,
        data: 'modelo',
        render: function (data, type, row) {
          if (!data || data.trim() === '') return 'No disponible'
          return data.trim().toUpperCase()
        }
      },
      {
        targets: 7,
        data: 'ns',
        render: function (data, type, row) {
          if (!data || data.trim() === '') return 'No disponible'
          return data.trim().toUpperCase()
        }
      },
      {
        targets: 8,
        data: 'tag',
        render: function (data, type, row) {
          if (!data || data.trim() === '') return 'No disponible'
          return data.trim().toUpperCase()
        }
      },
      {
        targets: 9,
        data: 'status',
        render: function (data, type, row) {
          if (typeof data !== 'string') {
            console.warn('El valor de status no es una cadena:', data)
            data = String(data || '')
          }

          const status = data.trim().toUpperCase()
          let tooltip = ''

          switch (data.trim().toLowerCase()) {
            case 'inactivo':
              tooltip = `Equipo inactivo desde: ${row.fecha_registro || 'No disponible'}`
              break
            case 'reparacion':
              tooltip = `En reparación desde: ${row.fecha_registro || 'No disponible'} - Motivo: ${row.motivo || 'No especificado'}`
              break
            case 'mantenimiento':
              tooltip = `En mantenimiento desde: ${row.fecha_registro || 'No disponible'}`
              break
            case 'disponible':
              tooltip = 'Equipo disponible para asignación'
              break
            case 'asignado':
              tooltip = `Asignado a: ${row.nombre || 'No especificado'} - Departamento: ${row.departamento || 'No especificado'}`
              break
          }

          // ✅ Sin onclick — usamos data-* para el evento
          return `<span 
            data-bs-toggle="tooltip" 
            title="${tooltip}"
            data-estado="${data.trim().toLowerCase()}"
            data-row='${JSON.stringify(row).replace(/'/g, '&apos;')}'>
              ${status}
            </span>`
        },
        createdCell: function (cell, cellData, rowData, rowIndex, colIndex) {
          // ✅ Solo estilos — sin onclick
          const colores = {
            inactivo: 'red',
            reparacion: 'orange',
            mantenimiento: 'blue',
            disponible: 'green',
            asignado: '#32CD32'
          }

          const estadosClickeables = ['inactivo', 'reparacion', 'mantenimiento', 'asignado']
          const estado = cellData ? cellData.trim().toLowerCase() : ''

          if (colores[estado]) {
            $(cell).css('color', colores[estado])
          }

          if (estadosClickeables.includes(estado)) {
            $(cell).css('cursor', 'pointer')
          }

          // Inicializar tooltips
          $(cell).find('[data-bs-toggle="tooltip"]').tooltip()
        }
      },
      {
        targets: 10,
        render: function (data, type, row) {
          const tieneDatos = (campo) => campo && campo !== '' && campo !== null
          const tieneFactura = tieneDatos(row.url_factura)
          const tieneFoto = tieneDatos(row.foto)
          let botones = ''

          if (tieneFactura) {
            botones += `
              <button class="btn btn-inverse-primary mdi mdi-file-document abrirEnlace" 
                data-url="${row.url_factura}" 
                title="Ver factura">
              </button>`
          }

          if (tieneFoto) {
            botones += `
              <button class="btn btn-inverse-success mdi mdi-file-image abrirEnlace" 
                data-url="${row.foto}" 
                title="Ver imagen">
              </button>`
          }

          return botones || '<span class="text-muted">Sin documentos</span>'
        }
      },
      {
        targets: -1,
        data: 'id',
        render: function (data, type, row) {
          const botonesBase = `
            <button class="btn btn-inverse-warning mdi mdi-file-document editarActivo" 
              data-row='${JSON.stringify(row).replace(/'/g, '&apos;')}'>
              Editar
            </button>
            <button class="btn btn-inverse-info mdi mdi-file-document agregarFoto" data-id='${data}'>Foto</button>
            <button class="btn btn-inverse-secondary mdi mdi-file-document agregarFactura" data-id='${data}'>Factura</button>`

          const botonEliminar = `
            <button class="btn btn-inverse-danger mdi mdi-delete eliminarEquipo" 
              data-id="${data}" 
              data-estado="${row.status}">
              Eliminar
            </button>`

          if (rol === 'master' || rol === 'Activos Fijos') {
            return botonesBase + botonEliminar
          }
          return botonesBase
        }
      }
    ]
  })

  editarActivo()
  agregarFoto()
  agregarFactura()
  abrirEnlace()
  eliminarEquipo()
  // ✅ Delegación de eventos para celdas de estado (reemplaza los onclick)
  registrarEventosEstado()
}

// ✅ NUEVO — delegación de eventos sin onclick en el DOM
const registrarEventosEstado = () => {
  // Remover listener anterior para evitar duplicados al re-inicializar la tabla
  $(document).off('click', 'span[data-estado]')

  $(document).on('click', 'span[data-estado]', function () {
    const estado = $(this).attr('data-estado')
    let rowData

    try {
      rowData = JSON.parse($(this).attr('data-row').replace(/&apos;/g, "'"))
    } catch (e) {
      console.error('Error al parsear data-row:', e)
      return
    }

    switch (estado) {
      case 'inactivo':
        mostrarDetallesInactivo(rowData)
        break
      case 'reparacion':
        mostrarDetallesReparacion(rowData)
        break
      case 'mantenimiento':
        mostrarDetallesMantenimiento(rowData)
        break
      case 'asignado':
        mostrarDetallesAsignacion(rowData)
        break
    }
  })
}

const editarActivo = () => {
  $(document).on('click', '.editarActivo', function (e) {
    e.preventDefault()
    let data
    try {
      data = JSON.parse($(this).attr('data-row').replace(/&apos;/g, "'"))
    } catch (err) {
      data = $(this).attr('data-row')
    }
    const modal = $('#editarEquipo')
    modal.modal('show')
    document.getElementById('equipoE').value = data.equipo
    document.getElementById('marcaE').value = data.marca
    document.getElementById('modeloE').value = data.modelo
    document.getElementById('snE').value = data.ns
    document.getElementById('tagE').value = data.tag
    document.getElementById('idEquipo').value = data.id
    document.getElementById('noEconomicoE').value = data.no_economico
    document.getElementById('campoEstado').style.display = 'none'
    document.getElementById('motivoB').disabled = true
  })
}

const agregarFoto = () => {
  $(document).on('click', '.agregarFoto', function (e) {
    e.preventDefault()
    const id = $(this).attr('data-id')
    document.getElementById('id').value = id
    $('#miModalEquipo').modal('show')
  })
}

const agregarFactura = () => {
  $(document).on('click', '.agregarFactura', function (e) {
    e.preventDefault()
    const id = $(this).attr('data-id')
    document.getElementById('id').value = id
    $('#miModalFactura').modal('show')
  })
}

const abrirEnlace = async () => {
  $(document).on('click', '.abrirEnlace', async function (e) {
    e.preventDefault()
    const url = $(this).attr('data-url')
    const docUrl = `/api/${url.replace(/^\//, '')}`
    await obtenerDocumento(docUrl)
  })
}

const eliminarEquipo = () => {
  $(document).on('click', '.eliminarEquipo', async function (e) {
    e.preventDefault()
    const id = $(this).attr('data-id')
    const estado = $(this).attr('data-estado')
    const url = `/api/equipos/${id}`
    const method = 'DELETE'

    if (estado !== 'disponible') {
      mostrarMensaje('No se puede eliminar un equipo que no está disponible.', 'error', true)
      return
    }

    const respuesta = await MensajeEliminacion(url, method, { estado })
    if (respuesta === true) {
      iniciarActivos()
      await verActivos()
    }
  })
}

const mostrarDetallesInactivo = (data) => {
  Swal.fire({
    title: 'Detalles del Equipo Inactivo',
    html: `
      <div class="text-left">
        <p><strong>Equipo:</strong> ${data.equipo}</p>
        <p><strong>Fecha inactividad:</strong> ${data.fecha_registro || 'No disponible'}</p>
        <p><strong>Motivo:</strong> ${data.motivo || 'No especificado'}</p>
      </div>`,
    icon: 'info'
  })
}

const mostrarDetallesReparacion = (data) => {
  Swal.fire({
    title: 'Detalles de Reparación',
    html: `
      <div class="text-left">
        <p><strong>Equipo:</strong> ${data.equipo}</p>
        <p><strong>Fecha entrada:</strong> ${data.fecha_registro || 'No disponible'}</p>
        <p><strong>Motivo:</strong> ${data.motivo || 'No especificado'}</p>
        <p><strong>Diagnóstico:</strong> Pendiente</p>
      </div>`,
    icon: 'info'
  })
}

const mostrarDetallesMantenimiento = (data) => {
  Swal.fire({
    title: 'Detalles de Mantenimiento',
    html: `
      <div class="text-left">
        <p><strong>Equipo:</strong> ${data.equipo}</p>
        <p><strong>Fecha inicio:</strong> ${data.fecha_registro || 'No disponible'}</p>
        <p><strong>Tipo:</strong> ${data.tipo_mantenimiento || 'No especificado'}</p>
      </div>`,
    icon: 'info'
  })
}

const mostrarDetallesAsignacion = (data) => {
  Swal.fire({
    title: 'Detalles de Asignación',
    html: `
      <div class="text-left">
        <p><strong>Equipo:</strong> ${data.equipo}</p>
        <p><strong>Asignado a:</strong> ${data.nombre || 'No especificado'}</p>
        <p><strong>Departamento:</strong> ${data.departamento || 'No especificado'}</p>
        <p><strong>Fecha asignación:</strong> ${data.fecha_asignacion || 'No disponible'}</p>
      </div>`,
    icon: 'info'
  })
}

export {
  iniciarActivos,
  verActivos,
  mostrarDetallesInactivo,
  mostrarDetallesReparacion,
  mostrarDetallesMantenimiento,
  mostrarDetallesAsignacion
}
