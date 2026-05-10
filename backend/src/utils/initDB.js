const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function initDB() {
  const tempConn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  await tempConn.query(
    `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\` 
     CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  console.log(`✅ Base de datos '${process.env.DB_NAME}' lista`);
  await tempConn.end();

  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST,
    port:     process.env.DB_PORT,
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: false,
  });

  const tables = [
    `CREATE TABLE IF NOT EXISTS roles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nombre VARCHAR(50) NOT NULL UNIQUE,
      descripcion VARCHAR(200),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS usuarios (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nombre VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      rol_id INT NOT NULL DEFAULT 2,
      activo BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (rol_id) REFERENCES roles(id)
    )`,
    `CREATE TABLE IF NOT EXISTS categorias (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nombre VARCHAR(100) NOT NULL UNIQUE,
      descripcion VARCHAR(300),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS proveedores (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nombre VARCHAR(150) NOT NULL,
      ruc VARCHAR(11) UNIQUE,
      telefono VARCHAR(20),
      email VARCHAR(150),
      direccion VARCHAR(300),
      contacto_nombre VARCHAR(100),
      activo BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS productos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      codigo_sku VARCHAR(50) NOT NULL UNIQUE,
      nombre VARCHAR(200) NOT NULL,
      descripcion TEXT,
      categoria_id INT,
      proveedor_id INT,
      precio_compra DECIMAL(10,2) NOT NULL DEFAULT 0.00,
      precio_venta DECIMAL(10,2) NOT NULL DEFAULT 0.00,
      stock_actual INT NOT NULL DEFAULT 0,
      stock_minimo INT NOT NULL DEFAULT 10,
      unidad_medida VARCHAR(50) DEFAULT 'unidad',
      requiere_receta BOOLEAN DEFAULT FALSE,
      fecha_vencimiento DATE,
      ubicacion_estante VARCHAR(50),
      activo BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (categoria_id) REFERENCES categorias(id),
      FOREIGN KEY (proveedor_id) REFERENCES proveedores(id)
    )`,
    `CREATE TABLE IF NOT EXISTS clientes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      dni VARCHAR(8) UNIQUE,
      nombre VARCHAR(150) NOT NULL,
      telefono VARCHAR(20),
      email VARCHAR(150),
      historial_alergias TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS ventas (
      id INT AUTO_INCREMENT PRIMARY KEY,
      numero_boleta VARCHAR(20) NOT NULL UNIQUE,
      cliente_id INT,
      usuario_id INT NOT NULL,
      subtotal DECIMAL(10,2) NOT NULL DEFAULT 0.00,
      descuento DECIMAL(10,2) NOT NULL DEFAULT 0.00,
      total DECIMAL(10,2) NOT NULL DEFAULT 0.00,
      metodo_pago ENUM('efectivo','yape','plin','tarjeta','otro') DEFAULT 'efectivo',
      estado ENUM('completada','anulada','pendiente') DEFAULT 'completada',
      observaciones TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (cliente_id) REFERENCES clientes(id),
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )`,
    `CREATE TABLE IF NOT EXISTS venta_detalles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      venta_id INT NOT NULL,
      producto_id INT NOT NULL,
      cantidad INT NOT NULL,
      precio_unitario DECIMAL(10,2) NOT NULL,
      subtotal DECIMAL(10,2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE,
      FOREIGN KEY (producto_id) REFERENCES productos(id)
    )`,
    `CREATE TABLE IF NOT EXISTS alertas_stock (
      id INT AUTO_INCREMENT PRIMARY KEY,
      producto_id INT NOT NULL,
      tipo ENUM('bajo_stock','agotado','por_vencer','vencido') NOT NULL,
      mensaje VARCHAR(300),
      leida BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (producto_id) REFERENCES productos(id)
    )`,
    `CREATE TABLE IF NOT EXISTS movimientos_inventario (
      id INT AUTO_INCREMENT PRIMARY KEY,
      producto_id INT NOT NULL,
      usuario_id INT NOT NULL,
      tipo ENUM('entrada','salida','ajuste','venta') NOT NULL,
      cantidad INT NOT NULL,
      stock_anterior INT NOT NULL,
      stock_nuevo INT NOT NULL,
      motivo VARCHAR(300),
      referencia_id INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (producto_id) REFERENCES productos(id),
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )`,
  ];

  for (const query of tables) {
    await conn.query(query);
  }
  console.log('✅ Tablas creadas correctamente');

  const seeds = [
    `INSERT IGNORE INTO roles (nombre, descripcion) VALUES ('admin', 'Administrador con acceso total')`,
    `INSERT IGNORE INTO roles (nombre, descripcion) VALUES ('farmaceutico', 'Gestion de ventas e inventario')`,
    `INSERT IGNORE INTO roles (nombre, descripcion) VALUES ('cajero', 'Solo registro de ventas')`,
    `INSERT IGNORE INTO categorias (nombre, descripcion) VALUES ('Analgesicos', 'Medicamentos para el dolor')`,
    `INSERT IGNORE INTO categorias (nombre, descripcion) VALUES ('Antibioticos', 'Agentes antibacterianos')`,
    `INSERT IGNORE INTO categorias (nombre, descripcion) VALUES ('Vitaminas y Suplementos', 'Vitaminas, minerales y suplementos')`,
    `INSERT IGNORE INTO categorias (nombre, descripcion) VALUES ('Antigripales', 'Medicamentos para gripe y resfrios')`,
    `INSERT IGNORE INTO categorias (nombre, descripcion) VALUES ('Dermatologicos', 'Cremas, unguentos y productos para la piel')`,
    `INSERT IGNORE INTO categorias (nombre, descripcion) VALUES ('Gastrointestinales', 'Antiacidos, laxantes y digestivos')`,
    `INSERT IGNORE INTO categorias (nombre, descripcion) VALUES ('Cardiovasculares', 'Medicamentos para el corazon y presion')`,
    `INSERT IGNORE INTO categorias (nombre, descripcion) VALUES ('Insumos Medicos', 'Jeringas, gasas, guantes, etc.')`,
  ];

  for (const seed of seeds) {
    await conn.query(seed);
  }
  console.log('✅ Seeds insertados');

  const [admins] = await conn.query(
    "SELECT id FROM usuarios WHERE email = 'admin@novasalud.com'"
  );
  if (admins.length === 0) {
    const hash = await bcrypt.hash('admin123', 10);
    await conn.query(
      `INSERT INTO usuarios (nombre, email, password_hash, rol_id) VALUES (?, ?, ?, 1)`,
      ['Administrador', 'admin@novasalud.com', hash]
    );
    console.log('✅ Usuario admin creado → admin@novasalud.com / admin123');
  }

  await conn.end();
  console.log('🚀 Base de datos inicializada correctamente');
}

module.exports = initDB;
