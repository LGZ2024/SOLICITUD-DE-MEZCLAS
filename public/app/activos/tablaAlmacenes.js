import { fetchApi, showMessage } from '../utils/funciones.js'

const iniciarAlmacenes = async () => {
  const data = await obtenerAlmacenes()
  if ($.fn.DataTable.isDataTable('#tbAlmacenes')) {
    $('#tbAlmacenes').DataTable().clear().rows.add(data.almacenes).draw()
  }
}

const verAlmacenes = async () => {
  if (!$.fn.DataTable.isDataTable('#tbAlmacenes')) {
    $('#tbAlmacenes').DataTable({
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
        { data: 'id', title: 'ID' },
        { data: 'nombre', title: 'Nombre' },
        {
          data: 'empresa',
          title: 'Empresa',
          render: function (data, type, row) {
            return row.empresa.razon_social
          }
        },
        {
          data: 'id',
          title: 'Acciones',
          render: function (data, type, row) {
            const rol = document.getElementById('rol').value
            if (rol === 'master') {
              return `
                <button data-id="${row.id}" data-nombre="${row.nombre}" data-empresa="${row.id_empresa}" class="btn btn-sm btn-info btnEditAlmacen">Editar</button>
                <button data-id="${row.id}" class="btn btn-sm btn-danger btnDeleteAlmacen">Eliminar</button>
              `
            }
            return 'No autorizado'
          }
        }
      ]
    })
  }
  agregarAlmacen()
  editarAlmacen()
  eliminarAlmacen()
}

const iniciarSolicitantesAlmacenes = async () => {
  const data = await obtenerSolicitantesAlmacenes()
  if ($.fn.DataTable.isDataTable('#tbSolicitantesAlmacenes')) {
    $('#tbSolicitantesAlmacenes').DataTable().clear().rows.add(data.asignaciones).draw()
  }
}

const verSolicitantesAlmacenes = async () => {
  if (!$.fn.DataTable.isDataTable('#tbSolicitantesAlmacenes')) {
    $('#tbSolicitantesAlmacenes').DataTable({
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
        { data: 'almacenNombre', title: 'Almacén' },
        {
          data: null,
          title: 'Acciones',
          render: function (data, type, row) {
            const rol = document.getElementById('rol').value
            if (rol === 'master') {
              return `
                <button data-usuario="${row.usuarioId}" data-almacen="${row.almacenId}" class="btn btn-sm btn-danger btnQuitarSolicitante">Quitar</button>
              `
            }
            return 'No autorizado'
          }
        }
      ]
    })
  }
  quitarSolicitante()
}

const iniciarTrabajadoresAlmacenes = async () => {
  const data = await obtenerTrabajadoresAlmacenes()
  if ($.fn.DataTable.isDataTable('#tbTrabajadoresAlmacenes')) {
    $('#tbTrabajadoresAlmacenes').DataTable().clear().rows.add(data.asignaciones).draw()
  }
}

const verTrabajadoresAlmacenes = async () => {
  if (!$.fn.DataTable.isDataTable('#tbTrabajadoresAlmacenes')) {
    $('#tbTrabajadoresAlmacenes').DataTable({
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
        { data: 'almacenNombre', title: 'Almacén' },
        {
          data: null,
          title: 'Acciones',
          render: function (data, type, row) {
            const rol = document.getElementById('rol').value
            if (rol === 'master') {
              return `
                <button data-usuario="${row.usuarioId}" data-almacen="${row.almacenId}" class="btn btn-sm btn-danger btnQuitarTrabajador">Quitar</button>
              `
            }
            return 'No autorizado'
          }
        }
      ]
    })
  }
  quitarTrabajador()
}

