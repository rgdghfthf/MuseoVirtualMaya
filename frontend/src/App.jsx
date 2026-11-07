
import './App.css'

function App() {
  return (
    <div className="museo">
      <header className="encabezado">
        <h2>Museo Virtual Maya</h2>

        <nav>
          <a href="#inicio">Inicio</a>
          <a href="#coleccion">Colección</a>
          <a href="#experiencias">Experiencias</a>
          <a href="#tienda">Tienda</a>
        </nav>
      </header>

      <main>
        <section className="portada" id="inicio">
          <h1>Descubre el legado de la cultura maya</h1>

          <p>
            Explora la historia, el arte y las tradiciones
            de una de las civilizaciones más fascinantes
            de Mesoamérica.
          </p>

          <a className="boton" href="#coleccion">
            Explorar el museo
          </a>
        </section>

        <section className="contenido" id="coleccion">
          <h2>Nuestra colección</h2>
          <p>
            Próximamente podrás explorar tres piezas
            arqueológicas recreadas en 3D.
          </p>
        </section>

        <section className="contenido" id="experiencias">
          <h2>Experiencias interactivas</h2>
          <p>
            Recorre nuestra sala virtual y descubre
            las piezas mediante realidad aumentada.
          </p>
        </section>

        <section className="contenido" id="tienda">
          <h2>Tienda de réplicas</h2>
          <p>
            Conoce nuestras réplicas inspiradas
            en el patrimonio cultural maya.
          </p>
        </section>
      </main>

      <footer>
        <p>© 2026 Museo Virtual Maya</p>
      </footer>
    </div>
  )
}

export default App
