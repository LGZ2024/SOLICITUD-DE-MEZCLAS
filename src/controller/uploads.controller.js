import { v4 as uuidv4 } from 'uuid'
import { writeFile } from 'fs/promises'
import { join, dirname, basename, resolve } from 'path'
import { fileURLToPath } from 'url'
import logger from '../utils/logger.js'
import { ValidationError, DatabaseError, CustomError } from '../utils/CustomError.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp']

export class UploadsController {
  agregarImagenes = async (req, res) => {
    try {
      const { image } = req.body

      // Extraer extensión y datos
      const matches = image.match(/^data:image\/(.*?);base64,/)
      if (!matches) throw new ValidationError('Formato de imagen inválido')
      const fileExtension = matches[1].toLowerCase()
      if (!ALLOWED_EXTENSIONS.includes(fileExtension)) {
        throw new ValidationError('Tipo de imagen no permitido')
      }
      const base64Data = image.replace(/^data:image\/\w+;base64,/, '')

      // Generar nombre único
      const fileName = `${uuidv4()}.${fileExtension}`
      const filePath = join(process.cwd(), 'uploads', 'images', fileName)

      // Guardar archivo
      await writeFile(filePath, base64Data, 'base64')

      res.json({
        message: 'Imagen guardada correctamente',
        fileName,
        path: `/uploads/images/${fileName}`
      })
    } catch (error) {
      throw new DatabaseError('Error al guardar imagen')
    }
  }

  obtenerImagenes = async (req, res) => {
    const { user } = req.session
    try {
      // Verificar si el usuario está autenticado (el middleware ya lo hace, pero por seguridad extra)
      if (!user) {
        logger.error('Usuario no autenticado')
        throw new ValidationError('Usuario no autenticado')
      }

      const { filename } = req.params
      logger.debug('filename', filename)
      const safeFilename = basename(filename)
      const uploadsBase = resolve(__dirname, '..', 'uploads', 'images')
      const imagePath = resolve(uploadsBase, safeFilename)
      if (!imagePath.startsWith(uploadsBase)) {
        throw new ValidationError('Ruta de imagen inválida')
      }
      res.sendFile(imagePath, (err) => {
        if (err) {
          logger.error(`Error al enviar imagen:${err}`)
          if (!res.headersSent) {
            res.status(404).json({ error: 'NOT_FOUND', message: 'Imagen no encontrada' })
          }
        }
      })
    } catch (error) {
      if (error instanceof CustomError) throw error
      throw new DatabaseError('Error al obtener imagen')
    }
  }
}
