
import { useState } from 'react'
import './TiendaMaya.css'

const API_URL = import.meta.env.PROD
  ? ''
  : (import.meta.env.VITE_API_URL || '')

const productos = [
  {
    id: 1,
    nombre: 'Réplica de máscara maya',
    precio: 450,
    descripcion: 'Pieza decorativa inspirada en el arte maya.',
    imagen: '/imagenes/piezas/mascara-maya.jpg'
  },
  {
    id: 2,
    nombre: 'Réplica de estela maya',
    precio: 380,
    descripcion: 'Monumento decorativo inspirado en las estelas mayas.',
    imagen: '/imagenes/piezas/estela-maya.jpg'
  },
  {
    id: 3,
    nombre: 'Réplica de vasija maya',
    precio: 320,
    descripcion: 'Cerámica decorativa inspirada en el arte maya.',
    imagen: '/imagenes/piezas/vasija-maya.jpg'
  }
]

const moneda = (cantidad) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  }).format(cantidad)

export default function TiendaMaya() {
  const [carrito, setCarrito] = useState({})
  const [mostrarCarrito, setMostrarCarrito] = useState(false)
  const [pedidoRealizado, setPedidoRealizado] = useState(null)
  const [procesando, setProcesando] = useState(false)
  const [errorPedido, setErrorPedido] = useState('')
const [metodoPago, setMetodoPago] = useState('tarjeta_simulada')

  const articulos = productos.filter(
    (producto) => (carrito[producto.id] || 0) > 0
  )

  const unidades = articulos.reduce(
    (total, producto) => total + carrito[producto.id],
    0
  )

  const total = articulos.reduce(
    (suma, producto) =>
      suma + producto.precio * carrito[producto.id],
    0
  )

  function cambiarCantidad(id, cambio) {
    if (procesando) return

    setPedidoRealizado(null)
    setErrorPedido('')

    setCarrito((actual) => {
      const cantidad = Math.max(
        0,
        Math.min(20, (actual[id] || 0) + cambio)
      )

      const nuevo = { ...actual }

      if (cantidad === 0) {
        delete nuevo[id]
      } else {
        nuevo[id] = cantidad
      }

      return nuevo
    })
  }

  async function finalizarPedido() {
    if (unidades === 0 || procesando) return

    setProcesando(true)
    setErrorPedido('')
    setPedidoRealizado(null)

    const productosPedido = articulos.map((producto) => ({
      id: producto.id,
      cantidad: carrito[producto.id]
    }))

    try {
      const respuesta = await fetch(
        `${API_URL}/api/pedidos`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
       body: JSON.stringify({
  productos: productosPedido,
  metodo_pago: metodoPago
})
        }
      )

      const datos = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(
          datos.error || 'No se pudo registrar el pedido'
        )
      }

      if (!Number.isInteger(datos.pedido_id)) {
        throw new Error(
          'El servidor no devolvió un número de pedido válido'
        )
      }

      if (datos.estado_pago === 'rechazado') {
        setErrorPedido(
          'El pago de prueba fue rechazado. Puedes seleccionar otro método e intentarlo nuevamente.'
        )
        return
      }

      if (datos.estado_pago !== 'aprobado') {
        throw new Error(
          'El servidor no confirmó la aprobación del pago.'
        )
      }

      setPedidoRealizado({
        id: datos.pedido_id,
        total: Number(datos.total)
      })

      setCarrito({})
      setMostrarCarrito(false)

    } catch (error) {
      console.error(
        'Error al registrar el pedido:',
        error
      )

      setErrorPedido(
        error.message ||
        'No se pudo conectar con el servidor. Inténtalo nuevamente.'
      )

    } finally {
      setProcesando(false)
    }
  }

  return (
    <section
      className="contenido tienda-maya"
      id="tienda"
    >
      <span className="numero-seccion" aria-hidden="true">04</span>
      <span className="etiqueta-seccion">Réplicas</span>
      <h2>Tienda de réplicas mayas</h2>

      <p>
        Descubre réplicas decorativas inspiradas en
        la cultura maya. Esta es una tienda de
        demostración: no se realizan pagos ni
        envíos reales.
      </p>

      <div className="tienda-acciones">
        <button
          className="tienda-boton"
          type="button"
          onClick={() =>
            setMostrarCarrito((valor) => !valor)
          }
          aria-expanded={mostrarCarrito}
          aria-controls="carrito-maya"
        >
          {mostrarCarrito
            ? 'Ocultar carrito'
            : `Ver carrito (${unidades})`}
        </button>
      </div>

      <div className="tienda-productos">
        {productos.map((producto) => (
          <article
            className="tienda-producto"
            key={producto.id}
          >
            <img
              src={producto.imagen}
              alt={producto.nombre}
              loading="lazy"
            />

            <h3>{producto.nombre}</h3>

            <p>{producto.descripcion}</p>

            <strong className="tienda-precio">
              {moneda(producto.precio)}
            </strong>

            <button
              className="tienda-boton"
              type="button"
              disabled={
                procesando ||
                (carrito[producto.id] || 0) >= 20 ||
                unidades >= 50
              }
              onClick={() =>
                cambiarCantidad(producto.id, 1)
              }
            >
              Agregar al carrito
            </button>
          </article>
        ))}
      </div>

      {mostrarCarrito && (
        <div
          className="tienda-carrito"
          id="carrito-maya"
        >
          <h3>Mi carrito</h3>

          {articulos.length === 0 ? (
            <p>Tu carrito está vacío.</p>
          ) : (
            <>
              <ul className="tienda-lista">
                {articulos.map((producto) => (
                  <li key={producto.id}>
                    <div>
                      <strong>
                        {producto.nombre}
                      </strong>

                      <span>
                        {moneda(producto.precio)}
                        {' '}por unidad
                      </span>
                    </div>

                    <div className="tienda-cantidad">
                      <button
                        type="button"
                        disabled={procesando}
                        onClick={() =>
                          cambiarCantidad(
                            producto.id,
                            -1
                          )
                        }
                        aria-label={
                          `Quitar una unidad de ${producto.nombre}`
                        }
                      >
                        −
                      </button>

                      <span
                        aria-label={
                          `Cantidad: ${carrito[producto.id]}`
                        }
                      >
                        {carrito[producto.id]}
                      </span>

                      <button
                        type="button"
                        disabled={
                          procesando ||
                          carrito[producto.id] >= 20 ||
                          unidades >= 50
                        }
                        onClick={() =>
                          cambiarCantidad(
                            producto.id,
                            1
                          )
                        }
                        aria-label={
                          `Agregar una unidad de ${producto.nombre}`
                        }
                      >
                        +
                      </button>
                    </div>

                    <strong>
                      {moneda(
                        producto.precio *
                        carrito[producto.id]
                      )}
                    </strong>
                  </li>
                ))}
              </ul>

              <p className="tienda-total">
                <strong>
                  Total: {moneda(total)}
                </strong>
              </p>

<div className="tienda-metodo-pago">
  <label htmlFor="metodo-pago">
    <strong>Método de pago de prueba:</strong>
  </label>

  <select
    id="metodo-pago"
    value={metodoPago}
    onChange={(e) => setMetodoPago(e.target.value)}
    disabled={procesando}
  >
    <option value="tarjeta_simulada">
      Tarjeta simulada (aprobado)
    </option>

    <option value="transferencia_simulada">
      Transferencia simulada (aprobado)
    </option>

    <option value="demo">
      Simular pago rechazado
    </option>
  </select>

  <p>
    Esta es una demostración académica.
    No ingreses datos bancarios reales.
  </p>
</div>

              <button
                className="tienda-boton"
                type="button"
                onClick={finalizarPedido}
                disabled={procesando}
              >
                {procesando
                  ? 'Registrando pedido...'
                  : 'Finalizar pedido de prueba'}
              </button>
            </>
          )}
        </div>
      )}

      {errorPedido && (
        <p
          className="tienda-error"
          role="alert"
          style={{ color: '#a32626', fontWeight: 'bold' }}
        >
          {errorPedido}
        </p>
      )}

      {pedidoRealizado && (
        <div
          className="tienda-confirmacion"
          role="status"
        >
          <h3>¡Pedido registrado correctamente!</h3>

          <p>
            Número de pedido:
            {' '}
            <strong>
              #{pedidoRealizado.id}
            </strong>
          </p>

          <p>
            Total:
            {' '}
            <strong>
              {moneda(pedidoRealizado.total)}
            </strong>
          </p>

          <p>
            Tu pedido fue guardado en el sistema
            del Museo Virtual Maya.
          </p>

          <p>
            Este es un pedido de demostración.
            No se realizó ningún cobro ni envío real.
          </p>
        </div>
      )}
    </section>
  )
}
