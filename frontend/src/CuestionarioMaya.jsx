
import { useState } from 'react'

const preguntas = [
  {
    pregunta: '¿En qué región se desarrolló la civilización maya?',
    opciones: ['Europa', 'Mesoamérica', 'Oceanía', 'África'],
    correcta: 1,
    explicacion: 'La civilización maya se desarrolló en Mesoamérica.'
  },
  {
    pregunta: '¿Cuál de estas ciudades pertenece a la civilización maya?',
    opciones: ['Teotihuacán', 'Tenochtitlan', 'Tikal', 'Monte Albán'],
    correcta: 2,
    explicacion: 'Tikal fue una de las principales ciudades mayas del período Clásico.'
  },
  {
    pregunta: '¿Cómo se llama el calendario ritual maya de 260 días?',
    opciones: ["Tzolk'in", "Haab'", 'Gregoriano', 'Juliano'],
    correcta: 0,
    explicacion: "El Tzolk'in combina 13 números y 20 nombres de días."
  },
  {
    pregunta: '¿Qué sistema numérico utilizaban los mayas?',
    opciones: ['Decimal', 'Binario', 'Sexagesimal', 'Vigesimal'],
    correcta: 3,
    explicacion: 'El sistema numérico maya tenía como base el número 20.'
  },
  {
    pregunta: '¿Qué símbolo utilizaban los mayas para representar el cero?',
    opciones: ['Una estrella', 'Una concha', 'Una flecha', 'Una espiral'],
    correcta: 1,
    explicacion: 'Una representación habitual del cero maya tiene forma de concha.'
  },
  {
    pregunta: '¿Qué era una estela maya?',
    opciones: [
      'Un instrumento musical',
      'Una embarcación',
      'Un monumento de piedra',
      'Una herramienta agrícola'
    ],
    correcta: 2,
    explicacion: 'Las estelas son monumentos de piedra que pueden contener imágenes e inscripciones.'
  },
  {
    pregunta: '¿Qué producto agrícola fue fundamental en la alimentación maya?',
    opciones: ['Maíz', 'Trigo', 'Arroz', 'Avena'],
    correcta: 0,
    explicacion: 'El maíz fue un alimento esencial en la vida y cultura maya.'
  },
  {
    pregunta: '¿Qué tipo de escritura desarrollaron los mayas?',
    opciones: [
      'Cuneiforme',
      'Alfabeto latino',
      'Rúnica',
      'Jeroglífica'
    ],
    correcta: 3,
    explicacion: 'La escritura maya combinaba signos logográficos y silábicos.'
  },
  {
    pregunta: '¿En qué país se encuentra la ciudad maya de Copán?',
    opciones: ['México', 'Honduras', 'Belice', 'Guatemala'],
    correcta: 1,
    explicacion: 'El sitio arqueológico de Copán se encuentra en Honduras.'
  },
  {
    pregunta: '¿Cuál de estas construcciones se encuentra en Chichén Itzá?',
    opciones: [
      'El Castillo o templo de Kukulkán',
      'El Coliseo',
      'El Partenón',
      'La Gran Pirámide de Guiza'
    ],
    correcta: 0,
    explicacion: 'El Castillo, también conocido como templo de Kukulkán, es uno de los monumentos más conocidos de Chichén Itzá.'
  }
]

export default function CuestionarioMaya() {
  const [indice, setIndice] = useState(0)
  const [respuesta, setRespuesta] = useState(null)
  const [puntos, setPuntos] = useState(0)

  const terminado = indice >= preguntas.length
  const actual = preguntas[indice]

  function responder(opcion) {
    if (respuesta !== null) return

    setRespuesta(opcion)

    if (opcion === actual.correcta) {
      setPuntos((anterior) => anterior + 1)
    }
  }

  function siguiente() {
    setIndice((anterior) => anterior + 1)
    setRespuesta(null)
  }

  function reiniciar() {
    setIndice(0)
    setRespuesta(null)
    setPuntos(0)
  }

  return (
    <section id="cuestionario-maya" className="panel-experiencia">
      <h2>Cuestionario maya</h2>

      <p>
        Pon a prueba tus conocimientos sobre
        la civilización maya.
      </p>

      {terminado ? (
        <div aria-live="polite">
          <h3>¡Cuestionario terminado!</h3>

          <p className="dato-grande">
            {puntos} de {preguntas.length} puntos
          </p>

          <p>
            {puntos === preguntas.length
              ? '¡Excelente! Dominas este cuestionario.'
              : puntos >= 7
                ? '¡Muy bien! Tienes buenos conocimientos.'
                : puntos >= 4
                  ? '¡Buen intento! Sigue aprendiendo.'
                  : 'Continúa explorando el museo y vuelve a intentarlo.'}
          </p>

          <button
            className="boton"
            type="button"
            onClick={reiniciar}
          >
            Volver a jugar
          </button>
        </div>
      ) : (
        <div>
          <p className="contador-pregunta">
            Pregunta {indice + 1} de {preguntas.length}
          </p>

          <div
            className="progreso"
            role="progressbar"
            aria-label="Progreso del cuestionario"
            aria-valuenow={indice}
            aria-valuemin={0}
            aria-valuemax={preguntas.length}
          >
            <div
              style={{
                width: `${(indice / preguntas.length) * 100}%`
              }}
            />
          </div>

          <h3>{actual.pregunta}</h3>

          <div className="opciones">
            {actual.opciones.map((opcion, posicion) => (
              <button
                key={posicion}
                type="button"
                disabled={respuesta !== null}
                onClick={() => responder(posicion)}
                className={
                  respuesta !== null &&
                  posicion === actual.correcta
                    ? 'opcion correcta'
                    : respuesta === posicion
                      ? 'opcion incorrecta'
                      : 'opcion'
                }
              >
                {opcion}
              </button>
            ))}
          </div>

          {respuesta !== null && (
            <div role="status" className="retroalimentacion">
              <h3>
                {respuesta === actual.correcta
                  ? '¡Respuesta correcta!'
                  : 'Respuesta incorrecta'}
              </h3>

              <p>{actual.explicacion}</p>

              <button
                className="boton"
                type="button"
                onClick={siguiente}
              >
                {indice === preguntas.length - 1
                  ? 'Ver resultados'
                  : 'Siguiente pregunta'}
              </button>
            </div>
          )}

          <p className="puntuacion">
            Puntuación: {puntos} puntos
          </p>
        </div>
      )}
    </section>
  )
}
