
import { useState } from 'react'
import './PanelAdmin.css'

const API_URL = import.meta.env.PROD
  ? ''
  : (import.meta.env.VITE_API_URL || '')

const moneda = (valor) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  }).format(Number(valor) || 0)

const fecha = (valor) => {
  if (!valor) return 'Sin fecha'

  const fechaPedido = new Date(valor)

  return Number.isNaN(fechaPedido.getTime())
    ? 'Fecha no disponible'
    : fechaPedido.toLocaleString('es-MX')
}

export default function PanelAdmin() {
  const [usuario, setUsuario] = useState('admin')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState('')
  const [resumen, setResumen] = useState(null)
  const [pedidos, setPedidos] = useState([])
  const [detalle, setDetalle] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  async function consultar(ruta, tokenAcceso) {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      headers: {
        Authorization: `Bearer ${tokenAcceso}`
      }
    })

    const datos = await respuesta.json()

    if (!respuesta.ok) {
      throw new Error(
        datos.error || 'No se pudo consultar la información'
      )
    }

    return datos
  }

  async function iniciarSesion(evento) {
    evento.preventDefault()
    if (cargando) return

    setCargando(true)
    setError('')

    try {
      const respuesta = await fetch(
        `${API_URL}/api/admin/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            usuario,
            password
          })
        }
      )

      const datos = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(
          datos.error || 'No se pudo iniciar sesión'
        )
      }

      if (!datos.token) {
        throw new Error('No se recibió un token de acceso')
      }

      const [datosResumen, datosPedidos] = await Promise.all([
        consultar('/api/admin/resumen', datos.token),
        consultar('/api/admin/pedidos', datos.token)
      ])

      setResumen(datosResumen)
      setPedidos(datosPedidos)
      setDetalle(null)
      setToken(datos.token)
      setPassword('')
    } catch (err) {
      setError(err.message || 'Error de conexión')
    } finally {
      setCargando(false)
    }
  }

  async function actualizarPedidos() {
    if (cargando || !token) return

    setCargando(true)
    setError('')

    try {
      const [datosResumen, datosPedidos] = await Promise.all([
        consultar('/api/admin/resumen', token),
        consultar('/api/admin/pedidos', token)
      ])

      setResumen(datosResumen)
      setPedidos(datosPedidos)
      setDetalle(null)
    } catch (err) {
      setError(err.message || 'No se pudo actualizar')

      if (/sesión inválida|expirada/i.test(err.message)) {
        cerrarSesion()
        setError('La sesión expiró. Inicia sesión nuevamente.')
      }
    } finally {
      setCargando(false)
    }
  }

  async function verDetalle(id) {
    if (cargando || !token) return

    setCargando(true)
    setError('')

    try {
      const datos = await consultar(
        `/api/admin/pedidos/${id}`,
        token
      )

      setDetalle(datos)
    } catch (err) {
      setError(err.message || 'No se pudo consultar el pedido')
    } finally {
      setCargando(false)
    }
  }

  function cerrarSesion() {
    setToken('')
    setResumen(null)
    setPedidos([])
    setDetalle(null)
    setPassword('')
    setError('')
  }

  return (
    <section className="contenido panel-admin" id="administracion">
      <h2>Panel de administración</h2>

      <p>
        Gestión de pedidos de demostración del Museo Virtual Maya.
        Acceso exclusivo para administradores.
      </p>

      {!token ? (
        <form
          className="admin-login"
          onSubmit={iniciarSesion}
        >
          <h3>Iniciar sesión</h3>

          <label htmlFor="admin-usuario">
            Usuario
          </label>

          <input
            id="admin-usuario"
            type="text"
            autoComplete="username"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            required
          />

          <label htmlFor="admin-password">
            Contraseña
          </label>

          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={cargando}
          >
            {cargando ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
        </form>
      ) : (
        <div className="admin-contenido">
          <div className="admin-acciones">
            <button
              type="button"
              onClick={actualizarPedidos}
              disabled={cargando}
            >
              Actualizar pedidos
            </button>

            <button
              type="button"
              onClick={cerrarSesion}
            >
              Cerrar sesión
            </button>
          </div>

          <div className="admin-estadisticas">
            <article className="admin-tarjeta">
              <h3>Pedidos registrados</h3>
              <strong>
                {resumen?.total_pedidos ?? 0}
              </strong>
            </article>

            <article className="admin-tarjeta">
              <h3>Ventas simuladas</h3>
              <strong>
                {moneda(resumen?.ventas_simuladas)}
              </strong>
            </article>
          </div>

          <div className="admin-tabla-contenedor">
            <h3>Pedidos recientes</h3>

            {pedidos.length === 0 ? (
              <p>No hay pedidos registrados.</p>
            ) : (
              <table className="admin-tabla">
                <thead>
                  <tr>
                    <th>Pedido</th>
                    <th>Fecha</th>
                    <th>Total</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>

                <tbody>
                  {pedidos.map((pedido) => (
                    <tr key={pedido.id}>
                      <td>#{pedido.id}</td>
                      <td>{fecha(pedido.fecha_pedido)}</td>
                      <td>{moneda(pedido.total)}</td>
                      <td>{pedido.estado}</td>
                      <td>
                        <button
                          type="button"
                          disabled={cargando}
                          onClick={() => verDetalle(pedido.id)}
                        >
                          Ver detalle
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {detalle && (
            <div className="admin-detalle">
              <h3>
                Detalle del pedido #{detalle.pedido.id}
              </h3>

              <p>
                <strong>Estado:</strong>{' '}
                {detalle.pedido.estado}
              </p>

              <p>
                <strong>Total:</strong>{' '}
                {moneda(detalle.pedido.total)}
              </p>

              <div className="admin-tabla-contenedor">
                <table className="admin-tabla">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Cantidad</th>
                      <th>Precio</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>

                  <tbody>
                    {detalle.productos.map((producto, index) => (
                      <tr key={index}>
                        <td>{producto.nombre_producto}</td>
                        <td>{producto.cantidad}</td>
                        <td>{moneda(producto.precio_unitario)}</td>
                        <td>{moneda(producto.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button
                type="button"
                onClick={() => setDetalle(null)}
              >
                Cerrar detalle
              </button>
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}
