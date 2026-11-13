
import { useEffect, useState } from 'react'
import './App.css'

const API_URL = import.meta.env.PROD
  ? ''
  : (import.meta.env.VITE_API_URL || '')

const imagenes = {
  1: '/imagenes/piezas/mascara-maya.jpg',
  2: '/imagenes/piezas/estela-maya.jpg',
  3: '/imagenes/piezas/vasija-maya.jpg'
}

// Información educativa general de las piezas mayas
const informacionPiezas = {
  1: {
    breve:
      'Las máscaras mayas eran objetos artísticos y simbólicos utilizados en ceremonias y contextos funerarios.',

    descripcion:
      'Las máscaras ocuparon un lugar importante en diversas tradiciones de la civilización maya. Algunas se utilizaban como parte de los ajuares funerarios de gobernantes y personajes de alto rango. Podían representar rostros humanos, seres sobrenaturales o símbolos religiosos.',

    materiales:
      'Jade, piedra, concha, estuco y otros materiales, según el tipo de máscara.',

    ubicacion:
      'Se han encontrado ejemplos en diferentes sitios arqueológicos del área maya, como Palenque, en Chiapas, México.',

    importancia:
      'Algunas máscaras funerarias estaban relacionadas con las creencias mayas sobre la muerte, la transformación y la continuidad de la existencia.'
  },

  2: {
    breve:
      'Las estelas mayas son monumentos de piedra tallada que registraban acontecimientos históricos y políticos.',

    descripcion:
      'Las estelas eran monumentos verticales, generalmente elaborados en piedra, que podían presentar imágenes de gobernantes, fechas e inscripciones jeroglíficas. Muchas conmemoraban acontecimientos importantes, como ascensiones al poder, ceremonias y victorias.',

    materiales:
      'Principalmente piedra caliza y otras piedras disponibles en cada región.',

    ubicacion:
      'Se encuentran en sitios arqueológicos como Tikal, Copán, Quiriguá y Calakmul.',

    importancia:
      'Son fuentes fundamentales para comprender la escritura, la cronología, la organización política y la historia de las antiguas ciudades mayas.'
  },

  3: {
    breve:
      'Las vasijas mayas eran recipientes de cerámica utilizados en actividades cotidianas, ceremoniales y funerarias.',

    descripcion:
      'Los antiguos mayas elaboraban vasijas de distintas formas y tamaños. Algunas servían para almacenar, preparar o consumir alimentos y bebidas, mientras que otras tenían funciones ceremoniales. Las piezas decoradas podían incluir escenas de la vida cortesana, animales, personajes y textos jeroglíficos.',

    materiales:
      'Arcilla modelada, cocida y, en ocasiones, decorada con pigmentos minerales.',

    ubicacion:
      'Se han encontrado vasijas en numerosos asentamientos mayas de México, Guatemala, Belice y otras regiones de Mesoamérica.',

    importancia:
      'Permiten conocer aspectos de la alimentación, las prácticas religiosas, el comercio y las expresiones artísticas de la civilización maya.'
  }
}

