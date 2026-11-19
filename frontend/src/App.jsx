

import { lazy, Suspense, useEffect, useRef, useState } from 'react'

import './App.css'



const SalaVirtual = lazy(() => import('./SalaVirtual'))
const VisorPieza3D = lazy(() => import('./VisorPieza3D'))
const RealidadAumentada = lazy(() => import('./RealidadAumentada'))
const KioscoMaya = lazy(() => import('./KioscoMaya'))

const JuegoJeroglificos = lazy(() => import('./JuegoJeroglificos'))

const CalendarioMaya = lazy(() => import('./CalendarioMaya'))

const MapaMaya = lazy(() => import('./MapaMaya'))

const CuestionarioMaya = lazy(() => import('./CuestionarioMaya'))

import TiendaMaya from './TiendaMaya'

const PanelAdmin = lazy(() => import('./PanelAdmin'))

import Portada, { CintaSitios } from './Portada'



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



const iconos = {

  jeroglificos: (

    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">

      <rect x="5" y="4" width="22" height="24" rx="3" />

      <circle cx="12" cy="12" r="2.5" />

      <path d="M18 10h5M18 14h5M9 20h14M9 24h8" />

    </svg>

  ),

  calendario: (

    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">

      <circle cx="16" cy="16" r="11" />

      <circle cx="16" cy="16" r="4" />

      <path d="M16 5v4M16 23v4M5 16h4M23 16h4M8.2 8.2l2.8 2.8M21 21l2.8 2.8M23.8 8.2L21 11M11 21l-2.8 2.8" />

    </svg>

  ),

  mapa: (

    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">

      <path d="M16 28s8-7.2 8-14a8 8 0 1 0-16 0c0 6.8 8 14 8 14z" />

      <circle cx="16" cy="14" r="3" />

    </svg>

  ),

  cuestionario: (

    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">

      <path d="M16 4l3.2 7 7.8.9-5.8 5.3 1.6 7.6L16 20.9 9.2 24.8l1.6-7.6L5 11.9 12.8 11z" />

    </svg>

  )

}



