import { useEffect, useMemo, useRef, useState } from 'react'
import 'aframe'
import './SalaVirtual.css'

// PIEZAS DEL MUSEO
const piezasSala = [
  {
    id: 1,
    nombre: 'Máscara maya',
    categoria: 'Escultura',
    imagen: '/imagenes/piezas/mascara-maya.jpg',
    descripcion:
      'Las máscaras mayas eran objetos artísticos y simbólicos utilizados en ceremonias y contextos funerarios.',
    materiales:
      'Jade, piedra, concha y estuco, dependiendo de la pieza.',
    importancia:
      'Algunas máscaras se relacionaban con las creencias sobre la muerte y la transformación.',
    x: -4,
    z: -6
  },
  {
    id: 2,
    nombre: 'Estela maya',
    categoria: 'Arquitectura',
    imagen: '/imagenes/piezas/estela-maya.jpg',
    descripcion:
      'Las estelas mayas eran monumentos de piedra tallada que registraban acontecimientos históricos y políticos.',
    materiales:
      'Principalmente piedra caliza y otras piedras regionales.',
    importancia:
      'Ayudan a comprender la escritura jeroglífica y la historia de los gobernantes mayas.',
    x: 0,
    z: -8
  },
  {
    id: 3,
    nombre: 'Vasija maya',
    categoria: 'Cerámica',
    imagen: '/imagenes/piezas/vasija-maya.jpg',
    descripcion:
      'Las vasijas mayas eran recipientes utilizados en actividades cotidianas, ceremoniales y funerarias.',
    materiales:
      'Arcilla cocida, en ocasiones decorada con pigmentos.',
    importancia:
      'Permiten conocer aspectos de la alimentación, las ceremonias y el arte maya.',
    x: 4,
    z: -6
  }
]

const POSICION_INICIAL = {
  x: 0,
  y: 0,
  z: 4
}

// ─────────────────────────────────────────────
// TEXTURAS PROCEDURALES (sin archivos externos)
// ─────────────────────────────────────────────

// Generador pseudoaleatorio con semilla: mismo resultado siempre
function generador(semilla) {
  let a = semilla
  return function () {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function crearTextura(tamano, dibujar) {
  if (typeof document === 'undefined') return ''

  const canvas = document.createElement('canvas')
  canvas.width = tamano
  canvas.height = tamano

  const ctx = canvas.getContext('2d')
  dibujar(ctx, tamano)

  return canvas.toDataURL('image/jpeg', 0.9)
}

function granoDePiedra(ctx, n, azar, cantidad) {
  for (let k = 0; k < cantidad; k++) {
    ctx.fillStyle =
      azar() > 0.5
        ? `rgba(255, 238, 205, ${azar() * 0.07})`
        : `rgba(0, 0, 0, ${azar() * 0.13})`

    ctx.fillRect(
      azar() * n,
      azar() * n,
      1 + azar() * 2.8,
      1 + azar() * 2.8
    )
  }
}

function rectRedondeado(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function rombo(ctx, x, y, r) {
  ctx.beginPath()
  ctx.moveTo(x, y - r)
  ctx.lineTo(x + r, y)
  ctx.lineTo(x, y + r)
  ctx.lineTo(x - r, y)
  ctx.closePath()
}

// Losas de piedra con rombos dorados en las uniones
function dibujarPiso(ctx, n) {
  const azar = generador(7)
  const mitad = n / 2

  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      ctx.fillStyle = `hsl(165, 11%, ${24 + azar() * 8}%)`
      ctx.fillRect(i * mitad, j * mitad, mitad, mitad)
    }
  }

  granoDePiedra(ctx, n, azar, 10000)

  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      ctx.strokeStyle = 'rgba(14, 9, 4, 0.9)'
      ctx.lineWidth = 5
      ctx.strokeRect(i * mitad + 2.5, j * mitad + 2.5, mitad - 5, mitad - 5)

      ctx.strokeStyle = 'rgba(255, 232, 190, 0.1)'
      ctx.lineWidth = 2
      ctx.strokeRect(i * mitad + 6, j * mitad + 6, mitad - 12, mitad - 12)
    }
  }

  // Incrustaciones en las esquinas (con repetición sin costuras)
  const puntos = [0, mitad, n]
  puntos.forEach((x) =>
    puntos.forEach((y) => {
      rombo(ctx, x, y, 13)
      ctx.fillStyle = '#0c1311'
      ctx.fill()
      rombo(ctx, x, y, 8)
      ctx.fillStyle = '#d6ae5e'
      ctx.fill()
    })
  )
}

// Bloques de caliza en hileras desfasadas (sin costuras)
function dibujarMuro(ctx, n) {
  const azar = generador(21)
  const filas = 4
  const alto = n / filas
  const ancho = n / 2

  const colores = Array.from({ length: filas }, () =>
    [0, 1].map(
      () =>
        `hsl(${160 + azar() * 8}, ${9 + azar() * 6}%, ${34 + azar() * 10}%)`
    )
  )

  for (let f = 0; f < filas; f++) {
    const desfase = f % 2 ? ancho / 2 : 0

    for (let c = 0; c < 2; c++) {
      const x = c * ancho + desfase
      ctx.fillStyle = colores[f][c]
      ctx.fillRect(x, f * alto, ancho, alto)
      ctx.fillRect(x - n, f * alto, ancho, alto)
    }
  }

  granoDePiedra(ctx, n, azar, 13000)

  ctx.fillStyle = 'rgba(8, 16, 13, 0.88)'

  for (let f = 0; f <= filas; f++) {
    ctx.fillRect(0, f * alto - 2, n, 4)
  }

  for (let f = 0; f < filas; f++) {
    const desfase = f % 2 ? ancho / 2 : 0

    for (let c = 0; c < 2; c++) {
      const x = c * ancho + desfase
      ctx.fillRect(x - 2, f * alto, 4, alto)
      ctx.fillRect(x - n - 2, f * alto, 4, alto)
    }
  }

  ctx.fillStyle = 'rgba(255, 235, 195, 0.1)'

  for (let f = 0; f < filas; f++) {
    ctx.fillRect(0, f * alto + 2, n, 2)
  }
}

