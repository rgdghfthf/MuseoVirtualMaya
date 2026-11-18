
import { useState } from 'react'
import '@google/model-viewer'

const PIEZAS = [
  {
    id: 1,
    nombre: 'Máscara funeraria maya',
    modelo: '/modelos3d/funeral_mask.glb'
  },
  {
    id: 2,
    nombre: 'Estela maya de Cobá',
    modelo: '/modelos3d/coba_mexico_stela_1.glb'
  },
  {
    id: 3,
    nombre: 'Vasija maya',
    modelo: '/modelos3d/archaeological_piece_3_-_pottery_vase.glb'
  }
]

export default function RealidadAumentada() {
  const [piezaId, setPiezaId] = useState(1)

  const pieza = PIEZAS.find((item) => item.id === piezaId)

  return (
    <section style={{ padding: '24px', textAlign: 'center' }}>
      <h2>Realidad aumentada maya</h2>

      <p>
        Explora las piezas arqueológicas en 3D y descubre cómo
        se verían en tu propio entorno mediante realidad aumentada.
      </p>

      <div style={{ margin: '20px 0' }}>
        <label htmlFor="seleccionar-pieza-ar">
          Selecciona una pieza:
        </label>

        <select
          id="seleccionar-pieza-ar"
          value={piezaId}
          onChange={(e) => setPiezaId(Number(e.target.value))}
          style={{ marginLeft: '10px', padding: '10px' }}
        >
          {PIEZAS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.nombre}
            </option>
          ))}
        </select>
      </div>

      <model-viewer
        key={pieza.id}
        src={pieza.modelo}
        alt={`Modelo tridimensional de ${pieza.nombre}`}
        camera-controls
        auto-rotate
        ar
        ar-modes="webxr scene-viewer quick-look"
        ar-scale="auto"
        shadow-intensity="1"
        exposure="1"
        style={{
          width: '100%',
          height: '420px',
          backgroundColor: '#14251e',
          borderRadius: '14px'
        }}
      >
        <button
          slot="ar-button"
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '12px 20px',
            border: 'none',
            borderRadius: '8px',
            backgroundColor: '#d4af37',
            color: '#14251e',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          Ver en realidad aumentada
        </button>
      </model-viewer>

      <h3>{pieza.nombre}</h3>

      <p>
        Gira la pieza con el dedo o el mouse.
        Utiliza un dispositivo compatible para activar la cámara
        y visualizarla en realidad aumentada.
      </p>
    </section>
  )
}
