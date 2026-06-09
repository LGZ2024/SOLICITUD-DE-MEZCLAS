import { UsuarioModel } from '../../models/usuario.models.js'
import { CatalogoModel } from '../../models/catalogo_corporativo.models.js'
import { UsuarioRanchoModel } from '../../models/usuario_rancho.models.js'
import { UsuarioPermisoModel } from '../../models/usuario_permiso.models.js'

export class MezclasPageController {
  solicitud = async (req, res) => {
    const { user } = req.session
    // verificamos si existe un usuario
    if (!user) return res.status(403).render('errorPage', { codeError: '403', errorMsg: 'Acceso no utorizado' })
    // usuario

    // Obtener ranchos desde usuarios_permisos con fallback
    let ranchos = await UsuarioPermisoModel.getRanchosByUsuario(user.id)
    if (!ranchos || ranchos.length === 0) {
      ranchos = await UsuarioRanchoModel.getRanchosByUsuario(user.id)
      if (!ranchos || ranchos.length === 0) {
        ranchos = user.ranchos ? user.ranchos.split(',') : []
      }
    }

    ranchos = ranchos.filter((r, index, self) => index === self.findIndex((t) => t.rancho === r.rancho))
    // obtencion de presentaciones
    const dataPresentacion = await CatalogoModel.obtenerPresentaciones()
    const presentacion = Array.isArray(dataPresentacion) ? dataPresentacion.map(p => p.dataValues || p) : []
    // temporada actual
    const dataTemporada = await CatalogoModel.obtenerTemporadas()
    const temporada = Array.isArray(dataTemporada) ? dataTemporada.map(t => t.dataValues || t) : []
    // metodo de tipo de aplicacion
    const dataTipoAplicacion = await CatalogoModel.obtenerTipoAplicaciones()
    const tipoAplicaciones = Array.isArray(dataTipoAplicacion) ? dataTipoAplicacion.map(t => t.dataValues || t) : []
    // metodo de tipo de aplicacion
    const dataMetodoAplicacion = await CatalogoModel.obtenerMetodoAplicaciones()
    const metodo = Array.isArray(dataMetodoAplicacion) ? dataMetodoAplicacion.map(m => m.dataValues || m) : []
    res.render('pages/mezclas/solicitud', { ranchos, presentacion, temporada, tipoAplicaciones, metodo, nombre: user.nombre, rol: user.rol })
  }

  solicitudes = async (req, res) => {
    const { user } = req.session
    // verificamos si existe un usuario
    if (!user) return res.status(403).render('errorPage', { codeError: '403', errorMsg: 'Acceso no utorizado' })

    // obtencion de presentaciones
    const dataPresentacion = await CatalogoModel.obtenerPresentaciones()
    const presentacion = Array.isArray(dataPresentacion) ? dataPresentacion.map(p => p.dataValues || p) : []
    // temporada actual
    const dataTemporada = await CatalogoModel.obtenerTemporadas()
    const temporada = Array.isArray(dataTemporada) ? dataTemporada.map(t => t.dataValues || t) : []
    // metodo de tipo de aplicacion
    const dataTipoAplicacion = await CatalogoModel.obtenerTipoAplicaciones()
    const tipoAplicaciones = Array.isArray(dataTipoAplicacion) ? dataTipoAplicacion.map(t => t.dataValues || t) : []
    // metodo de tipo de aplicacion
    const dataMetodoAplicacion = await CatalogoModel.obtenerMetodoAplicaciones()
    const metodo = Array.isArray(dataMetodoAplicacion) ? dataMetodoAplicacion.map(m => m.dataValues || m) : []
    res.render('pages/mezclas/pendientes', { rol: user.rol, nombre: user.nombre, presentacion, temporada, tipoAplicaciones, metodo })
  }