// Cartuchos con glifos tallados en relieve (barras y puntos, espirales, grecas)
function dibujarGlifos(ctx, n) {
  const azar = generador(5)
  const celda = n / 2
  const lado = celda * 0.8

  ctx.fillStyle = 'hsl(165, 10%, 30%)'
  ctx.fillRect(0, 0, n, n)
  granoDePiedra(ctx, n, azar, 9000)

  function tallar(trazar, relleno = false) {
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.lineWidth = 5

    // Reflejo en el borde inferior del surco
    ctx.save()
    ctx.translate(2, 2)
    ctx.strokeStyle = 'rgba(255, 236, 200, 0.3)'
    ctx.fillStyle = 'rgba(255, 236, 200, 0.3)'
    trazar()
    if (relleno) ctx.fill()
    else ctx.stroke()
    ctx.restore()

    // Surco oscuro
    ctx.strokeStyle = 'rgba(14, 9, 4, 0.82)'
    ctx.fillStyle = 'rgba(4, 10, 8, 0.72)'
    trazar()
    if (relleno) ctx.fill()
    else ctx.stroke()
  }

  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      const cx = (i + 0.5) * celda
      const cy = (j + 0.5) * celda

      tallar(() => {
        ctx.beginPath()
        rectRedondeado(ctx, cx - lado / 2, cy - lado / 2, lado, lado, 26)
      })

      tallar(() => {
        ctx.beginPath()
        rectRedondeado(
          ctx,
          cx - lado / 2 + 14,
          cy - lado / 2 + 14,
          lado - 28,
          lado - 28,
          18
        )
      })

      const tipo = Math.floor(azar() * 3)

      if (tipo === 0) {
        const barras = 1 + Math.floor(azar() * 2)
        const puntos = 1 + Math.floor(azar() * 3)

        tallar(() => {
          ctx.beginPath()
          for (let b = 0; b < barras; b++) {
            rectRedondeado(ctx, cx - 50, cy + 4 + b * 28, 100, 16, 8)
          }
        })

        tallar(() => {
          ctx.beginPath()
          for (let p = 0; p < puntos; p++) {
            const px = cx - (puntos - 1) * 18 + p * 36
            ctx.moveTo(px + 9, cy - 34)
            ctx.arc(px, cy - 34, 9, 0, Math.PI * 2)
          }
        }, true)
      } else if (tipo === 1) {
        tallar(() => {
          ctx.beginPath()
          for (let t = 0; t <= 4.5 * Math.PI; t += 0.15) {
            const r = 4 + t * 5
            const x = cx + Math.cos(t) * r
            const y = cy + Math.sin(t) * r
            if (t === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
        })
      } else {
        tallar(() => {
          ctx.beginPath()
          ;[68, 42, 16].forEach((m) =>
            ctx.rect(cx - m, cy - m, m * 2, m * 2)
          )
        })
      }
    }
  }
}

// Alfombra ceremonial: bordes de oro y jade, rombos concéntricos
function dibujarAlfombra(ctx, n) {
  const azar = generador(33)

  ctx.fillStyle = '#174f42'
  ctx.fillRect(0, 0, n, n)

  for (let k = 0; k < 16000; k++) {
    ctx.fillStyle =
      azar() > 0.5
        ? 'rgba(255, 200, 150, 0.05)'
        : 'rgba(0, 0, 0, 0.09)'
    ctx.fillRect(azar() * n, azar() * n, 1, 3 + azar() * 2)
  }

  const banda = (x, ancho, color) => {
    ctx.fillStyle = color
    ctx.fillRect(x, 0, ancho, n)
    ctx.fillRect(n - x - ancho, 0, ancho, n)
  }

  banda(18, 8, '#d6ae5e')
  banda(34, 40, '#1f6f60')
  banda(82, 5, '#d6ae5e')

  // Cuadritos dorados dentro de la banda de jade
  ctx.fillStyle = '#e0c077'
  for (let y = 8; y < n; y += 32) {
    ctx.fillRect(46, y, 16, 16)
    ctx.fillRect(n - 62, y, 16, 16)
  }

  const rombos = (cx, cy, escala) => {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(Math.PI / 4)
    ;[
      [200, '#d6ae5e'],
      [176, '#1f6f60'],
      [126, '#174f42'],
      [84, '#d6ae5e'],
      [52, '#174f42']
    ].forEach(([m, color]) => {
      const lado = m * escala
      ctx.fillStyle = color
      ctx.fillRect(-lado / 2, -lado / 2, lado, lado)
    })
    ctx.restore()
  }

  rombos(n / 2, n / 2, 1)
  rombos(n / 2, 0, 0.3)
  rombos(n / 2, n, 0.3)
}

// Techo oscuro con puntos dorados, como un cielo nocturno
function dibujarTecho(ctx, n) {
  const azar = generador(61)

  ctx.fillStyle = '#0f1615'
  ctx.fillRect(0, 0, n, n)
  granoDePiedra(ctx, n, azar, 6000)

  for (let k = 0; k < 90; k++) {
    ctx.fillStyle = `rgba(240, 205, 130, ${0.25 + azar() * 0.6})`
    ctx.beginPath()
    ctx.arc(azar() * n, azar() * n, 0.8 + azar() * 1.8, 0, Math.PI * 2)
    ctx.fill()
  }
}

