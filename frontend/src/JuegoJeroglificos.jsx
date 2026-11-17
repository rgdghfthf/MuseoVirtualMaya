
import { useState } from 'react'

const preguntas = [
  {
    pregunta: '¿Qué tipo de escritura utilizaban los antiguos mayas?',
    opciones: [
      'Alfabética exclusivamente',
      'Jeroglífica',
      'Cuneiforme',
      'Latina'
    ],
    correcta: 1,
    explicacion:
      'La escritura maya es un sistema jeroglífico que combina signos relacionados con palabras y sílabas.'
  },
  {
    pregunta: '¿Qué representaba el glifo Ajaw en distintos contextos?',
    opciones: [
      'Un gobernante o señor',
      'Una herramienta agrícola',
      'Un instrumento musical',
      'Una vasija ceremonial'
    ],
    correcta: 0,
    explicacion:
      'Ajaw es un término asociado con señores y gobernantes, y también aparece como nombre de un día del calendario maya.'
  },
  {
    pregunta: '¿Dónde se encuentran inscripciones jeroglíficas mayas?',
    opciones: [
      'Únicamente en papel',
      'Solamente en cerámica',
      'En estelas, monumentos y códices',
      'Exclusivamente en armas'
    ],
    correcta: 2,
    explicacion:
      'Los mayas registraron textos en piedra, cerámica, códices y otros soportes.'
  },
  {
    pregunta: '¿Qué información registraban muchas inscripciones mayas?',
    opciones: [
      'Solo recetas de cocina',
      'Fechas, gobernantes y acontecimientos',
      'Únicamente rutas marítimas',
      'Exclusivamente listas de animales'
    ],
    correcta: 1,
    explicacion:
      'Muchas inscripciones documentan acontecimientos dinásticos, rituales y fechas importantes.'
  },
  {
    pregunta: '¿Qué es un glifo silábico en la escritura maya?',
    opciones: [
      'Un signo que representa una sílaba',
      'Una escultura sin inscripción',
      'Un calendario completo',
      'Una pintura sin significado lingüístico'
    ],
    correcta: 0,
    explicacion:
      'Los signos silábicos representan sílabas y pueden combinarse con otros signos para escribir palabras.'
  }
]

export default function JuegoJeroglificos() {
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
    <section id="juego-jeroglificos" className="panel-experiencia">
      <h2>Descifra los jeroglíficos mayas</h2>
      <p>
        Aprende sobre la escritura maya resolviendo
        cinco desafíos educativos.
      </p>

      {terminado ? (
        <div>
          <h3>¡Desafío terminado!</h3>
          <p className="dato-grande">
            {puntos} de {preguntas.length} puntos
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
            aria-label="Progreso del desafío"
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
