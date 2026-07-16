/* eslint-disable no-undef */
import { fetchApi, showMessage } from '../utils/funciones.js'

const poblarSelectCultivo = (select, nombres) => {
  select.innerHTML = '<option value="">Selecciona un cultivo</option>'
  const opciones = [...new Set(['General', ...nombres])]
  opciones.forEach(nombre => {
    const opt = document.createElement('option')
    opt.value = nombre
    opt.textContent = nombre
    select.appendChild(opt)
  })
}

const cargarSelectsPermisos = async () => {
  try {
    const [usuariosRes, ranchosRes] = await Promise.all([
      fetch('/api/usuario/'),
      fetch('/api/catalogos/ranchos')
    ])

    const usuariosData = await usuariosRes.json()
    const ranchosData = await ranchosRes.json()

    const usuarios = Array.isArray(usuariosData) ? usuariosData : []
    const ranchos = Array.isArray(ranchosData) ? ranchosData : []

    const selectUsuario = document.getElementById('selectUsuarioPermiso')
    if (selectUsuario) {
      selectUsuario.innerHTML = '<option value="">Selecciona un usuario</option>'
      usuarios.forEach(u => {
        const opt = document.createElement('option')
        opt.value = u.id
        opt.textContent = u.nombre
        selectUsuario.appendChild(opt)
      })
    }

    const selectRancho = document.getElementById('selectRanchoPermiso')
    if (selectRancho) {
      selectRancho.innerHTML = '<option value="">Selecciona un rancho</option>'
      ranchos.forEach(r => {
        const opt = document.createElement('option')
        opt.value = r.id
        opt.textContent = r.rancho
        selectRancho.appendChild(opt)
      })
      selectRancho.addEventListener('change', filtrarCultivosPorRancho)
    }

    const selectCultivo = document.getElementById('selectCultivoPermiso')
    if (selectCultivo) {
      selectCultivo.innerHTML = '<option value="">Selecciona primero un rancho</option>'
    }
  } catch (error) {
    console.error('Error cargando selects:', error)
  }
}

const filtrarCultivosPorRancho = async () => {
  const selectRancho = document.getElementById('selectRanchoPermiso')
  const selectCultivo = document.getElementById('selectCultivoPermiso')
  if (!selectCultivo) return

  const selectedOpt = selectRancho.options[selectRancho.selectedIndex]
  if (!selectedOpt || !selectedOpt.value) {
    selectCultivo.innerHTML = '<option value="">Selecciona primero un rancho</option>'
    return
  }

  const nombreRancho = selectedOpt.textContent
  try {
    const res = await fetch('/api/centros_coste/' + encodeURIComponent(nombreRancho) + '/cultivos')
    if (!res.ok) {
      selectCultivo.innerHTML = '<option value="">Selecciona primero un rancho</option>'
      return
    }
    const data = await res.json()
    const nombres = data.map(item => item.cultivo)
    poblarSelectCultivo(selectCultivo, nombres)
  } catch (error) {
    console.error('Error filtrando cultivos por rancho:', error)
    selectCultivo.innerHTML = '<option value="">Selecciona primero un rancho</option>'
  }
}

const obtenerPermisos = async () => {
  const response = await fetch('/api/usuarios-permisos/')
  return await response.json()
}

const iniciarPermisos = async () => {
  const data = await obtenerPermisos()
  if ($.fn.DataTable.isDataTable('#tbPermisos')) {
    $('#tbPermisos').DataTable().clear().rows.add(data.permisos).draw()
  }
}

const verPermisos = async () => {
  if (!$.fn.DataTable.isDataTable('#tbPermisos')) {
    $('#tbPermisos').DataTable({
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
        { data: 'cultivoNombre', title: 'Cultivo' },
        {
          data: null,
          title: 'Acciones',
          render: function (data, type, row) {
            const rol = document.getElementById('rol').value
            if (rol === 'master') {
              return `
                <button data-usuario="${row.usuarioId}" data-rancho="${row.ranchoId}" data-cultivo="${row.cultivoNombre}" class="btn btn-sm btn-danger btnQuitarPermiso">Quitar</button>
              `
            }
            return 'No autorizado'
          }
        }
      ]
    })
  }
  asignarPermiso()
  quitarPermiso()
}

const asignarPermiso = () => {
  $(document).off('click', '#btnAsignarPermiso')
  $(document).on('click', '#btnAsignarPermiso', async function () {
    const idUsuario = document.getElementById('selectUsuarioPermiso').value
    const idRancho = document.getElementById('selectRanchoPermiso').value
    const cultivo = document.getElementById('selectCultivoPermiso').value

    if (!idUsuario || !idRancho || !cultivo) {
      await Swal.fire('Error', 'Selecciona un usuario, rancho y cultivo', 'warning')
      return
    }

    try {
      const respuesta = await fetchApi('/api/usuarios-permisos/asignar', 'POST', { idUsuario, idRancho, cultivo })
      if (respuesta.ok) {
        await showMessage(respuesta)
        iniciarPermisos()
        await verPermisos()
        document.getElementById('selectUsuarioPermiso').value = ''
        document.getElementById('selectRanchoPermiso').value = ''
        document.getElementById('selectCultivoPermiso').value = ''
      } else {
        await showMessage(respuesta)
      }
    } catch (error) {
      console.error('Error asignando permiso:', error)
    }
  })
}

const quitarPermiso = () => {
  $(document).off('click', '.btnQuitarPermiso')
  $(document).on('click', '.btnQuitarPermiso', async function (e) {
    e.preventDefault()
    const idUsuario = $(this).data('usuario')
    const idRancho = $(this).data('rancho')
    const cultivo = $(this).data('cultivo')

    const result = await Swal.fire({
      title: '¿Quitar permiso?',
      text: 'Se removerá este permiso del usuario',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Quitar',
      cancelButtonText: 'Cancelar'
    })

    if (result.isConfirmed) {
      try {
        const respuesta = await fetchApi(`/api/usuarios-permisos/${idUsuario}/${idRancho}/${encodeURIComponent(cultivo)}`, 'DELETE')
        if (respuesta.ok) {
          await showMessage(respuesta)
          iniciarPermisos()
          await verPermisos()
        } else {
          await showMessage(respuesta)
        }
      } catch (error) {
        console.error('Error quitando permiso:', error)
      }
    }
  })
}

export { iniciarPermisos, verPermisos, cargarSelectsPermisos }
