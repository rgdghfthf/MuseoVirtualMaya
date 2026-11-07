
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors({
  origin: 'http://localhost:5173'
}));

app.use(express.json());

// Ruta principal
app.get('/', (req, res) => {
  res.json({
    mensaje: 'Bienvenido a la API del Museo Virtual Maya',
    estado: 'funcionando'
  });
});

// Primera ruta de piezas arqueológicas
app.get('/api/piezas', (req, res) => {
  res.json([
    {
      id: 1,
      nombre: 'Máscara ceremonial maya',
      descripcion: 'Pieza de ejemplo para el catálogo del museo.'
    },
    {
      id: 2,
      nombre: 'Estela maya',
      descripcion: 'Pieza de ejemplo para el catálogo del museo.'
    },
    {
      id: 3,
      nombre: 'Vasija maya',
      descripcion: 'Pieza de ejemplo para el catálogo del museo.'
    }
  ]);
});

app.listen(PORT, () => {
  console.log(
    `Servidor del Museo Virtual Maya en http://localhost:${PORT}`
  );
});
