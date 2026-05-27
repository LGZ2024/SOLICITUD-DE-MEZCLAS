import rateLimit from 'express-rate-limit'
import logger from '../utils/logger.js'

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: {
    error: 'Demasiadas peticiones, por favor intente más tarde'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    logger.warn('Límite de peticiones excedido', {
      ip: req.ip,
      path: req.path
    })
    res.status(429).json(options.message)
  }
})

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    error: 'Demasiados intentos de inicio de sesión, intente más tarde'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    logger.warn('Límite de login excedido', {
      ip: req.ip,
      path: req.path
    })
    res.status(429).json(options.message)
  },
  skipSuccessfulRequests: true
})
