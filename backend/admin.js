
const express = require('express')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const pool = require('./db')
const { rateLimit } = require('express-rate-limit')
const router = express.Router()
// Limitar intentos de inicio de sesión por dirección IP
const limitarLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: 'Demasiados intentos de inicio de sesión. Intenta nuevamente en 15 minutos.'
  }
})
// Verificar que exista la configuración administrativa
function configuracionLista() {
  return Boolean(
    process.env.ADMIN_USER &&
    process.env.ADMIN_PASSWORD_HASH &&
    process.env.JWT_SECRET
  )
}

// Inicio de sesión del administrador
router.post('/login', limitarLogin, async (req, res) => {
  try {
    if (!configuracionLista()) {
      return res.status(503).json({
        error: 'Administración no configurada'
      })
    }

    const { usuario, password } = req.body || {}

    if (
      typeof usuario !== 'string' ||
      typeof password !== 'string' ||
      usuario.length > 100 ||
      password.length > 200
    ) {
      return res.status(400).json({
        error: 'Datos de acceso inválidos'
      })
    }

    const usuarioValido =
      usuario === process.env.ADMIN_USER

    const passwordValida = await bcrypt.compare(
      password,
      process.env.ADMIN_PASSWORD_HASH
    )

    if (!usuarioValido || !passwordValida) {
      return res.status(401).json({
        error: 'Usuario o contraseña incorrectos'
      })
    }

    const token = jwt.sign(
      {
        usuario: process.env.ADMIN_USER,
        rol: 'administrador'
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '1h',
        algorithm: 'HS256'
      }
    )

    return res.json({
      mensaje: 'Inicio de sesión correcto',
      token,
      expiresIn: 3600
    })
  } catch (error) {
    console.error('Error de inicio de sesión:', error.message)

    return res.status(500).json({
      error: 'No se pudo iniciar sesión'
    })
  }
})

// Protección de rutas administrativas
function verificarAdministrador(req, res, next) {
  if (!configuracionLista()) {
    return res.status(503).json({
      error: 'Administración no configurada'
    })
  }

  const autorizacion = req.headers.authorization || ''

  if (!autorizacion.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Se requiere iniciar sesión'
    })
  }

  const token = autorizacion.slice(7)

  try {
    const datos = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ['HS256'] }
    )

    if (
      datos.rol !== 'administrador' ||
      datos.usuario !== process.env.ADMIN_USER
    ) {
      return res.status(403).json({
        error: 'Acceso no autorizado'
      })
    }

    req.administrador = datos
    next()
  } catch {
    return res.status(401).json({
      error: 'Sesión inválida o expirada'
    })
  }
}

// Proteger todas las rutas siguientes
router.use(verificarAdministrador)

// Resumen administrativo
router.get('/resumen', async (req, res) => {
  try {
    const [filas] = await pool.query(`
      SELECT
        COUNT(*) AS total_pedidos,
        COALESCE(SUM(total), 0) AS ventas_simuladas
      FROM pedidos
    `)

    return res.json(filas[0])
  } catch (error) {
    console.error('Error al consultar resumen:', error.message)

    return res.status(500).json({
      error: 'No se pudo consultar el resumen'
    })
  }
})

// Consultar pedidos
router.get('/pedidos', async (req, res) => {
  try {
    const [pedidos] = await pool.query(`
      SELECT
        id,
        fecha_pedido,
        total,
        estado
      FROM pedidos
      ORDER BY id DESC
      LIMIT 100
    `)

    return res.json(pedidos)
  } catch (error) {
    console.error('Error al consultar pedidos:', error.message)

    return res.status(500).json({
      error: 'No se pudieron consultar los pedidos'
    })
  }
})

// Consultar detalle de un pedido
router.get('/pedidos/:id', async (req, res) => {
  const id = Number(req.params.id)

  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({
      error: 'Número de pedido inválido'
    })
  }

  try {
    const [pedidos] = await pool.execute(
      'SELECT id, fecha_pedido, total, estado FROM pedidos WHERE id = ?',
      [id]
    )

    if (pedidos.length === 0) {
      return res.status(404).json({
        error: 'Pedido no encontrado'
      })
    }

    const [detalles] = await pool.execute(
      `SELECT
        nombre_producto,
        cantidad,
        precio_unitario,
        subtotal
       FROM detalle_pedidos
       WHERE pedido_id = ?
       ORDER BY id`,
      [id]
    )

    return res.json({
      pedido: pedidos[0],
      productos: detalles
    })
  } catch (error) {
    console.error('Error al consultar detalle:', error.message)

    return res.status(500).json({
      error: 'No se pudo consultar el detalle'
    })
  }
})

module.exports = router