function App() {
  const [piezas, setPiezas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [categoriaSeleccionada, setCategoriaSeleccionada] =
    useState('Todas')
  const [piezaSeleccionada, setPiezaSeleccionada] =
    useState(null)

  const categorias = [
    'Todas',
    ...new Set(
      piezas.map((pieza) => pieza.categoria).filter(Boolean)
    )
  ]

  const piezasFiltradas =
    categoriaSeleccionada === 'Todas'
      ? piezas
      : piezas.filter(
          (pieza) => pieza.categoria === categoriaSeleccionada
        )

  useEffect(() => {
    const controller = new AbortController()

    async function obtenerPiezas() {
      try {
        const respuesta = await fetch(
          `${API_URL}/api/piezas`,
          { signal: controller.signal }
        )

        if (!respuesta.ok) {
          throw new Error('No se pudieron obtener las piezas')
        }

        const datos = await respuesta.json()

        if (!Array.isArray(datos)) {
          throw new Error('La API no devolvió una lista de piezas')
        }

        setPiezas(datos)
        setError('')
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error al obtener piezas:', err)
          setError('No se pudo cargar el catálogo del museo.')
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

  // Cerrar detalles con Escape
  useEffect(() => {
    if (!piezaSeleccionada) return

    function cerrarConEscape(evento) {
      if (evento.key === 'Escape') {
        setPiezaSeleccionada(null)
      }
    }

    document.addEventListener('keydown', cerrarConEscape)

    return () => {
      document.removeEventListener('keydown', cerrarConEscape)
    }
  }, [piezaSeleccionada])

  const detalle = piezaSeleccionada
    ? informacionPiezas[piezaSeleccionada.id]
    : null

  return (
    <div className="museo">

      {/* ENCABEZADO */}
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

        {/* PORTADA */}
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

        {/* CATÁLOGO */}
        <section className="contenido" id="coleccion">
          <h2>Nuestra colección</h2>

          <p>
            Conoce las piezas de nuestro museo virtual.
          </p>

          {/* FILTROS */}
          {!cargando && !error && piezas.length > 0 && (
            <div className="filtros-catalogo">
              {categorias.map((categoria) => (
                <button
                  key={categoria}
                  type="button"
                  className={
                    categoriaSeleccionada === categoria
                      ? 'filtro activo'
                      : 'filtro'
                  }
                  aria-pressed={
                    categoriaSeleccionada === categoria
                  }
                  onClick={() =>
                    setCategoriaSeleccionada(categoria)
                  }
                >
                  {categoria === 'Todas'
                    ? 'Todas las piezas'
                    : categoria}
                </button>
              ))}
            </div>
          )}

          {cargando && <p>Cargando piezas...</p>}

          {error && <p role="alert">{error}</p>}

          {!cargando && !error && piezas.length === 0 && (
            <p>No hay piezas disponibles en el catálogo.</p>
          )}

          {/* TARJETAS */}
          {!cargando && !error && piezasFiltradas.length > 0 && (
            <div className="galeria">
              {piezasFiltradas.map((pieza) => {
                const informacion = informacionPiezas[pieza.id]

                return (
                  <article className="tarjeta" key={pieza.id}>
                    <img
                      className="imagen-pieza"
                      src={
                        pieza.imagen_url ||
                        imagenes[pieza.id]
                      }
                      alt={pieza.nombre}
                      loading="lazy"
                      onError={(evento) => {
                        evento.currentTarget.style.display = 'none'
                      }}
                    />

                    <h3>{pieza.nombre}</h3>

                    <p>
                      {informacion?.breve ||
                        pieza.descripcion}
                    </p>

                    <p>
                      <strong>Categoría:</strong>{' '}
                      {pieza.categoria}
                    </p>

                    <button
                      className="boton-detalles"
                      type="button"
                      onClick={() =>
                        setPiezaSeleccionada(pieza)
                      }
                    >
                      Ver detalles
                    </button>
                  </article>
                )
              })}
            </div>
          )}

          {!cargando &&
            !error &&
            piezas.length > 0 &&
            piezasFiltradas.length === 0 && (
              <p>No hay piezas en esta categoría.</p>
            )}
        </section>

        {/* EXPERIENCIAS */}
        <section className="contenido" id="experiencias">
          <h2>Experiencias interactivas</h2>

          <p>
            Próximamente podrás recorrer una sala virtual
            y explorar piezas mediante realidad aumentada.
          </p>
        </section>

        {/* TIENDA */}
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

      {/* VENTANA DE DETALLES */}
      {piezaSeleccionada && (
        <div
          className="modal-fondo"
          onClick={() => setPiezaSeleccionada(null)}
        >
          <div
            className="modal-contenido"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-detalle"
            onClick={(evento) =>
              evento.stopPropagation()
            }
          >
            <button
              className="modal-cerrar"
              type="button"
              aria-label="Cerrar detalles"
              onClick={() =>
                setPiezaSeleccionada(null)
              }
            >
              ×
            </button>

            <img
              className="modal-imagen"
              src={
                piezaSeleccionada.imagen_url ||
                imagenes[piezaSeleccionada.id]
              }
              alt={piezaSeleccionada.nombre}
            />

            <h2 id="titulo-detalle">
              {piezaSeleccionada.nombre}
            </h2>

            <p>
              <strong>Categoría:</strong>{' '}
              {piezaSeleccionada.categoria}
            </p>

            <h3>Descripción general</h3>
            <p>
              {detalle?.descripcion ||
                piezaSeleccionada.descripcion}
            </p>

            {detalle && (
              <>
                <h3>Materiales</h3>
                <p>{detalle.materiales}</p>

                <h3>Regiones y sitios arqueológicos</h3>
                <p>{detalle.ubicacion}</p>

                <h3>Importancia cultural</h3>
                <p>{detalle.importancia}</p>
              </>
            )}

            <button
              className="boton-detalles"
              type="button"
              onClick={() =>
                setPiezaSeleccionada(null)
              }
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
