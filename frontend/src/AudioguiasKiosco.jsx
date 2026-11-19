
import { useEffect, useRef, useState } from 'react'

const narraciones = [
  {
    id: 'civilizacion',
    titulo: 'La civilización maya',
    icono: '🏛️',
    texto:
      'La civilización maya se desarrolló en Mesoamérica durante miles de años. Los mayas construyeron importantes ciudades, desarrollaron conocimientos matemáticos y astronómicos, y crearon un complejo sistema de escritura. Actualmente, los pueblos mayas mantienen vivas sus lenguas, tradiciones y conocimientos.'
  },
  {
    id: 'astronomia',
    titulo: 'Astronomía y calendarios',
    icono: '🌞',
    texto:
      'Los mayas observaron cuidadosamente el movimiento del Sol, la Luna y los planetas. Desarrollaron sistemas calendáricos como el Tzolkin de doscientos sesenta días y el Haab de trescientos sesenta y cinco días. Estos calendarios estaban relacionados con las ceremonias, la agricultura y la organización del tiempo.'
  },
  {
    id: 'arquitectura',
    titulo: 'Arquitectura maya',
    icono: '🏺',
    texto:
      'Las ciudades mayas contaban con templos, pirámides, palacios, plazas y canchas para el juego de pelota. Sitios como Palenque, Tikal y Chichén Itzá muestran la habilidad de sus constructores. La arquitectura también reflejaba creencias religiosas y conocimientos astronómicos.'
  }
]

export default function AudioguiasKiosco() {
  const [seleccionada, setSeleccionada] = useState(null)
  const [estado, setEstado] = useState('detenido')
  const [error, setError] = useState('')
  const vozActual = useRef(null)

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  function detener() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    vozActual.current = null
    setEstado('detenido')
  }

  function seleccionar(narracion) {
    detener()
    setError('')
    setSeleccionada(narracion)
  }

  function reproducir() {
    if (!seleccionada) return

    if (!('speechSynthesis' in window)) {
      setError('Este navegador no admite narración por voz.')
      return
    }

    if (estado === 'pausado' && vozActual.current) {
      window.speechSynthesis.resume()
      setEstado('reproduciendo')
      return
    }

    detener()
    setError('')

    const voz = new SpeechSynthesisUtterance(seleccionada.texto)
    voz.lang = 'es-MX'
    voz.rate = 0.9

    voz.onend = () => {
      if (vozActual.current === voz) {
        vozActual.current = null
        setEstado('detenido')
      }
    }

    voz.onerror = (evento) => {
      if (vozActual.current === voz) {
        vozActual.current = null
        setEstado('detenido')
        if (evento.error !== 'canceled' && evento.error !== 'interrupted') {
          setError('No se pudo reproducir la narración.')
        }
      }
    }

    vozActual.current = voz
    window.speechSynthesis.speak(voz)
    setEstado('reproduciendo')
  }

  function pausar() {
    if (estado === 'reproduciendo') {
      window.speechSynthesis.pause()
      setEstado('pausado')
    }
  }

  const boton = {
    padding: '16px 22px',
    margin: '8px',
    borderRadius: '12px',
    border: '2px solid #c9a45c',
    background: '#19483f',
    color: 'white',
    fontSize: '18px',
    cursor: 'pointer'
  }

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h3>🎧 Audioguías del Museo Maya</h3>
      <p>Selecciona una narración para escucharla.</p>

      {!seleccionada ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginTop: '25px'
          }}
        >
          {narraciones.map((narracion) => (
            <button
              key={narracion.id}
              type="button"
              style={boton}
              onClick={() => seleccionar(narracion)}
            >
              <div style={{ fontSize: '36px' }}>
                {narracion.icono}
              </div>
              {narracion.titulo}
            </button>
          ))}
        </div>
      ) : (
        <div style={{ marginTop: '25px' }}>
          <h3>{seleccionada.titulo}</h3>

          <p style={{ lineHeight: '1.8', fontSize: '18px' }}>
            {seleccionada.texto}
          </p>

          <div>
            <button type="button" style={boton} onClick={reproducir}>
              {estado === 'pausado' ? '▶ Continuar' : '▶ Reproducir'}
            </button>

            <button
              type="button"
              style={boton}
              onClick={pausar}
              disabled={estado !== 'reproduciendo'}
            >
              ⏸ Pausar
            </button>

            <button type="button" style={boton} onClick={detener}>
              ⏹ Detener
            </button>
          </div>

          <p>Estado: {estado}</p>
          {error && <p role="alert">{error}</p>}

          <button
            type="button"
            style={{ ...boton, background: '#9a7335' }}
            onClick={() => {
              detener()
              setSeleccionada(null)
            }}
          >
            ← Volver a las audioguías
          </button>
        </div>
      )}
    </div>
  )
}
