import { ProduccionModel } from '../models/produccion.models.js'

export class DashboardController {
  getData = async (req, res) => {
    const { user } = req.session
    const logger = req.logger
    const { tipo } = req.params
    const logContext = {
      userName: user?.name,
      userId: user?.id,
      userRol: user?.rol,
      userEmpresa: user?.empresa
    }

    try {
      let rawData = []

      if (tipo === 'solicitudes') {
        rawData = await ProduccionModel.ObtenerSolicitudes({ logger, logContext })
      } else if (tipo === 'activos') {
        rawData = await ProduccionModel.ObtenerActivosFijosGraficas({ logger, logContext })
      } else {
        return res.status(400).json({ success: false, message: 'Tipo de gráfica no válido' })
      }

      res.json({
        success: true,
        data: rawData
      })
    } catch (error) {
      logger.error('Error fetching dashboard data', { error, ...logContext })
      res.status(500).json({ success: false, message: 'Error al obtener datos del dashboard' })
    }
  }
}
