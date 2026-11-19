
import { useState } from 'react'
import './KioscoMaya.css'
import HistoriaKiosco from './HistoriaKiosco'
import AudioguiasKiosco from './AudioguiasKiosco'

export default function KioscoMaya({
  piezas = [],
  onAbrirExperiencia
}) {
  const [pantalla, setPantalla] = useState('inicio')
  const [piezaSeleccionada, setPiezaSeleccionada] = useState(null)

const actividades = [
  {
    id: 'jeroglificos',
    titulo: 'Descifra los jeroglíficos',
    icono: '🔎'
  },
  {
    id: 'calendario',
    titulo: 'Calendario maya',
    icono: '📅'
  },
  {
    id: 'mapa',
    titulo: 'Explora el mundo maya',
    icono: '🌎'
  },
  {
    id: 'cuestionario',
    titulo: 'Cuestionario maya',
    icono: '❓'
  }
]

  const opciones = [
    { id: 'piezas', titulo: 'Explorar piezas mayas', icono: '🏺' },
    { id: 'historia', titulo: 'Historia maya', icono: '📜' },
    { id: 'audioguias', titulo: 'Audioguías', icono: '🎧' },
    { id: 'experiencias', titulo: 'Experiencias interactivas', icono: '🎮' }
  ]

  const estiloBoton = {
    padding: '22px',
    borderRadius: '12px',
    border: '2px solid #c9a45c',
    background: '#19483f',
    color: 'white',
    fontSize: '18px',
    cursor: 'pointer'
  }

  function volver() {
    if (piezaSeleccionada) {
      setPiezaSeleccionada(null)
    } else {
      setPantalla('inicio')
    }
  }

  return (
    <section
className="kiosco-maya"
      style={{
        padding: '35px',
        background: '#102b27',
        color: 'white',
        borderRadius: '18px',
        textAlign: 'center'
      }}
    >
      <h2>🏛️ Kiosco Interactivo Maya</h2>
      <p>Explora y descubre la civilización maya</p>

      {pantalla === 'inicio' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginTop: '25px'
          }}
        >
          {opciones.map((opcion) => (
            <button
              key={opcion.id}
              type="button"
              style={estiloBoton}
              onClick={() => setPantalla(opcion.id)}
            >
              <span style={{ fontSize: '36px' }}>
                {opcion.icono}
              </span>
              <div>{opcion.titulo}</div>
            </button>
          ))}
        </div>
      )}

      {pantalla === 'piezas' && !piezaSeleccionada && (
        <div>
          <h3>🏺 Colección de piezas mayas</h3>

          {piezas.length === 0 ? (
            <p>No hay piezas disponibles en este momento.</p>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '15px',
                marginTop: '25px'
              }}
            >
              {piezas.map((pieza) => (
                <button
                  key={pieza.id}
                  type="button"
                  style={estiloBoton}
                  onClick={() => setPiezaSeleccionada(pieza)}
                >
                  🏺 {pieza.nombre}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {pantalla === 'piezas' && piezaSeleccionada && (
        <div style={{ marginTop: '25px' }}>
          <h3>{piezaSeleccionada.nombre}</h3>

          <p style={{ lineHeight: '1.8', fontSize: '18px' }}>
            {piezaSeleccionada.descripcion ||
              'Descripción no disponible.'}
          </p>
        </div>
      )}

      {pantalla === 'historia' && <HistoriaKiosco />}

{pantalla === 'experiencias' && (
  <div style={{ marginTop: '25px' }}>
    <h3>🎮 Experiencias interactivas</h3>

    <p>Selecciona una actividad para comenzar.</p>

    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginTop: '25px'
      }}
    >
      {actividades.map((actividad) => (
        <button
          key={actividad.id}
          type="button"
          style={estiloBoton}
          onClick={() => onAbrirExperiencia?.(actividad.id)}
        >
          <div style={{ fontSize: '36px' }}>
            {actividad.icono}
          </div>
          {actividad.titulo}
        </button>
      ))}
    </div>
  </div>
)}
{pantalla === 'audioguias' && <AudioguiasKiosco />}

{pantalla !== 'inicio' &&
  pantalla !== 'piezas' &&
  pantalla !== 'historia' &&
  pantalla !== 'audioguias' &&
pantalla !== 'experiencias' && (
        <div style={{ marginTop: '25px' }}>
          <h3>
            {opciones.find((opcion) => opcion.id === pantalla)?.titulo}
          </h3>
          <p>Próximamente integraremos esta experiencia.</p>
        </div>
      )}

      {pantalla !== 'inicio' && (
        <button
          type="button"
          onClick={volver}
          style={{
            ...estiloBoton,
            marginTop: '30px',
            background: '#9a7335'
          }}
        >
          ← {piezaSeleccionada ? 'Volver a las piezas' : 'Volver al inicio'}
        </button>
      )}
    </section>
  )
}
