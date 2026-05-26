/* eslint-disable no-undef */
import { fetchApi, MensajeCambiarEstado, showMessage } from '../utils/funciones.js'

/* funciones para inicializar tabla de empresas */
/* obtener empresas */
const obtenerRegistro = async () => {
  try {
    const response = await fetchApi('/api/catalogos/ranchos', 'GET')
    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error al obtener ranchos:', error)
    throw error
  }
}

/* mostrar tabla de departamentos */
const verRanchos = async () => {
  try {
    // Verificar si DataTable ya existe
    if (!$.fn.dataTable.isDataTable('#tbRanchos')) {
      $('#tbRanchos').DataTable({
        paging: true,
        order: [[0, 'desc']],
        dom: '<"d-flex justify-content-between"fl>t<"d-xl-flex justify-content-between align-items-center"ip><"clear">',
        responsive: false,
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
          { targets: 0, data: 'id' },
          { targets: 1, data: 'rancho' },
          {
            targets: 2,
            data: 'id',
            render: function (data, type, row) {
              return `
              <button type="button" data-id="${data}" data-status="${row.status}" id="btnCambiarEstado" class="btn btn-sm ${row.status === true ? 'btn-success' : 'btn-danger'}">
              <span class="badge bg-${row.status === true ? 'success' : 'danger'}">${row.status === true ? 'Activo' : 'Inactivo'}</span>
              </button>
            `
            }
          },
          {
            targets: 3,
            data: 'id',
            render: function (data, type, row) {
              const rol = document.getElementById('rol').value
              if (rol === 'master') {
                return `
                    <button type="button" data-id="${data}" id="btnEdit" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#modalEmpresa"><i class="mdi mdi-pencil"></i></button>
                  `
              }
              return 'No autorizado'
            }
          }
        ]
      })
    }
    // Inicializar eventos solo una vez
    inicializarEventos()
  } catch (error) {
    console.error('Error al mostrar registros:', error)
  }
}

/* inicializar tabla con datos */
const iniciarRanchos = async () => {
  try {
    const data = await obtenerRegistro()

    // Verificar que DataTable está inicializada
    if ($.fn.dataTable.isDataTable('#tbRanchos')) {
      const table = $('#tbRanchos').DataTable()
      table.clear().rows.add(data).draw()
      console.log('Tabla actualizada correctamente')
    } else {
      console.warn('DataTable no está inicializada')
    }
  } catch (error) {
    console.error('Error al inicializar registros:', error)
  }
}

// Inicializar todos los eventos (registrarse una sola vez)
const inicializarEventos = () => {
  // Remover listeners anteriores para evitar duplicados
  $(document).off('click', '#btnCrear')
  $(document).off('click', '#btnEdit')
  $(document).off('click', '#btnCambiarEstado')

  // Abrir modal para agregar empresa
  $(document).on('click', '#btnCrear', async function () {
    document.getElementById('formRancho').reset()
    document.getElementById('id').value = ''
    const modal = $('#modalRancho')
    document.getElementById('modalRanchoLabel').textContent = 'Agregar Rancho'
    modal.modal('show')
  })

  // Editar empresa
  $(document).on('click', '#btnEdit', async function () {
    const modal = $('#modalRancho')
    document.getElementById('modalRanchoLabel').textContent = 'Editar Rancho'
    modal.modal('show')
    const id = $(this).data('id')
    const rancho = $(this).parents('tr').find('td:nth-child(2)').text()
    document.getElementById('rancho').value = rancho
    document.getElementById('id').value = id
  })

  // Cambiar estado
  $(document).on('click', '#btnCambiarEstado', async function (e) {
    e.preventDefault()
    const id = $(this).data('id')
    const status = $(this).data('status')
    try {
      const url = `/api/catalogos/ranchos/${id}`
      const method = 'PATCH'
      const data = {
        status: status !== true
      }
      const respuesta = await MensajeCambiarEstado(url, method, data)
      if (respuesta === true) {
        iniciarRanchos()
        await verRanchos()
      }
    } catch (error) {
      console.error('Error al cambiar el estado:', error)
    }
  })
}

