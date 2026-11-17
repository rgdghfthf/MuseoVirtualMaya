import { useEffect, useRef } from 'react'
import './Portada.css'

/* ─────────────────────────────────────────────
   PORTADA CINEMATOGRÁFICA
   · Rueda calendárica animada (SVG)
   · Selva en capas con paralaje
   · Luciérnagas doradas (canvas)
   ───────────────────────────────────────────── */

const ORO = '#d6ae5e'

function generador(semilla) {
  let s = semilla % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/* Glifo-rostro inventado (decorativo, no es escritura real) */
function Glifo({ semilla }) {
  const azar = generador(semilla * 97 + 13)
  const ojo = azar()
  const boca = azar()
  const adorno = azar()
  const oreja = azar() > 0.5

  return (
    <g fill="none" stroke={ORO} strokeWidth="1.5" strokeLinecap="round">
      <rect x="-13" y="-13" width="26" height="26" rx="7" />

      {ojo > 0.5 ? (
        <>
          <circle cx="-5" cy="-3" r="2.4" />
          <circle cx="5" cy="-3" r="2.4" />
        </>
      ) : (
        <>
          <path d="M-8 -3h6M2 -3h6" />
          <circle cx="-5" cy="-3" r="0.9" fill={ORO} />
          <circle cx="5" cy="-3" r="0.9" fill={ORO} />
        </>
      )}

      {boca > 0.6 ? (
        <path d="M-6 6h12M-3 6v3M0 6v3M3 6v3" />
      ) : boca > 0.3 ? (
        <path d="M-6 6q6 5 12 0" />
      ) : (
        <path d="M-5 7h10" />
      )}

      {adorno > 0.6 ? (
        <>
          <circle cx="-5" cy="-9" r="1" fill={ORO} />
          <circle cx="0" cy="-9" r="1" fill={ORO} />
          <circle cx="5" cy="-9" r="1" fill={ORO} />
        </>
      ) : adorno > 0.3 ? (
        <path d="M-6 -9h12" />
      ) : (
        <path d="M0 -10v-2M-4 -10l-1-2M4 -10l1-2" />
      )}

      {oreja && (
        <>
          <circle cx="-17" cy="0" r="2.2" />
          <circle cx="17" cy="0" r="2.2" />
        </>
      )}
    </g>
  )
}

/* Número maya: puntos (1) y barras (5) */
function NumeroMaya({ n }) {
  const barras = Math.floor(n / 5)
  const puntos = n % 5
  const alto = barras * 7 + (puntos ? 9 : 0)
  let y = -alto / 2
  const piezas = []

  if (puntos) {
    const ancho = (puntos - 1) * 8
    for (let i = 0; i < puntos; i++) {
      piezas.push(
        <circle
          key={`p${i}`}
          cx={-ancho / 2 + i * 8}
          cy={y + 3}
          r="2.6"
          fill={ORO}
        />
      )
    }
    y += 9
  }

  for (let i = 0; i < barras; i++) {
    piezas.push(
      <rect
        key={`b${i}`}
        x="-13"
        y={y + i * 7}
        width="26"
        height="4.4"
        rx="2.2"
        fill={ORO}
      />
    )
  }

  return <g>{piezas}</g>
}

function Capa({ clase, children }) {
  return (
    <svg
      className={`rueda-capa ${clase || ''}`}
      viewBox="0 0 600 600"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

/* Cada anillo es su propio SVG: gira en la GPU sin repintar */
function RuedaMaya() {
  const cartuchos = Array.from({ length: 20 }, (_, i) => i)
  const numeros = Array.from({ length: 13 }, (_, i) => i + 1)
  const marcas = Array.from({ length: 52 }, (_, i) => i)

  return (
    <div className="rueda" role="img" aria-label="Rueda calendárica maya decorativa">
      <Capa>
        <defs>
          <radialGradient id="sol-brillo">
            <stop offset="0" stopColor="#f6dc9a" stopOpacity="0.95" />
            <stop offset="0.5" stopColor={ORO} stopOpacity="0.35" />
            <stop offset="1" stopColor={ORO} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="rueda-fondo">
            <stop offset="0" stopColor="#0f2b24" stopOpacity="0.92" />
            <stop offset="1" stopColor="#07110f" stopOpacity="0.92" />
          </radialGradient>
        </defs>
        <circle cx="300" cy="300" r="296" fill="url(#rueda-fondo)" />
        <circle cx="300" cy="300" r="292" fill="none" stroke={ORO} strokeOpacity="0.55" />
        <circle cx="300" cy="300" r="236" fill="none" stroke={ORO} strokeOpacity="0.55" />
        <circle cx="300" cy="300" r="160" fill="none" stroke={ORO} strokeOpacity="0.5" />
        <circle cx="300" cy="300" r="118" fill="none" stroke={ORO} strokeOpacity="0.35" />
      </Capa>

      {/* 20 signos de día */}
      <Capa clase="anillo-lento">
        {cartuchos.map((i) => (
          <g
            key={i}
            transform={`rotate(${i * 18} 300 300) translate(300 38)`}
          >
            <g transform="scale(1.32)">
              <Glifo semilla={i + 3} />
            </g>
          </g>
        ))}
      </Capa>

      {/* 52 marcas de la Rueda Calendárica */}
      <Capa clase="anillo-inverso">
        <circle cx="300" cy="300" r="222" fill="none" stroke={ORO} strokeOpacity="0.28" strokeDasharray="2 6" />
        {marcas.map((i) => (
          <line
            key={i}
            x1="300"
            y1="80"
            x2="300"
            y2={i % 13 === 0 ? 96 : 88}
            stroke={ORO}
            strokeOpacity={i % 13 === 0 ? 0.95 : 0.5}
            strokeWidth={i % 13 === 0 ? 2.4 : 1.2}
            transform={`rotate(${(i * 360) / 52} 300 300)`}
          />
        ))}
      </Capa>

      {/* 13 números */}
      <Capa clase="anillo-medio">
        {numeros.map((n, i) => (
          <g
            key={n}
            transform={`rotate(${(i * 360) / 13} 300 300) translate(300 168)`}
          >
            <NumeroMaya n={n} />
          </g>
        ))}
      </Capa>

      {/* Sol */}
      <Capa clase="sol-latido">
        <circle cx="300" cy="300" r="96" fill="url(#sol-brillo)" />
      </Capa>

      <Capa clase="anillo-lento">
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            d="M300 214l5 26h-10z"
            fill={ORO}
            fillOpacity={i % 2 ? 0.45 : 0.9}
            transform={`rotate(${i * 22.5} 300 300)`}
          />
        ))}
      </Capa>

      <Capa>
        <circle cx="300" cy="300" r="46" fill="#07110f" stroke={ORO} strokeWidth="1.6" />
        <path d="M300 262l7 31 31 7-31 7-7 31-7-31-31-7 31-7z" fill={ORO} />
        <circle cx="300" cy="300" r="7" fill="#07110f" />
      </Capa>
    </div>
  )
}

