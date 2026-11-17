
import { useState } from 'react'

const diasTzolkin = [
  'Imix', 'Ik', 'Akbal', 'Kan', 'Chikchan',
  'Kimi', 'Manik', 'Lamat', 'Muluk', 'Ok',
  'Chuwen', 'Eb', 'Ben', 'Ix', 'Men',
  'Kib', 'Kaban', 'Etznab', 'Kawak', 'Ajaw'
]

const mesesHaab = [
  'Pop', 'Wo', 'Sip', 'Sotz', 'Sek',
  'Xul', 'Yaxkin', 'Mol', 'Chen', 'Yax',
  'Sak', 'Keh', 'Mak', 'Kankin', 'Muwan',
  'Pax', 'Kayab', 'Kumku', 'Wayeb'
]

// Correlación GMT 584283.
// Conversión educativa basada en ciclos calendáricos.
function convertirFecha(fechaTexto) {
  if (!fechaTexto) return null

  const [anio, mes, dia] = fechaTexto.split('-').map(Number)

  if (!anio || !mes || !dia) return null

  // Número de día juliano entero para una fecha gregoriana.
  const a = Math.floor((14 - mes) / 12)
  const y = anio + 4800 - a
  const m = mes + 12 * a - 3

  const jdn =
    dia +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045

  const diasMayas = jdn - 584283

  const modulo = (n, base) => ((n % base) + base) % base

  const numeroTzolkin = modulo(diasMayas + 3, 13) + 1
  const nombreTzolkin = diasTzolkin[modulo(diasMayas + 19, 20)]

  const diaHaab = modulo(diasMayas + 348, 365)
  const indiceMes = Math.floor(diaHaab / 20)

  const mesHaab = mesesHaab[indiceMes]
  const numeroHaab = diaHaab % 20

  return {
    tzolkin: `${numeroTzolkin} ${nombreTzolkin}`,
    haab: `${numeroHaab} ${mesHaab}`
  }
}

export default function CalendarioMaya() {
  const [fecha, setFecha] = useState('2026-11-13')
  const resultado = convertirFecha(fecha)

  return (
    <section id="calendario-maya" className="panel-experiencia">
      <h2>Calendario maya interactivo</h2>

      <p>
        Selecciona una fecha del calendario gregoriano
        y descubre su correspondencia aproximada
        en los ciclos calendáricos mayas.
      </p>

      <label htmlFor="fecha-maya">Selecciona una fecha</label>

      <input
        id="fecha-maya"
        type="date"
        value={fecha}
        min="0001-01-01"
        max="9999-12-31"
        onChange={(evento) => setFecha(evento.target.value)}
      />

      {resultado && (
        <div className="resultados-calendario" aria-live="polite">
          <div className="resultado-calendario">
            <h3>Tzolk'in · 260 días</h3>
            <p className="dato-grande">{resultado.tzolkin}</p>
            <p>
              Calendario ritual formado por la combinación
              de 13 números y 20 nombres de días.
            </p>
          </div>

          <div className="resultado-calendario">
            <h3>Haab' · 365 días</h3>
            <p className="dato-grande">{resultado.haab}</p>
            <p>
              Calendario de 18 meses de 20 días
              y un período adicional de cinco días,
              conocido como Wayeb'.
            </p>
          </div>
        </div>
      )}

      <p className="nota">
        Nota educativa: esta conversión utiliza la
        correlación GMT 584283. Existen distintas
        convenciones y correlaciones cronológicas
        en los estudios del calendario maya.
      </p>
    </section>
  )
}