function App() {

  // Detectar si estamos en la página administrativa

  const esAdministrador =

    window.location.pathname.replace(/\/+$/, '') === '/admin'



  const [piezas, setPiezas] = useState([])

  const [cargando, setCargando] = useState(true)

  const [error, setError] = useState('')

  const [experienciaActiva, setExperienciaActiva] = useState(null)



  const [categoriaSeleccionada, setCategoriaSeleccionada] =

    useState('Todas')



  const [piezaSeleccionada, setPiezaSeleccionada] =

    useState(null)
  const [mostrarVisor3D, setMostrarVisor3D] = useState(false)

  const [estadoAudio, setEstadoAudio] = useState('detenido')
  const vozRef = useRef(null)
  const sesionAudioRef = useRef(0)
  const audioguiaRef = useRef(null)

  function detenerAudioguia() {
    sesionAudioRef.current += 1
    audioguiaRef.current = null
    vozRef.current = null
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setEstadoAudio('detenido')
  }

  function cerrarDetalles() {
    detenerAudioguia()
    setMostrarVisor3D(false)
    setPiezaSeleccionada(null)
  }

  // Reproduce una frase a la vez. Al pausar se guarda el avance y se
  // cancela la voz; al continuar se reconstruye la locución pendiente.
  // Esto evita depender de resume(), que puede fallar entre fragmentos.
  function leerFragmentoAudioguia() {
    const guia = audioguiaRef.current
    if (!guia || guia.pausada || !('speechSynthesis' in window)) return

    if (guia.indice >= guia.fragmentos.length) {
      audioguiaRef.current = null
      vozRef.current = null
      setEstadoAudio('detenido')
      return
    }

    const texto = guia.fragmentos[guia.indice]
    const inicio = guia.offset
    const restante = texto.slice(inicio).trimStart()
    if (!restante) {
      guia.indice += 1
      guia.offset = 0
      leerFragmentoAudioguia()
      return
    }

    // Ajustar el índice si trimStart eliminó espacios iniciales.
    const base = inicio + (texto.slice(inicio).length - texto.slice(inicio).trimStart().length)
    const sesion = sesionAudioRef.current
    const locucion = new SpeechSynthesisUtterance(restante)
    locucion.lang = 'es-MX'
    locucion.rate = 0.9
    locucion.volume = 1
    locucion.onboundary = (evento) => {
      if (sesionAudioRef.current !== sesion || audioguiaRef.current !== guia) return
      if (typeof evento.charIndex === 'number') {
        guia.offset = Math.max(guia.offset, base + evento.charIndex)
      }
    }
    locucion.onend = () => {
      if (sesionAudioRef.current !== sesion || audioguiaRef.current !== guia) return
      guia.indice += 1
      guia.offset = 0
      vozRef.current = null
      leerFragmentoAudioguia()
    }
    locucion.onerror = (evento) => {
      if (sesionAudioRef.current !== sesion || audioguiaRef.current !== guia) return
      console.error('Error en la audioguía:', evento.error)
      detenerAudioguia()
    }
    vozRef.current = locucion
    window.speechSynthesis.speak(locucion)
  }

  function reproducirAudioguia(pieza) {
    if (!('speechSynthesis' in window)) {
      window.alert('Este navegador no admite lectura de voz.')
      return
    }

    detenerAudioguia()
    const datos = informacionPiezas[pieza.id]
    const partes = [
      `Bienvenido al Museo Virtual Maya. Estás explorando ${pieza.nombre}.`,
      datos?.descripcion || pieza.descripcion,
      datos?.materiales ? `Materiales: ${datos.materiales}` : '',
      datos?.ubicacion ? `Regiones y sitios arqueológicos: ${datos.ubicacion}` : '',
      datos?.importancia ? `Importancia cultural: ${datos.importancia}` : ''
    ].filter(Boolean)

    const fragmentos = partes.flatMap((parte) => {
      const frases = parte.match(/[^.!?]+[.!?]*/g) || [parte]
      return frases.flatMap((frase) => {
        const palabras = frase.trim().split(/\s+/)
        const trozos = []
        let actual = ''
        for (const palabra of palabras) {
          if (actual && actual.length + palabra.length + 1 > 150) {
            trozos.push(actual)
            actual = palabra
          } else {
            actual = actual ? `${actual} ${palabra}` : palabra
          }
        }
        if (actual) trozos.push(actual)
        return trozos
      })
    })

    audioguiaRef.current = { fragmentos, indice: 0, offset: 0, pausada: false }
    setEstadoAudio('reproduciendo')
    leerFragmentoAudioguia()
  }

  function pausarOContinuarAudioguia() {
    const guia = audioguiaRef.current
    if (!guia || !('speechSynthesis' in window)) return

    if (guia.pausada) {
      guia.pausada = false
      setEstadoAudio('reproduciendo')
      leerFragmentoAudioguia()
    } else {
      guia.pausada = true
      // Invalidar los eventos pendientes de la locución cancelada.
      sesionAudioRef.current += 1
      vozRef.current = null
      window.speechSynthesis.cancel()
      setEstadoAudio('pausado')
    }
  }

  useEffect(() => {
    return () => {
      sesionAudioRef.current += 1
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [])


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



  // Obtener piezas desde MySQL mediante la API

  useEffect(() => {

    if (esAdministrador) return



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

  }, [esAdministrador])



  // Cerrar detalles con Escape

  useEffect(() => {

    if (!piezaSeleccionada) return



    function cerrarConEscape(evento) {

      if (evento.key === 'Escape') {

        cerrarDetalles()

      }

    }



    document.addEventListener('keydown', cerrarConEscape)



    return () => {

      document.removeEventListener('keydown', cerrarConEscape)

    }

  }, [piezaSeleccionada])



  // Encabezado que cambia al desplazarse

  const [desplazado, setDesplazado] = useState(false)



  useEffect(() => {

    function alDesplazar() {

      setDesplazado(window.scrollY > 40)

    }



    alDesplazar()

    window.addEventListener('scroll', alDesplazar, { passive: true })



    return () => window.removeEventListener('scroll', alDesplazar)

  }, [])



  // Animaciones de aparición al hacer scroll + luz que sigue al mouse

  useEffect(() => {

    if (esAdministrador) return



    const raiz = document.querySelector('.museo')

    if (!raiz) return



    const reducir = window.matchMedia(

      '(prefers-reduced-motion: reduce)'

    ).matches



    function alMover(evento) {

      const tarjeta = evento.target.closest?.(

        '.tarjeta, .tienda-producto'

      )

      if (!tarjeta) return

      const caja = tarjeta.getBoundingClientRect()

      tarjeta.style.setProperty('--mx', `${evento.clientX - caja.left}px`)

      tarjeta.style.setProperty('--my', `${evento.clientY - caja.top}px`)

    }



    raiz.addEventListener('pointermove', alMover)



    if (reducir || !('IntersectionObserver' in window)) {

      return () => raiz.removeEventListener('pointermove', alMover)

    }



    raiz.classList.add('js-reveal')



    const observador = new IntersectionObserver(

      (entradas) => {

        entradas.forEach((entrada) => {

          if (!entrada.isIntersecting) return

          const el = entrada.target

          el.classList.add('visible')

          observador.unobserve(el)

          // Libera la transformación para que el hover funcione

          setTimeout(() => {

            el.classList.remove('revelar', 'visible')

          }, 1400)

        })

      },

      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }

    )



    const selector = [

      '.contenido > .etiqueta-seccion',

      '.contenido > h2',

      '.contenido > p',

      '.filtros-catalogo',

      '.galeria .tarjeta',

      '.menu-experiencias .tarjeta',

      '.tienda-producto',

      '.tienda-acciones',

      '.sala-encabezado',

      '.sala-instrucciones',

      '.sala-barra',

      '.sala-contenedor-3d'

    ].join(',')



    document.querySelectorAll(selector).forEach((el) => {

      // Si el efecto se reinicia, vuelve a observar lo que sigue oculto

      if (el.dataset.rv) {

        if (

          el.classList.contains('revelar') &&

          !el.classList.contains('visible')

        ) {

          observador.observe(el)

        }

        return

      }



      el.dataset.rv = '1'

      const hermanos = el.parentElement

        ? [...el.parentElement.children].filter((h) =>

            h.matches('.tarjeta, .tienda-producto')

          )

        : []

      const orden = hermanos.indexOf(el)

      el.style.setProperty('--d', `${Math.max(orden, 0) * 0.12}s`)

      el.classList.add('revelar')

      observador.observe(el)

    })



    return () => {

      raiz.removeEventListener('pointermove', alMover)

      observador.disconnect()

      raiz.classList.remove('js-reveal')

    }

  }, [esAdministrador, cargando, piezas.length, experienciaActiva])



  const detalle = piezaSeleccionada

    ? informacionPiezas[piezaSeleccionada.id]

    : null



  // PÁGINA INDEPENDIENTE DE ADMINISTRACIÓN

  if (esAdministrador) {

    return (

      <div className="museo">



        <header className="encabezado desplazado">

          <h2>Museo Virtual Maya</h2>



          <nav>

            <a href="/">Volver al museo</a>

          </nav>

        </header>



        <main>

          <Suspense fallback={<p>Cargando panel de administración...</p>}>

  <PanelAdmin />

</Suspense> 

        </main>



        <footer>

          <p>© 2026 Museo Virtual Maya</p>

        </footer>



      </div>

    )

  }



  // PÁGINA PÚBLICA DEL MUSEO

  return (

    <div className="museo">



      {/* ENCABEZADO */}

      <header

        className={

          desplazado

            ? 'encabezado desplazado'

            : 'encabezado'

        }

      >

        <h2>Museo Virtual Maya</h2>



        <nav aria-label="Navegación principal">

          <a href="#inicio">Inicio</a>

          <a href="#coleccion">Colección</a>

          <a href="#sala-virtual">Sala virtual</a>

          <a href="#experiencias">Experiencias</a>
          <a href="#realidad-aumentada">Realidad aumentada</a>

          <a href="#tienda">Tienda</a>

        </nav>

      </header>



      <main>



        {/* PORTADA */}

        <Portada />

        <CintaSitios />



        {/* CATÁLOGO */}

        <section className="contenido" id="coleccion">

          <span className="numero-seccion" aria-hidden="true">01</span>

          <span className="etiqueta-seccion">Catálogo</span>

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

              {piezasFiltradas.map((pieza, posicion) => {

                const informacion = informacionPiezas[pieza.id]



                return (

                  <article

                    className="tarjeta tarjeta-pieza"

                    key={pieza.id}

                  >

                    <span

                      className="tarjeta-indice"

                      aria-hidden="true"

                    >

                      {String(posicion + 1).padStart(2, '0')}

                    </span>

                    <div className="arco">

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

                    </div>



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

                      onClick={() => {
                        setMostrarVisor3D(false)
                        setPiezaSeleccionada(pieza)
                      }}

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



        {/* SALA VIRTUAL INTERACTIVA 3D */}

<Suspense fallback={<p className="ancho">Cargando sala virtual 3D...</p>}>

  <SalaVirtual />

</Suspense>



        {/* EXPERIENCIAS INTERACTIVAS */}

        <section className="contenido" id="experiencias">

          <span className="numero-seccion" aria-hidden="true">03</span>

          <span className="etiqueta-seccion">Aprende jugando</span>

          <h2>Experiencias interactivas</h2>



          <p>

            Selecciona una actividad para explorar la cultura maya.

            La sala virtual 3D sigue disponible en su sección independiente.

          </p>



          {experienciaActiva === null ? (

            <div className="menu-experiencias">

              {[

                {

                  id: 'jeroglificos',

                                    titulo: 'Descifra los jeroglíficos',

                  descripcion: 'Aprende a reconocer símbolos de la cultura maya.'

                },

                {

                  id: 'calendario',

                                    titulo: 'Calendario maya',

                  descripcion: 'Explora los ciclos calendáricos mayas.'

                },

                {

                  id: 'mapa',

                                    titulo: 'Explora el mundo maya',

                  descripcion: 'Descubre sitios y regiones de la civilización maya.'

                },

                {

                  id: 'cuestionario',

                                    titulo: 'Cuestionario maya',

                  descripcion: 'Pon a prueba tus conocimientos.'

                }

              ].map((actividad) => (

                <article

                  className="tarjeta tarjeta-experiencia"

                  key={actividad.id}

                >

                  <span

                    className="experiencia-icono"

                    aria-hidden="true"

                  >

                    {iconos[actividad.id]}

                  </span>



                  <h3>{actividad.titulo}</h3>



                  <p>{actividad.descripcion}</p>



                  <button

                    type="button"

                    className="boton-detalles"

                    onClick={() =>

                      setExperienciaActiva(actividad.id)

                    }

                  >

                    Abrir actividad

                  </button>

                </article>

              ))}

            </div>

          ) : (

            <div className="experiencia-abierta">

              <button

                type="button"

                className="boton-volver-experiencias"

                onClick={() =>

                  setExperienciaActiva(null)

                }

              >

                ← Volver a experiencias

              </button>



            <Suspense

  fallback={

    <p className="ancho">

      Cargando experiencia interactiva...

    </p>

  }

>

  {experienciaActiva === 'jeroglificos' && (

    <JuegoJeroglificos />

  )}



  {experienciaActiva === 'calendario' && (

    <CalendarioMaya />

  )}



  {experienciaActiva === 'mapa' && (

    <MapaMaya />

  )}



  {experienciaActiva === 'cuestionario' && (

    <CuestionarioMaya />

  )}

</Suspense>



            </div>

          )}

        </section>



        {/* REALIDAD AUMENTADA — SECCIÓN INDEPENDIENTE */}
        <section className="contenido" id="realidad-aumentada">
          <span className="numero-seccion" aria-hidden="true">04</span>
          <span className="etiqueta-seccion">Exploración inmersiva</span>
          <Suspense fallback={<p>Cargando realidad aumentada...</p>}>
            <RealidadAumentada />
          </Suspense>
        </section>

        {/* TIENDA DE RÉPLICAS */}

        <TiendaMaya />

{/* KIOSCO INTERACTIVO MAYA */}
<section className="contenido" id="kiosco-maya">
  <Suspense fallback={<p>Cargando kiosco interactivo...</p>}>
    <KioscoMaya
  piezas={piezas}
  onAbrirExperiencia={(id) => {
    setExperienciaActiva(id)

    requestAnimationFrame(() => {
      document
        .getElementById('experiencias')
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        })
    })
  }}
/>
  </Suspense>
</section>



      </main>



      {/* PIE DE PÁGINA */}

      <footer>

        <div className="footer-contenido">

          <span className="footer-marca">Museo Virtual Maya</span>



          <nav aria-label="Pie de página">

            <a href="#inicio">Inicio</a>

            <a href="#coleccion">Colección</a>

            <a href="#sala-virtual">Sala virtual</a>

            <a href="#experiencias">Experiencias</a>
          <a href="#realidad-aumentada">Realidad aumentada</a>

            <a href="#tienda">Tienda</a>

          </nav>



          <p>© 2026 Museo Virtual Maya · Patrimonio y cultura de Mesoamérica</p>

        </div>

      </footer>



      {/* VENTANA DE DETALLES */}

      {piezaSeleccionada && (

        <div

          className="modal-fondo"

          onClick={() =>

            cerrarDetalles()

          }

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

                cerrarDetalles()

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



            <section aria-label="Exploración tridimensional" style={{ margin: '24px 0', padding: '18px', border: '1px solid var(--linea)', borderRadius: '12px' }}>
              <h3>Explorar pieza en 3D</h3>
              <p>Observa una representación tridimensional de esta pieza desde distintos ángulos.</p>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <button
                  className="boton-detalles"
                  type="button"
                  aria-expanded={mostrarVisor3D}
                  onClick={() => setMostrarVisor3D((anterior) => !anterior)}
                >
                  {mostrarVisor3D ? 'Cerrar visor 3D' : 'Explorar pieza en 3D'}
                </button>
              </div>
              {mostrarVisor3D && (
                <Suspense fallback={<p>Cargando modelo 3D...</p>}>
                  <VisorPieza3D piezaId={piezaSeleccionada.id} />
                </Suspense>
              )}
            </section>

            <section aria-label="Audioguía de la pieza" style={{ margin: '24px 0', padding: '18px', border: '1px solid var(--linea)', borderRadius: '12px' }}>
              <h3>Audioguía</h3>
              <p>Escucha la explicación cultural de esta pieza.</p>
              <div
  style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap'
  }}
>
                <button className="boton-detalles" type="button" onClick={() => reproducirAudioguia(piezaSeleccionada)}>▶ Escuchar</button>
                <button className="boton-detalles" type="button" onClick={pausarOContinuarAudioguia} disabled={estadoAudio === 'detenido'}>
                  {estadoAudio === 'pausado' ? '▶ Continuar' : '⏸ Pausar'}
                </button>
                <button className="boton-detalles" type="button" onClick={detenerAudioguia} disabled={estadoAudio === 'detenido'}>■ Detener</button>
              </div>
              <p role="status" aria-live="polite" style={{ marginTop: '10px' }}>
                {estadoAudio === 'reproduciendo' ? 'Reproduciendo audioguía' : estadoAudio === 'pausado' ? 'Audioguía en pausa' : 'Audioguía lista'}
              </p>
            </section>

            <button

              className="boton-detalles"

              type="button"

              onClick={() =>

                cerrarDetalles()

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
