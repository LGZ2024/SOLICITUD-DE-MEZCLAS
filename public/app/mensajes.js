/* eslint-disable no-undef */
// Estilos para Toastify según tipo
const toastStyles = {
  success: { background: 'linear-gradient(to right, #00b09b, #96c93d)' },
  error: { background: 'linear-gradient(to right, #ff416c, #ff4b2b)' },
  info: { background: 'linear-gradient(to right, #2193b0, #6dd5ed)' }
}

// Versión con más opciones de configuración
export async function mostrarMensaje (config) {
  const {
    msg,
    type,
    redirectUrl = null,
    onClose = null
  } = config

  Toastify({
    text: msg,
    newWindow: true,
    close: true,
    gravity: 'top',
    position: 'left',
    stopOnFocus: true,
    style: toastStyles[type] || toastStyles.info,
    callback: function () {
      // Callback personalizado opcional
      if (onClose && typeof onClose === 'function') {
        onClose()
      }

      // Redirección
      if (redirectUrl) {
        try {
          window.location.href = redirectUrl
        } catch (error) {
          console.error('Error de redirección:', error)
        }
      }
    }
  }).showToast()
}
export async function showMessage (respuesta) {
  const data = await respuesta.json()
  if (respuesta.status === 200) {
    Toastify({
      text: data.message,
      newWindow: true,
      close: true,
      gravity: 'top',
      position: 'left',
      stopOnFocus: true,
      style: toastStyles.success
    }).showToast()
    return true
  } else {
    Toastify({
      text: data.message,
      newWindow: true,
      close: true,
      gravity: 'top',
      position: 'left',
      stopOnFocus: true,
      style: toastStyles.error
    }).showToast()
    return false
  }
}

// Ejemplos de uso
// mostrarMensaje({
//   msg: 'Operación exitosa',
//   type: 'success',
//   redirectUrl: '/protected/admin'
// })

// mostrarMensaje({
//   msg: 'Registro completado',
//   redirectUrl: '/perfil',
//   redirectDelay: 3000,
//   onClose: () => {
//     console.log('Toast cerrado')
//     // Realizar acciones adicionales si es necesario
//   }
// })
// export function mostrarMensaje (config) {
//   const {
//     msg,
//     type,
//     redirectUrl = null,
//     redirectDelay = 0,
//     onClose = null
//   } = config

//   Toastify({
//     text: msg,
//     newWindow: true,
//     close: true,
//     gravity: 'top',
//     position: 'left',
//     stopOnFocus: true,
//     style: {
//       background: type === 'success'
//         ? 'linear-gradient(to right, #00b09b, #96c93d)'
//         : 'red'
//     },
//     callback: function () {
//       // Callback personalizado opcional
//       if (onClose && typeof onClose === 'function') {
//         onClose()
//       }

//       // Redirección
//       if (redirectUrl) {
//         setTimeout(() => {
//           try {
//             window.location.href = redirectUrl
//           } catch (error) {
//             console.error('Error de redirección:', error)
//           }
//         }, redirectDelay)
//       }
//     }
//   }).showToast()
// }
