/* eslint-disable no-undef */
// utilidades
import { mostrarMensaje } from '../utils/mensajes.js'
import { showSpinner, hideSpinner } from '../utils/spinner.js'
import { CameraHandler } from '../utils/camara.js'

// formulario
import { inicializarFormularioProductos } from './listaProductos.js'
import { SolicitudFormulario } from './cerrarMezcla.js'

// tablas
import { iniciarProductosReceta, verProductosReceta } from './productos.js'
import { iniciarValidacion, cargarAlmacenesUsuario } from './tablaValidacion.js'
import { iniciarPendiente, verPendiente } from './tablaSolicitudPendiente.js'
import { iniciarProceso, verProceso } from './tablaSolicitudProceso.js'
import { iniciarCompletadas, verCompletadas } from './tablaSolicitudCompletada.js'
import { iniciarCanceladas, verCanceladas } from './tablaSolicitudesCanceladas.js'
import { iniciarConfimaciones } from './tablaConfirmacion.js'
import { iniciarSolicitudesCanceladasADM, verSolicitudesCanceladasADM } from './tablaSolicitudesCanceladaADM.js'
import { verReporteMezcla } from './tablaReporteMesclas.js'

// Función para capitalizar la primera letra de cada palabra
const capitalizarPalabras = (str) => {
  return str.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
}

