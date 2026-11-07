
import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [piezas, setPiezas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function obtenerPiezas() {
      try {
        const respuesta = await fetch(
          'http://localhost:3000/api/piezas',
          { signal: controller.signal }
        )

        if (!respuesta.ok) {
          throw new Error('No se pudieron obtener las piezas')
        }

        const datos = await respuesta.json()
        setPiezas(datos)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('No se pudo conectar con el servidor.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setCargando(false)
        }
      }
    }

    obtenerPiezas()

    return () => controller.abort()
  }, [])

  return (
    <div className="museo">
      <header className="encabezado">
        <h2>Museo Virtual Maya</h2>

        <nav>
          <a href="#inicio">Inicio</a>
          <a href="#coleccion">Colección</a>
          <a href="#experiencias">Experiencias</a>
          <a href="#tienda">Tienda</a>
        </nav>
      </header>

      <main>
        <section className="portada" id="inicio">
          <h1>Descubre el legado de la cultura maya</h1>

          <p>
            Explora la historia, el arte y las tradiciones
            de una de las civilizaciones más fascinantes
            de Mesoamérica.
          </p>

          <a className="boton" href="#coleccion">
            Explorar el museo
          </a>
        </section>

        <section className="contenido" id="coleccion">
          <h2>Nuestra colección</h2>
          <p>
            Conoce las piezas de nuestro museo virtual.
          </p>

          {cargando && <p>Cargando piezas...</p>}

          {error && <p role="alert">{error}</p>}

          {!cargando && !error && (
            <div className="galeria">
              {piezas.map((pieza) => (
                <article className="tarjeta" key={pieza.id}>
                  <div className="icono-pieza">🏺</div>
                  <h3>{pieza.nombre}</h3>
                  <p>{pieza.descripcion}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="contenido" id="experiencias">
          <h2>Experiencias interactivas</h2>
          <p>
            Próximamente podrás recorrer una sala virtual
            y explorar piezas mediante realidad aumentada.
          </p>
        </section>

        <section className="contenido" id="tienda">
          <h2>Tienda de réplicas</h2>
          <p>
            Próximamente podrás consultar nuestro catálogo
            de réplicas y realizar compras de prueba.
          </p>
        </section>
      </main>

      <footer>
        <p>© 2026 Museo Virtual Maya</p>
      </footer>
    </div>
  )
}

export default App