const cargarSelects = async () => {
  try {
    const [solicitantesRes, mezcladoresRes, almacenesRes] = await Promise.all([
      fetch('/api/usuario/solicitantes'),
      fetch('/api/usuario/mezcladores'),
      fetch('/api/almacenes')
    ])

    const solicitantesData = await solicitantesRes.json()
    const mezcladoresData = await mezcladoresRes.json()
    const almacenesData = await almacenesRes.json()

    const solicitantes = Array.isArray(solicitantesData) ? solicitantesData : []
    const mezcladores = Array.isArray(mezcladoresData) ? mezcladoresData : []
    const almacenes = Array.isArray(almacenesData)
      ? almacenesData
      : (Array.isArray(almacenesData.almacenes) ? almacenesData.almacenes : [])

    console.log('almacenes procesados:', almacenes)

    // Select de solicitantes
    const selectSolicitante = document.getElementById('selectUsuarioSolicitante')
    if (selectSolicitante) {
      selectSolicitante.innerHTML = '<option value="">Selecciona un usuario</option>'
      solicitantes.forEach(u => {
        selectSolicitante.add(new Option(u.nombre, u.id))
      })
    }

    // Select de mezcladores
    const selectTrabajador = document.getElementById('selectUsuarioTrabajador')
    if (selectTrabajador) {
      selectTrabajador.innerHTML = '<option value="">Selecciona un trabajador</option>'
      mezcladores.forEach(u => {
        selectTrabajador.add(new Option(u.nombre, u.id))
      })
    }

    // Selects de almacén
    ['selectAlmacenSolicitante', 'selectAlmacenTrabajador'].forEach(id => {
      const select = document.getElementById(id)
      console.log(`Select ${id}:`, select)
      if (select) {
        select.innerHTML = '<option value="">Selecciona un almacén</option>'
        almacenes.forEach(a => {
              const opt = document.createElement('option')
          opt.value = a.id
          opt.textContent = a.nombre
          select.appendChild(opt)
        })
        console.log(`Opciones en ${id}:`, select.options.length)
      }
    })
  } catch (error) {
    console.error('Error cargando selects:', error)
  }
}

const obtenerAlmacenes = async () => {
  const response = await fetch('/api/almacenes')
  return await response.json()
}

const obtenerSolicitantesAlmacenes = async () => {
  const response = await fetch('/api/almacenes/solicitantes')
  return await response.json()
}

const obtenerTrabajadoresAlmacenes = async () => {
  const response = await fetch('/api/almacenes/trabajadores')
  return await response.json()
}

const agregarAlmacen = () => {
  $(document).on('click', '#btnCrearAlmacen', function () {
    const modal = $('#modalAlmacen')
    document.getElementById('modalAlmacenLabel').textContent = 'Agregar Almacén'
    document.getElementById('almacenId').value = ''
    document.getElementById('almacenNombre').value = ''
    document.getElementById('almacenEmpresa').value = ''
    modal.modal('show')
  })
}

const editarAlmacen = () => {
  $(document).on('click', '.btnEditAlmacen', function () {
    const modal = $('#modalAlmacen')
    document.getElementById('modalAlmacenLabel').textContent = 'Editar Almacén'
    document.getElementById('almacenId').value = $(this).data('id')
    document.getElementById('almacenNombre').value = $(this).data('nombre')
    document.getElementById('almacenEmpresa').value = $(this).data('empresa')
    modal.modal('show')
  })
}

const eliminarAlmacen = () => {
  $(document).on('click', '.btnDeleteAlmacen', async function (e) {
    e.preventDefault()
    const id = $(this).data('id')
    const result = await Swal.fire({
      title: '¿Eliminar almacén?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6'
    })

    if (result.isConfirmed) {
      try {
        const respuesta = await fetchApi(`/api/almacenes/${id}`, 'DELETE')
        if (respuesta.ok) {
          await showMessage(respuesta)
          iniciarAlmacenes()
          await verAlmacenes()
          cargarSelects()
        } else {
          const data = await respuesta.json()
          await showMessage(respuesta)
        }
      } catch (error) {
        console.error('Error eliminando almacén:', error)
      }
    }
  })
}