document.addEventListener('DOMContentLoaded', () => {
  let tipo = ''
  let submitButton = null
  // Función para aplicar capitalización a un formulario
  const aplicarCapitalizacion = (form) => {
    if (!form) return
    const inputsTexto = form.querySelectorAll('input[type="text"]')
    inputsTexto.forEach(input => {
      input.addEventListener('input', (e) => {
        const valor = e.target.value
        if (valor !== valor.toUpperCase()) { // No capitalizar si está en mayúsculas
          e.target.value = capitalizarPalabras(valor)
        }
      })
    })
  }
  // cachear referencia DOM con sistema optimizado
  const elementos = {
    // Botones
    BtnRegresar: document.getElementById('regresar'),
    BtnNewProducto: document.getElementById('agregarProducto'),
    BtnEditar: document.getElementById('btnEditar'),
    BtnCancelar: document.getElementById('btnCancelar'),
    BtnCancelarAdmin: document.getElementById('btnCancelarAdmin'),
    BtnAgregarProducto: document.getElementById('agregarProductoReceta'),
    btnRegistrar: document.getElementById('btnRegistrar'),
    btnValidar: document.getElementById('btnConfirmacionSolicitud'),
    btnDescargar: document.getElementById('btnDescargar'),
    btnReporte: document.getElementById('btnReporte'),
    btnEnviarEstado: document.getElementById('btnEnviarEstado'),
    btnCerrar: document.getElementById('btnCerrar'),
    btnRegresarProceso: document.getElementById('RegresarProceso'),
    btnGuardarFechaAplicacion: document.getElementById('btnGuardarFechaAplicacion'),
    btnConfirmacion: document.getElementById('btnConfirmacion'),
    btnValidacion: document.getElementById('btnValidacion'),
    btnGuardarProgramacion: document.getElementById('btnGuardarProgramacion'),
    btnGuardarEdicion: document.getElementById('btnGuardarEdicion'),
    btnDescargarReporte: document.getElementById('descargarReporte'),
    btnDescargarReporteV2: document.getElementById('descargarReporteV2'),
    btnRefresh: document.getElementById('btnRefresh'),

    // Selects
    tipoAplicacion: document.querySelector('#TipoAplicacion'),
    tipoAplicacionmodal: document.getElementById('tipoAplicacion'),
    rancho: document.querySelector('#rancho'),
    centroCoste: document.querySelector('#centroCoste'),
    variedad: document.querySelector('#variedad'),
    unidadMedida: document.querySelector('select[name="unidad_medida[]"]'), // Asegúrate de que este selector sea correcto

    // Formularios
    FormSolicitud: document.getElementById('recetaForm'),
    FormSolicitudRegistro: document.getElementById('formSolicitud'),
    FormPorcentaje: document.getElementById('formPorcentaje'),
    FormProducto: document.getElementById('formProducto'),
    FormNotaAlmacen: document.getElementById('formNotaAlmacen'),
    FormCancelacion: document.getElementById('formCancelacion'),

    // Tabla
    tablaValidacion: document.getElementById('tbValidacion'),
    tablaPendiente: document.getElementById('tbPendientes'),
    tablaProceso: document.getElementById('tbProceso'),
    tablaReceta: document.getElementById('tbReceta'),
    tablaCompletadas: document.getElementById('tbCompletadas'),
    tablaCanceladas: document.getElementById('tbCanceladas'),
    tablaConfirmacion: document.getElementById('tbConfirmacion'),
    tablaSolicitudesCanceladas: document.getElementById('tbSolicitudesCanceladas'),
    tbReporteMezcla: document.getElementById('tbReporteMezcla'),

    // Otros elementos
    productosContainer: document.getElementById('productosContainer'),
    cantidadInput: document.getElementById('cantidadP'),
    modalButtonsContainer: document.getElementById('modalButtonsContainer'),

    // Cache dinámico para elementos que pueden cambiar
    dynamicCache: new Map()
  }

  // Función helper para obtener elementos cacheados o cachearlos dinámicamente
  const getElement = (id, useCache = true) => {
    // Primero buscar en elementos estáticos
    if (elementos[id]) return elementos[id]

    // Buscar en cache dinámico
    if (useCache && elementos.dynamicCache.has(id)) {
      return elementos.dynamicCache.get(id)
    }

    // Si no está en cache, buscar en DOM y cachear si useCache es true
    const element = document.getElementById(id)
    if (element && useCache) {
      elementos.dynamicCache.set(id, element)
    }

    return element
  }

  // Función para limpiar cache dinámico cuando sea necesario
  const clearDynamicCache = () => {
    elementos.dynamicCache.clear()
  }

  // Sistema de delegación de eventos optimizado
  const eventDelegation = {
    cache: new Map(),

    // Agregar event listener con cache
    add (element, event, handler, options = {}) {
      const key = `${element.id || 'anonymous'}-${event}`

      // Si ya existe un listener para este elemento/evento, removerlo primero
      if (this.cache.has(key)) {
        const oldHandler = this.cache.get(key)
        element.removeEventListener(event, oldHandler)
      }

      // Agregar passive option para scroll y touch events cuando sea posible
      const finalOptions = { ...options }
      if ((event === 'scroll' || event === 'touchstart' || event === 'touchmove') && !options.passive) {
        finalOptions.passive = true
      }

      element.addEventListener(event, handler, finalOptions)
      this.cache.set(key, handler)
    },

    // Remover event listener específico
    remove (element, event) {
      const key = `${element.id || 'anonymous'}-${event}`
      if (this.cache.has(key)) {
        const handler = this.cache.get(key)
        element.removeEventListener(event, handler)
        this.cache.delete(key)
      }
    },

    // Limpiar todos los listeners
    clear () {
      this.cache.clear()
    }
  }

  // Función para actualizar UI de forma optimizada
  const actualizarUI = (callback) => {
    return new Promise(resolve => {
      // eslint-disable-next-line no-undef
      requestAnimationFrame(async () => {
        const resultado = await callback() // 🟢 ahora sí lo esperas
        resolve(resultado) // 🟢 y lo devuelves
      })
    })
  }

  /**
   * Configura los botones del modal de forma dinámica.
   * @param {Array} buttons - Lista de objetos con id, text, icon, class, y (opcionalmente) style.
   */
  window.setupModalButtons = (buttons) => {
    const container = document.getElementById('modalButtonsContainer')
    if (!container) return

    container.innerHTML = ''
    buttons.forEach(btn => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = `btn ${btn.class || 'btn-primary'}`
      button.id = btn.id
      if (btn.style) button.style.cssText = btn.style

      let content = ''
      if (btn.icon) {
        content += `<span class="icon-bg"><i class="mdi ${btn.icon} menu-icon"></i> </span>`
      }
      content += btn.text
      button.innerHTML = content

      container.appendChild(button)
    })
  }

  // funcion para llenar los selects de centro de coste
  const setPostCentroCoste = (data) => {
    const centroCoste = document.getElementById('centroCoste')
    centroCoste.innerHTML = ''
    if (data.length) {
      centroCoste.append(new Option('Selecciona Centro de Coste', ''))
      data.forEach(doc => { // con esta funcion recorrecmos los documentos traidos desde firebase
        centroCoste.append(new Option(doc.centroCoste, doc.id))
      })
    } else {
      centroCoste.append(new Option('Error al cargar los datos', 0))
    }
  }

  const setPostVariedad = (data) => {
    const variedades = document.getElementById('variedad')
    variedades.innerHTML = ''
    if (data.length) {
      variedades.append(new Option('Seleccione una variedad', ''))

      // Definir la cadena de datos
      const variedad = data[0].variedad
      const porcentajes = data[0].porcentajes

      // agrgamos dataset a option para todas las variedades
      variedades.dataset.variedad = variedad
      variedades.dataset.porcentajes = porcentajes

      // Separar los elementos de la variedad en un array
      const elementos = variedad.split(',')

      // Recorrer el array e imprimir cada elemento
      elementos.forEach(function (elemento) {
        variedades.append(new Option(elemento, elemento))
      })
      variedades.append(new Option('Todas las variedades', 'todo'))
    } else {
      variedades.append(new Option('Error al cargar los datos', 0))
    }
  }
  const setPostAplicacion = (data) => {
    const aplicacion = document.getElementById('aplicacion')
    aplicacion.innerHTML = ''

    // Convertir a array si no lo es
    const dataArray = Array.isArray(data) ? data : (data ? [data] : [])

    if (dataArray.length > 0) {
      aplicacion.append(new Option('Selecciona Aplicacion', ''))
      dataArray.forEach(doc => {
        aplicacion.append(new Option(doc.aplicacion, doc.id))
      })
    } else {
      aplicacion.append(new Option('Error al cargar los datos', 0))
    }
  }
  // Helper para obtener el botón submit con fallbacks seguros.
  // Usa e.submitter si está disponible (botón que disparó el submit),
  // luego busca dentro del form, después por ID fallback y finalmente el botón global.
  const obtenerSubmitBtn = (e, fallbackId = null) => {
    try {
      if (e && e.submitter) return e.submitter
    } catch (err) {
      // some browsers may throw, sigue con fallbacks
    }
    if (e && e.target && typeof e.target.querySelector === 'function') {
      const btnDentro = e.target.querySelector('button[type="submit"]')
      if (btnDentro) return btnDentro
    }
    if (fallbackId) {
      const byId = document.getElementById(fallbackId)
      if (byId) return byId
    }
    return elementos.btnRegistrar || null
  }

  // Manejo de la Cámara
  let cameraHandler = null
  let imagenBlob = null

  const iniciarCamara = async () => {
    const sectionCamera = document.getElementById('InputImage')
    const sectionFile = document.getElementById('fileImage')
    const btnTomarFoto = document.getElementById('btnTomarFoto')

    if (sectionCamera) sectionCamera.style.display = 'block'
    if (sectionFile) sectionFile.style.display = 'none'
    if (btnTomarFoto) btnTomarFoto.style.display = 'block'

    // Inicializar el manejador de cámara si aún no existe
    if (!cameraHandler) {
      const elementosCamara = {
        video: document.getElementById('video'),
        canvas: document.getElementById('canvas'),
        photo: document.querySelector('.photo'),
        btnTomarFoto: document.querySelector('.btnTomarFoto'),
        btnOtraFoto: document.querySelector('.btnOtraFoto'),
        btnFlipCamera: document.querySelector('.btnFlipCamera'),
        btnToggleFlash: document.querySelector('.btnToggleFlash'),
        listaDispositivos: document.getElementById('listaDeDispositivos') // Si existe
      }
      cameraHandler = new CameraHandler(elementosCamara)
    } else {
      await cameraHandler.iniciarCamara()
    }
  }

  const capturarFoto = async (e) => {
    e.preventDefault()
    if (cameraHandler) {
      try {
        imagenBlob = await cameraHandler.capturarFoto()
      } catch (error) {
        console.error('Error al capturar foto:', error)
        mostrarError('Error al capturar la foto')
      }
    }
  }

  const reiniciarCaptura = (e) => {
    e.preventDefault()
    if (cameraHandler) {
      cameraHandler.reiniciarCaptura()
      imagenBlob = null
    }
  }

  const cambiarCamara = (e) => {
    e.preventDefault()
    if (cameraHandler) {
      cameraHandler.flipCamera()
    }
  }

  // Validad Campos
  const validarFormulario = async (camposRequeridos) => {
    const camposInvalidos = camposRequeridos.filter(campo => {
      const elemento = document.getElementById(campo)
      // Si el elemento no existe, considerarlo inválido para forzar el mensaje
      if (!elemento) return true
      return !elemento.value.trim()
    })

    if (camposInvalidos.length > 0) {
      await actualizarUI(() => {
        mostrarError(`Por favor complete los siguientes campos: ${camposInvalidos.join(', ')}`)
        // Reactivar botón global de registro si existe
        if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
        hideSpinner()
      })
      return false
    }

    return true
  }

  const validarProductos = () => {
    try {
      const productos = document.querySelectorAll('.select-producto') || []
      const unidadesMedida = document.querySelectorAll('select[name="unidad_medida[]"]') || []
      const cantidades = document.querySelectorAll('input[name="cantidad[]"]') || []

      const productosUnicos = new Set()

      const errores = []

      // Limpiar errores previos
      document.querySelectorAll('.input-error').forEach(element => {
        element.classList.remove('input-error')
      })
      // Limpiar errores previos
      $('.select2-container.input-error').removeClass('input-error')

      if (productos.length === 0) {
        mostrarError('Agregar al menos un producto')
        return false
      }
      productos.forEach((productoSelect, index) => {
        // Obtener el valor del select
        const selectedOption = productoSelect.options[productoSelect.selectedIndex]
        const producto = selectedOption ? selectedOption.value : ''
        const unidad = unidadesMedida[index].value
        const cantidad = cantidades[index].value

        if (!producto) {
          errores.push('Debe seleccionar un producto')
          productoSelect.classList.add('input-error')
          // Agregar clase de error al contenedor de Select2
          $(productoSelect).next('.select2-container').addClass('input-error')
        }

        if (!unidad) {
          errores.push('Debe seleccionar una unidad de medida')
          unidadesMedida[index].classList.add('input-error')
        }

        if (!cantidad || parseFloat(cantidad) <= 0) {
          errores.push('Debe ingresar una cantidad válida')
          cantidades[index].classList.add('input-error')
        }

        if (producto) {
          if (productosUnicos.has(producto)) {
            errores.push('No se pueden agregar productos duplicados')
            productoSelect.classList.add('input-error')
            $(productoSelect).next('.select2-container').addClass('input-error')
          } else {
            productosUnicos.add(producto)
          }
        }
      })

      if (errores.length > 0) {
        const erroresUnicos = [...new Set(errores)]
        mostrarError(erroresUnicos.join('. '))
        return false
      }

      return true
    } catch (error) {
      return false
    }
  }

  const validacionCantidad = (unidad) => {
    const cantidadInput = elementos.cantidadInput
    // Limpiar validaciones previas
    cantidadInput.setCustomValidity('') // Restablecer el mensaje de error

    // Establecer validaciones según la unidad seleccionada
    if (unidad === 'litro' || unidad === 'kilogramo') {
      cantidadInput.setAttribute('pattern', '^\\d+(\\.\\d{1,2})?$') // Permite enteros o hasta 2 decimales
      cantidadInput.setAttribute('title', 'Por favor, ingresa un número válido (entero o con hasta 2 decimales).') // Mensaje de ayuda

      // Validar el valor actual del input
      if (!cantidadInput.value.match(/^\d+(\.\d{1,2})?$/)) {
        cantidadInput.setCustomValidity('Por favor, ingresa un número válido (entero o con hasta 2 decimales).')
      }
    } else {
      cantidadInput.removeAttribute('pattern') // Permitir cualquier número
      cantidadInput.setCustomValidity('') // Restablecer el mensaje de error
    }
  }

  const validarPorcentajes = () => {
    const porcentajes = document.querySelectorAll('input[name="porcentaje[]"]')
    const errores = []
    let sumaTotal = 0

    // Validar cada campo de porcentaje
    porcentajes.forEach((input, index) => {
      const valor = parseFloat(input.value)

      // Validar que el campo no esté vacío
      if (!input.value.trim()) {
        errores.push(`El porcentaje ${index + 1} es requerido`)
        return
      }

      // Validar que sea un número válido
      if (isNaN(valor)) {
        errores.push(`El porcentaje ${index + 1} debe ser un número`)
        return
      }

      // Validar rango del porcentaje (0-100)
      if (valor < 0 || valor > 100) {
        errores.push(`El porcentaje ${index + 1} debe estar entre 0 y 100`)
        return
      }

      // Sumar al total
      sumaTotal += valor
    })

    // Validar que la suma sea 100%
    if (Math.abs(sumaTotal - 100) > 0.01) {
      errores.push(`La suma de los porcentajes debe ser 100%. Suma actual: ${sumaTotal}%`)
    }

    // Mostrar errores si existen
    if (errores.length > 0) {
      const erroresUnicos = [...new Set(errores)]
      mostrarError(erroresUnicos.join('\n'))
      return false
    }
    return true
  }

  // Agregar el método iniciarSelect2
  const iniciarSelect2 = () => {
    try {
      if (typeof jQuery === 'undefined') {
        console.error('jQuery no está cargado')
        return
      }
      if (typeof jQuery.fn.select2 === 'undefined') {
        console.error('Select2 no está cargado')
        return
      }

      // Inicializar Select2 con configuración
      $('.select-producto').select2({
        placeholder: 'Seleccionar Producto',
        allowClear: true
      }).on('select2:select', (e) => {
        // Obtener el elemento select nativo
        const selectNativo = e.target
        // Disparar el evento change nativo
        const event = new Event('change', { bubbles: true })
        selectNativo.dispatchEvent(event)
      })
    } catch (error) {
      console.error('Error al inicializar Select2:', error)
    }
  }

  const destruirSelect2 = (elemento) => {
    try {
      $(elemento).select2('destroy')
    } catch (error) {
      console.error('Error al destruir Select2:', error)
    }
  }

  // iniciar tipo de solicitud fertilizante o mezcla
  const iniciarTipoSolicitud = async () => {
    const result = await Swal.fire({
      title: '📋 Tipo de Solicitud',
      html: '<p style="font-size: 14px; color: #666; margin-top: 10px;">Selecciona el tipo de solicitud que deseas crear</p>',
      icon: 'question',
      iconColor: '#3085d6',
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: '🧪 Mezcla',
      denyButtonText: '🌱 Fertilizantes',
      cancelButtonText: '← Volver',
      confirmButtonColor: '#3085d6',
      denyButtonColor: '#28a745',
      cancelButtonColor: '#6c757d',
      allowOutsideClick: false,
      allowEscapeKey: false
    })

    if (result.dismiss === Swal.DismissReason.cancel) {
      window.location.href = '/protected/admin'
      return
    }

    // Determinar tipo según botón presionado
    if (result.isConfirmed) {
      tipo = 'Mezcla'
    } else if (result.isDenied) {
      tipo = 'Fertilizantes'
    }

    if (tipo) {
      const titulo = document.getElementById('titulo')
      const campofolio = document.getElementById('campoFolio')
      const campoCantidad = document.getElementById('campoCantidad')
      const campoPresentacion = document.getElementById('campoUnidad')
      const campoAlmacen = document.getElementById('campoAlmacen')
      const campoDescripcion = document.getElementById('campoDescripcion')

      // Mostrar confirmación con icono según el tipo
      const tipoIcon = tipo === 'Mezcla' ? '🧪' : '🌱'
      await Swal.fire({
        icon: 'success',
        title: `${tipoIcon} ${tipo}`,
        text: 'Tipo de solicitud seleccionado',
        timer: 1500,
        showConfirmButton: false
      })

      if (tipo === 'Mezcla') {
        titulo.innerHTML = '🧪 Solicitud de Mezcla'

        if (campoAlmacen) { campoAlmacen.style.display = 'none' }

        campofolio.disabled = true

        if (campoAlmacen) campoAlmacen.required = false
        if (campoDescripcion) campoDescripcion.required = false
      } else if (tipo === 'Fertilizantes') {
        titulo.innerHTML = '🌱 Solicitud de Fertilizantes'

        campofolio.style.display = 'none'
        campoCantidad.style.display = 'none'
        campoPresentacion.style.display = 'none'
        if (campoAlmacen) campoAlmacen.style.display = 'none'

        campofolio.disabled = true
        campoCantidad.disabled = true
        campoPresentacion.disabled = true

        campofolio.required = false
        campoCantidad.required = false
        campoPresentacion.required = false
        if (campoAlmacen) campoAlmacen.required = false
        if (campoDescripcion) campoDescripcion.required = false

        campofolio.value = ''
        campoCantidad.value = ''
        campoPresentacion.value = ''
        if (campoAlmacen) campoAlmacen.value = ''
      }
    }
  }

  const mensajeProgramacion = async () => {
    const result = await Swal.fire({
      title: '✅ ¡Solicitud creada exitosamente!',
      html: '<p style="font-size: 14px; color: #666; margin-top: 10px;">¿Qué deseas hacer ahora?</p>',
      icon: 'success',
      iconColor: '#28a745',
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: '📝 Nueva solicitud',
      denyButtonText: '📅 Programación',
      cancelButtonText: '🏠 Inicio',
      confirmButtonColor: '#3085d6',
      denyButtonColor: '#17a2b8',
      cancelButtonColor: '#6c757d',
      allowOutsideClick: false,
      allowEscapeKey: false
    })

    if (result.isConfirmed) {
      // Nueva solicitud
      iniciarTipoSolicitud()
      reiniciarCamposProductos()
      Swal.fire({
        icon: 'info',
        title: 'Nueva solicitud',
        text: 'Formulario reiniciado',
        timer: 1500,
        showConfirmButton: false
      })
    } else if (result.isDenied) {
      // Ir a programación
      window.location.href = '/protected/solicitud/validacion'
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      // Volver al inicio
      window.location.href = '/protected/admin'
    }
  }

  // Métodos de procesamiento de datos
  const recopilarDatosReceta = async () => {
    let receta
    let url = ''
    if (tipo === 'Fertilizantes' || tipo === 'Mezcla') {
      url = '/api/mezclas/registro'
      // OBTENEMOS DATOS DEL CENTRO DE COTE PARA SABER LA EMPRESA A LA QUE PERTENECE
      const empresaPertece = localStorage.getItem('empresa')
      const empresa = empresaPertece?.replace(/"/g, '')

      // obtener el texto de selec rancho
      const ranchoSelect = document.getElementById('rancho')
      const ranchoText = ranchoSelect.options[ranchoSelect.selectedIndex].text
      receta = {
        tipo,
        rancho: ranchoText,
        centroCoste: document.getElementById('centroCoste').value.trim(),
        variedad: document.getElementById('variedad').value.trim(),
        folio: document.getElementById('folio').value.trim(),
        temporada: document.getElementById('temporada').value.trim(),
        cantidad: document.getElementById('cantidad').value.trim(),
        presentacion: document.getElementById('presentacion').value.trim(),
        metodoAplicacion: document.getElementById('metodoAplicacion').value.trim(),
        descripcion: document.getElementById('descripcion').value.trim(),
        productos: recopilarProductos(),
        empresaPertece: empresa,
        idTipoAplicacion: document.getElementById('TipoAplicacion').value.trim(),
        idAplicacion: document.getElementById('aplicacion').value.trim()
      }
    }
    return { url, receta }
  }

  const recopilarProductos = () => {
    const productos = []
    const productosItems = document.querySelectorAll('.producto-item')

    productosItems.forEach(item => {
      // Obtener elementos del item
      if (!item) return
      const select = item.querySelector('.select-producto')
      const selectUnidadMedida = item.querySelector('select[name="unidad_medida[]"]')
      const inputCantidad = item.querySelector('input[name="cantidad[]"]')

      if (select && selectUnidadMedida && inputCantidad) {
        // Obtener la opción seleccionada del select
        const selectedOption = select.options[select.selectedIndex]

        if (selectedOption && (selectedOption.dataset.idProducto || selectedOption.dataset.idReceta)) {
          productos.push({
            id_producto: selectedOption.dataset.idProducto || selectedOption.dataset.idReceta,
            unidad_medida: selectUnidadMedida.value,
            cantidad: parseFloat(inputCantidad.value)
          })
        }
      }
    })
    return productos
  }

  const recopilarDatosPorcentaje = () => {
    try {
      const centroCoste = document.getElementById('centroCoste').value
      const porcentajes = []
      const porcentajeItems = document.querySelectorAll('input[name="porcentaje[]"]')

      // Asegurarse de que todos los valores sean números
      porcentajeItems.forEach(item => {
        const valor = parseFloat(item.value) || 0
        porcentajes.push(valor)
      })

      // Validar que haya datos
      if (porcentajes.length === 0) {
        throw new Error('No hay porcentajes para enviar')
      }

      // AGREGAMOS UN PÓRCENTAJE EXTRA PARA EL CENTRO DE COSTA
      porcentajes.push(0)

      // Crear el objeto de datos
      const data = {
        porcentajes: porcentajes.join(','), // Convertir array a string
        centroCoste: parseInt(centroCoste)
      }

      return data
    } catch (error) {
      console.error('Error en recopilarDatosPorcentaje:', error)
      throw error
    }
  }
  // Métodos de respuesta
  const mostrarError = (mensaje) => {
    mostrarMensaje({
      msg: mensaje,
      type: 'error',
      redirectUrl: null // No redirigir en caso de error
    })
  }
  const mostrarExito = async (mensaje, redirectUrl) => {
    mostrarMensaje({
      msg: mensaje,
      type: 'success',
      redirectUrl
    })
    return true
  }
  // resolver respuestas fetch y mostrar mensajes
  const fetchApi = async (url, method = 'GET', data) => {
    try {
      const options = { method: method.toUpperCase(), headers: {} }
      // Agregar body y header sólo para métodos distintos a GET
      if (options.method !== 'GET') {
        options.headers['Content-Type'] = 'application/json'
        options.body = JSON.stringify(data)
      }

      const response = await fetch(url, options)
      return response
    } catch (error) {
      console.error('Error en fetchApi:', error)
      mostrarError(error.message || error)
      // Re-lanzar para que el caller lo maneje
      throw error
    }
  }

  const respuestaFetch = async ({ respuesta, formularios, modal, button, redirectUrl }) => {
    const resultado = await actualizarUI(async () => {
      if (respuesta.ok) {
        const resp = await respuesta.json()
        const res = await mostrarExito(resp.message, redirectUrl)
        if (res === true) {
          hideSpinner()
          if (formularios) formularios.reset()
          // eslint-disable-next-line no-undef
          $(`#${modal}`).modal('hide')
          if (button) button.disabled = false
        }
        return res // Importante: retornar el resultado
      } else {
        const resp = await respuesta.json()
        mostrarError(resp.message)
        hideSpinner()
        button.disabled = false
        return false // Importante: retornar el resultado
      }
    })
    return resultado // Importante: retornar el resultado final
  }
  // funcion para ejecutar callbacks con manejo de errores
  const ejecutarSeguros = (callback) => {
    try {
      callback()
    } catch (error) {
      mostrarError(error)
    }
  }
  // crear formulario para la solicitud de cambio de porcentajes
  const crearFormulario = ({ variedades, porcentajes }) => {
    const formulario = document.getElementById('formPorcentaje')
    formulario.innerHTML = ''
    variedades.forEach((variedad, index) => {
      const div = document.createElement('div')
      div.classList.add('formulario__campo')
      div.innerHTML = `
            <label class="text-left formulario__label">${variedad.trim()}</label>
            <input type="number" class="formulario__input" name="porcentaje[]" value="${porcentajes[index].trim()}" required>
        `
      formulario.appendChild(div)
    })
    // Agregar boton de submit al formulario
    const div = document.createElement('div')
    div.classList.add('formulario__campo')
    div.innerHTML = `
        <button type="submit" class="btn formulario__submit m-4">Guardar</button>
        <button type="button" id='CerrarPorcentaje' class="btn formulario__submit m-4">Cancelar</button>
    `
    formulario.appendChild(div)

    // agregamos evento para botn cerrar el porcentaje
    const cerrarPorcentajeBtn = getElement('CerrarPorcentaje')
    if (cerrarPorcentajeBtn) {
      cerrarPorcentajeBtn.addEventListener('click', () => {
        const modal = $('#ModalEditar')
        modal.modal('hide', true)
        Swal.fire({
          title: 'Cancelado',
          text: 'Se cancelo la edicion de porcentajes, se mantendran los mismo valores del formulario',
          icon: 'info'
        })
      })
    }
  }

  const crearCampoProducto = (datos) => {
    const nuevoItem = document.createElement('div')
    nuevoItem.classList.add('producto-item')

    // Crear contenedor para el select
    const contenedorSelect = document.createElement('div')
    contenedorSelect.classList.add('select-container')

    // Crear select para productos
    const select = document.createElement('select')
    select.name = 'producto[]'
    select.classList.add('select-producto', 'formulario__input')
    select.required = true

    // Opción por defecto
    const defaultOption = document.createElement('option')
    defaultOption.value = ''
    defaultOption.textContent = 'Seleccionar producto'
    select.appendChild(defaultOption)

    // Agregar productos al select
    if (datos.productos && datos.productos.length > 0) {
      const groupProductos = document.createElement('optgroup')
      groupProductos.label = 'Productos'

      datos.productos.forEach(producto => {
        const option = document.createElement('option')
        option.value = producto.nombre
        option.textContent = producto.nombre
        option.dataset.unidadBase = producto.unidad_medida
        option.dataset.idProducto = producto.id_producto
        groupProductos.appendChild(option)
      })

      select.appendChild(groupProductos)
    }

    // Crear select de unidad de medida
    const selectUnidadMedida = document.createElement('select')
    selectUnidadMedida.name = 'unidad_medida[]'
    selectUnidadMedida.classList.add('formulario__input', 'select-unidad-medida')
    selectUnidadMedida.required = true
    selectUnidadMedida.disabled = true
    selectUnidadMedida.innerHTML = '<option value="">Unidad de Medida</option>'

    // Crear campo de cantidad
    const inputCantidad = document.createElement('input')
    inputCantidad.classList.add('formulario__input')
    inputCantidad.type = 'number'
    inputCantidad.name = 'cantidad[]'
    inputCantidad.placeholder = 'Cantidad'
    inputCantidad.min = '0'
    inputCantidad.step = '0.01'
    inputCantidad.required = true

    // Crear botón de eliminar
    const botonEliminar = document.createElement('button')
    botonEliminar.type = 'button'
    botonEliminar.classList.add('eliminar-producto', 'formulario__submit')
    botonEliminar.innerHTML = '<i class="fas fa-trash"></i> Eliminar'

    // Agregar elementos al contenedor
    contenedorSelect.appendChild(select)
    nuevoItem.appendChild(contenedorSelect)
    nuevoItem.appendChild(selectUnidadMedida)
    nuevoItem.appendChild(inputCantidad)
    nuevoItem.appendChild(botonEliminar)

    // Después de agregar el nuevo campo al DOM
    $(select).select2({
      placeholder: 'Seleccionar Producto',
      allowClear: true
    }).on('select2:select', (e) => {
      const event = new Event('change', { bubbles: true })
      e.target.dispatchEvent(event)
    })
    // Manejar evento de cambio del select
    eventDelegation.add(select, 'change', handlers.handleCambioProducto)

    // Configurar evento de eliminación
    eventDelegation.add(botonEliminar, 'click', () => {
      const productosActuales = document.querySelectorAll('.producto-item')
      if (productosActuales.length > 1) {
        // Destruir Select2 antes de eliminar el elemento
        const selectToDestroy = nuevoItem.querySelector('.select-producto')
        if (selectToDestroy) {
          destruirSelect2(selectToDestroy)
        }
        nuevoItem.remove()
      } else {
        mostrarError('Debe haber al menos un producto')
      }
    })

    return nuevoItem
  }

  const generarUnidades = (unidadBase) => {
    if (!unidadBase) return []
    // Mapa de unidades equivalentes para litro y kilogramo
    const unidadesMap = {
      litro: ['Litro', 'Mililitro'],
      kilogramo: ['Kilogramo', 'Gramo'],
      Unidad: ['Unidad']
    }
    const unidadNormalizada = unidadBase.toLowerCase().trim()
    return unidadesMap[unidadNormalizada] || [unidadBase]
  }

  const reiniciarCamposProductos = () => {
    const productosContainer = elementos.productosContainer
    const productosActuales = productosContainer.querySelectorAll('.producto-item') || productosContainer.querySelectorAll('.producto-itemm')

    // Mantener solo el primer campo, eliminar el resto
    for (let i = 1; i < productosActuales.length; i++) {
      if (!productosActuales[i]) continue
      const selectToDestroy = productosActuales[i].querySelector('.select-producto')
      if (selectToDestroy) {
        destruirSelect2(selectToDestroy)
      }
      productosActuales[i].remove()
    }

    // Resetear selects y inputs del primer campo
    const primerProducto = productosActuales[0]
    primerProducto.querySelector('.select-producto').selectedIndex = 0
    primerProducto.querySelector('.select-unidad-medida').innerHTML = ''
    primerProducto.querySelector('.select-unidad-medida').disabled = true
    primerProducto.querySelector('input[name="cantidad[]"]').value = ''
  }

  // obtener datos de la solicitud
  const obtenerDatosSolicitud = async () => {
    // Función helper para obtener el texto de la opción seleccionada
    const getSelectedText = (elementId) => {
      const select = document.getElementById(elementId)
      if (select && select.selectedIndex >= 0) {
        return select.options[select.selectedIndex]?.textContent || ''
      }
      return ''
    }

    const data = {
      id_solicitud: document.getElementById('idSolicit')?.value || document.getElementById('id')?.value,
      folio: document.getElementById('FolioReceta')?.value,
      solicita: document.getElementById('solicita')?.value,
      fecha_solicitud: document.getElementById('fechaSolicitud')?.value,
      tipo_aplicacion: getSelectedText('tipoAplicacion'),
      aplicacion: getSelectedText('aplicacion'),
      fecha_aplicacion: document.getElementById('fecha_de_aplicacion')?.value,
      rancho_destino: document.getElementById('ranchoDestino')?.value,
      centro_coste: document.getElementById('centroCoste')?.value,
      variedad: document.getElementById('variedad')?.value,
      empresa: document.getElementById('empresa')?.value,
      temporada: document.getElementById('temporada')?.value,
      cantidad: document.getElementById('cantidad')?.value,
      presentacion: document.getElementById('presentacion')?.value,
      metodo_aplicacion: document.getElementById('metodoAplicacion')?.value,
      descripcion: document.getElementById('descripcion')?.value,
      convencional: document.getElementById('convencional')?.checked ? 0 : 1,
      intervalo: document.getElementById('intervalo')?.value || 0
    }
    return data
  }
  const descargarReporte = async ({ url, metod, data }) => {
    try {
      // Esperar la respuesta del fetch
      const response = await fetchApi(url, metod, data)

      // Validar la respuesta
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error al descargar el archivo')
      }

      // Obtener el blob de la respuesta
      const blob = await response.blob()

      // Crear URL del blob
      const blobUrl = window.URL.createObjectURL(blob)

      // Crear y configurar el elemento <a>
      const downloadLink = document.createElement('a')
      downloadLink.href = blobUrl
      downloadLink.download = `solicitudes_${new Date().toISOString().split('T')[0]}.xlsx`

      // Simular click y limpiar
      document.body.appendChild(downloadLink)
      downloadLink.click()
      document.body.removeChild(downloadLink)

      // Liberar el objeto URL
      window.URL.revokeObjectURL(blobUrl)

      return true
    } catch (error) {
      hideSpinner()
      console.error('Error al descargar Excel:', error)
      await mostrarMensaje({
        msg: `Error al descargar el archivo: ${error.message}`,
        type: 'error'
      })
      return false
    } finally {
      hideSpinner()
    }
  }
  // delegacion de eventos
  const handlers = {
    handleRegresar () {
      requestAnimationFrame(() => {
        const history = window.history
        if (history.length > 1) {
          history.back()
        } else {
          window.location.href = '/protected/admin'
        }
      })
    },
    async handleCentroCosteChange (evento) {
      const id = evento.target.value
      const url = `/api/centros_coste/${id}/variedades`
      const metod = 'GET'
      ejecutarSeguros(async () => {
        const response = await fetchApi(url, metod)
        const data = await response.json()

        if (data[0]?.empresa) {
          // validamos si empresa ya esta guardada en localStorage
          const empresaGuardada = localStorage.getItem('empresa')
          if (empresaGuardada) {
            localStorage.removeItem('empresa')
          }
          localStorage.setItem('empresa', JSON.stringify(data[0].empresa))
        }
        setPostVariedad(data)
      })
    },
    async handleSubmitCancelacion (e) {
      e.preventDefault()
      showSpinner()

      const submitBtn = obtenerSubmitBtn(e)
      await actualizarUI(() => {
        if (submitBtn) submitBtn.disabled = true
        else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = true
      })

      const formData = new FormData(e.target)
      const datos = Object.fromEntries(formData.entries())
      const id = document.getElementById('idSolicit').value || document.getElementById('id').value
      // Validación de campos requeridos
      if (!datos.motivo || !id) {
        hideSpinner()
        elementos.btnRegistrar.disabled = false
        return mostrarMensaje('No puede haber campos vacios', 'info')
      }
      const data = {
        motivo: datos.motivo,
        validacion: false,
        confirmacion: 'Cancelada'
      }

      try {
        const url = `/api/mezclas/cancelar/${id}`
        const metodo = 'PATCH'
        const respuesta = await fetchApi(url, metodo, data)
        await respuestaFetch({ respuesta, formularios: elementos.FormCancelacion, modal: 'modalCancelacion', button: submitBtn || elementos.btnRegistrar })
        if (elementos.tablaConfirmacion || elementos.tablaPendiente) {
          actualizarUI(async () => {
            // recargar tabla de confirma O DE PENDIENTES
            if (elementos.tablaConfirmacion) {
              await iniciarConfimaciones()
            }
            if (elementos.tablaPendiente) {
              iniciarPendiente()
              await verPendiente()
            }
          })
        }
      } catch (error) {
        hideSpinner()
        await actualizarUI(() => {
          mostrarMensaje({ msg: error.message, type: 'error' })
        })
      } finally {
        hideSpinner()
        await actualizarUI(() => {
          if (submitBtn) submitBtn.disabled = false
          else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
        })
      }
    },
    async handleSubmitConfirmacion (e) {
      e.preventDefault()
      showSpinner()

      const id = document.getElementById('idSolicit').value
      const datos = []
      datos.push({
        id_solicitud: id,
        validacion: true
      })

      try {
        const respuesta = await fetchApi('/api/mezclas/validacion', 'POST', datos)
        await respuestaFetch({ respuesta, modal: 'modalInformacion', button: elementos.btnConfirmacion })
        if (elementos.tablaConfirmacion) {
          actualizarUI(async () => {
            await iniciarConfimaciones()
          })
        }
      } catch (error) {
        hideSpinner()
        await actualizarUI(() => {
          mostrarMensaje({ msg: error.message, type: 'error' })
        })
      } finally {
        hideSpinner()
        await actualizarUI(() => {
          elementos.btnConfirmacion.disabled = false
        })
      }
    },
    async handleBtnValidacion (e) {
      e.preventDefault()
      showSpinner()
      await actualizarUI(() => {
        elementos.btnValidacion.disabled = true
      })
      const estados = []
      // Obtener todos los checkboxes marcados
      $('#tbConfirmacion input[type="checkbox"]:checked').each(function () {
        const id = $(this).attr('name').split('_')[1] // Obtiene el ID de "producto_X"

        estados.push({ id_solicitud: parseInt(id) })
      })
      // Validación de campos requeridos
      if (estados.length === 0) {
        await actualizarUI(() => {
          mostrarMensaje({ msg: 'Por favor, selecciona al menos una solicitud para confirmar.', type: 'Info' })
          elementos.btnValidacion.disabled = false
          hideSpinner()
        })
        return
      }

      try {
        const url = '/api/mezclas/validacion'
        const metodo = 'POST'
        const respuesta = await fetchApi(url, metodo, estados)
        await respuestaFetch({ respuesta, button: elementos.btnValidacion })
        if (elementos.tablaConfirmacion) {
          actualizarUI(async () => {
            await iniciarConfimaciones()
          })
        }
      } catch (error) {
        hideSpinner()
        await actualizarUI(() => {
          mostrarMensaje({ msg: error.message, type: 'error' })
        })
      } finally {
        hideSpinner()
      }
    },
    handleRanchoChange (evento) {
      const rancho = evento.target.value
      const url = `/api/centros_coste/${rancho}/cc`
      const metod = 'GET'
      ejecutarSeguros(async () => {
        const response = await fetchApi(url, metod)
        const data = await response.json()
        setPostCentroCoste(data)
      })
    },
    handleTipoAplicacionChange (evento) {
      const selectedOption = evento.target.options[evento.target.selectedIndex]
      const id = selectedOption.dataset.id
      const url = `/api/catalogos/aplicaciones/${id}`
      const metod = 'GET'
      ejecutarSeguros(async () => {
        const response = await fetchApi(url, metod)
        const data = await response.json()
        setPostAplicacion(data)
      })
    },
    handleTipoAplicacionChangeModal (evento) {
      const id = document.getElementById('tipoAplicacion').value
      const url = `/api/catalogos/aplicaciones/${id}`
      const metod = 'GET'
      ejecutarSeguros(async () => {
        const response = await fetchApi(url, metod)
        const data = await response.json()
        setPostAplicacion(data)
      })
    },
    handleVariedadChange (evento) {
      const selecion = evento.target.value
      // obtener el valor de la variedad y porcentaje de dataset
      const variedad = evento.target.dataset.variedad
      const porcentaje = evento.target.dataset.porcentajes
      ejecutarSeguros(() => {
        // Validar y separar datos
        let variedades = variedad.split(',')
        let porcentajes = porcentaje.split(',')

        // Eliminar el último elemento de ambos arrays
        variedades = variedades.slice(0, -1)
        porcentajes = porcentajes.slice(0, -1)

        // validar que las longitudes coincidan
        if (variedades.length !== porcentajes.length) {
          return mostrarError('Los datos de variedades y porcentajes no coinciden.')
        }

        // Crear HTML para la tabla de variedades y porcentajes
        const crearTablaHTML = () => {
          let html = `
            <div class="table-responsive">
                <table class="table table-bordered">
                    <thead>
                        <tr>
                            <th class="text-center">Variedad</th>
                            <th class="text-center">Porcentaje</th>
                        </tr>
                    </thead>
                    <tbody>
        `

          // Agregar filas con los datos
          variedades.forEach((variedad, index) => {
            html += `
                <tr>
                    <td class="text-left">${variedad.trim()}</td>
                    <td class="text-center">${porcentajes[index].trim()}%</td>
                </tr>
            `
          })

          html += `
                    </tbody>
                </table>
            </div>
        `

          return html
        }

        // aqui se muestra la tabla de porcentajes si se selecciona la opcion 'todo'
        if (selecion === 'todo') {
          const tablaHTML = crearTablaHTML()

          Swal.fire({
            title: 'Porcentajes por Variedad',
            html: tablaHTML,
            showDenyButton: true,
            showCancelButton: false,
            confirmButtonText: 'Confirmar',
            denyButtonText: 'Editar',
            customClass: {
              confirmButton: 'btn btn-success order-2',
              denyButton: 'btn btn-primary order-1'
            },
            width: '400px'
          }).then((result) => {
            /* Read more about isConfirmed, isDenied below */
            if (result.isConfirmed) {
              Swal.fire({
                icon: 'success',
                title: 'Confirmado',
                text: 'Los porcentajes han sido guardados'
              })
            } else if (result.isDenied) {
              // mostrar modas
              const modal = $('#ModalEditar')
              const modalTitle = getElement('exampleModalLabel')
              if (modalTitle) {
                modalTitle.textContent = 'Editar Porcentajes'
              }
              modal.modal('show')
              crearFormulario({ variedades, porcentajes })
            }
          })
        }
        // aqui selecionamos select option con id='metodoAplicacion' con value 'Preparacion de Tierras'.  si la seleccion es === 'NSC' y desabilitar el select
        if (selecion === 'NSC') {
          const select = document.getElementById('metodoAplicacion')
          select.disabled = true
          select.value = 'Preparacion de Tierras'
        } else {
          // habilitar el select
          const select = document.getElementById('metodoAplicacion')
          select.disabled = false
        }
      })
    },
    handleUnidadMedidaChange (evento) {
      const unidadMedida = evento.target.value
      validacionCantidad(unidadMedida)
    },
    handleAgregarProductoClick (evento) {
      evento.preventDefault()
      ejecutarSeguros(async () => {
        try {
          // Obtener los productos
          const response = await fetchApi('/api/productos', 'GET')
          if (!response || !response.ok) {
            throw new Error('Error al obtener productos del servidor')
          }
          const data = await response.json()

          // Manejar tanto { productos: [...] } como [...]
          const productos = data.productos || data || []

          if (!productos || productos.length === 0) {
            mostrarError('No hay productos disponibles')
            return
          }

          // Crear nuevo campo de producto
          const nuevoCampo = crearCampoProducto({ productos })

          // Agregar al contenedor
          if (elementos.productosContainer) {
            elementos.productosContainer.appendChild(nuevoCampo)
          } else {
            console.error('Contenedor de productos no encontrado')
            return
          }

          iniciarSelect2()
          // Configurar evento de cambio para el nuevo select de producto
          const nuevoSelectProducto = nuevoCampo.querySelector('.select-producto')
          if (nuevoSelectProducto) {
            eventDelegation.add(nuevoSelectProducto, 'change', handlers.handleCambioProducto)
          }
        } catch (error) {
          console.error('Error en handleAgregarProductoClick:', error)
          mostrarError(`Error al cargar productos: ${error.message}`)
          return []
        }
      })
    },
    handleCambioProducto (event) {
      // Encontrar el contenedor del producto
      const contenedorProducto = event.target.closest('.producto-item')
      if (!contenedorProducto) {
        console.error('No se encontró el contenedor del producto')
        return
      }

      // Encontrar el select de unidad de medida
      const selectUnidadMedida = contenedorProducto.querySelector('.select-unidad-medida')
      if (!selectUnidadMedida) {
        console.error('No se encontró el select de unidad de medida')
        return
      }

      // Limpiar select de unidad de medida
      selectUnidadMedida.innerHTML = ''
      selectUnidadMedida.disabled = false

      // Obtener el producto seleccionado
      const productoSeleccionado = event.target.options[event.target.selectedIndex]

      // Si se ha seleccionado un producto
      if (productoSeleccionado.value) {
        // Obtener la unidad base del producto
        const unidadBase = productoSeleccionado.dataset.unidadBase

        // Generar unidades
        const unidades = generarUnidades(unidadBase)

        // Añadir opción por defecto
        const optionDefault = document.createElement('option')
        optionDefault.value = ''
        optionDefault.textContent = 'Seleccionar Unidad'
        selectUnidadMedida.appendChild(optionDefault)

        // Añadir unidades
        unidades.forEach(unidad => {
          const option = document.createElement('option')
          option.value = unidad.toLowerCase()
          option.textContent = unidad
          selectUnidadMedida.appendChild(option)
        })
      } else {
        // Si no hay producto seleccionado, deshabilitar select de unidad
        selectUnidadMedida.disabled = true
      }
    },
    async handleSubmitReceta (event) {
      let camposRequeridos = []
      try {
        event.preventDefault()
        showSpinner()
        // obtener el boton de submit
        submitButton = obtenerSubmitBtn(event)
        if (submitButton) submitButton.disabled = true
        else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = true

        // Validar campos requeridos
        if (tipo === 'Mezcla') {
          camposRequeridos = [
            'rancho', 'centroCoste', 'variedad', 'folio',
            'temporada', 'presentacion', 'cantidad', 'metodoAplicacion',
            'TipoAplicacion', 'aplicacion'
          ]
        } else if (tipo === 'Fertilizantes') {
          camposRequeridos = [
            'rancho', 'centroCoste', 'variedad',
            'temporada', 'metodoAplicacion', 'TipoAplicacion', 'aplicacion'
          ]
        }
        const esValido = await validarFormulario(camposRequeridos)
        if (!esValido) {
          if (submitButton) submitButton.disabled = false
          else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
          hideSpinner()
          return
        }

        // Validar productos
        const productosValidos = validarProductos()
        if (!productosValidos) {
          if (submitButton) submitButton.disabled = false
          else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
          hideSpinner()
          return
        }

        // Recopilar datos
        const { url, receta } = await recopilarDatosReceta()

        // Enviar datos al servidor
        const respuesta = await fetchApi(url, 'POST', receta)

        // Manejar respuesta
        const resultado = await respuestaFetch({
          respuesta,
          formularios: elementos.FormSolicitud,
          button: submitButton
        })
        if (resultado) {
          mensajeProgramacion()
        }
      } catch (error) {
        console.error('Error en handleSubmitReceta:', error)
        mostrarError(error.message || error)
        if (submitButton) submitButton.disabled = false
        else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
        hideSpinner()
      } finally {
        hideSpinner()
        if (submitButton) submitButton.disabled = false
        else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
      }
    },
    async handleSubmitPorcentaje (event) {
      let submitButton = null
      try {
        event.preventDefault()
        showSpinner()

        submitButton = obtenerSubmitBtn(event)
        await actualizarUI(() => {
          if (submitButton) submitButton.disabled = true
          else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = true
        })

        // Validar campos requeridos
        if (!validarPorcentajes()) {
          return
        }
        // Recopilar datos
        const data = recopilarDatosPorcentaje()

        // Enviar datos al servidor
        const respuesta = await fetchApi('/api/centros_coste/porcentaje_variedad', 'PATCH', data)
        // Manejar respuesta usando el objeto Response
        await respuestaFetch({
          respuesta,
          formularios: elementos.FormPorcentaje,
          modal: 'ModalEditar',
          button: submitButton
        })
      } catch (error) {
        mostrarError(error)
        if (submitButton) submitButton.disabled = false
        hideSpinner()
      } finally {
        hideSpinner()
        await actualizarUI(() => {
          if (submitButton) submitButton.disabled = false
          else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
        })
      }
    },
    async handleEditarSolicitud (event) {
      event.preventDefault()
      showSpinner()
      const metodo = document.getElementById('metodoAplicacion')
      if (metodo) metodo.disabled = false
      const tempora = document.getElementById('temporada')
      if (tempora) tempora.disabled = false
      const tipoAplicacion = document.getElementById('tipoAplicacion')
      if (tipoAplicacion) tipoAplicacion.disabled = false
      const aplicacion = document.getElementById('aplicacion')
      if (aplicacion) aplicacion.disabled = false
      const ranchoDestino = document.getElementById('ranchoDestino')
      if (ranchoDestino) ranchoDestino.disabled = false
      const centroCoste = document.getElementById('centroCoste')
      if (centroCoste) centroCoste.disabled = false
      const variedad = document.getElementById('variedad')
      if (variedad) variedad.disabled = false

      // Campos que deben quedar habilitados durante la edición
      const fechaAplicacion = getElement('fecha_de_aplicacion')
      if (fechaAplicacion) fechaAplicacion.readOnly = false // permitir editar la fecha de aplicación
      const cantidadElem = getElement('cantidad')
      if (cantidadElem) cantidadElem.readOnly = false
      if (cantidadElem) cantidadElem.disabled = false
      const presentElem = getElement('presentacion')
      if (presentElem) presentElem.disabled = false
      const folio = document.getElementById('FolioReceta')
      if (folio) folio.readOnly = false
      const intervalo = document.getElementById('intervalo')
      if (intervalo) intervalo.readOnly = false
      const convencional = document.getElementById('convencional')
      if (convencional) convencional.disabled = false
      const descripcion = document.getElementById('descripcion')
      if (descripcion) descripcion.readOnly = false
      // asegurar que los selects estén habilitados (ya se hizo arriba, repetimos por seguridad)
      if (metodo) metodo.disabled = false
      if (tempora) tempora.disabled = false
      if (tipoAplicacion) tipoAplicacion.disabled = false
      if (aplicacion) aplicacion.disabled = false

      const btnGuardarEdicion = getElement('btnGuardarEdicion')
      if (btnGuardarEdicion) btnGuardarEdicion.style.display = 'block'
      const agregarProductoReceta = getElement('agregarProductoReceta')
      if (agregarProductoReceta) agregarProductoReceta.style.display = 'block'
      if (elementos.tablaPendiente) {
        const btnSelectAll = document.getElementById('btnSelectAllAvailable')
        if (btnSelectAll) btnSelectAll.style.display = 'block'
      }
      const btnEditar = getElement('btnEditar')
      if (btnEditar) btnEditar.style.display = 'none'
      const btnProgramar = getElement('btnProgramar')
      const btnDescargar = getElement('btnDescargar')
      const btnEnviarEstado = getElement('btnEnviarEstado')
      const btnConfirmacionSolicitud = getElement('btnConfirmacionSolicitud')
      const btnSelectAllAvailable = getElement('btnSelectAllAvailable')

      if (btnConfirmacionSolicitud) btnConfirmacionSolicitud.style.display = 'none'
      if (btnProgramar) btnProgramar.style.display = 'none'
      if (btnDescargar) btnDescargar.style.display = 'none'
      if (btnEnviarEstado) btnEnviarEstado.style.display = 'none'
      if (btnSelectAllAvailable) btnSelectAllAvailable.style.display = 'none'
      //

      const btnCancel = document.getElementById('btnCancelar') || document.getElementById('btnCancelarAdmin')
      if (btnCancel) btnCancel.style.display = 'none'

      // NO recargar la tabla, solo ocultar/mostrar botones existentes
      const btnDelete = document.querySelectorAll('.btnDelete')
      if (btnDelete) {
        btnDelete.forEach(btn => {
          btn.style.display = 'block' // Mostrar botones de eliminar
        })
      }

      if (document.getElementById('tbReceta')) {
        iniciarProductosReceta(document.getElementById('id').value)
        await verProductosReceta({
          eliminarUltimaColumna: false,
          depuracion: true,
          esTablaValidacion: true
        })
      }

      const radiosValidacion = document.querySelectorAll('.existe, .noexiste')
      if (radiosValidacion) {
        radiosValidacion.forEach(radioElement => {
          radioElement.style.display = 'none' // Ocultar radio buttons de validacion
          // También ocultar los labels asociados
          const labelId = radioElement.id.replace('existe_', '').replace('noexiste_', '')
          const existeLabel = document.querySelector(`label[for="existe_${labelId}"]`)
          const noexisteLabel = document.querySelector(`label[for="noexiste_${labelId}"]`)
          if (existeLabel) existeLabel.style.display = 'none'
          if (noexisteLabel) noexisteLabel.style.display = 'none'
        })
      }

      hideSpinner()
    },
    async handleSubmitProducto (event) {
      let camposRequeridos = []
      const url = '/api/productos/agregar'
      try {
        const idSolicitud = document.getElementById('id').value || document.getElementById('idSolicit').value
        event.preventDefault()
        showSpinner()
        // obtener el boton de submit
        submitButton = obtenerSubmitBtn(event)
        if (submitButton) submitButton.disabled = true
        else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = true

        camposRequeridos = [
          'producto', 'unidad_medida', 'cantidadP'
        ]

        const esValido = await validarFormulario(camposRequeridos)
        if (!esValido) {
          if (submitButton) submitButton.disabled = false
          else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
          hideSpinner()
          return
        }

        if (!idSolicitud) {
          mostrarError('No se encontro la solicitud')
          if (submitButton) submitButton.disabled = false
          else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
          hideSpinner()
          return
        }

        //  Validar productos
        const productosValidos = validarProductos()
        if (!productosValidos) {
          if (submitButton) submitButton.disabled = false
          else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
          hideSpinner()
          return
        }

        const datos = {
          idSolicitud,
          producto: document.getElementById('producto').value,
          unidadMedida: document.getElementById('unidad_medida').value,
          cantidad: document.getElementById('cantidadP').value
        }

        // Enviar datos al servidor
        const respuesta = await fetchApi(url, 'POST', datos)

        // Manejar respuesta
        const respFetch = await respuestaFetch({
          respuesta,
          formularios: elementos.FormProducto,
          button: submitButton,
          modal: 'exampleModal'
        })

        if (respFetch === true) {
          iniciarProductosReceta(idSolicitud)
          await verProductosReceta({
            eliminarUltimaColumna: false,
            depuracion: true,
            columnaAEliminar: -1,
            esTablaValidacion: true,
            ocultarBotonesEliminar: false, // Mostrar botones de eliminar
            ocultarSeleccionesValidacion: true // Ocultar selecciones de validacion
          })
        }
      } catch (error) {
        console.error('Error en handleSubmitReceta:', error)
        mostrarError(error.message || error)
        if (submitButton) submitButton.disabled = false
        else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
        hideSpinner()
      } finally {
        hideSpinner()
        if (submitButton) submitButton.disabled = false
        else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
      }
    },
    async handleBtnCancelar (event) {
      try {
        const idSolicitud = document.getElementById('id').value || document.getElementById('idSolicit').value
        event.preventDefault()
        showSpinner()

        if (!idSolicitud) {
          mostrarError('No se encontro la solicitud')
          hideSpinner()
          return
        }

        const url = `/api/mezclas/cancelar/${idSolicitud}`
        const datos = {
          confirmacion: 'Cancelada'
        }
        // Enviar datos al servidor
        const respuesta = await fetchApi(url, 'PATCH', datos)

        // Manejar respuesta
        await respuestaFetch({
          respuesta,
          formularios: elementos.FormProducto,
          modal: 'modalInformacion',
          button: elementos.BtnCancelar
        })

        if (respuesta.status === 200) {
          actualizarUI(() => {
            $('#modalInformacion').modal('hide')
            // recargar tablas si esta en la tabla de pendiente(/protected/solicitud/pendientes) o en la de validacion(/protected/solicitud/validacion)
            if (window.location.pathname === '/protected/solicitud/pendientes') {
              clearDynamicCache() // Limpiar caché dinámico antes de recargar
              iniciarPendiente()
              verPendiente()
            }
            if (window.location.pathname === '/protected/solicitud/validacion') {
              clearDynamicCache() // Limpiar caché dinámico antes de recargar
              iniciarValidacion()
            }
          })
        }
      } catch (error) {
        console.error('Error en handleSubmitReceta:', error)
        mostrarError(error.message || error)
        if (submitButton) submitButton.disabled = false
        else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
        hideSpinner()
      } finally {
        hideSpinner()
        if (submitButton) submitButton.disabled = false
        else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
      }
    },
    async handleBtnValidacionSolicitud (event) {
      try {
        const idSolicitud = document.getElementById('id').value || document.getElementById('idSolicit').value
        event.preventDefault()
        showSpinner()

        if (!idSolicitud) {
          mostrarError('No se encontro la solicitud')
          hideSpinner()
          return
        }
        // Cargar almacenes del usuario solicitante

        await cargarAlmacenesUsuario({ selectId: 'almacen_validacion' })

        $('#modalFechaAplicacion').modal('show')
        $('#modalInformacion').modal('hide')
      } catch (error) {
        console.error('Error en handleBtnValidacion:', error)
        mostrarError(error.message || error)
        hideSpinner()
      } finally {
        hideSpinner()
      }
    },
    async handleGuardarFechaAplicacion (event) {
      try {
        event.preventDefault()

        const idSolicitud = document.getElementById('id').value || document.getElementById('idSolicit').value
        if (!idSolicitud) {
          mostrarError('No se encontro la solicitud para guardar')
          return
        }

        showSpinner()
        const url = `/api/mezclas/validacion/${idSolicitud}`

        const camposRequeridos = ['fecha_de_aplicaciones', 'ranchoDestino']
        const validos = await validarFormulario(camposRequeridos)

        if (!validos) {
          hideSpinner()
          return
        }

        const intervalo = document.getElementById('intervalo_validacion').value
        const idAlmacen = document.getElementById('almacen_validacion')?.value

        if (!idAlmacen) {
          mostrarError('Por favor, selecciona un almacén')
          hideSpinner()
          return
        }

        const datos = {
          ranchoDestino: document.getElementById('ranchoDestino').value,
          fechaAplicacion: document.getElementById('fecha_de_aplicaciones').value,
          convencional: document.getElementById('convencional_validacion')?.checked ? 0 : 1,
          intervalo,
          idAlmacen: parseInt(idAlmacen)
        }

        // Enviar datos al servidor
        const respuesta = await fetchApi(url, 'PATCH', datos)

        // Manejar respuesta
        const respFetch = await respuestaFetch({
          respuesta,
          modal: 'modalFechaAplicacion',
          button: elementos.btnGuardarFechaAplicacion
        })

        if (respFetch === true) {
          actualizarUI(() => {
            clearDynamicCache() // Limpiar caché dinámico antes de recargar
            iniciarValidacion()
          })
        }

        // Simulación temporal para feedback visual
        hideSpinner()
      } catch (error) {
        console.error('Error en handleGuardarFechaAplicacion:', error)
        mostrarError(error.message || error)
        hideSpinner()
      } finally {
        hideSpinner()
      }
    },
    handleAgregarProductoReceta (event) {
      event.preventDefault()
      $('#exampleModal').modal('show')
      inicializarFormularioProductos()
    },
    // Nuevos Handlers para Cámara
    handleBtnTomarFotoClick (e) {
      e.preventDefault()
      iniciarCamara()
    },
    handleBtnSubirFotoClick (e) {
      e.preventDefault()
      const sectionCamera = document.getElementById('InputImage')
      const sectionFile = document.getElementById('fileImage')
      if (sectionCamera) sectionCamera.style.display = 'none'
      if (sectionFile) sectionFile.style.display = 'block'
      if (cameraHandler) cameraHandler.detenerStream()
    },
    handleCapturarFoto: capturarFoto,
    handleReiniciarCaptura: reiniciarCaptura,
    handleCambiarCamara: cambiarCamara,
    async handleSubmitSolicitudRegistro (event) {
      event.preventDefault()
      showSpinner()
      let camposRequeridos = []
      const submitButton = obtenerSubmitBtn(event)
      if (submitButton) submitButton.disabled = true

      try {
        // Validar campos requeridos
        if (tipo === 'Mezcla') {
          camposRequeridos = [
            'rancho', 'centroCoste', 'variedad', 'folio',
            'temporada', 'presentacion', 'cantidad', 'metodoAplicacion',
            'TipoAplicacion', 'aplicacion', 'fecha_de_solicitud', 'listaDeUsuarios',
            'fechaEntrega', 'fechaAplicacion'
          ]
        } else if (tipo === 'Fertilizantes') {
          camposRequeridos = [
            'rancho', 'centroCoste', 'variedad',
            'temporada', 'metodoAplicacion', 'TipoAplicacion', 'aplicacion',
            'fecha_de_solicitud', 'listaDeUsuarios', 'fechaEntrega', 'fechaAplicacion'
          ]
        }
        const esValido = await validarFormulario(camposRequeridos)
        if (!esValido) {
          if (submitButton) submitButton.disabled = false
          else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
          hideSpinner()
          return
        }

        const formData = new FormData()
        // Agregar imagen si existe
        if (imagenBlob) {
          formData.append('imagen', imagenBlob, 'foto_camara.jpg')
        } else {
          const fileInput = document.getElementById('imageFile')
          if (fileInput && fileInput.files[0]) {
            formData.append('imagen', fileInput.files[0])
          }
        }

        // Validar que exista al menos una imagen o productos
        const hayImagen = imagenBlob || (document.getElementById('imageFile')?.files?.length > 0)

        if (!hayImagen) {
          mostrarError('Debe adjuntar una imagen (foto/archivo)')
          if (submitButton) submitButton.disabled = false
          else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
          hideSpinner()
          return
        }

        // Validar productos solo si hay productos agregados
        const productosValidos = validarProductos()
        if (!productosValidos) {
          if (submitButton) submitButton.disabled = false
          else if (elementos.btnRegistrar) elementos.btnRegistrar.disabled = false
          hideSpinner()
          return
        }

        const productos = recopilarProductos()
        if (productos.length > 0) {
          formData.append('productos', JSON.stringify(productos))
        }

        // agregar empresa
        const centroCosteSelect = document.getElementById('centroCoste')
        const selectedIndex = centroCosteSelect.selectedIndex
        const selectedOption = centroCosteSelect.options[selectedIndex]
        const selectedText = selectedOption.text.trim()
        let empresaPertece = ''
        if (selectedText.substring(0, 3) === 'MFI') {
          empresaPertece = 'Moras Finas'
        } else if (selectedText.substring(0, 3) === 'BCE') {
          empresaPertece = 'Bayas del Centro'
        } else if (selectedText.substring(0, 3) === 'BIO') {
          empresaPertece = 'Bioagricultura'
        } else if (selectedText.substring(0, 3) === 'EPA') {
          empresaPertece = 'Lugar Agricola'
        }
        // agregar empresa
        formData.append('empresaPertece', empresaPertece)
        // agregar tipo
        formData.append('tipo', tipo)

        // agregar datos
        const fechaSolicitud = document.getElementById('fecha_de_solicitud').value
        if (fechaSolicitud) formData.append('fecha_de_solicitud', fechaSolicitud)
        const listaDeUsuarios = document.getElementById('listaDeUsuarios').value
        if (listaDeUsuarios) formData.append('listaDeUsuarios', listaDeUsuarios)
        const rancho = document.getElementById('rancho').value
        if (rancho) formData.append('rancho', rancho)
        const centroCoste = document.getElementById('centroCoste').value
        if (centroCoste) formData.append('centroCoste', centroCoste)
        const variedad = document.getElementById('variedad').value
        if (variedad) formData.append('variedad', variedad)
        const folio = document.getElementById('folio').value
        if (folio) formData.append('folio', folio)
        const temporada = document.getElementById('temporada').value
        if (temporada) formData.append('temporada', temporada)
        const presentacion = document.getElementById('presentacion').value
        if (presentacion) formData.append('presentacion', presentacion)
        const cantidad = document.getElementById('cantidad').value
        if (cantidad) formData.append('cantidad', cantidad)
        const metodoAplicacion = document.getElementById('metodoAplicacion').value
        if (metodoAplicacion) formData.append('metodoAplicacion', metodoAplicacion)
        const TipoAplicacion = document.getElementById('TipoAplicacion').value
        if (TipoAplicacion) formData.append('TipoAplicacion', TipoAplicacion)
        const aplicacion = document.getElementById('aplicacion').value
        if (aplicacion) formData.append('aplicacion', aplicacion)
        const fechaEntrega = document.getElementById('fechaEntrega').value
        if (fechaEntrega) formData.append('fechaEntrega', fechaEntrega)
        const fechaAplicacion = document.getElementById('fechaAplicacion').value
        if (fechaAplicacion) formData.append('fechaAplicacion', fechaAplicacion)
        const descripcion = document.getElementById('descripcion').value || ''
        if (descripcion) formData.append('descripcion', descripcion)

        const url = '/api/mezclas/registrar'
        const response = await fetch(url, {
          method: 'POST',
          body: formData
        })
        const data = await response.json()

        if (response.ok) {
          await mostrarExito(data.message, '/protected/admin')
        } else {
          throw new Error(data.message || 'Error al registrar la solicitud')
        }
      } catch (error) {
        console.error(error)
        mostrarError(error.message || error)
      } finally {
        hideSpinner()
        if (submitButton) submitButton.disabled = false
      }
    },

    async handleBtnReporteIndividual () {
      showSpinner()
      const url = '/api/descargar-solicitud'
      const metod = 'POST'
      const data = await obtenerDatosSolicitud()
      try {
        await descargarReporte({ url, metod, data })
      } catch (error) {
        // Error silenciado para producción
      } finally {
        hideSpinner()
      }
    },
    async handleBtnReporte (e) {
      e.preventDefault()
      showSpinner()
      const rol = document.getElementById('rol').value
      if (rol === 'mezclador') {
        const url = '/api/reporte-pendientes'
        const metod = 'GET'
        try {
          await descargarReporte({ url, metod })
        } catch (error) {
          hideSpinner()
          mostrarMensaje({
            msg: 'Error al descargar el reporte',
            type: 'error'
          })
        } finally {
          hideSpinner()
        }
      } else if (rol === 'administrativo' || rol === 'master') {
        hideSpinner()
        $('#empresasModal').modal('show')
      }
    },
    async handleBtnEnviaEstadoProductos (e) {
      e.preventDefault()
      showSpinner()
      const idSolicitud = document.getElementById('idSolicit').value || document.getElementById('id').value
      const url = `/api/productos/actualizar/estado/${idSolicitud}`
      const metod = 'PATCH'
      const estados = {
        estados: [], // Inicializa el array de estados
        mensaje: '' // Inicializamos el campo mensaje
      }
      let todosSeleccionados = true // Variable para verificar si todos los radios están seleccionados
      // eslint-disable-next-line no-unused-vars
      let algunFaltante = false // Variable para detectar productos no disponibles

      // Recorrer todos los grupos de radio buttons (no solo los chequeados)
      const radioGroups = {}
      $('#tbReceta input[type="radio"]').each(function () {
        const name = $(this).attr('name')
        if (name) {
          radioGroups[name] = radioGroups[name] || []
          radioGroups[name].push(this)
        }
      })

      // Procesar cada grupo
      Object.keys(radioGroups).forEach(groupName => {
        const group = radioGroups[groupName]
        const checkedRadio = group.find(radio => $(radio).is(':checked'))

        if (!checkedRadio) {
          todosSeleccionados = false
          return
        }

        const id = groupName.split('_')[1]
        const valorSeleccionado = $(checkedRadio).val()

        if (valorSeleccionado === '1' || valorSeleccionado === '0') {
          estados.estados.push({
            id_receta: id,
            existe: valorSeleccionado === '1'
          })
          if (valorSeleccionado === '0') {
            algunFaltante = true
          }
        }
      })

      // Validar que todos estén seleccionados
      if (!todosSeleccionados) {
        hideSpinner()
        mostrarMensaje({
          msg: 'Debe seleccionar una opción para todos los productos',
          type: 'warning'
        })
        return
      }

      try {
        const respuesta = await fetchApi(url, metod, estados)
        await respuestaFetch({ respuesta, modal: 'modalInformacion' })
        if (respuesta.status === 200) {
          clearDynamicCache() // Limpiar caché dinámico antes de recargar
          if (window.location.pathname.includes('pendientes')) {
            await handlers.handleBtnReporteIndividual()
            iniciarPendiente()
            verPendiente()
          } else {
            iniciarProceso()
            verProceso()
            await handlers.handleBtnReporteIndividual()
          }
        }
      } catch (error) {
        console.error('Error:', error)
        mostrarError(error.message || 'Error desconocido')
      } finally {
        hideSpinner()
      }
    },
    async handleBtnReporteSap (e) {
      e.preventDefault()
      const data = $('#tbReporteMezcla').DataTable().rows({ filter: 'applied' }).data().toArray()
      if (data.length === 0) {
        mostrarMensaje({ msg: 'No hay datos para descargar', type: 'warning' })
        return
      }
      showSpinner()
      const url = '/api/descargarReporte'
      const metod = 'POST'
      try {
        await descargarReporte({ url, metod, data })
      } catch (error) {
        // Error silenciado para producción
      }
    },
    async handleBtnReporteV2 (e) {
      e.preventDefault()
      const data = $('#tbReporteMezcla').DataTable().rows({ filter: 'applied' }).data().toArray()
      if (data.length === 0) {
        mostrarMensaje({ msg: 'No hay datos para descargar', type: 'warning' })
        return
      }
      showSpinner()
      const url = '/api/descargarReporte-v2'
      const metod = 'POST'
      try {
        await descargarReporte({ url, metod, data })
      } catch (error) {
        // Error silenciado para producción
      }
    },
    async handleBtnRefresh (e) {
      e.preventDefault()
      location.reload()
    },
    async handleBtnReactivar (event) {
      try {
        const idSolicitud = document.getElementById('id').value || document.getElementById('idSolicit').value
        if (!idSolicitud) return

        const result = await Swal.fire({
          title: `¿Reactivar solicitud ${idSolicitud}? `,
          text: 'Esta acción pondrá la solicitud en estado Validacion para reutilizarla.',
          icon: 'question',
          showDenyButton: true,
          confirmButtonText: 'Reactivar',
          denyButtonText: 'Cancelar',
          confirmButtonColor: '#28a745',
          denyButtonColor: '#3085d6'
        })

        if (!result.isConfirmed) return

        showSpinner()
        const url = `/api/mezclas/revalidacion/${idSolicitud}`
        const response = await fetch(url, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({})
        })

        if (!response.ok) throw new Error('Error reactivando solicitud')

        const data = await response.json()

        await mostrarMensaje({ msg: data.message || 'Solicitud reactivada', type: 'success' })

        // Actualizar tablas según el contexto
        if (window.location.pathname.includes('canceladas')) {
          clearDynamicCache() // Limpiar caché dinámico antes de recargar
          iniciarCanceladas()
        } else if (window.location.pathname.includes('validacion')) {
          clearDynamicCache() // Limpiar caché dinámico antes de recargar
          iniciarValidacion()
        }

        $('#modalInformacion').modal('hide')
      } catch (error) {
        console.error('Error reactivando solicitud:', error)
        mostrarError(error.message || 'No fue posible reactivar')
      } finally {
        hideSpinner()
      }
    },

    async handleBtnCerrarMescla (e) {
      e.preventDefault()
      $('#modalInformacion').modal('hide')
      document.getElementById('tablaFuciones').style.display = 'none'
      document.getElementById('formCerrar').style.display = 'block'
      document.getElementById('idMesclas').value = document.getElementById('FolioReceta').value || 'Solicitud sin folio'
      // eslint-disable-next-line no-new
      new SolicitudFormulario()
    },
    async handleBtnRegresarProceso (e) {
      e.preventDefault()
      document.getElementById('formCerrar').style.display = 'none'
      document.getElementById('tablaFuciones').style.display = 'block'
    },
    handleCancelarAdmin () {
      // eslint-disable-next-line no-undef
      $('#modalInformacion').modal('hide')
      // eslint-disable-next-line no-undef
      $('#modalCancelacion').modal('show')
    },
    async handleBtnProgramar () {
      const id = document.getElementById('id').value || document.getElementById('idSolicit').value
      const fechaAplicacion = document.getElementById('fecha_de_aplicacion').value

      $('#modalInformacion').modal('hide')
      $('#modalProgramarValidacion').modal('show')

      // Pre-llenar datos
      document.getElementById('idSolicitudProgramar').value = id
      // Convertir fecha al formato yyyy-MM-dd para el input date
      if (fechaAplicacion && fechaAplicacion !== 'undefined' && fechaAplicacion !== 'Fecha no encontrada') {
        const fecha = new Date(fechaAplicacion.split('/').reverse().join('-'))
        const fechaFormateada = fecha.toISOString().split('T')[0]
        document.getElementById('fecha_aplicacion_programar').value = fechaFormateada
      }

      await cargarAlmacenesUsuario({ selectId: 'almacen_programar' })
    },
    async handleGuardarProgramacion (event) {
      event.preventDefault()
      const id = document.getElementById('id').value || document.getElementById('idSolicit').value
      if (!id) {
        mostrarError('No se encontro la solicitud')
        return
      }
      showSpinner()
      const url = `/api/mezclas/programacion/${id}`

      const intervalo = document.getElementById('intervalo_programar').value

      const fechaAplicacion = document.getElementById('fecha_aplicacion_programar').value
      if (!fechaAplicacion) {
        mostrarError('Seleccione una fecha de aplicación')
        hideSpinner()
        return
      }
      const fechaProgramacion = document.getElementById('fecha_programada_validacion').value
      if (!fechaProgramacion) {
        mostrarError('Seleccione una fecha de programación')
        hideSpinner()
        return
      }

      const d = document.getElementById('convencional_programar')?.checked ? 0 : 1
      const da = document.getElementById('convencional_programar')?.checked
      console.log(d)
      console.log(da)

      const idAlmacen = document.getElementById('almacen_programar')?.value
      if (!idAlmacen) {
        mostrarError('Por favor, selecciona un almacén')
        hideSpinner()
        return
      }

      const datos = {
        fechaProgramacion,
        fechaAplicacion,
        convencional: document.getElementById('convencional_programar')?.checked ? 0 : 1,
        intervalo,
        idAlmacen: parseInt(idAlmacen)
      }
      // Enviar datos al servidor
      const respuesta = await fetchApi(url, 'PATCH', datos)

      // Manejar respuesta
      const respFetch = await respuestaFetch({
        respuesta,
        modal: 'modalProgramarValidacion',
        button: elementos.btnGuardarProgramacion
      })
      if (respFetch === true) {
        actualizarUI(() => {
          clearDynamicCache() // Limpiar caché dinámico antes de recargar
          iniciarValidacion()
        })
      }
    },
    async handleGuardarEdicion (e) {
      try {
        e.preventDefault()
        showSpinner()
        const idSolicitud = document.getElementById('id').value || document.getElementById('idSolicit').value
        if (!idSolicitud) {
          mostrarError('No se encontro la solicitud')
          hideSpinner()
          return
        }
        const url = `/api/mezclas/actualizar/${idSolicitud}`
        const datos = {
          folio: document.getElementById('FolioReceta').value,
          temporada: document.getElementById('temporada').value,
          cantidad: document.getElementById('cantidad').value,
          presentacion: document.getElementById('presentacion').value,
          metodoAplicacion: document.getElementById('metodoAplicacion').value,
          idTipoAplicacion: document.getElementById('tipoAplicacion').value,
          idAplicacion: document.getElementById('aplicacion').value,
          descripcion: document.getElementById('descripcion').value || '',
          convencional: document.getElementById('convencional').checked ? 0 : 1,
          intervalo: document.getElementById('intervalo').value || 0,
          ranchoDestino: document.getElementById('ranchoDestino').value,
          idCentroCoste: document.getElementById('centroCoste').value,
          variedad: document.getElementById('variedad').value
        }
        // Enviar datos al servidor
        const respuesta = await fetchApi(url, 'PATCH', datos)

        const respFetch = await respuestaFetch({
          respuesta,
          button: elementos.btnGuardarEdicion
        })
        if (respFetch === true) {
          await actualizarUI(async () => {
            // Restaurar estado de UI tras edición
            const id = idSolicitud
            const btnGuardar = document.getElementById('btnGuardarEdicion')
            const btnEditar = document.getElementById('btnEditar')
            const btnCancelar = document.getElementById('btnCancelar')
            const btnProgramar = document.getElementById('btnProgramar')
            const btnConfirmacion = document.getElementById('btnConfirmacionSolicitud')
            const agregarProducto = document.getElementById('agregarProductoReceta')

            const btnReactivar = document.getElementById('btnReactivar')
            if (btnReactivar) {
              btnReactivar.style.display = 'block'
            } else {
              if (btnCancelar) btnCancelar.style.display = 'block'
              if (btnProgramar) btnProgramar.style.display = 'block'
              if (btnConfirmacion) btnConfirmacion.style.display = 'block'
              if (agregarProducto) agregarProducto.style.display = 'none'
            }

            const agregarProductoReceta = document.getElementById('agregarProductoReceta')
            if (agregarProductoReceta) agregarProductoReceta.style.display = 'none'

            btnGuardar.style.display = 'none'
            if (btnEditar) btnEditar.style.display = 'block'

            // Bloquear/restaurar campos tras guardar
            const fechaElem = document.getElementById('fecha_de_aplicacion')
            const cantidadElem = document.getElementById('cantidad')
            const presentElem = document.getElementById('presentacion')
            const temporadaElem = document.getElementById('temporada')
            const metodoElem = document.getElementById('metodoAplicacion')
            const tipoAplicElem = document.getElementById('tipoAplicacion')
            const aplicacionElem = document.getElementById('aplicacion')
            const folio = document.getElementById('FolioReceta')
            const intervalo = document.getElementById('intervalo')
            const convencional = document.getElementById('convencional')
            const descripcion = document.getElementById('descripcion')

            if (folio) folio.readOnly = true
            if (intervalo) intervalo.readOnly = true
            if (fechaElem) fechaElem.readOnly = true
            if (cantidadElem) cantidadElem.disabled = true
            if (presentElem) presentElem.disabled = true
            if (convencional) convencional.disabled = true
            if (temporadaElem) temporadaElem.disabled = true
            if (metodoElem) metodoElem.disabled = true
            if (tipoAplicElem) tipoAplicElem.disabled = true
            if (aplicacionElem) aplicacionElem.disabled = true
            if (descripcion) descripcion.readOnly = true
            const ranchoDestino = document.getElementById('ranchoDestino')
            if (ranchoDestino) ranchoDestino.disabled = true
            const centroCoste = document.getElementById('centroCoste')
            if (centroCoste) centroCoste.disabled = true
            const variedad = document.getElementById('variedad')
            if (variedad) variedad.disabled = true
            // mostarr botones
            const btnEnviarEstado = document.getElementById('btnEnviarEstado')
            if (btnEnviarEstado) btnEnviarEstado.style.display = 'block'
            const btnDescargar = document.getElementById('btnDescargar')
            if (btnDescargar) btnDescargar.style.display = 'block'
            const btnCancelarAdmin = document.getElementById('btnCancelarAdmin')
            if (btnCancelarAdmin) btnCancelarAdmin.style.display = 'block'
            const btnSelectAllAvailable = document.getElementById('btnSelectAllAvailable')

            if (elementos.tablaConfirmacion) {
              btnSelectAllAvailable.style.display = 'none'
            } else {
              if (btnSelectAllAvailable) btnSelectAllAvailable.style.display = 'block'
            }
            if (id) {
              // Inicializar tabla en modo validación antes de agregar filas
              iniciarProductosReceta(id)
              await verProductosReceta({
                eliminarUltimaColumna: false,
                depuracion: true,
                columnaAEliminar: -1,
                esTablaValidacion: true,
                ocultarBotonesEliminar: true, // Ocultar botones de eliminar
                ocultarSeleccionesValidacion: false // Ocultar selecciones de validacion
              })

              if (document.getElementById('tbValidacion')) {
                btnSelectAllAvailable.style.display = 'none'
              }
            }

            // Refrescar lista principal de validación
            // iniciarValidacion()
          })
        }
      } catch (error) {
        console.error('Error en handleGuardarEdicion:', error)
        mostrarError(error.message || error)
        hideSpinner()
      } finally {
        hideSpinner()
      }
    }
  }

  // Función para inicializar un formulario con eventos optimizados
  const inicializarFormulario = (form, submitHandler) => {
    if (form) {
      // Usar el sistema de delegación de eventos optimizado
      eventDelegation.add(form, 'submit', submitHandler)
      aplicarCapitalizacion(form)
    }
  }
  // Inicializar eventos
  // formularios
  inicializarFormulario(elementos.FormPorcentaje, handlers.handleSubmitPorcentaje)
  inicializarFormulario(elementos.FormProducto, handlers.handleSubmitProducto)
  inicializarFormulario(elementos.FormCancelacion, handlers.handleSubmitCancelacion)

  // botones
  if (elementos.BtnRegresar) {
    eventDelegation.add(elementos.BtnRegresar, 'click', handlers.handleRegresar)
  }
  if (elementos.BtnNewProducto) {
    eventDelegation.add(elementos.BtnNewProducto, 'click', handlers.handleAgregarProductoClick)
  }

  // Delegación de eventos para botones del modal (dinámicos)
  $(document).on('click', '#btnEditar', handlers.handleEditarSolicitud)
  // Cascada rancho → centroCoste en el modal
  $(document).on('change', '#ranchoDestino', handlers.handleRanchoChange)
  $(document).on('click', '#agregarProductoReceta', handlers.handleAgregarProductoReceta)
  $(document).on('click', '#btnCancelar', handlers.handleBtnCancelar)
  $(document).on('click', '#btnCancelarAdmin', handlers.handleCancelarAdmin)
  $(document).on('click', '#btnConfirmacionSolicitud', handlers.handleBtnValidacionSolicitud)
  $(document).on('click', '#btnDescargar', handlers.handleBtnReporteIndividual)
  $(document).on('click', '#btnEnviarEstado', handlers.handleBtnEnviaEstadoProductos)
  $(document).on('click', '#btnCerrar', handlers.handleBtnCerrarMescla)
  $(document).on('click', '#btnConfirmacion', handlers.handleSubmitConfirmacion)
  $(document).on('click', '#btnGuardarProgramacion', handlers.handleGuardarProgramacion)
  $(document).on('click', '#btnValidacion', handlers.handleBtnValidacion)
  $(document).on('click', '#btnGuardarEdicion', handlers.handleGuardarEdicion)
  $(document).on('click', '#btnReactivar', handlers.handleBtnReactivar)
  $(document).on('click', '#btnProgramar', handlers.handleBtnProgramar)
  $(document).on('click', '#btnSelectAllAvailable', function (e) {
    e.preventDefault()
    $('#tbReceta input[type="radio"][value="1"]').each(function () {
      $(this).prop('checked', true)
    })
  })
  $(document).on('click', '#btnDuplicar', async function (event) {
    event.preventDefault()
    showSpinner()
    const idSolicitud = document.getElementById('id').value || document.getElementById('idSolicit').value
    try {
      const resp = await fetch(`/api/mezclas/duplicar/${idSolicitud}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      if (!resp.ok) {
        let errMsg = `HTTP ${resp.status}`
        try {
          const errData = await resp.json()
          errMsg = errData.message || JSON.stringify(errData)
        } catch (e) {
          errMsg = resp.statusText || errMsg
        }
        throw new Error(`No se pudo obtener la solicitud: ${errMsg}`)
      }

      const data = await resp.json()
      const solicitud = Array.isArray(data) ? data[0] : data

      mostrarMensaje({ msg: `${solicitud.message} id:${solicitud.idSolicitud}`, type: 'success', redirectUrl: 'protected/solicitud/validacion' })
    } catch (error) {
      console.error('Error duplicando solicitud:', error)
      mostrarMensaje({ msg: error.message || 'No fue posible duplicar', type: 'error' })
    } finally {
      hideSpinner()
    }
  })

  if (elementos.btnReporte) {
    elementos.btnReporte.addEventListener('click', handlers.handleBtnReporte)
  }
  if (elementos.btnRegresarProceso) {
    elementos.btnRegresarProceso.addEventListener('click', handlers.handleBtnRegresarProceso)
  }
  if (elementos.btnGuardarFechaAplicacion) {
    elementos.btnGuardarFechaAplicacion.addEventListener('click', handlers.handleGuardarFechaAplicacion)
  }
  if (elementos.btnDescargarReporte) {
    elementos.btnDescargarReporte.addEventListener('click', handlers.handleBtnReporteSap)
  }
  if (elementos.btnDescargarReporteV2) {
    elementos.btnDescargarReporteV2.addEventListener('click', handlers.handleBtnReporteV2)
  }
  if (elementos.btnRefresh) {
    elementos.btnRefresh.addEventListener('click', handlers.handleBtnRefresh)
  }
  // selects
  if (elementos.centroCoste) {
    elementos.centroCoste.addEventListener('change', handlers.handleCentroCosteChange)
  }
  if (elementos.rancho) {
    elementos.rancho.addEventListener('change', handlers.handleRanchoChange)
  }
  if (elementos.variedad) {
    elementos.variedad.addEventListener('change', handlers.handleVariedadChange)
  }
  if (elementos.tipoAplicacion) {
    elementos.tipoAplicacion.addEventListener('change', handlers.handleTipoAplicacionChange)
  }
  if (elementos.tipoAplicacionmodal) {
    elementos.tipoAplicacionmodal.addEventListener('change', handlers.handleTipoAplicacionChangeModal)
  }
  if (elementos.unidadMedida) {
    elementos.unidadMedida.addEventListener('change', handlers.handleUnidadMedidaChange)
  }
  // otros
  if (elementos.cantidadInput) {
    elementos.cantidadInput.addEventListener('input', () => {
      const unidad = elementos.unidadMedida ? elementos.unidadMedida.value : ''
      validacionCantidad(unidad)
    })
  }
  // iniciar formularios
  if (elementos.FormSolicitud) {
    // Iniciar tipo de solicitud
    iniciarTipoSolicitud().then(async () => {
      // Iniciar Select2 después de seleccionar el tipo
      iniciarSelect2()
    })
    inicializarFormulario(elementos.FormSolicitud, handlers.handleSubmitReceta)
  }
  if (elementos.FormSolicitudRegistro) {
    // Iniciar tipo de solicitud
    iniciarTipoSolicitud().then(() => {
      // Iniciar Select2 después de seleccionar el tipo
      iniciarSelect2()
    })
    // eslint-disable-next-line no-new

    // Asignar el handler correcto
    inicializarFormulario(elementos.FormSolicitudRegistro, handlers.handleSubmitSolicitudRegistro)

    // Event Listeners Cámara
    const btnIniciarCamara = document.getElementById('tomarFoto')
    if (btnIniciarCamara) btnIniciarCamara.addEventListener('click', handlers.handleBtnTomarFotoClick)

    const btnSubirFoto = document.getElementById('subirFoto')
    if (btnSubirFoto) btnSubirFoto.addEventListener('click', handlers.handleBtnSubirFotoClick)

    const btnCapturar = document.querySelector('.btnTomarFoto')
    if (btnCapturar) btnCapturar.addEventListener('click', handlers.handleCapturarFoto)

    const btnOtraFoto = document.querySelector('.btnOtraFoto')
    if (btnOtraFoto) btnOtraFoto.addEventListener('click', handlers.handleReiniciarCaptura)

    const btnFlip = document.querySelector('.btnFlipCamera')
    if (btnFlip) btnFlip.addEventListener('click', handlers.handleCambiarCamara)
  }

  // Inicialización de tablas optimizada
  if (elementos.tablaPendiente) {
    actualizarUI(async () => {
      iniciarPendiente()
      await verPendiente()
    })
  }
  if (elementos.tablaProceso) {
    actualizarUI(async () => {
      iniciarProceso()
      await verProceso()
    })
  }
  if (elementos.tablaCompletadas) {
    actualizarUI(async () => {
      iniciarCompletadas()
      await verCompletadas()
    })
  }
  if (elementos.tablaValidacion) {
    actualizarUI(async () => {
      iniciarValidacion()
    })
  }
  if (elementos.tablaCanceladas) {
    actualizarUI(async () => {
      iniciarCanceladas()
      verCanceladas()
    })
  }
  if (elementos.tablaConfirmacion) {
    actualizarUI(async () => {
      await iniciarConfimaciones()
    })
  }
  if (elementos.tablaSolicitudesCanceladas) {
    actualizarUI(async () => {
      iniciarSolicitudesCanceladasADM()
      await verSolicitudesCanceladasADM()
    })
  }
  if (elementos.tbReporteMezcla) {
    actualizarUI(async () => {
      await verReporteMezcla()
    })
  }
})
