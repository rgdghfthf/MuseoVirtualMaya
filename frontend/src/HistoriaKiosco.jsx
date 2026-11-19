
import { useState } from 'react'

const temas = [
  {
    id: 'origen',
    icono: '🌿',
    titulo: 'Origen de la civilización maya',
    descripcion:
      'La civilización maya se desarrolló en Mesoamérica, principalmente en territorios que hoy corresponden al sureste de México, Guatemala, Belice y partes de Honduras y El Salvador. Sus primeras comunidades agrícolas surgieron durante el periodo Preclásico, antes del año 1000 a. C.'
  },
  {
    id: 'ciudades',
    icono: '🏛️',
    titulo: 'Ciudades y arquitectura',
    descripcion:
      'Los mayas construyeron ciudades con templos, pirámides, palacios, plazas y observatorios. Entre sus principales centros urbanos destacan Tikal, Palenque, Calakmul y Chichén Itzá. Sus construcciones reflejan conocimientos de ingeniería, arte y astronomía.'
  },
  {
    id: 'matematicas',
    icono: '🔢',
    titulo: 'Matemáticas y astronomía',
    descripcion:
      'Los mayas desarrollaron un sistema numérico vigesimal, basado en el número veinte, y utilizaron un símbolo para representar el cero. Observaron los movimientos del Sol, la Luna y Venus, y elaboraron calendarios para organizar actividades rituales y agrícolas.'
  },
  {
    id: 'escritura',
    icono: '📜',
    titulo: 'Escritura y conocimientos',
    descripcion:
      'Los mayas desarrollaron un complejo sistema de escritura jeroglífica. Registraron acontecimientos históricos, genealogías de gobernantes, fechas y ceremonias en monumentos, cerámica y códices. Sus conocimientos también incluyeron medicina, agricultura y arte.'
  }
]

export default function HistoriaKiosco() {
  const [temaSeleccionado, setTemaSeleccionado] = useState(null)

  const estiloBoton = {
    padding: '22px',
    borderRadius: '12px',
    border: '2px solid #c9a45c',
    background: '#19483f',
    color: '#ffffff',
    fontSize: '18px',
    cursor: 'pointer'
  }

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h3>📜 Historia de la civilización maya</h3>

      {!temaSeleccionado ? (
        <>
          <p>Selecciona un tema para conocer más sobre los mayas.</p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              marginTop: '25px'
            }}
          >
            {temas.map((tema) => (
              <button
                key={tema.id}
                type="button"
                style={estiloBoton}
                onClick={() => setTemaSeleccionado(tema)}
              >
                <div style={{ fontSize: '36px' }}>
                  {tema.icono}
                </div>
                {tema.titulo}
              </button>
            ))}
          </div>
        </>
      ) : (
        <article style={{ maxWidth: '750px', margin: '25px auto' }}>
          <div style={{ fontSize: '48px' }}>
            {temaSeleccionado.icono}
          </div>

          <h3>{temaSeleccionado.titulo}</h3>

          <p
            style={{
              fontSize: '19px',
              lineHeight: '1.8',
              textAlign: 'left'
            }}
          >
            {temaSeleccionado.descripcion}
          </p>

          <button
            type="button"
            style={{ ...estiloBoton, marginTop: '20px' }}
            onClick={() => setTemaSeleccionado(null)}
          >
            ← Volver a los temas
          </button>
        </article>
      )}
    </div>
  )
}