  validacion = async (req, res) => {
    const { user } = req.session
    // verificamos si existe un usuario
    // obtencion de presentaciones
    const dataPresentacion = await CatalogoModel.obtenerPresentaciones()
    const presentacion = Array.isArray(dataPresentacion) ? dataPresentacion.map(p => p.dataValues || p) : []
    // temporada actual
    const dataTemporada = await CatalogoModel.obtenerTemporadas()
    const temporada = Array.isArray(dataTemporada) ? dataTemporada.map(t => t.dataValues || t) : []
    // metodo de tipo de aplicacion
    const dataTipoAplicacion = await CatalogoModel.obtenerTipoAplicaciones()
    const tipoAplicaciones = Array.isArray(dataTipoAplicacion) ? dataTipoAplicacion.map(t => t.dataValues || t) : []
    // metodo de tipo de aplicacion
    const dataMetodoAplicacion = await CatalogoModel.obtenerMetodoAplicaciones()
    const metodo = Array.isArray(dataMetodoAplicacion) ? dataMetodoAplicacion.map(m => m.dataValues || m) : []
    // metodo de aplicacion
    // metodo de aplicacion
    const dataAplicacion = await CatalogoModel.obtenerAplicaciones()
    const aplicacion = Array.isArray(dataAplicacion) ? dataAplicacion.map(a => a.dataValues || a) : []
    // ranchos del usuario
    let ranchos = await UsuarioPermisoModel.getRanchosByUsuario(user.id)
    if (!ranchos || ranchos.length === 0) {
      ranchos = await UsuarioRanchoModel.getRanchosByUsuario(user.id)
      if (!ranchos || ranchos.length === 0) {
        ranchos = user.ranchos ? user.ranchos.split(',').map(r => ({ id: null, rancho: r.trim() })) : []
      }
    }
    ranchos = ranchos.filter((r, index, self) => index === self.findIndex((t) => t.rancho === r.rancho))
    if (!user) return res.status(403).render('errorPage', { codeError: '403', errorMsg: 'Acceso no utorizado' })
    res.render('pages/mezclas/validacion', { rol: user.rol, nombre: user.nombre, presentacion, temporada, tipoAplicaciones, metodo, aplicacion, ranchos })
  }

  proceso = async (req, res) => {
    const { user } = req.session
    // verificamos si existe un usuario
    if (!user) return res.status(403).render('errorPage', { codeError: '403', errorMsg: 'Acceso no utorizado' })

    res.render('pages/mezclas/proceso', { rol: user.rol, nombre: user.nombre })
  }

  completadas = async (req, res) => {
    const { user } = req.session
    // verificamos si existe un usuario
    if (!user) return res.status(403).render('errorPage', { codeError: '403', errorMsg: 'Acceso no utorizado' })

    res.render('pages/mezclas/completadas', { rol: user.rol, nombre: user.nombre, tipoAplicaciones: [], aplicacion: [] })
  }

  confirmacion = async (req, res) => {
    const { user } = req.session
    // verificamos si existe un usuario
    if (!user) {
      return res.status(403).render('errorPage', {
        title: '403 - Sin Autorisacion',
        codeError: '403',
        errorMsg: 'Acceso no utorizado'
      })
    }
    // verificamos si existe un usuario
    // obtencion de presentaciones
    const dataPresentacion = await CatalogoModel.obtenerPresentaciones()
    const presentacion = Array.isArray(dataPresentacion) ? dataPresentacion.map(p => p.dataValues || p) : []
    // temporada actual
    const dataTemporada = await CatalogoModel.obtenerTemporadas()
    const temporada = Array.isArray(dataTemporada) ? dataTemporada.map(t => t.dataValues || t) : []
    // metodo de tipo de aplicacion
    const dataTipoAplicacion = await CatalogoModel.obtenerTipoAplicaciones()
    const tipoAplicaciones = Array.isArray(dataTipoAplicacion) ? dataTipoAplicacion.map(t => t.dataValues || t) : []
    // metodo de tipo de aplicacion
    const dataMetodoAplicacion = await CatalogoModel.obtenerMetodoAplicaciones()
    const metodo = Array.isArray(dataMetodoAplicacion) ? dataMetodoAplicacion.map(m => m.dataValues || m) : []
    // metodo de aplicacion
    // metodo de aplicacion
    const dataAplicacion = await CatalogoModel.obtenerAplicaciones()
    const aplicacion = Array.isArray(dataAplicacion) ? dataAplicacion.map(a => a.dataValues || a) : []
    // ranchos del usuario
    try {
      res.render('pages/mezclas/confirmaSolicitud', { rol: user.rol, user, nombre: user.nombre, presentacion, temporada, tipoAplicaciones, metodo, aplicacion })
    } catch (error) {
      return res.status(403).render('errorPage', {
        title: '403 - Sin Autorisacion',
        codeError: '403',
        errorMsg: error.message
      })
    }
  }

