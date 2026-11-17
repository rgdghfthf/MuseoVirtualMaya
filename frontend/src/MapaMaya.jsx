
import { useState } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const ciudades = [
  {
    id: 'chichen',
    nombre: 'Chichén Itzá',
    pais: 'México',
    region: 'Yucatán',
    coordenadas: [20.6843, -88.5678],
    periodo: 'Clásico Terminal y Posclásico Temprano',
    descripcion:
      'Chichén Itzá fue uno de los grandes centros del norte de Yucatán. Destaca por El Castillo, el Gran Juego de Pelota y su arquitectura monumental.',
    enlace: 'https://es.wikipedia.org/wiki/Chich%C3%A9n_Itz%C3%A1'
  },
  {
    id: 'palenque',
    nombre: 'Palenque',
    pais: 'México',
    region: 'Chiapas',
    coordenadas: [17.4848, -92.0467],
    periodo: 'Clásico',
    descripcion:
      'Palenque es conocida por sus templos, inscripciones jeroglíficas y la tumba del gobernante K’inich Janaab’ Pakal.',
    enlace: 'https://es.wikipedia.org/wiki/Palenque_(zona_arqueol%C3%B3gica)'
  },
  {
    id: 'tikal',
    nombre: 'Tikal',
    pais: 'Guatemala',
    region: 'Petén',
    coordenadas: [17.2220, -89.6237],
    periodo: 'Clásico',
    descripcion:
      'Tikal fue una de las ciudades más poderosas del período Clásico maya. Sus grandes templos se levantan sobre la selva del Petén.',
    enlace: 'https://es.wikipedia.org/wiki/Tikal'
  },
  {
    id: 'copan',
    nombre: 'Copán',
    pais: 'Honduras',
    region: 'Copán',
    coordenadas: [14.8406, -89.1417],
    periodo: 'Clásico',
    descripcion:
      'Copán destaca por sus estelas esculpidas, su arquitectura y la famosa Escalinata de los Jeroglíficos.',
    enlace: 'https://es.wikipedia.org/wiki/Cop%C3%A1n_(sitio_arqueol%C3%B3gico)'
  }
]

const iconoMaya = L.divIcon({
  className: '',
  html: `
    <div style="
      width: 28px;
      height: 28px;
      background: #0b1210;
      border: 2px solid #d6ae5e;
      border-radius: 50%;
      box-shadow: 0 0 0 4px #d6ae5e33, 0 3px 10px #0008;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #d6ae5e;
      font-size: 14px;
    ">◆</div>
  `,
  iconSize: [34, 34],
  iconAnchor: [17, 17]
})

function CentrarMapa({ ciudad }) {
  const mapa = useMap()

  function centrar() {
    mapa.flyTo(ciudad.coordenadas, 8, {
      duration: 1.2
    })
  }

  return (
    <button
      type="button"
      onClick={centrar}
      style={{ display: 'none' }}
    >
      Centrar
    </button>
  )
}

function ActualizarCentro({ ciudad }) {
  const mapa = useMap()

  // La selección cambia el centro del mapa.
  // Se usa un componente independiente para
  // mantener la lógica fuera del mapa principal.
  const [anterior, setAnterior] = useState(ciudad.id)

  if (anterior !== ciudad.id) {
    setAnterior(ciudad.id)
    mapa.flyTo(ciudad.coordenadas, 8, {
      duration: 1.2
    })
  }

  return null
}

export default function MapaMaya() {
  const [seleccionada, setSeleccionada] = useState(ciudades[0])

  return (
    <section id="mapa-maya" className="panel-experiencia ancho">
      <h2>Explora el mundo maya</h2>

      <p>
        Recorre el territorio de la antigua
        civilización maya. Selecciona los marcadores
        para descubrir sus ciudades arqueológicas.
      </p>

      <div className="mapa-marco">
       <MapContainer
  center={[17.8, -89.8]}
  zoom={6}
  scrollWheelZoom={false}
  style={{ height: '100%', width: '100%' }}
>
  <TileLayer
    attribution='&copy; OpenStreetMap contributors'
    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
    maxZoom={19}
  />
          {ciudades.map((ciudad) => (
            <Marker
              key={ciudad.id}
              position={ciudad.coordenadas}
              icon={iconoMaya}
              eventHandlers={{
                click: () => setSeleccionada(ciudad)
              }}
            >
              <Popup>
                <strong>{ciudad.nombre}</strong>
                <p>{ciudad.region}, {ciudad.pais}</p>
              </Popup>
            </Marker>
          ))}

          <ActualizarCentro ciudad={seleccionada} />
        </MapContainer>
      </div>

      <div className="mapa-ciudades">
        {ciudades.map((ciudad) => (
          <button
            key={ciudad.id}
            type="button"
            onClick={() => setSeleccionada(ciudad)}
            className={
              seleccionada.id === ciudad.id
                ? 'mapa-ciudad activa'
                : 'mapa-ciudad'
            }
          >
            {ciudad.nombre}
          </button>
        ))}
      </div>

      <article className="mapa-ficha">
        <h3>{seleccionada.nombre}</h3>

        <p>
          <strong>Ubicación:</strong>{' '}
          {seleccionada.region}, {seleccionada.pais}
        </p>

        <p>
          <strong>Período destacado:</strong>{' '}
          {seleccionada.periodo}
        </p>

        <p>{seleccionada.descripcion}</p>

        <a
          href={seleccionada.enlace}
          target="_blank"
          rel="noopener noreferrer"
        >
          Conocer más
        </a>
      </article>
    </section>
  )
}
