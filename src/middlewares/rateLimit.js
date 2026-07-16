import rateLimit from 'express-rate-limit'
import logger from '../utils/logger.js'

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Demasiadas peticiones, por favor intente más tarde'
    }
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
  max: 5,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Demasiados intentos de inicio de sesión, intente más tarde'
    }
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

export const passwordChangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Demasiados intentos de cambio de contraseña, intente más tarde'
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    logger.warn('Límite de cambio de contraseña excedido', {
      ip: req.ip,
      path: req.path
    })
    res.status(429).json(options.message)
  }
})
