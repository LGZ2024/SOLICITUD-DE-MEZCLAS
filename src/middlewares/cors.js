import cors from 'cors'

const ACCEPTED_ORIGINS = [
  'https://solicitudmezclas.portalrancho.com.mx',
  'https://mezclas.portalrancho.com.mx',
  'http://localhost:3000'
]

export const corsMiddleware = ({ acceptedOrigins = ACCEPTED_ORIGINS } = {}) => cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, false)

    if (acceptedOrigins.includes(origin)) {
      return callback(null, true)
    }

    return callback(new Error('Origin no permitido por CORS'))
  }
})
