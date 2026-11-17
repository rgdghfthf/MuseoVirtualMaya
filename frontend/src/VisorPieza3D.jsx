
import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function VisorPieza3D({ piezaId = 1 }) {
  const contenedorRef = useRef(null)

  useEffect(() => {
    const contenedor = contenedorRef.current
    if (!contenedor) return

    const ancho = contenedor.clientWidth || 500
    const alto = 360

    const escena = new THREE.Scene()
    escena.background = new THREE.Color('#14251e')

 const camara = new THREE.PerspectiveCamera(45, ancho / alto, 0.1, 100)
camara.position.set(0, 0, 5)
camara.lookAt(0, 0, 0)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(ancho, alto)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    contenedor.appendChild(renderer.domElement)

    escena.add(new THREE.AmbientLight(0xffffff, 1.5))

    const luz = new THREE.DirectionalLight(0xffdf9c, 3)
    luz.position.set(3, 5, 4)
    escena.add(luz)

    const grupo = new THREE.Group()
    escena.add(grupo)

    const jade = new THREE.MeshStandardMaterial({
      color: '#25866e',
      roughness: 0.35,
      metalness: 0.15
    })

    const piedra = new THREE.MeshStandardMaterial({
      color: '#b8a68b',
      roughness: 0.95
    })

    const ceramica = new THREE.MeshStandardMaterial({
      color: '#ad6846',
      roughness: 0.75
    })

    const agregar = (geometria, material, x = 0, y = 0, z = 0) => {
      const objeto = new THREE.Mesh(geometria, material)
      objeto.position.set(x, y, z)
      grupo.add(objeto)
      return objeto
    }

    if (Number(piezaId) === 1) {
      // Representación inicial de máscara de jade
      const rostro = agregar(
        new THREE.SphereGeometry(1, 32, 24),
        jade
      )
      rostro.scale.set(0.8, 1.15, 0.35)

      agregar(new THREE.SphereGeometry(0.13), piedra, -0.3, 0.2, 0.32)
      agregar(new THREE.SphereGeometry(0.13), piedra, 0.3, 0.2, 0.32)
      agregar(new THREE.BoxGeometry(0.25, 0.4, 0.2), jade, 0, -0.15, 0.38)
      agregar(new THREE.BoxGeometry(0.55, 0.08, 0.08), piedra, 0, -0.6, 0.32)
    } else if (Number(piezaId) === 2) {
      // Representación inicial de estela de piedra
      agregar(new THREE.BoxGeometry(1.4, 2.5, 0.4), piedra)

      for (let i = 0; i < 5; i++) {
        agregar(
          new THREE.BoxGeometry(0.9, 0.08, 0.05),
          jade,
          0,
          0.8 - i * 0.38,
          0.23
        )
      }
    } else {
      // Representación inicial de vasija cerámica
      const puntos = [
        new THREE.Vector2(0, -1),
        new THREE.Vector2(0.45, -1),
        new THREE.Vector2(0.75, -0.5),
        new THREE.Vector2(0.85, 0.4),
        new THREE.Vector2(0.65, 0.9),
        new THREE.Vector2(0.65, 1)
      ]

      agregar(new THREE.LatheGeometry(puntos, 48), ceramica)

// Decoraciones visibles para apreciar el giro de la vasija
const decoracion = new THREE.MeshStandardMaterial({
  color: '#3b2118',
  roughness: 0.8
})

// Símbolos decorativos alrededor de la vasija
for (let i = 0; i < 8; i++) {
  const angulo = (i / 8) * Math.PI * 2

  const simbolo = agregar(
    new THREE.BoxGeometry(0.16, 0.32, 0.035),
    decoracion,
    Math.sin(angulo) * 0.86,
    0.05,
    Math.cos(angulo) * 0.86
  )

  simbolo.rotation.y = angulo
}

// Franja decorativa frontal
agregar(
  new THREE.BoxGeometry(0.55, 0.12, 0.05),
  decoracion,
  0,
  -0.55,
  0.69
)

    }

    let presionando = false
    let anteriorX = 0
    let anteriorY = 0
    let distancia = 5

    const alPresionar = (e) => {
      presionando = true
      anteriorX = e.clientX
      anteriorY = e.clientY
      renderer.domElement.setPointerCapture(e.pointerId)
    }

    const alMover = (e) => {
      if (!presionando) return

      grupo.rotation.y += (e.clientX - anteriorX) * 0.01
      grupo.rotation.x += (e.clientY - anteriorY) * 0.01

      anteriorX = e.clientX
      anteriorY = e.clientY
    }

    const alSoltar = () => {
      presionando = false
    }

    const alZoom = (e) => {
      e.preventDefault()
      distancia = THREE.MathUtils.clamp(
        distancia + e.deltaY * 0.005,
        2.5,
        9
      )
      camara.position.z = distancia
    }

    const canvas = renderer.domElement
    canvas.style.touchAction = 'none'

    canvas.addEventListener('pointerdown', alPresionar)
    canvas.addEventListener('pointermove', alMover)
    canvas.addEventListener('pointerup', alSoltar)
    canvas.addEventListener('pointercancel', alSoltar)
    canvas.addEventListener('wheel', alZoom, { passive: false })

    const alRedimensionar = () => {
      const nuevoAncho = contenedor.clientWidth || 500
      camara.aspect = nuevoAncho / alto
      camara.updateProjectionMatrix()
      renderer.setSize(nuevoAncho, alto)
    }

    window.addEventListener('resize', alRedimensionar)

    let animacion
    const dibujar = () => {
      animacion = requestAnimationFrame(dibujar)
      renderer.render(escena, camara)
    }

    dibujar()

    return () => {
      cancelAnimationFrame(animacion)
      window.removeEventListener('resize', alRedimensionar)

      canvas.removeEventListener('pointerdown', alPresionar)
      canvas.removeEventListener('pointermove', alMover)
      canvas.removeEventListener('pointerup', alSoltar)
      canvas.removeEventListener('pointercancel', alSoltar)
      canvas.removeEventListener('wheel', alZoom)

      grupo.traverse((objeto) => {
        if (objeto.isMesh) objeto.geometry.dispose()
      })

      jade.dispose()
      piedra.dispose()
      ceramica.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }, [piezaId])

  return (
    <div>
      <div
        ref={contenedorRef}
        style={{
          width: '100%',
          height: '360px',
          overflow: 'hidden',
          borderRadius: '12px'
        }}
      />
      <p style={{ textAlign: 'center' }}>
        Arrastra para girar · Usa la rueda del mouse para acercar
      </p>
    </div>
  )
}