/* Siluetas de selva generadas con una semilla fija */
function perfil(semilla, base, amplitud, ruido) {
  const azar = generador(semilla)
  const fase = azar() * 6
  let d = 'M0 400 L0 ' + base
  for (let x = 0; x <= 1600; x += 16) {
    const onda =
      Math.sin(x / 190 + fase) * amplitud +
      Math.sin(x / 71 + fase * 2) * amplitud * 0.4
    const copa = azar() * ruido
    d += ` L${x} ${(base - onda - copa).toFixed(1)}`
  }
  return d + ' L1600 400 Z'
}

function Selva() {
  return (
    <div className="selva" aria-hidden="true">
      <svg className="selva-capa selva-fondo" viewBox="0 0 1600 400" preserveAspectRatio="none">
        <path d={perfil(11, 250, 38, 22)} fill="#10241e" />
      </svg>

      <svg className="selva-capa selva-templo" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice">
        <path d={perfil(23, 290, 30, 26)} fill="#0b1b16" />
        {/* Templo escalonado con crestería */}
        <g fill="#0b1b16" stroke="#d6ae5e" strokeOpacity="0.28">
          <path d="M1130 330h260v-26h-30v-26h-30v-26h-30v-26h-20v-14h-20v14h-20v26h-30v26h-30v26h-30z" />
          <path d="M1228 232h44v-34h-8v-14h-28v14h-8z" fill="#0d211b" />
        </g>
        <path d="M1233 184h34M1240 170h20" stroke="#d6ae5e" strokeOpacity="0.4" />
      </svg>

      <svg className="selva-capa selva-frente" viewBox="0 0 1600 400" preserveAspectRatio="none">
        <path d={perfil(37, 335, 24, 34)} fill="#050a08" />
      </svg>
    </div>
  )
}