function SalaVirtual() {
  const escenaRef = useRef(null)
  const jugadorRef = useRef(null)
const movimientoTactilRef = useRef({ adelante: false, atras: false, izquierda: false, derecha: false })
  const contenedorRef = useRef(null)

  const mascaraRef = useRef(null)
  const estelaRef = useRef(null)
  const vasijaRef = useRef(null)

  const [piezaActiva, setPiezaActiva] = useState(null)
  const [indiceRecorrido, setIndiceRecorrido] = useState(-1)
  const [error3D, setError3D] = useState('')
  const [pantallaCompleta, setPantallaCompleta] =
    useState(false)

  // TEXTURAS GENERADAS UNA SOLA VEZ
  const texturas = useMemo(
    () => ({
      piso: crearTextura(512, dibujarPiso),
      muro: crearTextura(512, dibujarMuro),
      glifos: crearTextura(512, dibujarGlifos),
      alfombra: crearTextura(512, dibujarAlfombra),
      techo: crearTextura(512, dibujarTecho)
    }),
    []
  )

  // PARTÍCULAS DE POLVO EN LOS HACES DE LUZ
  const motas = useMemo(() => {
    const azar = generador(99)

    return piezasSala.flatMap((pieza) =>
      Array.from({ length: 8 }, (_, i) => ({
        id: `${pieza.id}-${i}`,
        x: pieza.x + (azar() - 0.5) * 2.4,
        y: 2 + azar() * 2.6,
        z: pieza.z + 0.4 + (azar() - 0.5) * 1.6,
        dx: (azar() - 0.5) * 0.6,
        dy: 0.3 + azar() * 0.5,
        dur: 5000 + Math.floor(azar() * 5000)
      }))
    )
  }, [])

  // DETECTAR PANTALLA COMPLETA
  useEffect(() => {
    function actualizarPantallaCompleta() {
      const elemento = document.fullscreenElement
      const contenedor = contenedorRef.current

      const activa = Boolean(
        elemento &&
          contenedor &&
          (elemento === contenedor ||
            contenedor.contains(elemento))
      )

      setPantallaCompleta(activa)
    }

    document.addEventListener(
      'fullscreenchange',
      actualizarPantallaCompleta
    )

    actualizarPantallaCompleta()

    return () => {
      document.removeEventListener(
        'fullscreenchange',
        actualizarPantallaCompleta
      )
    }
  }, [])

  // CENTRAR AUTOMÁTICAMENTE LA VASIJA 3D
  useEffect(() => {
    const entidad = vasijaRef.current

    if (!entidad) return

    function centrarVasija() {
      const modelo = entidad.getObject3D('mesh')
      const THREE = window.AFRAME?.THREE

      if (!modelo || !THREE) return

      // Evitar acumular desplazamientos
      modelo.position.set(0, 0, 0)
      entidad.object3D.updateMatrixWorld(true)

      // Calcular dimensiones reales del modelo
      const caja = new THREE.Box3().setFromObject(modelo)

      if (caja.isEmpty()) return

      const centro = caja.getCenter(new THREE.Vector3())

      const origen = entidad.object3D.getWorldPosition(
        new THREE.Vector3()
      )

      // Escala actual de la vasija
      const escala = 5

      // Centrar horizontalmente
      modelo.position.x -= (centro.x - origen.x) / escala
      modelo.position.z -= (centro.z - origen.z) / escala

      // Apoyar sobre el pedestal
      const alturaPedestal = 1.575

      modelo.position.y +=
        (alturaPedestal - caja.min.y) / escala

      modelo.updateMatrixWorld(true)
    }

    entidad.addEventListener('model-loaded', centrarVasija)

    if (entidad.getObject3D('mesh')) {
      centrarVasija()
    }

    return () => {
      entidad.removeEventListener(
        'model-loaded',
        centrarVasija
      )
    }
  }, [])

  // CENTRAR AUTOMÁTICAMENTE LA MÁSCARA MAYA
  useEffect(() => {
    const entidad = mascaraRef.current

    if (!entidad) return

    function centrarMascara() {
      const modelo = entidad.getObject3D('mesh')
      const THREE = window.AFRAME?.THREE

      if (!modelo || !THREE) return

      modelo.position.set(0, 0, 0)
      entidad.object3D.updateMatrixWorld(true)

      const caja = new THREE.Box3().setFromObject(modelo)

      if (caja.isEmpty()) return

      const centro = caja.getCenter(new THREE.Vector3())

      const origen = entidad.object3D.getWorldPosition(
        new THREE.Vector3()
      )

      const escala = 0.06

      // Mantener la altura ajustada de la máscara
      const alturaPedestal = 1.55

      // Centrar horizontalmente
      modelo.position.x -= (centro.x - origen.x) / escala
      modelo.position.z -= (centro.z - origen.z) / escala

      // Ajustar altura
      modelo.position.y +=
        (alturaPedestal - caja.min.y) / escala

      modelo.updateMatrixWorld(true)
    }

    entidad.addEventListener('model-loaded', centrarMascara)

    if (entidad.getObject3D('mesh')) {
      centrarMascara()
    }

    return () => {
      entidad.removeEventListener(
        'model-loaded',
        centrarMascara
      )
    }
  }, [])

  // CENTRAR LA ESTELA SOBRE SU PEDESTAL (COORDENADAS REALES)
  useEffect(() => {
    const entidad = estelaRef.current
    if (!entidad) return

    function centrarEstela() {
      const modelo = entidad.getObject3D('mesh')
      const THREE = window.AFRAME?.THREE
      if (!modelo || !THREE) return

      // Reiniciar el desplazamiento para no acumular correcciones.
      modelo.position.set(0, 0, 0)
      entidad.object3D.updateMatrixWorld(true)

      // La caja se calcula en coordenadas del mundo, incluyendo la escala
      // y cualquier transformación interna que traiga el archivo GLB.
      const caja = new THREE.Box3().setFromObject(modelo)
      if (caja.isEmpty()) return

      const centro = caja.getCenter(new THREE.Vector3())
      const destino = new THREE.Vector3(
        0, // centro X del pedestal de la estela
        1.575, // superficie superior del pedestal
        -8 // centro Z del pedestal de la estela
      )

      // Queremos centrar X y Z, y apoyar la base de la estela en Y.
      const desplazamientoMundo = new THREE.Vector3(
        destino.x - centro.x,
        destino.y - caja.min.y,
        destino.z - centro.z
      )

      // Convertir el desplazamiento del mundo al sistema local del modelo.
      const padre = modelo.parent
      if (!padre) return
      padre.updateMatrixWorld(true)
      const origenLocal = padre.worldToLocal(
        new THREE.Vector3(0, 0, 0)
      )
      const destinoLocal = padre.worldToLocal(
        desplazamientoMundo.clone()
      )
      modelo.position.add(destinoLocal.sub(origenLocal))
      modelo.updateMatrixWorld(true)
    }

    entidad.addEventListener('model-loaded', centrarEstela)
    if (entidad.getObject3D('mesh')) centrarEstela()

    return () => {
      entidad.removeEventListener(
        'model-loaded',
        centrarEstela
      )
    }
  }, [])

  // INTERACCIÓN CON LAS PIEZAS
  useEffect(() => {
    const escena = escenaRef.current

    if (!escena) return

    const elementos = escena.querySelectorAll('[data-pieza]')

    function seleccionarPieza(evento) {
      const id = Number(evento.currentTarget.dataset.pieza)

      const pieza = piezasSala.find((item) => item.id === id)

      if (pieza) {
        setPiezaActiva(pieza)
      }
    }

    elementos.forEach((elemento) => {
      elemento.addEventListener('click', seleccionarPieza)
    })

    function mostrarError() {
      setError3D('Ocurrió un problema al renderizar la sala 3D.')
    }

    function limpiarError() {
      setError3D('')
    }

    escena.addEventListener('error', mostrarError)
    escena.addEventListener('renderstart', limpiarError)

    return () => {
      elementos.forEach((elemento) => {
        elemento.removeEventListener('click', seleccionarPieza)
      })

      escena.removeEventListener('error', mostrarError)
      escena.removeEventListener('renderstart', limpiarError)
    }
  }, [])

// CONTROLES TÁCTILES PARA CELULARES Y TABLETAS
function cambiarMovimientoTactil(direccion, presionado) {
  movimientoTactilRef.current[direccion] = presionado
}

  // MIRADA TÁCTIL: invertir solamente el movimiento vertical.
  // Los controles de ratón y el recorrido guiado siguen usando A-Frame.
  useEffect(() => {
    const escena = escenaRef.current
    if (!escena) return

    let canvas = null
    let dedoActivo = null
    let anteriorX = 0
    let anteriorY = 0

    function iniciarMirada(evento) {
      if (evento.pointerType !== 'touch' || dedoActivo !== null) return
      dedoActivo = evento.pointerId
      anteriorX = evento.clientX
      anteriorY = evento.clientY
    }

    function moverMirada(evento) {
      if (evento.pointerType !== 'touch' || evento.pointerId !== dedoActivo) return
      const camara = jugadorRef.current?.querySelector('[camera]')
      const controles = camara?.components?.['look-controls']
      if (!controles?.yawObject || !controles?.pitchObject) return

      const dx = evento.clientX - anteriorX
      const dy = evento.clientY - anteriorY
      anteriorX = evento.clientX
      anteriorY = evento.clientY

      // Mantener el giro horizontal habitual; invertir solo el vertical.
      controles.yawObject.rotation.y -= dx * 0.005
      controles.pitchObject.rotation.x = Math.max(
        -Math.PI / 2,
        Math.min(Math.PI / 2, controles.pitchObject.rotation.x - dy * 0.005)
      )
      if (evento.cancelable) evento.preventDefault()
    }

    function terminarMirada(evento) {
      if (evento.pointerId === dedoActivo) dedoActivo = null
    }

    function conectarCanvas() {
      const nuevoCanvas = escena.canvas
      if (!nuevoCanvas || canvas === nuevoCanvas) return
      if (canvas) desconectarCanvas()
      canvas = nuevoCanvas
      canvas.addEventListener('pointerdown', iniciarMirada)
      canvas.addEventListener('pointermove', moverMirada)
      canvas.addEventListener('pointerup', terminarMirada)
      canvas.addEventListener('pointercancel', terminarMirada)
    }

    function desconectarCanvas() {
      if (!canvas) return
      canvas.removeEventListener('pointerdown', iniciarMirada)
      canvas.removeEventListener('pointermove', moverMirada)
      canvas.removeEventListener('pointerup', terminarMirada)
      canvas.removeEventListener('pointercancel', terminarMirada)
      canvas = null
    }

    escena.addEventListener('renderstart', conectarCanvas)
    conectarCanvas()
    return () => {
      escena.removeEventListener('renderstart', conectarCanvas)
      desconectarCanvas()
    }
  }, [])

  // LÍMITES DE MOVIMIENTO
  useEffect(() => {
    const jugador = jugadorRef.current

    if (!jugador) return

    let animacion
    let activo = true

    function limitarMovimiento() {
      if (!activo) return

      const posicion = jugador.object3D.position
const movimiento = movimientoTactilRef.current
const velocidad = 0.06

const camara = jugador.querySelector('[camera]')
const rotacionY = camara
  ? camara.object3D.getWorldDirection(
      new window.AFRAME.THREE.Vector3()
    )
  : new window.AFRAME.THREE.Vector3(0, 0, -1)

rotacionY.y = 0
rotacionY.normalize()

const lateral = new window.AFRAME.THREE.Vector3()
  .crossVectors(rotacionY, new window.AFRAME.THREE.Vector3(0, 1, 0))
  .normalize()

if (movimiento.adelante) {
  posicion.addScaledVector(rotacionY, -velocidad)
}

if (movimiento.atras) {
  posicion.addScaledVector(rotacionY, velocidad)
}

if (movimiento.izquierda) {
  posicion.addScaledVector(lateral, velocidad)
}

if (movimiento.derecha) {
  posicion.addScaledVector(lateral, -velocidad)
}
      posicion.x = Math.max(-7.8, Math.min(7.8, posicion.x))
      posicion.z = Math.max(-11.5, Math.min(5.5, posicion.z))
      posicion.y = 0

      animacion = requestAnimationFrame(limitarMovimiento)
    }

    limitarMovimiento()

    return () => {
      activo = false
      cancelAnimationFrame(animacion)
    }
  }, [])

  // RECORRIDO GUIADO: acercarse a cada pieza sin modificar su modelo.
  function irAPiezaRecorrido(indice) {
    const jugador = jugadorRef.current
    const pieza = piezasSala[indice]
    if (!jugador || !pieza) return

    const controles = jugador.components?.['wasd-controls']
    if (controles?.velocity) controles.velocity.set(0, 0, 0)

    // Todas las paradas quedan frente a los pedestales, sin atravesarlos.
    const posicion = {
      x: pieza.x,
      z: pieza.z + (pieza.id === 2 ? 3.9 : 3.3)
    }
    jugador.object3D.position.set(posicion.x, 0, posicion.z)

    const camara = jugador.querySelector('[camera]')
    if (camara) {
      const controlesMirada = camara.components?.['look-controls']
      // Se apunta al centro visible de cada pieza.
      const dx = pieza.x - posicion.x
      const dz = pieza.z - posicion.z
      const alturaObjetivo = pieza.id === 2 ? 2.65 : 2.35
      const dy = alturaObjetivo - 1.6
      const distanciaHorizontal = Math.hypot(dx, dz)
      const giroY = Math.atan2(-dx, -dz)
      const giroX = Math.atan2(dy, distanciaHorizontal)

      if (controlesMirada?.yawObject && controlesMirada?.pitchObject) {
        controlesMirada.yawObject.rotation.y = giroY
        controlesMirada.pitchObject.rotation.x = giroX
      } else {
        camara.object3D.rotation.set(giroX, giroY, 0)
      }
    }

    setIndiceRecorrido(indice)
    setPiezaActiva(pieza)
  }

  function finalizarRecorrido() {
    setIndiceRecorrido(-1)
    setPiezaActiva(null)
  }

  // ENTRAR EN PANTALLA COMPLETA
  async function activarPantallaCompleta() {
    const contenedor = contenedorRef.current

    if (!contenedor) return

    try {
      if (!document.fullscreenElement) {
        await contenedor.requestFullscreen()
      }
    } catch (error) {
      console.error(error)

      setError3D(
        'El navegador no permitió activar pantalla completa.'
      )
    }
  }

  // SALIR DE PANTALLA COMPLETA
  async function salirPantallaCompleta() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      }
    } catch (error) {
      console.error(error)
    }
  }

  // REGRESAR A LA ENTRADA
  function regresarEntrada() {
    setIndiceRecorrido(-1)
    const jugador = jugadorRef.current

    if (!jugador) return

    const controles = jugador.components?.['wasd-controls']

    if (controles?.velocity) {
      controles.velocity.set(0, 0, 0)
    }

    jugador.object3D.position.set(
      POSICION_INICIAL.x,
      POSICION_INICIAL.y,
      POSICION_INICIAL.z
    )

    const camara = jugador.querySelector('[camera]')

    if (camara) {
      const controlesCamara =
        camara.components?.['look-controls']

      if (controlesCamara?.yawObject) {
        controlesCamara.yawObject.rotation.y = 0
      }

      if (controlesCamara?.pitchObject) {
        controlesCamara.pitchObject.rotation.x = 0
      }

      camara.object3D.rotation.set(0, 0, 0)
    }

    setPiezaActiva(null)
  }

  // FICHA CULTURAL DE LAS PIEZAS
  function informacionPieza() {
    if (!piezaActiva) return null

    return (
      <>
        <h3>{piezaActiva.nombre}</h3>

        <p>
          <strong>Categoría:</strong> {piezaActiva.categoria}
        </p>

        <p>{piezaActiva.descripcion}</p>

        <p>
          <strong>Materiales:</strong> {piezaActiva.materiales}
        </p>

        <p>
          <strong>Importancia cultural:</strong>{' '}
          {piezaActiva.importancia}
        </p>

        <button
          type="button"
          className="sala-boton"
          onClick={() => setPiezaActiva(null)}
        >
          Cerrar información
        </button>
      </>
    )
  }

  return (
    <section className="sala-virtual" id="sala-virtual">
      {/* ENCABEZADO */}
      <span className="numero-seccion" aria-hidden="true">02</span>

      <div className="sala-encabezado">
        <h2>Sala virtual maya en 3D</h2>

        <p>
          Explora una sala inspirada en la arquitectura maya y
          descubre el patrimonio cultural de esta antigua
          civilización.
        </p>
      </div>

      {/* INSTRUCCIONES */}
      <div className="sala-instrucciones">
        <span>
          <strong>Caminar:</strong> W, A, S, D
        </span>

        <span>
          <strong>Mirar:</strong> Mouse
        </span>

        <span>
          <strong>Seleccionar:</strong> Clic
        </span>
      </div>

      {/* BARRA DE CONTROLES */}
      <div className="sala-barra">
        <span>
          <strong>Ubicación:</strong> Galería principal
        </span>

        <button
          type="button"
          className="sala-boton"
          onClick={activarPantallaCompleta}
        >
          Ver en pantalla completa
        </button>
      </div>

      {/* CONTENEDOR DE LA SALA */}
      <div ref={contenedorRef} className="sala-contenedor-3d">
{/* CONTROLES TÁCTILES DE MOVIMIENTO */}
{pantallaCompleta && (
  <div className="sala-controles-tactiles">
  <button
    type="button"
    aria-label="Avanzar"
    onPointerDown={() => cambiarMovimientoTactil('adelante', true)}
    onPointerUp={() => cambiarMovimientoTactil('adelante', false)}
    onPointerCancel={() => cambiarMovimientoTactil('adelante', false)}
    onLostPointerCapture={() => cambiarMovimientoTactil('adelante', false)}
  >
    ▲
  </button>

  <div className="sala-controles-tactiles-fila">
    {[
      ['izquierda', '◀'],
      ['atras', '▼'],
      ['derecha', '▶']
    ].map(([direccion, simbolo]) => (
      <button
        key={direccion}
        type="button"
        aria-label={`Mover ${direccion}`}
        onPointerDown={() => cambiarMovimientoTactil(direccion, true)}
        onPointerUp={() => cambiarMovimientoTactil(direccion, false)}
        onPointerCancel={() => cambiarMovimientoTactil(direccion, false)}
        onLostPointerCapture={() => cambiarMovimientoTactil(direccion, false)}
      >
        {simbolo}
      </button>
    ))}
  </div>
</div>
)}
        {/* CONTROLES EN PANTALLA COMPLETA */}
        {pantallaCompleta && (
          <div className="sala-controles-fullscreen">
            <button
              type="button"
              className="sala-boton"
              onClick={regresarEntrada}
            >
              Regresar a la entrada
            </button>

            <button
              type="button"
              className="sala-boton sala-boton-salir"
              onClick={salirPantallaCompleta}
            >
              Salir de pantalla completa
            </button>
          </div>
        )}

        {/* CONTROLES DEL RECORRIDO GUIADO: visibles también en pantalla completa */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: '16px',
            transform: 'translateX(-50%)',
            zIndex: 20,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 12px',
            borderRadius: '12px',
            background: 'rgba(11, 18, 16, 0.92)',
            border: '1px solid #d6ae5e',
            maxWidth: 'calc(100% - 24px)',
            color: '#f5dfaa'
          }}
        >
          {indiceRecorrido === -1 ? (
            <button
              type="button"
              className="sala-boton"
              onClick={() => irAPiezaRecorrido(0)}
            >
              Iniciar recorrido guiado
            </button>
          ) : (
            <>
              <span style={{ fontSize: '13px', whiteSpace: 'nowrap' }}>
                {indiceRecorrido + 1} de {piezasSala.length}: {piezasSala[indiceRecorrido].nombre}
              </span>
              <button
                type="button"
                className="sala-boton"
                disabled={indiceRecorrido === 0}
                onClick={() => irAPiezaRecorrido(indiceRecorrido - 1)}
              >
                Anterior
              </button>
              <button
                type="button"
                className="sala-boton"
                disabled={indiceRecorrido === piezasSala.length - 1}
                onClick={() => irAPiezaRecorrido(indiceRecorrido + 1)}
              >
                Siguiente pieza
              </button>
              <button
                type="button"
                className="sala-boton sala-boton-salir"
                onClick={finalizarRecorrido}
              >
                Salir del recorrido
              </button>
            </>
          )}
        </div>

        {/* ESCENA TRIDIMENSIONAL */}
        <a-scene
          ref={escenaRef}
          embedded
          vr-mode-ui="enabled: false"
          renderer="antialias: true; highRefreshRate: false; precision: mediump"
          shadow="type: pcfsoft"
          background="color: #0b0f0e"
          fog="type: linear; color: #111816; near: 14; far: 44"
        >
          {/* TEXTURAS PROCEDURALES */}
          <a-assets>
            <img id="tex-piso" src={texturas.piso} alt="" />
            <img id="tex-muro" src={texturas.muro} alt="" />
            <img id="tex-glifos" src={texturas.glifos} alt="" />
            <img id="tex-alfombra" src={texturas.alfombra} alt="" />
            <img id="tex-techo" src={texturas.techo} alt="" />
          </a-assets>

          {/* ───────── ILUMINACIÓN ───────── */}
          <a-entity
            light="type: hemisphere; color: #d6efe5; groundColor: #14201c; intensity: 0.8"
          />

          <a-entity
            position="0 5 -2"
            light="type: point; color: #e8f8f1; intensity: 1.15; distance: 20; decay: 1"
          />

          {/* FOCOS DE LAS EXHIBICIONES + HAZ DE LUZ + ANILLO DE JADE */}
          {piezasSala.map((pieza) => (
            <a-entity key={`luces-${pieza.id}`}>
              <a-entity
                id={`objetivo-${pieza.id}`}
                position={`${pieza.x} 1.8 ${pieza.z}`}
              />

              <a-entity
                position={`${pieza.x} 5.4 ${pieza.z + 0.6}`}
                light={`type: spot; color: #ffeec4; intensity: 2.5; angle: 30; penumbra: 0.7; distance: 12; decay: 1; castShadow: true; shadowMapWidth: 512; shadowMapHeight: 512; shadowBias: -0.0005; target: #objetivo-${pieza.id}`}
              />

              <a-cone
                position={`${pieza.x} 3.6 ${pieza.z + 0.3}`}
                rotation="9.5 0 0"
                radius-top="0.12"
                radius-bottom="1"
                height="3.65"
                open-ended="true"
                segments-radial="24"
                material="shader: flat; color: #ffe9b0; opacity: 0.06; transparent: true; side: double; depthWrite: false; blending: additive"
              />

              {/* DISCO DE LUZ SOBRE EL PISO */}
              <a-circle
                position={`${pieza.x} 0.015 ${pieza.z}`}
                rotation="-90 0 0"
                radius="2"
                segments="40"
                material="shader: flat; color: #ffd98a; opacity: 0.07; transparent: true; depthWrite: false"
              />

              {/* ANILLO DE JADE INCRUSTADO */}
              <a-ring
                position={`${pieza.x} 0.02 ${pieza.z}`}
                rotation="-90 0 0"
                radius-inner="2"
                radius-outer="2.1"
                segments-theta="48"
                material="shader: flat; color: #3fc6a8; opacity: 0.6; transparent: true; side: double"
              />
            </a-entity>
          ))}

          {/* ───────── ARQUITECTURA ───────── */}

          {/* PISO */}
          <a-plane
            position="0 -0.05 -3"
            rotation="-90 0 0"
            width="18"
            height="20"
            material="src: #tex-piso; repeat: 9 10; roughness: 0.85; metalness: 0.05"
            shadow="receive: true"
          />

          {/* TECHO CON PUNTOS DORADOS */}
          <a-plane
            position="0 6 -3"
            rotation="90 0 0"
            width="18"
            height="20"
            material="src: #tex-techo; repeat: 3 3.4; roughness: 1"
          />

          {/* VIGAS DEL TECHO */}
          {[-11, -8, -5, -2, 1, 4].map((z) => (
            <a-entity key={`viga-${z}`}>
              <a-box
                position={`0 5.75 ${z}`}
                width="18"
                height="0.5"
                depth="0.4"
                material="color: #182421; roughness: 0.9"
              />
              <a-box
                position={`0 5.49 ${z}`}
                width="18"
                height="0.03"
                depth="0.43"
                material="color: #d6ae5e; metalness: 0.5; roughness: 0.4"
              />
            </a-entity>
          ))}

          {/* BÓVEDA MAYA ESCALONADA (VOLADIZOS) EN LAS PAREDES LATERALES */}
          {[-1, 1].map((lado) => (
            <a-entity key={`boveda-${lado}`}>
              {[0, 1, 2, 3].map((k) => {
                const salida = 0.35 * (k + 1)

                return (
                  <a-box
                    key={`voladizo-${lado}-${k}`}
                    position={`${lado * (8.75 - salida / 2)} ${
                      5.11 + k * 0.22
                    } -3`}
                    width={salida}
                    height="0.22"
                    depth="20"
                    material={`color: ${
                      ['#6c9389', '#7ba399', '#c8b38b', '#d6c299'][k]
                    }; roughness: 1`}
                  />
                )
              })}

              {/* LÍNEA DE LUZ BAJO LA BÓVEDA */}
              <a-box
                position={`${lado * 8.37} 5 -3`}
                width="0.05"
                height="0.05"
                depth="19.6"
                material="shader: flat; color: #ffd98a"
              />
            </a-entity>
          ))}

          {/* PARED TRASERA */}
          <a-box
            position="0 3 -13"
            width="18"
            height="6"
            depth="0.5"
            material="src: #tex-muro; repeat: 6 2; color: #a9c7bb; roughness: 1"
          />

          {/* PARED IZQUIERDA */}
          <a-box
            position="-9 3 -3"
            width="0.5"
            height="6"
            depth="20"
            material="src: #tex-muro; repeat: 6.7 2; color: #a9c7bb; roughness: 1"
          />

          {/* PARED DERECHA */}
          <a-box
            position="9 3 -3"
            width="0.5"
            height="6"
            depth="20"
            material="src: #tex-muro; repeat: 6.7 2; color: #a9c7bb; roughness: 1"
          />

          {/* PARED DE LA ENTRADA (CIERRA LA SALA) */}
          <a-box
            position="0 3 7.25"
            width="18"
            height="6"
            depth="0.5"
            material="src: #tex-muro; repeat: 6 2; color: #a9c7bb; roughness: 1"
          />

          {/* PORTAL DE LA ENTRADA */}
          <a-box
            position="0 2.4 6.93"
            width="3.8"
            height="4.8"
            depth="0.1"
            color="#354b46"
          />
          <a-box
            position="0 2.2 6.88"
            width="3"
            height="4.4"
            depth="0.1"
            material="shader: flat; color: #060908"
          />
          <a-box
            position="0 4.85 6.9"
            width="4"
            height="0.08"
            depth="0.12"
            material="color: #d6ae5e; metalness: 0.5; roughness: 0.4"
          />

          {/* RODAPIÉS */}
          {[-8.72, 8.72].map((x) => (
            <a-box
              key={`rodapie-${x}`}
              position={`${x} 0.2 -3`}
              width="0.08"
              height="0.4"
              depth="20"
              color="#20302c"
            />
          ))}

          {/* FRISO DE GLIFOS TALLADOS EN LAS PAREDES LATERALES */}
          {[-8.72, 8.72].map((x) => (
            <a-entity key={`friso-${x}`}>
              <a-box
                position={`${x} 4.35 -3`}
                width="0.08"
                height="0.9"
                depth="20"
                material="src: #tex-glifos; repeat: 11 0.5; color: #cfe5da; roughness: 1"
              />

              <a-box
                position={`${x} 4.82 -3`}
                width="0.1"
                height="0.05"
                depth="20"
                material="color: #d6ae5e; metalness: 0.5; roughness: 0.4"
              />

              <a-box
                position={`${x} 3.88 -3`}
                width="0.1"
                height="0.04"
                depth="20"
                material="shader: flat; color: #3fc6a8"
              />
            </a-entity>
          ))}

          {/* PIRÁMIDE ESCALONADA EN LA PARED TRASERA */}
          {[8, 6.2, 4.4, 2.6].map((ancho, indice) => (
            <a-box
              key={`piramide-${indice}`}
              position={`0 ${0.425 + indice * 0.85} -12.45`}
              width={ancho}
              height="0.85"
              depth="0.6"
              material={`color: ${
                ['#5a766f', '#628179', '#6a8d84', '#729a90'][indice]
              }; roughness: 1`}
              shadow="receive: true"
            />
          ))}

          {/* PUERTA DEL TEMPLO EN LA CIMA */}
          <a-box
            position="0 2.95 -12.15"
            width="1.1"
            height="1.05"
            depth="0.04"
            material="color: #d6ae5e; metalness: 0.5; roughness: 0.4"
          />
          <a-box
            position="0 2.95 -12.13"
            width="0.9"
            height="0.85"
            depth="0.04"
            material="shader: flat; color: #060908"
          />
          <a-box
            position="0 3.5 -12.13"
            width="1.1"
            height="0.05"
            depth="0.05"
            material="shader: flat; color: #3fc6a8"
          />

          {/* FRANJAS DECORATIVAS */}
          <a-box
            position="0 5.4 -12.65"
            width="17.5"
            height="0.45"
            depth="0.15"
            color="#283b36"
          />

          <a-box
            position="0 0.35 -12.65"
            width="17.5"
            height="0.45"
            depth="0.15"
            color="#283b36"
          />

          {/* COLUMNAS DE PIEDRA */}
          {[
            [-7, -10],
            [7, -10],
            [-7, -2],
            [7, -2]
          ].map(([x, z], indice) => (
            <a-entity key={`columna-${indice}`}>
              <a-box
                position={`${x} 3 ${z}`}
                width="1.1"
                height="6"
                depth="1.1"
                material="src: #tex-muro; repeat: 0.37 2; color: #bfa982; roughness: 1"
                shadow="cast: true; receive: true"
              />

              <a-box
                position={`${x} 5.6 ${z}`}
                width="1.5"
                height="0.45"
                depth="1.5"
                color="#678a81"
              />

              <a-box
                position={`${x} 5.3 ${z}`}
                width="1.3"
                height="0.2"
                depth="1.3"
                color="#54746c"
              />

              <a-box
                position={`${x} 0.3 ${z}`}
                width="1.5"
                height="0.6"
                depth="1.5"
                color="#678a81"
              />

              <a-box
                position={`${x} 0.72 ${z}`}
                width="1.3"
                height="0.24"
                depth="1.3"
                color="#54746c"
              />

              {/* BANDAS DE ORO Y JADE */}
              <a-box
                position={`${x} 4.7 ${z}`}
                width="1.16"
                height="0.1"
                depth="1.16"
                material="color: #d6ae5e; metalness: 0.5; roughness: 0.4"
              />

              <a-box
                position={`${x} 4.55 ${z}`}
                width="1.14"
                height="0.04"
                depth="1.14"
                material="shader: flat; color: #3fc6a8"
              />
            </a-entity>
          ))}

          {/* DECORACIÓN MAYA EN LA PARED TRASERA */}
          {[-6, -4, 4, 6].map((x) => (
            <a-entity key={`decoracion-maya-${x}`}>
              <a-box
                position={`${x} 3.25 -12.68`}
                width="1.2"
                height="1.2"
                depth="0.08"
                color="#354b46"
              />

              <a-box
                position={`${x} 3.25 -12.61`}
                width="0.7"
                height="0.7"
                depth="0.08"
                rotation="0 0 45"
                material="color: #d6ae5e; metalness: 0.4; roughness: 0.5"
              />

              <a-box
                position={`${x} 3.25 -12.55`}
                width="0.28"
                height="0.28"
                depth="0.08"
                material="shader: flat; color: #3fc6a8"
              />
            </a-entity>
          ))}

          {/* ANTORCHAS */}
          {[-5, 0].map((z) =>
            [-8.65, 8.65].map((x) => {
              const duracion =
                300 + (Math.abs(x * 10 + z * 10) % 5) * 60

              return (
                <a-entity key={`antorcha-${x}-${z}`}>
                  <a-box
                    position={`${x} 2.65 ${z}`}
                    width="0.35"
                    height="0.5"
                    depth="0.4"
                    color="#2b3f3a"
                  />

                  <a-cylinder
                    position={`${x} 2.95 ${z}`}
                    radius="0.18"
                    height="0.2"
                    material="color: #d6ae5e; metalness: 0.5; roughness: 0.4"
                  />

                  <a-cone
                    position={`${x} 3.25 ${z}`}
                    radius-bottom="0.16"
                    radius-top="0"
                    height="0.55"
                    material="shader: flat; color: #ff8c00"
                    animation={`property: scale; from: 1 0.85 1; to: 0.85 1.2 0.85; dur: ${duracion}; dir: alternate; loop: true; easing: easeInOutSine`}
                  />

                  <a-cone
                    position={`${x} 3.22 ${z}`}
                    radius-bottom="0.09"
                    radius-top="0"
                    height="0.35"
                    material="shader: flat; color: #ffe066"
                    animation={`property: scale; from: 1 1 1; to: 0.8 1.25 0.8; dur: ${
                      duracion - 80
                    }; dir: alternate; loop: true; easing: easeInOutSine`}
                  />

                  <a-sphere
                    position={`${x} 3.3 ${z}`}
                    radius="0.38"
                    segments-width="12"
                    segments-height="12"
                    material="shader: flat; color: #ff9a3c; opacity: 0.12; transparent: true; depthWrite: false; blending: additive"
                  />

                  <a-entity
                    position={`${x} 3.25 ${z}`}
                    light="type: point; color: #ffb65c; intensity: 0.75; distance: 5; decay: 2"
                    animation={`property: light.intensity; from: 0.5; to: 0.95; dur: ${
                      duracion + 100
                    }; dir: alternate; loop: true; easing: easeInOutQuad`}
                  />
                </a-entity>
              )
            })
          )}

          {/* LETRERO DE BIENVENIDA */}
          <a-entity position="0 5.5 -12.3">
            <a-box
              width="6.5"
              height="0.9"
              depth="0.15"
              color="#2b3f3a"
            />

            <a-box
              position="0 0 0.09"
              width="6.2"
              height="0.7"
              depth="0.04"
              material="color: #d6ae5e; metalness: 0.5; roughness: 0.4"
            />

            <a-box
              position="0 0 0.115"
              width="6.05"
              height="0.62"
              depth="0.04"
              material="shader: flat; color: #3fc6a8"
            />

            <a-box
              position="0 0 0.135"
              width="5.95"
              height="0.55"
              depth="0.04"
              color="#151e1c"
            />

            <a-text
              value="BIENVENIDOS AL MUSEO MAYA"
              position="0 0 0.17"
              align="center"
              baseline="center"
              color="#ffe4a3"
              width="6"
            />
          </a-entity>

        {/* ALFOMBRA CEREMONIAL: del portal hasta los pedestales */}
          <a-entity>
            {/* PASILLO CENTRAL: de la entrada hasta la estela */}
            <a-box
              position="0 0.045 -0.05"
              width="2.6"
              height="0.04"
              depth="13.7"
              material="src: #tex-alfombra; repeat: 1 5.27; roughness: 1"
              shadow="receive: true"
            />

            {/* RAMAL TRANSVERSAL: llega frente a la máscara y a la vasija */}
            <a-box
              position="0 0.035 -4.2"
              rotation="0 90 0"
              width="1.6"
              height="0.04"
              depth="9.6"
              material="src: #tex-alfombra; repeat: 1 6; roughness: 1"
              shadow="receive: true"
            />

            {/* FLECOS DORADOS EN LOS EXTREMOS */}
            <a-box
              position="0 0.045 -6.93"
              width="2.6"
              height="0.045"
              depth="0.06"
              material="color: #d6ae5e; metalness: 0.4; roughness: 0.5"
            />

            <a-box
              position="-4.83 0.035 -4.2"
              width="0.06"
              height="0.045"
              depth="1.6"
              material="color: #d6ae5e; metalness: 0.4; roughness: 0.5"
            />

            <a-box
              position="4.83 0.035 -4.2"
              width="0.06"
              height="0.045"
              depth="1.6"
              material="color: #d6ae5e; metalness: 0.4; roughness: 0.5"
            />
          </a-entity>

          {/* PANELES INFORMATIVOS */}
          {[
            {
              titulo: 'CIVILIZACION MAYA',
              texto:
                'Los mayas desarrollaron conocimientos\navanzados de astronomia, matematicas\ny arquitectura en Mesoamerica.',
              x: -8.3,
              z: -3,
              rotacion: 90
            },
            {
              titulo: 'ARTE Y CULTURA MAYA',
              texto:
                'El arte maya incluye esculturas,\nceramica, arquitectura y escritura\njeroglifica.',
              x: 8.3,
              z: 0,
              rotacion: -90
            }
          ].map((panel, index) => (
            <a-entity
              key={`panel-informativo-${index}`}
              position={`${panel.x} 2.8 ${panel.z}`}
              rotation={`0 ${panel.rotacion} 0`}
            >
              <a-box
                width="3.2"
                height="1.8"
                depth="0.12"
                color="#26322f"
              />

              <a-box
                position="0 0 0.07"
                width="3"
                height="1.6"
                depth="0.03"
                material="color: #d6ae5e; metalness: 0.5; roughness: 0.4"
              />

              <a-box
                position="0 0 0.09"
                width="2.9"
                height="1.5"
                depth="0.02"
                material="shader: flat; color: #3fc6a8"
              />

              <a-box
                position="0 0 0.105"
                width="2.85"
                height="1.45"
                depth="0.02"
                color="#131716"
              />

              <a-text
                value={panel.titulo}
                position="0 0.43 0.12"
                align="center"
                color="#f4d58d"
                width="3.4"
              />

              <a-text
                value={panel.texto}
                position="-1.2 0.15 0.12"
                align="left"
                baseline="top"
                color="#ffffff"
                width="2.9"
                line-height="55"
              />
            </a-entity>
          ))}

          {/* TÍTULO DE LA GALERÍA */}
          <a-text
            value="GALERIA DE ARTE MAYA"
            position="0 4.7 -12.6"
            align="center"
            color="#f5dfaa"
            width="11"
          />

          {/* POLVO FLOTANDO EN LOS HACES DE LUZ */}
          {motas.map((mota) => (
            <a-sphere
              key={`mota-${mota.id}`}
              position={`${mota.x} ${mota.y} ${mota.z}`}
              radius="0.014"
              segments-width="6"
              segments-height="6"
              material="shader: flat; color: #ffe9b0; opacity: 0.55; transparent: true"
              animation={`property: position; to: ${
                mota.x + mota.dx
              } ${mota.y + mota.dy} ${
                mota.z
              }; dur: ${mota.dur}; dir: alternate; loop: true; easing: easeInOutSine`}
            />
          ))}

          {/* ───────── EXHIBICIONES ───────── */}
          {piezasSala.map((pieza) => (
            <a-entity key={pieza.id}>
              {/* BASE INFERIOR */}
              <a-box
                position={`${pieza.x} 0.15 ${pieza.z}`}
                width="2.9"
                height="0.3"
                depth="2"
                color="#1a2421"
                shadow="receive: true"
              />

              {/* FRANJA DORADA DE LA BASE */}
              <a-box
                position={`${pieza.x} 0.33 ${pieza.z}`}
                width="2.5"
                height="0.08"
                depth="1.7"
                material="color: #d6ae5e; metalness: 0.5; roughness: 0.4"
              />

              {/* CUERPO CON GLIFOS TALLADOS */}
              <a-box
                position={`${pieza.x} 0.9 ${pieza.z}`}
                width="2.4"
                height="1.1"
                depth="1.6"
                material="src: #tex-glifos; repeat: 1.33 0.5; color: #c4b190; roughness: 0.95"
                shadow="cast: true; receive: true"
              />

              {/* FRANJA DORADA SUPERIOR */}
              <a-box
                position={`${pieza.x} 1.42 ${pieza.z}`}
                width="2.5"
                height="0.08"
                depth="1.7"
                material="color: #d6ae5e; metalness: 0.5; roughness: 0.4"
              />

              {/* LÍNEA DE JADE */}
              <a-box
                position={`${pieza.x} 1.37 ${pieza.z}`}
                width="2.46"
                height="0.03"
                depth="1.66"
                material="shader: flat; color: #3fc6a8"
              />

              {/* SUPERFICIE SUPERIOR (PULIDA) */}
              <a-box
                position={`${pieza.x} 1.5 ${pieza.z}`}
                width="2.6"
                height="0.15"
                depth="1.8"
                material="color: #1d2523; roughness: 0.25; metalness: 0.35"
                shadow="receive: true"
              />

              {/* LUZ INTEGRADA */}
              <a-cylinder
                position={`${pieza.x} 1.585 ${pieza.z}`}
                radius="0.16"
                height="0.025"
                material="shader: flat; color: #ffe3a0"
              />

              {/* PLACA FRONTAL */}
              <a-box
                position={`${pieza.x} 0.95 ${pieza.z + 0.81}`}
                width="2.05"
                height="0.62"
                depth="0.05"
                material="color: #d6ae5e; metalness: 0.5; roughness: 0.4"
              />

              <a-box
                position={`${pieza.x} 0.95 ${pieza.z + 0.82}`}
                width="1.95"
                height="0.52"
                depth="0.06"
                color="#151e1c"
              />

              <a-text
                value={
                  pieza.id === 1 ? 'Mascara maya' : pieza.nombre
                }
                position={`${pieza.x} 0.95 ${pieza.z + 0.86}`}
                align="center"
                baseline="center"
                width="3"
                color="#f2d99c"
              />

              {/* INDICADOR FLOTANTE DE JADE */}
              <a-octahedron
                position={`${pieza.x} 3.7 ${pieza.z}`}
                radius="0.1"
                material="shader: flat; color: #5fe0c0; opacity: 0.9; transparent: true"
                animation__giro="property: rotation; to: 0 360 0; dur: 6000; loop: true; easing: linear"
                animation__flota={`property: position; from: ${pieza.x} 3.62 ${pieza.z}; to: ${pieza.x} 3.82 ${pieza.z}; dur: 1800; dir: alternate; loop: true; easing: easeInOutSine`}
              />

              {/* MODELOS TRIDIMENSIONALES */}
              {pieza.id === 1 ? (
                <>
                  <a-entity
                    ref={mascaraRef}
                    data-pieza={pieza.id}
                    class="pieza-interactiva"
                    gltf-model="url(/modelos/mascara-maya.glb)"
                    position={`${pieza.x} 2.2 ${pieza.z}`}
                    rotation="0 0 0"
                    scale="0.06 0.06 0.06"
                    shadow="cast: true"
                  />

                  <a-box
                    data-pieza={pieza.id}
                    class="pieza-interactiva"
                    position={`${pieza.x} 2.35 ${pieza.z}`}
                    width="2"
                    height="1.6"
                    depth="1.6"
                    material="opacity: 0; transparent: true; depthWrite: false"
                  />
                </>
              ) : pieza.id === 2 ? (
                <>
                  <a-entity
                    ref={estelaRef}
                    data-pieza={pieza.id}
                    class="pieza-interactiva"
                    gltf-model="url(/modelos/estela-maya.glb)"
                    position={`${pieza.x} 1.6 ${pieza.z}`}
                    rotation="0 0 0"
                    scale="6 6 6"
                    shadow="cast: true"
                  />

                  <a-box
                    data-pieza={pieza.id}
                    class="pieza-interactiva"
                    position={`${pieza.x} 2.35 ${pieza.z}`}
                    width="2"
                    height="1.6"
                    depth="1.6"
                    material="opacity: 0; transparent: true; depthWrite: false"
                  />
                </>
              ) : pieza.id === 3 ? (
                <>
                  <a-entity
                    ref={vasijaRef}
                    data-pieza={pieza.id}
                    class="pieza-interactiva"
                    gltf-model="url(/modelos/vasija-maya.glb)"
                    position={`${pieza.x} 1.6 ${pieza.z}`}
                    rotation="0 0 0"
                    scale="5 5 5"
                    shadow="cast: true"
                  />

                  <a-box
                    data-pieza={pieza.id}
                    class="pieza-interactiva"
                    position={`${pieza.x} 2.35 ${pieza.z}`}
                    width="2"
                    height="1.6"
                    depth="1.6"
                    material="opacity: 0; transparent: true; depthWrite: false"
                  />
                </>
              ) : (
                <>
                  <a-box
                    position={`${pieza.x} 2.6 ${pieza.z - 0.06}`}
                    width="2.2"
                    height="2"
                    depth="0.12"
                    color="#202f2b"
                  />

                  <a-plane
                    data-pieza={pieza.id}
                    class="pieza-interactiva"
                    position={`${pieza.x} 2.6 ${pieza.z + 0.04}`}
                    width="2"
                    height="1.8"
                    material={`shader: flat; src: url(${pieza.imagen}); side: double; transparent: false`}
                  />
                </>
              )}
            </a-entity>
          ))}

          {/* VISITANTE Y CÁMARA */}
          <a-entity
            ref={jugadorRef}
            id="jugador-maya"
            position="0 0 4"
            wasd-controls="acceleration: 18"
          >
            <a-camera
              position="0 1.6 0"
              look-controls="pointerLockEnabled: false; touchEnabled: false"
              wasd-controls="enabled: false"
            >
              <a-cursor
                raycaster="objects: .pieza-interactiva"
                fuse="false"
                geometry="radiusInner: 0.012; radiusOuter: 0.02"
                material="color: #f1cf86; shader: flat; opacity: 0.9"
                animation__entrar="property: scale; to: 1.9 1.9 1.9; startEvents: mouseenter; dur: 150"
                animation__salir="property: scale; to: 1 1 1; startEvents: mouseleave; dur: 150"
              />
            </a-camera>
          </a-entity>
        </a-scene>

        {/* FICHA EN PANTALLA COMPLETA */}
        {pantallaCompleta && piezaActiva && (
          <div
            className="sala-informacion-fullscreen"
            style={indiceRecorrido >= 0 ? { bottom: "auto", top: "70px", maxHeight: "45vh", overflowY: "auto" } : undefined}
            aria-live="polite"
          >
            {informacionPieza()}
          </div>
        )}
      </div>

      {/* MENSAJE DE ERROR */}
      {error3D && (
        <p className="sala-error" role="alert">
          {error3D}
        </p>
      )}

      {/* INFORMACIÓN EN VISTA NORMAL */}
      {!pantallaCompleta && (
        <div className="sala-informacion" aria-live="polite">
          {piezaActiva ? (
            informacionPieza()
          ) : (
            <p>
              Recorre la sala y selecciona una pieza para
              descubrir su información cultural.
            </p>
          )}
        </div>
      )}
    </section>
  )
}

export default SalaVirtual