
CREATE DATABASE IF NOT EXISTS museo_virtual_maya
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE museo_virtual_maya;

-- Usuarios del sistema
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol ENUM('admin', 'cliente') DEFAULT 'cliente',
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Piezas arqueológicas del museo
CREATE TABLE piezas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    cultura VARCHAR(100) DEFAULT 'Maya',
    periodo VARCHAR(100),
    ubicacion VARCHAR(200),
    imagen_url VARCHAR(500),
    modelo_3d_url VARCHAR(500),
    audio_url VARCHAR(500),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Réplicas de la tienda
CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    imagen_url VARCHAR(500),
    pieza_id INT,
    FOREIGN KEY (pieza_id) REFERENCES piezas(id)
        ON DELETE SET NULL,
    CHECK (precio >= 0),
    CHECK (stock >= 0)
);

-- Carritos de compra
CREATE TABLE carritos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Detalles del carrito
CREATE TABLE carrito_detalles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    carrito_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad INT NOT NULL DEFAULT 1,
    FOREIGN KEY (carrito_id) REFERENCES carritos(id)
        ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id),
    UNIQUE (carrito_id, producto_id),
    CHECK (cantidad > 0)
);

-- Pedidos de la tienda
CREATE TABLE pedidos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    estado ENUM(
        'pendiente',
        'pagado',
        'cancelado'
    ) DEFAULT 'pendiente',
    fecha_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    CHECK (total >= 0)
);

-- Productos de cada pedido
CREATE TABLE pedido_detalles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pedido_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id),
    CHECK (cantidad > 0),
    CHECK (precio_unitario >= 0)
);

-- Datos ficticios para probar la galería
INSERT INTO piezas (nombre, descripcion, periodo)
VALUES
(
    'Máscara maya',
    'Pieza de ejemplo para el catálogo del museo.',
    'Por documentar'
),
(
    'Estela maya',
    'Pieza de ejemplo para el catálogo del museo.',
    'Por documentar'
),
(
    'Vasija maya',
    'Pieza de ejemplo para el catálogo del museo.',
    'Por documentar'
);