function Luciernagas() {
  const ref = useRef(null)

  useEffect(() => {
    const lienzo = ref.current
    if (!lienzo) return

    const reducir = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const ctx = lienzo.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let ancho = 0
    let alto = 0
    let cuadro = 0
    let visible = true
    let particulas = []

    function medir() {
      const caja = lienzo.getBoundingClientRect()
      ancho = caja.width
      alto = caja.height
      lienzo.width = ancho * dpr
      lienzo.height = alto * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function nueva(inicial) {
      return {
        x: Math.random() * ancho,
        y: inicial ? Math.random() * alto : alto + 10,
        r: Math.random() * 1.7 + 0.5,
        vy: -(Math.random() * 0.28 + 0.08),
        vx: (Math.random() - 0.5) * 0.15,
        fase: Math.random() * 6.28,
        color: Math.random() > 0.35 ? '214,174,94' : '95,215,185'
      }
    }

    function pintar(t) {
      ctx.clearRect(0, 0, ancho, alto)
      ctx.globalCompositeOperation = 'lighter'

      for (const p of particulas) {
        p.x += p.vx + Math.sin(t / 2200 + p.fase) * 0.14
        p.y += p.vy
        if (p.y < -12) Object.assign(p, nueva(false))

        const a = 0.22 + 0.6 * Math.abs(Math.sin(t / 1300 + p.fase))
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 7)
        g.addColorStop(0, `rgba(${p.color},${a})`)
        g.addColorStop(1, `rgba(${p.color},0)`)
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 7, 0, 6.283)
        ctx.fill()
      }

      if (!reducir && visible) {
        cuadro = requestAnimationFrame(pintar)
      }
    }

    function iniciar() {
      cancelAnimationFrame(cuadro)
      cuadro = requestAnimationFrame(pintar)
    }

    medir()
    particulas = Array.from(
      { length: Math.round(Math.min(90, ancho / 15)) },
      () => nueva(true)
    )
    iniciar()

    const observador = new IntersectionObserver(([entrada]) => {
      visible = entrada.isIntersecting
      if (visible && !reducir) iniciar()
    })
    observador.observe(lienzo)

    window.addEventListener('resize', medir)

    return () => {
      cancelAnimationFrame(cuadro)
      observador.disconnect()
      window.removeEventListener('resize', medir)
    }
  }, [])

  return <canvas ref={ref} className="luciernagas" aria-hidden="true" />
}

export default function Portada() {
  const ref = useRef(null)

  // Paralaje suave con el mouse
  useEffect(() => {
    const seccion = ref.current
    if (!seccion) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    function mover(evento) {
      const caja = seccion.getBoundingClientRect()
      const x = (evento.clientX - caja.left) / caja.width - 0.5
      const y = (evento.clientY - caja.top) / caja.height - 0.5
      seccion.style.setProperty('--px', (x * 2).toFixed(3))
      seccion.style.setProperty('--py', (y * 2).toFixed(3))
    }

    seccion.addEventListener('pointermove', mover)
    return () => seccion.removeEventListener('pointermove', mover)
  }, [])

  return (
    <section className="portada" id="inicio" ref={ref}>
      <div className="portada-cielo" aria-hidden="true" />

      <div className="portada-rueda" aria-hidden="true">
        <RuedaMaya />
      </div>

      <Selva />
      <Luciernagas />
      <div className="portada-niebla" aria-hidden="true" />

      <div className="portada-texto">
        <span className="portada-etiqueta">
          Colección digital · Mesoamérica
        </span>

        <h1>
          <span className="linea">
            <span style={{ '--i': 0 }}>Descubre el</span>
          </span>
          <span className="linea">
            <span style={{ '--i': 1 }}>legado de la</span>
          </span>
          <span className="linea">
            <span style={{ '--i': 2 }}>
              <em>cultura maya</em>
            </span>
          </span>
        </h1>

        <p>
          Explora la historia, el arte y las tradiciones
          de una de las civilizaciones más fascinantes
          de Mesoamérica.
        </p>

        <div className="portada-acciones">
          <a className="boton" href="#coleccion">
            Explorar el museo
          </a>
          <a className="boton boton-secundario" href="#sala-virtual">
            Entrar a la sala 3D
          </a>
        </div>
      </div>

      <div className="portada-pie">
        <a href="#coleccion" className="portada-desliza">
          <i aria-hidden="true" />
          Desciende
        </a>
        <span>20.6843° N · 88.5678° O</span>
      </div>
    </section>
  )
}

const sitios = [
  'Tikal',
  'Palenque',
  'Copán',
  'Chichén Itzá',
  'Calakmul',
  'Uxmal',
  'Caracol',
  'Quiriguá',
  'Bonampak',
  'Tulum'
]

export function CintaSitios() {
  const lista = [...sitios, ...sitios]

  return (
    <div className="cinta" aria-hidden="true">
      <div className="cinta-pista">
        {lista.map((sitio, i) => (
          <span key={i}>
            {sitio}
            <i />
          </span>
        ))}
      </div>
    </div>
  )
}