const asignarSolicitante = () => {
  $(document).on('click', '#btnAsignarSolicitante', async function () {
    const idUsuario = document.getElementById('selectUsuarioSolicitante').value
    const idAlmacen = document.getElementById('selectAlmacenSolicitante').value

    if (!idUsuario || !idAlmacen) {
      await Swal.fire('Error', 'Selecciona un usuario y un almacén', 'warning')
      return
    }

    try {
      const respuesta = await fetchApi('/api/almacenes/asignar', 'POST', { idUsuario, idAlmacen })
      if (respuesta.ok) {
        await showMessage(respuesta)
        iniciarSolicitantesAlmacenes()
        await verSolicitantesAlmacenes()
        document.getElementById('selectUsuarioSolicitante').value = ''
        document.getElementById('selectAlmacenSolicitante').value = ''
      } else {
        await showMessage(respuesta)
      }
    } catch (error) {
      console.error('Error asignando solicitante:', error)
    }
  })
}

const quitarSolicitante = () => {
  $(document).on('click', '.btnQuitarSolicitante', async function (e) {
    e.preventDefault()
    const idUsuario = $(this).data('usuario')
    const idAlmacen = $(this).data('almacen')

    const result = await Swal.fire({
      title: '¿Quitar asignación?',
      text: 'Se removerá el almacén de este solicitante',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Quitar',
      cancelButtonText: 'Cancelar'
    })

    if (result.isConfirmed) {
      try {
        const respuesta = await fetchApi(`/api/almacenes/asignacion/${idUsuario}/${idAlmacen}`, 'DELETE')
        if (respuesta.ok) {
          await showMessage(respuesta)
          iniciarSolicitantesAlmacenes()
          await verSolicitantesAlmacenes()
        } else {
          await showMessage(respuesta)
        }
      } catch (error) {
        console.error('Error quitando solicitante:', error)
      }
    }
  })
}

const asignarTrabajador = () => {
  $(document).on('click', '#btnAsignarTrabajador', async function () {
    const idUsuario = document.getElementById('selectUsuarioTrabajador').value
    const idAlmacen = document.getElementById('selectAlmacenTrabajador').value

    if (!idUsuario || !idAlmacen) {
      await Swal.fire('Error', 'Selecciona un usuario y un almacén', 'warning')
      return
    }

    try {
      const respuesta = await fetchApi('/api/almacenes/usuario/asignar', 'POST', { idUsuario, idAlmacen })
      if (respuesta.ok) {
        await showMessage(respuesta)
        iniciarTrabajadoresAlmacenes()
        await verTrabajadoresAlmacenes()
        document.getElementById('selectUsuarioTrabajador').value = ''
        document.getElementById('selectAlmacenTrabajador').value = ''
      } else {
        await showMessage(respuesta)
      }
    } catch (error) {
      console.error('Error asignando trabajador:', error)
    }
  })
}

const quitarTrabajador = () => {
  $(document).on('click', '.btnQuitarTrabajador', async function (e) {
    e.preventDefault()
    const idUsuario = $(this).data('usuario')
    const idAlmacen = $(this).data('almacen')

    const result = await Swal.fire({
      title: '¿Quitar trabajador del almacén?',
      text: 'Este usuario ya no recibirá notificaciones de este almacén',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Quitar',
      cancelButtonText: 'Cancelar'
    })

    if (result.isConfirmed) {
      try {
        const respuesta = await fetchApi(`/api/almacenes/usuario/${idUsuario}/${idAlmacen}`, 'DELETE')
        if (respuesta.ok) {
          await showMessage(respuesta)
          iniciarTrabajadoresAlmacenes()
          await verTrabajadoresAlmacenes()
        } else {
          await showMessage(respuesta)
        }
      } catch (error) {
        console.error('Error quitando trabajador:', error)
      }
    }
  })
}

export {
  iniciarAlmacenes,
  verAlmacenes,
  iniciarSolicitantesAlmacenes,
  verSolicitantesAlmacenes,
  iniciarTrabajadoresAlmacenes,
  verTrabajadoresAlmacenes,
  cargarSelects,
  asignarSolicitante,
  asignarTrabajador
}
