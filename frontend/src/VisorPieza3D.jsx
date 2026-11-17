import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const MODELOS = {
  1: '/modelos3d/funeral_mask.glb',
  2: '/modelos3d/coba_mexico_stela_1.glb',
  3: '/modelos3d/archaeological_piece_3_-_pottery_vase.glb'
}

export default function VisorPieza3D({ piezaId = 1 }) {
  const contenedorRef = useRef(null)
  const [estado, setEstado] = useState('Cargando modelo 3D...')

  useEffect(() => {
    const contenedor = contenedorRef.current
    if (!contenedor) return

    let activo = true
    let animacion = null
    const punteros = new Map()
    let separacionAnterior = null
    let anteriorX = 0
    let anteriorY = 0
    let distancia = 4
    let objetoCargado = null
    const alto = 360

    setEstado('Cargando modelo 3D...')
    const escena = new THREE.Scene()
    escena.background = new THREE.Color('#14251e')

    const camara = new THREE.PerspectiveCamera(45, 1, 0.01, 100)
    camara.position.set(0, 0, distancia)
    camara.lookAt(0, 0, 0)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setSize(contenedor.clientWidth || 500, alto)
    renderer.domElement.style.touchAction = 'none'
    contenedor.appendChild(renderer.domElement)

    escena.add(new THREE.AmbientLight(0xffffff, 1.8))
    const luz = new THREE.DirectionalLight(0xffffff, 2.5)
    luz.position.set(3, 5, 6)
    escena.add(luz)
    const luzTrasera = new THREE.DirectionalLight(0xffd6a0, 1.5)
    luzTrasera.position.set(-4, 2, -4)
    escena.add(luzTrasera)

    const grupo = new THREE.Group()
    escena.add(grupo)

    function ajustarTamano() {
      const ancho = contenedor.clientWidth || 500
      camara.aspect = ancho / alto
      camara.updateProjectionMatrix()
      renderer.setSize(ancho, alto)
    }
    ajustarTamano()
    const observador = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(ajustarTamano)
      : null
    if (observador) observador.observe(contenedor)
    else window.addEventListener('resize', ajustarTamano)

    function liberarModelo(modelo) {
      const geometrias = new Set()
      const materiales = new Set()
      const texturas = new Set()
      modelo.traverse((nodo) => {
        if (nodo.geometry) geometrias.add(nodo.geometry)
        const mats = nodo.material
          ? (Array.isArray(nodo.material) ? nodo.material : [nodo.material])
          : []
        mats.forEach((mat) => {
          materiales.add(mat)
          Object.values(mat).forEach((valor) => {
            if (valor && valor.isTexture) texturas.add(valor)
          })
        })
      })
      geometrias.forEach((g) => g.dispose())
      texturas.forEach((t) => t.dispose())
      materiales.forEach((m) => m.dispose())
    }

    const loader = new GLTFLoader()
    loader.load(
      MODELOS[Number(piezaId)] || MODELOS[1],
      (gltf) => {
        const modelo = gltf.scene
        if (!activo) {
          liberarModelo(modelo)
          return
        }
        objetoCargado = modelo

        // Medir el modelo antes de escalarlo.
        modelo.updateMatrixWorld(true)
        const caja = new THREE.Box3().setFromObject(modelo)
        if (caja.isEmpty()) {
          setEstado('El archivo no contiene una figura visible.')
          return
        }

        const dimensiones = caja.getSize(new THREE.Vector3())
        const mayor = Math.max(dimensiones.x, dimensiones.y, dimensiones.z)
        if (!Number.isFinite(mayor) || mayor <= 0) {
          setEstado('El modelo tiene dimensiones no válidas.')
          return
        }

        // Escalar primero; después calcular el centro real.
        modelo.scale.multiplyScalar(2.3 / mayor)
        modelo.updateMatrixWorld(true)
        const cajaAjustada = new THREE.Box3().setFromObject(modelo)
        const centroAjustado = cajaAjustada.getCenter(new THREE.Vector3())
        modelo.position.sub(centroAjustado)
        modelo.updateMatrixWorld(true)

        grupo.add(modelo)
        setEstado('')
      },
      undefined,
      (error) => {
        if (!activo) return
        console.error('Error al cargar GLB:', error)
        setEstado('No se pudo cargar el modelo 3D. Revisa la consola del navegador.')
      }
    )

    const canvas = renderer.domElement
    function presionar(e) {
      punteros.set(e.pointerId, { x: e.clientX, y: e.clientY })
      canvas.setPointerCapture(e.pointerId)
      if (punteros.size === 1) {
        anteriorX = e.clientX
        anteriorY = e.clientY
      }
      if (punteros.size === 2) {
        const [a, b] = [...punteros.values()]
        separacionAnterior = Math.hypot(a.x - b.x, a.y - b.y)
      }
    }
    function mover(e) {
      if (!punteros.has(e.pointerId)) return
      punteros.set(e.pointerId, { x: e.clientX, y: e.clientY })

      if (punteros.size === 2) {
        const [a, b] = [...punteros.values()]
        const separacion = Math.hypot(a.x - b.x, a.y - b.y)
        if (separacionAnterior !== null && separacionAnterior > 0) {
          // Separar los dedos acerca la cámara; juntarlos la aleja.
          distancia = THREE.MathUtils.clamp(
            distancia * (separacionAnterior / separacion), 2, 10
          )
          camara.position.z = distancia
        }
        separacionAnterior = separacion
      } else if (punteros.size === 1) {
        grupo.rotation.y += (e.clientX - anteriorX) * 0.01
        grupo.rotation.x += (e.clientY - anteriorY) * 0.01
        anteriorX = e.clientX
        anteriorY = e.clientY
      }
    }
    function soltar(e) {
      punteros.delete(e.pointerId)
      separacionAnterior = null
      if (punteros.size === 1) {
        const restante = [...punteros.values()][0]
        anteriorX = restante.x
        anteriorY = restante.y
      }
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId)
      }
    }
    function zoom(e) {
      e.preventDefault()
      distancia = THREE.MathUtils.clamp(distancia + e.deltaY * 0.004, 2, 10)
      camara.position.z = distancia
    }
    canvas.addEventListener('pointerdown', presionar)
    canvas.addEventListener('pointermove', mover)
    canvas.addEventListener('pointerup', soltar)
    canvas.addEventListener('pointercancel', soltar)
    canvas.addEventListener('wheel', zoom, { passive: false })

    function dibujar() {
      animacion = requestAnimationFrame(dibujar)
      renderer.render(escena, camara)
    }
    dibujar()

    return () => {
      activo = false
      cancelAnimationFrame(animacion)
      if (observador) observador.disconnect()
      else window.removeEventListener('resize', ajustarTamano)
      canvas.removeEventListener('pointerdown', presionar)
      canvas.removeEventListener('pointermove', mover)
      canvas.removeEventListener('pointerup', soltar)
      canvas.removeEventListener('pointercancel', soltar)
      canvas.removeEventListener('wheel', zoom)
      if (objetoCargado) liberarModelo(objetoCargado)
      renderer.dispose()
      canvas.remove()
    }
  }, [piezaId])

  return (
    <div>
      <div
        ref={contenedorRef}
        style={{ width: '100%', height: '360px', overflow: 'hidden', borderRadius: '12px' }}
      />
      {estado && <p role="status" style={{ textAlign: 'center' }}>{estado}</p>}
      <p style={{ textAlign: 'center' }}>
        Arrastra para girar · Usa la rueda del mouse o dos dedos para hacer zoom
      </p>
    </div>
  )
}
