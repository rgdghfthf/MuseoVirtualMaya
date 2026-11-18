
const express = require('express');
const cors = require('cors');
const pool = require('./db');
const adminRoutes = require('./admin');
const app = express();
// Confiar únicamente en Nginx local como proxy
app.set('trust proxy', 'loopback')
const PORT = Number(process.env.PORT || 3000);

app.use(cors({
  origin: 'http://localhost:5173'
}));

app.use(express.json({ limit: '20kb' }));

app.use('/api/admin', adminRoutes);

// Precios oficiales de la tienda de demostración.
// Nunca confiar en precios enviados por el navegador.
const productos = {
  1: { nombre: 'Réplica de máscara maya', precio: 450 },
  2: { nombre: 'Réplica de estela maya', precio: 380 },
  3: { nombre: 'Réplica de vasija maya', precio: 320 }
};

// Ruta principal
app.get('/', (req, res) => {
  res.json({
    mensaje: 'Bienvenido a la API del Museo Virtual Maya',
    estado: 'funcionando'
  });
});

// Obtener las piezas desde MySQL
app.get('/api/piezas', async (req, res) => {
  try {
    const [piezas] = await pool.query(`
      SELECT
        p.id,
        p.nombre,
        p.descripcion,
        p.imagen_url,
        p.modelo_3d_url,
        c.nombre AS categoria
      FROM piezas AS p
      INNER JOIN categorias AS c
        ON p.categoria_id = c.id
      ORDER BY p.id
    `);

    res.json(piezas);

  } catch (error) {
    console.error(
      'Error al consultar las piezas:',
      error.message
    );

    res.status(500).json({
      error: 'No se pudo consultar el catálogo'
    });
  }
});

// Registrar un pedido de demostración en MySQL
app.post('/api/pedidos', async (req, res) => {
  const items = req.body?.productos;

  // Métodos de pago permitidos para la demostración
  const metodoPago = req.body?.metodo_pago || 'tarjeta_simulada';

  const metodosPermitidos = [
    'demo',
    'tarjeta_simulada',
    'transferencia_simulada'
  ];

  if (!metodosPermitidos.includes(metodoPago)) {
    return res.status(400).json({
      error: 'Método de pago de prueba inválido'
    });
  }

  if (!Array.isArray(items) ||
      items.length === 0 ||
      items.length > 3) {
    return res.status(400).json({
      error: 'El pedido debe contener entre 1 y 3 productos'
    });
  }

  let total = 0;
  let unidades = 0;
  const detalles = [];
  const ids = new Set();

  for (const item of items) {
    if (!item || typeof item !== 'object') {
      return res.status(400).json({
        error: 'Producto inválido'
      });
    }

    const id = item.id;
    const cantidad = item.cantidad;
    const producto = productos[id];

    if (!Number.isInteger(id) ||
        !producto ||
        ids.has(id) ||
        !Number.isInteger(cantidad) ||
        cantidad < 1 ||
        cantidad > 20) {
      return res.status(400).json({
        error: 'Producto o cantidad inválida'
      });
    }

    ids.add(id);
    unidades += cantidad;

    const subtotal = producto.precio * cantidad;
    total += subtotal;

    detalles.push({
      id,
      nombre: producto.nombre,
      cantidad,
      precio: producto.precio,
      subtotal
    });
  }

  if (unidades > 50) {
    return res.status(400).json({
      error: 'El pedido supera el máximo de 50 unidades'
    });
  }

  let conexion;

  try {
    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    // Simulación académica: no se procesan pagos reales.
const estadoPago =
  metodoPago === 'demo'
    ? 'rechazado'
    : 'aprobado';

const [resultado] = await conexion.execute(
  `INSERT INTO pedidos
    (total, estado, metodo_pago, estado_pago)
   VALUES (?, ?, ?, ?)`,
  [total, 'simulado', metodoPago, estadoPago]
);

    const pedidoId = resultado.insertId;

    for (const detalle of detalles) {
      await conexion.execute(
        `INSERT INTO detalle_pedidos
          (pedido_id, producto_id, nombre_producto,
           cantidad, precio_unitario, subtotal)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          pedidoId,
          detalle.id,
          detalle.nombre,
          detalle.cantidad,
          detalle.precio,
          detalle.subtotal
        ]
      );
    }

    await conexion.commit();

    res.status(201).json({
  mensaje: estadoPago === 'aprobado'
    ? 'Pago de prueba aprobado correctamente'
    : 'Pago de prueba rechazado',
  pedido_id: pedidoId,
  total,
  estado: 'simulado',
  metodo_pago: metodoPago,
  estado_pago: estadoPago
});

  } catch (error) {
    if (conexion) {
      try {
        await conexion.rollback();
      } catch (rollbackError) {
        console.error(
          'Error al revertir el pedido:',
          rollbackError.message
        );
      }
    }

    console.error(
      'Error al registrar pedido:',
      error.message
    );

    res.status(500).json({
      error: 'No se pudo registrar el pedido'
    });

  } finally {
    if (conexion) conexion.release();
  }
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(
    `Servidor del Museo Virtual Maya en el puerto ${PORT}`
  );
});