// Asignación de usuarios a ranchos
const cargarSelectsRanchos = async () => {
  try {
    const [usuariosRes, ranchosRes] = await Promise.all([
      fetch('/api/usuario/'),
      fetch('/api/catalogos/ranchos')
    ])

    const usuariosData = await usuariosRes.json()
    const ranchosData = await ranchosRes.json()

    const usuarios = Array.isArray(usuariosData) ? usuariosData : []
    const ranchos = Array.isArray(ranchosData) ? ranchosData : []

    const selectUsuario = document.getElementById('selectUsuarioRancho')
    if (selectUsuario) {
      selectUsuario.innerHTML = '<option value="">Selecciona un usuario</option>'
      usuarios.forEach(u => {
        const opt = document.createElement('option')
        opt.value = u.id
        opt.textContent = u.nombre
        selectUsuario.appendChild(opt)
      })
    }

    const selectRancho = document.getElementById('selectRanchoUsuario')
    if (selectRancho) {
      selectRancho.innerHTML = '<option value="">Selecciona un rancho</option>'
      ranchos.forEach(r => {
        const opt = document.createElement('option')
        opt.value = r.id
        opt.textContent = r.rancho
        selectRancho.appendChild(opt)
      })
    }
  } catch (error) {
    console.error('Error cargando selects:', error)
  }
}

const obtenerAsignaciones = async () => {
  const response = await fetch('/api/usuarios-ranchos/')
  return await response.json()
}

const iniciarAsignacionesRanchos = async () => {
  const data = await obtenerAsignaciones()
  if ($.fn.DataTable.isDataTable('#tbAsignacionesRanchos')) {
    $('#tbAsignacionesRanchos').DataTable().clear().rows.add(data.asignaciones).draw()
  }
}

const verAsignacionesRanchos = async () => {
  if (!$.fn.DataTable.isDataTable('#tbAsignacionesRanchos')) {
    $('#tbAsignacionesRanchos').DataTable({
      order: [[0, 'asc']],
      pageLength: 10,
      language: {
        lengthMenu: 'Mostrar _MENU_ registros',
        zeroRecords: 'No se encontraron resultados',
        info: 'Mostrando registros del _START_ al _END_ de un total de _TOTAL_',
        infoEmpty: 'No hay registros disponibles',
        infoFiltered: '(filtrado de _MAX_ registros)',
        sSearch: 'Buscar:',
        oPaginate: { sFirst: 'Primero', sLast: 'Último', sNext: 'Siguiente', sPrevious: 'Anterior' }
      },
      columns: [
        { data: 'usuarioNombre', title: 'Usuario' },
        { data: 'ranchoNombre', title: 'Rancho' },
        {
          data: null,
          title: 'Acciones',
          render: function (data, type, row) {
            const rol = document.getElementById('rol').value
            if (rol === 'master') {
              return `
                <button data-usuario="${row.usuarioId}" data-rancho="${row.ranchoId}" class="btn btn-sm btn-danger btnQuitarUsuarioRancho">Quitar</button>
              `
            }
            return 'No autorizado'
          }
        }
      ]
    })
  }
  asignarUsuarioRancho()
  quitarUsuarioRancho()
}

const asignarUsuarioRancho = () => {
  $(document).on('click', '#btnAsignarUsuarioRancho', async function () {
    const idUsuario = document.getElementById('selectUsuarioRancho').value
    const idRancho = document.getElementById('selectRanchoUsuario').value

    if (!idUsuario || !idRancho) {
      await Swal.fire('Error', 'Selecciona un usuario y un rancho', 'warning')
      return
    }

    try {
      const respuesta = await fetchApi('/api/usuarios-ranchos/asignar', 'POST', { idUsuario, idRancho })
      if (respuesta.ok) {
        await showMessage(respuesta)
        iniciarAsignaciones()
        await verAsignaciones()
        document.getElementById('selectUsuarioRancho').value = ''
        document.getElementById('selectRanchoUsuario').value = ''
      } else {
        await showMessage(respuesta)
      }
    } catch (error) {
      console.error('Error asignando usuario a rancho:', error)
    }
  })
}

const quitarUsuarioRancho = () => {
  $(document).on('click', '.btnQuitarUsuarioRancho', async function (e) {
    e.preventDefault()
    const idUsuario = $(this).data('usuario')
    const idRancho = $(this).data('rancho')

    const result = await Swal.fire({
      title: '¿Quitar asignación?',
      text: 'Se removerá el rancho de este usuario',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Quitar',
      cancelButtonText: 'Cancelar'
    })

    if (result.isConfirmed) {
      try {
        const respuesta = await fetchApi('/api/usuarios-ranchos/quitar', 'POST', { idUsuario, idRancho })
        if (respuesta.ok) {
          await showMessage(respuesta)
          iniciarAsignaciones()
          await verAsignaciones()
        } else {
          await showMessage(respuesta)
        }
      } catch (error) {
        console.error('Error quitando usuario de rancho:', error)
      }
    }
  })
}

export { iniciarRanchos, verRanchos, cargarSelectsRanchos, iniciarAsignacionesRanchos, verAsignacionesRanchos, asignarUsuarioRancho }