  canceladas = async (req, res) => {
    const { user } = req.session
    try {
      if (user.rol === 'master' || user.rol === 'administrativo') {
        // obtencion de presentaciones
        const dataPresentacion = await CatalogoModel.obtenerPresentaciones()
        const presentacion = Array.isArray(dataPresentacion) ? dataPresentacion.map(p => p.dataValues || p) : []
        // temporada actual
        const dataTemporada = await CatalogoModel.obtenerTemporadas()
        const temporada = Array.isArray(dataTemporada) ? dataTemporada.map(t => t.dataValues || t) : []
        // metodo de tipo de aplicacion
        const dataTipoAplicacion = await CatalogoModel.obtenerTipoAplicaciones()
        const tipoAplicaciones = Array.isArray(dataTipoAplicacion) ? dataTipoAplicacion.map(t => t.dataValues || t) : []
        // metodo de tipo de aplicacion
        const dataMetodoAplicacion = await CatalogoModel.obtenerMetodoAplicaciones()
        const metodo = Array.isArray(dataMetodoAplicacion) ? dataMetodoAplicacion.map(m => m.dataValues || m) : []
        // metodo de aplicacion
        const dataAplicacion = await CatalogoModel.obtenerAplicaciones()
        const aplicacion = Array.isArray(dataAplicacion) ? dataAplicacion.map(a => a.dataValues || a) : []
        return res.render('pages/admin/solicitudesCanceladas', {
          user,
          rol: user.rol,
          titulo: 'Bienvenido',
          presentacion,
          temporada,
          tipoAplicaciones,
          metodo,
          aplicacion
        })
      } else if (user.rol === 'solicita' || user.rol === 'solicita2' || user.rol === 'adminMezclador') {
        // obtencion de presentaciones
        const dataPresentacion = await CatalogoModel.obtenerPresentaciones()
        const presentacion = Array.isArray(dataPresentacion) ? dataPresentacion.map(p => p.dataValues || p) : []
        // temporada actual
        const dataTemporada = await CatalogoModel.obtenerTemporadas()
        const temporada = Array.isArray(dataTemporada) ? dataTemporada.map(t => t.dataValues || t) : []
        // metodo de tipo de aplicacion
        const dataTipoAplicacion = await CatalogoModel.obtenerTipoAplicaciones()
        const tipoAplicaciones = Array.isArray(dataTipoAplicacion) ? dataTipoAplicacion.map(t => t.dataValues || t) : []
        // metodo de tipo de aplicacion
        const dataMetodoAplicacion = await CatalogoModel.obtenerMetodoAplicaciones()
        const metodo = Array.isArray(dataMetodoAplicacion) ? dataMetodoAplicacion.map(m => m.dataValues || m) : []
        // metodo de aplicacion
        const dataAplicacion = await CatalogoModel.obtenerAplicaciones()
        const aplicacion = Array.isArray(dataAplicacion) ? dataAplicacion.map(a => a.dataValues || a) : []
        return res.render('pages/mezclas/canceladas', {
          rol: user.rol,
          nombre: user.nombre,
          presentacion,
          temporada,
          tipoAplicaciones,
          metodo,
          aplicacion
        })
      } else {
        return res.status(403).render('errorPage', {
          title: '403 - Sin Autorisacion',
          codeError: '403',
          errorMsg: 'Acceso no utorizado'
        })
      }
    } catch (error) {
      return res.status(403).render('errorPage', {
        title: '403 - Sin Autorisacion',
        codeError: '403',
        errorMsg: error.message
      })
    }
  }

  RegitrarSolicitud = async (req, res) => {
    const { user } = req.session
    // verificamos si existe un usuario
    if (!user) return res.status(403).render('errorPage', { codeError: '403', errorMsg: 'Acceso no utorizado' })
    // Obtener ranchos desde usuarios_permisos con fallback
    let ranchos = await UsuarioPermisoModel.getRanchosByUsuario(user.id)
    if (!ranchos || ranchos.length === 0) {
      ranchos = await UsuarioRanchoModel.getRanchosByUsuario(user.id)
      if (!ranchos || ranchos.length === 0) {
        ranchos = user.ranchos ? user.ranchos.split(',') : []
      } else {
        ranchos = ranchos.map(r => r.rancho)
      }
    } else {
      ranchos = ranchos.map(r => r.rancho)
    }
    // obtencion de presentaciones
    const dataPresentacion = await CatalogoModel.obtenerPresentaciones()
    const presentacion = Array.isArray(dataPresentacion) ? dataPresentacion.map(p => p.dataValues || p) : []
    // temporada actual
    const dataTemporada = await CatalogoModel.obtenerTemporadas()
    const temporada = Array.isArray(dataTemporada) ? dataTemporada.map(t => t.dataValues || t) : []
    // metodo de tipo de aplicacion
    const dataTipoAplicacion = await CatalogoModel.obtenerTipoAplicaciones()
    const tipoAplicaciones = Array.isArray(dataTipoAplicacion) ? dataTipoAplicacion.map(t => t.dataValues || t) : []
    // metodo de tipo de aplicacion
    const dataMetodoAplicacion = await CatalogoModel.obtenerMetodoAplicaciones()
    const metodo = Array.isArray(dataMetodoAplicacion) ? dataMetodoAplicacion.map(m => m.dataValues || m) : []
    // solicitantes
    const dataSolicitante = await UsuarioModel.getSolicitantes()
    const solicitante = Array.isArray(dataSolicitante) ? dataSolicitante.map(s => s.dataValues || s) : []
    res.render('pages/mezclas/registrarSolicitud', { ranchos, rol: user.rol, presentacion, temporada, tipoAplicaciones, metodo, solicitante })
  }
}
