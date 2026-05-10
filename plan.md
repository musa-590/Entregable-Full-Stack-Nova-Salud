# 💊 Nova Salud — Plan de Desarrollo del Sistema de Gestión Farmacéutica

> Documento técnico para agente de IA (OpenCode). Seguir cada fase en orden estricto. No omitir pasos ni archivos.

---

## 📋 Resumen del Proyecto

| Campo              | Detalle                                      |
|--------------------|----------------------------------------------|
| **Cliente**        | Botica Nova Salud                            |
| **Tipo**           | Sistema Web de Gestión Farmacéutica          |
| **Frontend**       | React + Vite + React Router v6 + Tailwind CSS |
| **Backend**        | Node.js + Express.js                         |
| **Base de datos**  | MySQL (XAMPP)                                |
| **Arquitectura**   | REST API desacoplada (carpetas separadas)    |
| **Puerto Frontend**| 5173                                         |
| **Puerto Backend** | 3001                                         |
| **Puerto MySQL**   | 3306 (XAMPP default)                         |

---

## 🗂️ Estructura de Carpetas Final

```
nova-salud/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                  # Conexión MySQL + auto-create tables
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── productController.js
│   │   │   ├── saleController.js
│   │   │   ├── categoryController.js
│   │   │   ├── supplierController.js
│   │   │   └── dashboardController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js      # Verificación JWT
│   │   │   └── errorHandler.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── product.routes.js
│   │   │   ├── sale.routes.js
│   │   │   ├── category.routes.js
│   │   │   ├── supplier.routes.js
│   │   │   └── dashboard.routes.js
│   │   └── utils/
│   │       └── initDB.js              # Script de creación de tablas
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js                      # Entry point
│
├── frontend/
│   ├── public/
│   │   └── favicon.ico
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js               # Instancia Axios configurada
│   │   ├── assets/
│   │   │   └── logo.svg
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   ├── Button.jsx
│   │   │   │   ├── Input.jsx
│   │   │   │   ├── Modal.jsx
│   │   │   │   ├── Badge.jsx
│   │   │   │   ├── Table.jsx
│   │   │   │   ├── Card.jsx
│   │   │   │   ├── Alert.jsx
│   │   │   │   └── Spinner.jsx
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── Layout.jsx
│   │   │   └── shared/
│   │   │       ├── StockAlert.jsx     # Alerta de bajo stock
│   │   │       ├── SearchBar.jsx
│   │   │       └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── AlertContext.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useProducts.js
│   │   │   └── useSales.js
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Inventory/
│   │   │   │   ├── InventoryPage.jsx
│   │   │   │   ├── ProductForm.jsx
│   │   │   │   └── ProductDetail.jsx
│   │   │   ├── Sales/
│   │   │   │   ├── SalesPage.jsx
│   │   │   │   ├── NewSale.jsx
│   │   │   │   └── SaleDetail.jsx
│   │   │   ├── Suppliers/
│   │   │   │   └── SuppliersPage.jsx
│   │   │   └── Reports/
│   │   │       └── ReportsPage.jsx
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── productService.js
│   │   │   ├── saleService.js
│   │   │   └── dashboardService.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── vite.config.js
│
└── README.md
```

---

## 🎨 Sistema de Diseño — Nova Salud

### Paleta de Colores Corporativos (Neutros + Accent Farmacéutico)

```js
// tailwind.config.js → extend.colors
colors: {
  brand: {
    50:  '#f0f9f4',
    100: '#dcf0e5',
    200: '#bbe1cc',
    300: '#8bcaac',
    400: '#57ae84',
    500: '#34916a',   // ← PRIMARY (verde salud)
    600: '#267557',
    700: '#1e5d46',
    800: '#1a4a38',
    900: '#163d2f',
    950: '#0b2219',
  },
  neutral: {
    50:  '#f8f9fa',
    100: '#f1f3f5',
    200: '#e9ecef',
    300: '#dee2e6',
    400: '#ced4da',
    500: '#adb5bd',
    600: '#6c757d',
    700: '#495057',
    800: '#343a40',
    900: '#212529',
    950: '#141618',
  },
  accent: {
    blue:   '#3b82f6',   // Informativo
    amber:  '#f59e0b',   // Advertencia de stock
    red:    '#ef4444',   // Crítico / Vencido
    teal:   '#14b8a6',   // Éxito secundario
  }
}
```

### Tipografía

```css
/* index.css - Importar desde Google Fonts */
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');

/* Aplicar en body */
font-family: 'DM Sans', sans-serif;
/* Monospace para SKU, precios, cantidades */
font-family: 'DM Mono', monospace;
```

### Clases Tailwind Reutilizables

```css
/* Botón primario */
.btn-primary: bg-brand-500 hover:bg-brand-600 text-white font-medium px-4 py-2 rounded-lg transition-colors

/* Botón secundario */
.btn-secondary: bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-medium px-4 py-2 rounded-lg transition-colors

/* Card */
.card: bg-white rounded-xl border border-neutral-200 shadow-sm p-6

/* Input */
.input-field: w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent

/* Badge stock */
.badge-ok:      bg-brand-100 text-brand-700 text-xs font-medium px-2 py-0.5 rounded-full
.badge-low:     bg-amber-100 text-amber-700 text-xs font-medium px-2 py-0.5 rounded-full
.badge-critical: bg-red-100 text-red-700 text-xs font-medium px-2 py-0.5 rounded-full
```

---

## 🗄️ Fase 1 — Base de Datos MySQL

### Esquema Completo de Tablas

El archivo `backend/src/utils/initDB.js` debe contener **todas** las queries `CREATE TABLE IF NOT EXISTS` en el orden correcto (respetando foreign keys).

```sql
-- 1. Roles de usuario
CREATE TABLE IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE,
  descripcion VARCHAR(200),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Usuarios del sistema
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol_id INT NOT NULL DEFAULT 2,
  activo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (rol_id) REFERENCES roles(id)
);

-- 3. Categorías de productos
CREATE TABLE IF NOT EXISTS categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  descripcion VARCHAR(300),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Proveedores
CREATE TABLE IF NOT EXISTS proveedores (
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
);

-- 5. Productos / Medicamentos
CREATE TABLE IF NOT EXISTS productos (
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
);

-- 6. Clientes
CREATE TABLE IF NOT EXISTS clientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  dni VARCHAR(8) UNIQUE,
  nombre VARCHAR(150) NOT NULL,
  telefono VARCHAR(20),
  email VARCHAR(150),
  historial_alergias TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Ventas (cabecera)
CREATE TABLE IF NOT EXISTS ventas (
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
);

-- 8. Detalle de ventas
CREATE TABLE IF NOT EXISTS venta_detalles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  venta_id INT NOT NULL,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- 9. Alertas de stock
CREATE TABLE IF NOT EXISTS alertas_stock (
  id INT AUTO_INCREMENT PRIMARY KEY,
  producto_id INT NOT NULL,
  tipo ENUM('bajo_stock','agotado','por_vencer','vencido') NOT NULL,
  mensaje VARCHAR(300),
  leida BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- 10. Movimientos de inventario (auditoría)
CREATE TABLE IF NOT EXISTS movimientos_inventario (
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
);
```

### Seeds Iniciales (insertar después de crear tablas)

```sql
-- Roles
INSERT IGNORE INTO roles (nombre, descripcion) VALUES
  ('admin', 'Administrador con acceso total'),
  ('farmaceutico', 'Gestión de ventas e inventario'),
  ('cajero', 'Solo registro de ventas');

-- Usuario administrador por defecto
-- Password: admin123 (bcrypt hash generado al inicializar)
-- El hash real se genera en initDB.js con bcrypt.hash()

-- Categorías base
INSERT IGNORE INTO categorias (nombre, descripcion) VALUES
  ('Analgésicos', 'Medicamentos para el dolor'),
  ('Antibióticos', 'Agentes antibacterianos'),
  ('Vitaminas y Suplementos', 'Vitaminas, minerales y suplementos'),
  ('Antigripales', 'Medicamentos para gripe y resfríos'),
  ('Dermatológicos', 'Cremas, ungüentos y productos para la piel'),
  ('Gastrointestinales', 'Antiácidos, laxantes y digestivos'),
  ('Cardiovasculares', 'Medicamentos para el corazón y presión'),
  ('Insumos Médicos', 'Jeringas, gasas, guantes, etc.');
```

---

## ⚙️ Fase 2 — Backend (Express.js)

### 2.1 `package.json`

```json
{
  "name": "nova-salud-backend",
  "version": "1.0.0",
  "type": "commonjs",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.18.3",
    "express-validator": "^7.0.1",
    "jsonwebtoken": "^9.0.2",
    "mysql2": "^3.9.7",
    "morgan": "^1.10.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.0"
  }
}
```

### 2.2 `.env`

```env
# Base de Datos
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=nova_salud_db

# JWT
JWT_SECRET=nova_salud_secret_key_2024_cambiar_en_produccion
JWT_EXPIRES_IN=8h

# Servidor
PORT=3001
NODE_ENV=development

# CORS
FRONTEND_URL=http://localhost:5173
```

### 2.3 `backend/src/config/db.js`

```js
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:     process.env.DB_HOST,
  port:     process.env.DB_PORT,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '-05:00', // Peru UTC-5
});

module.exports = pool;
```

### 2.4 `backend/src/utils/initDB.js`

Este archivo debe:
1. Conectarse sin especificar DB y crear `nova_salud_db` si no existe.
2. Reconectar con la DB ya seleccionada.
3. Ejecutar todos los `CREATE TABLE IF NOT EXISTS` en orden.
4. Ejecutar los seeds con `INSERT IGNORE`.
5. Crear el usuario admin con contraseña hasheada con bcrypt.
6. Loguear `✅ Tabla 'X' lista` por cada tabla.
7. NO interrumpir el servidor si las tablas ya existen.

```js
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function initDB() {
  // Paso 1: conexión sin DB para crearla si no existe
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

  // Paso 2: conexión con la DB
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST,
    port:     process.env.DB_PORT,
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: false,
  });

  // Paso 3: Crear tablas (en orden, con IF NOT EXISTS)
  const tables = [
    // ... todas las queries CREATE TABLE IF NOT EXISTS del esquema anterior
    // Pegar cada query como elemento de array
  ];

  for (const query of tables) {
    await conn.query(query);
  }

  // Paso 4: Seeds
  // ... INSERT IGNORE de roles y categorías

  // Paso 5: Admin por defecto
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
```

### 2.5 `backend/server.js`

```js
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const initDB = require('./src/utils/initDB');
const errorHandler = require('./src/middleware/errorHandler');

// Routes
const authRoutes      = require('./src/routes/auth.routes');
const productRoutes   = require('./src/routes/product.routes');
const saleRoutes      = require('./src/routes/sale.routes');
const categoryRoutes  = require('./src/routes/category.routes');
const supplierRoutes  = require('./src/routes/supplier.routes');
const dashboardRoutes = require('./src/routes/dashboard.routes');

const app = express();

// Middlewares globales
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// Rutas
app.use('/api/auth',       authRoutes);
app.use('/api/products',   productRoutes);
app.use('/api/sales',      saleRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/suppliers',  supplierRoutes);
app.use('/api/dashboard',  dashboardRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'Nova Salud API' }));

// Error handler global
app.use(errorHandler);

const PORT = process.env.PORT || 3001;

// Inicializar DB y luego arrancar servidor
initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Error inicializando la base de datos:', err);
    process.exit(1);
  });
```

### 2.6 Middleware Auth JWT

```js
// backend/src/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) return res.status(401).json({ message: 'Token requerido' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    return res.status(403).json({ message: 'Token inválido o expirado' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.rol)) {
    return res.status(403).json({ message: 'Sin permisos para esta acción' });
  }
  next();
};

module.exports = { authenticate, authorize };
```

### 2.7 Error Handler Global

```js
// backend/src/middleware/errorHandler.js
const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.message);
  const status = err.status || 500;
  res.status(status).json({
    error: true,
    message: err.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
```

### 2.8 Endpoints REST completos

#### Auth Routes (`/api/auth`)

| Método | Ruta       | Descripción           | Auth |
|--------|------------|-----------------------|------|
| POST   | `/login`   | Login, retorna JWT    | ❌   |
| GET    | `/me`      | Perfil del usuario    | ✅   |
| POST   | `/logout`  | Invalidar sesión      | ✅   |
| PUT    | `/change-password` | Cambiar contraseña | ✅ |

#### Products Routes (`/api/products`)

| Método | Ruta              | Descripción                    | Auth |
|--------|-------------------|--------------------------------|------|
| GET    | `/`               | Listar productos (con filtros) | ✅   |
| GET    | `/:id`            | Detalle de producto            | ✅   |
| POST   | `/`               | Crear producto                 | ✅ admin/farm |
| PUT    | `/:id`            | Actualizar producto            | ✅ admin/farm |
| DELETE | `/:id`            | Desactivar producto (soft)     | ✅ admin |
| GET    | `/alerts/low-stock` | Productos con bajo stock     | ✅   |
| PATCH  | `/:id/stock`      | Ajustar stock manualmente      | ✅ admin/farm |
| GET    | `/search?q=`      | Búsqueda rápida por nombre/SKU | ✅   |

#### Sales Routes (`/api/sales`)

| Método | Ruta        | Descripción                    | Auth |
|--------|-------------|--------------------------------|------|
| GET    | `/`         | Listar ventas (con filtros)    | ✅   |
| GET    | `/:id`      | Detalle de venta con items     | ✅   |
| POST   | `/`         | Registrar nueva venta          | ✅   |
| PUT    | `/:id/cancel` | Anular venta (restaura stock) | ✅ admin |
| GET    | `/report/daily` | Reporte ventas del día     | ✅   |

#### Dashboard Routes (`/api/dashboard`)

| Método | Ruta        | Descripción                    | Auth |
|--------|-------------|--------------------------------|------|
| GET    | `/stats`    | KPIs principales               | ✅   |
| GET    | `/alerts`   | Alertas activas de stock       | ✅   |
| GET    | `/top-products` | Productos más vendidos      | ✅   |
| PATCH  | `/alerts/:id/read` | Marcar alerta como leída  | ✅   |

---

## 💻 Fase 3 — Frontend (React + Vite)

### 3.1 `package.json`

```json
{
  "name": "nova-salud-frontend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev":     "vite",
    "build":   "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "axios":           "^1.7.2",
    "react":           "^18.3.1",
    "react-dom":       "^18.3.1",
    "react-router-dom":"^6.23.1",
    "recharts":        "^2.12.7",
    "lucide-react":    "^0.383.0"
  },
  "devDependencies": {
    "@types/react":        "^18.3.3",
    "@types/react-dom":    "^18.3.0",
    "@vitejs/plugin-react":"^4.3.0",
    "autoprefixer":        "^10.4.19",
    "postcss":             "^8.4.38",
    "tailwindcss":         "^3.4.4",
    "vite":                "^5.2.12"
  }
}
```

### 3.2 `vite.config.js`

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
```

### 3.3 `tailwind.config.js`

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#f0f9f4',
          100: '#dcf0e5',
          200: '#bbe1cc',
          300: '#8bcaac',
          400: '#57ae84',
          500: '#34916a',
          600: '#267557',
          700: '#1e5d46',
          800: '#1a4a38',
          900: '#163d2f',
          950: '#0b2219',
        },
      },
    },
  },
  plugins: [],
};
```

### 3.4 `src/index.css`

```css
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  * { box-sizing: border-box; }
  body {
    font-family: 'DM Sans', sans-serif;
    background-color: #f8f9fa;
    color: #212529;
    -webkit-font-smoothing: antialiased;
  }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #f1f3f5; }
  ::-webkit-scrollbar-thumb { background: #ced4da; border-radius: 3px; }
}

@layer components {
  .btn-primary {
    @apply bg-brand-500 hover:bg-brand-600 text-white font-medium px-4 py-2 rounded-lg 
           transition-all duration-200 flex items-center gap-2 text-sm disabled:opacity-50 
           disabled:cursor-not-allowed active:scale-95;
  }
  .btn-secondary {
    @apply bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-medium px-4 py-2 
           rounded-lg transition-all duration-200 flex items-center gap-2 text-sm 
           active:scale-95;
  }
  .btn-danger {
    @apply bg-red-50 hover:bg-red-100 text-red-600 font-medium px-4 py-2 rounded-lg 
           transition-all duration-200 flex items-center gap-2 text-sm active:scale-95;
  }
  .card {
    @apply bg-white rounded-xl border border-neutral-200 shadow-sm;
  }
  .input-field {
    @apply w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm 
           focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent 
           transition-all bg-white placeholder:text-neutral-400;
  }
  .badge-ok {
    @apply bg-brand-100 text-brand-700 text-xs font-medium px-2.5 py-0.5 rounded-full;
  }
  .badge-low {
    @apply bg-amber-100 text-amber-700 text-xs font-medium px-2.5 py-0.5 rounded-full;
  }
  .badge-critical {
    @apply bg-red-100 text-red-700 text-xs font-medium px-2.5 py-0.5 rounded-full;
  }
  .badge-expired {
    @apply bg-neutral-100 text-neutral-500 text-xs font-medium px-2.5 py-0.5 rounded-full;
  }
  .table-header {
    @apply text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider px-4 py-3 
           bg-neutral-50 border-b border-neutral-200;
  }
  .table-cell {
    @apply px-4 py-3 text-sm text-neutral-700 border-b border-neutral-100;
  }
  .sidebar-link {
    @apply flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium 
           text-neutral-600 hover:bg-brand-50 hover:text-brand-700 transition-all duration-150;
  }
  .sidebar-link.active {
    @apply bg-brand-500 text-white shadow-sm;
  }
}
```

### 3.5 `src/api/axios.js`

```js
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor: adjuntar token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nova_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor: manejar 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('nova_token');
      localStorage.removeItem('nova_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
```

### 3.6 `src/context/AuthContext.jsx`

```jsx
import { createContext, useContext, useState, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('nova_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('nova_token', data.token);
    localStorage.setItem('nova_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('nova_token');
    localStorage.removeItem('nova_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin: user?.rol === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

### 3.7 `src/App.jsx`

```jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/shared/ProtectedRoute';
import Layout from './components/layout/Layout';

import Login        from './pages/Login';
import Dashboard    from './pages/Dashboard';
import InventoryPage from './pages/Inventory/InventoryPage';
import NewSale       from './pages/Sales/NewSale';
import SalesPage     from './pages/Sales/SalesPage';
import SuppliersPage from './pages/Suppliers/SuppliersPage';
import ReportsPage   from './pages/Reports/ReportsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard"   element={<Dashboard />} />
              <Route path="/inventory"   element={<InventoryPage />} />
              <Route path="/sales"       element={<SalesPage />} />
              <Route path="/sales/new"   element={<NewSale />} />
              <Route path="/suppliers"   element={<SuppliersPage />} />
              <Route path="/reports"     element={<ReportsPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

---

## 📄 Fase 4 — Páginas y Componentes

### 4.1 Login (`src/pages/Login.jsx`)

Diseño de pantalla dividida:
- **Izquierda (40%)**: Panel con gradiente `brand-600 → brand-800`, logo Nova Salud, tagline y ícono de cruz farmacéutica.
- **Derecha (60%)**: Formulario centrado con `card` blanco, campos Email y Password, botón `btn-primary` full-width.
- Manejar estado `loading` y `error` con mensaje inline.
- Al hacer login exitoso → `navigate('/dashboard')`.

### 4.2 Layout (`src/components/layout/Layout.jsx`)

- **Sidebar fijo** de 240px de ancho (fondo blanco, borde derecho `neutral-200`).
  - Logo + nombre "Nova Salud" en la parte superior.
  - Links de navegación con íconos Lucide: Dashboard, Inventario, Nueva Venta, Historial de Ventas, Proveedores, Reportes.
  - Sección inferior con nombre del usuario, rol, y botón de logout.
  - Indicador de alertas de stock (badge rojo con conteo) en el link de Inventario.
- **Navbar superior** de 64px: breadcrumb, buscador global, notificaciones de alertas (campana), avatar usuario.
- **Contenido principal** con `<Outlet />` envuelto en `overflow-y-auto`.

### 4.3 Dashboard (`src/pages/Dashboard.jsx`)

Llamar a `/api/dashboard/stats` y `/api/dashboard/alerts` al montar.

**Grid de KPI Cards (4 columnas):**
```
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│  Ventas de Hoy  │ │ Total Productos │ │  Stock Crítico  │ │  Ventas del Mes │
│   S/ 1,245.00   │ │      342        │ │       8         │ │   S/ 28,400     │
│  ↑ 12% vs ayer  │ │  activos en inv │ │  necesitan repo │ │  este mes       │
└─────────────────┘ └─────────────────┘ └─────────────────┘ └─────────────────┘
```

**Segunda fila:**
- Gráfico de barras `Recharts`: ventas de los últimos 7 días.
- Lista de alertas de bajo stock (máx. 5, con botón "Ver todas").
- Tabla de últimas 5 ventas del día.

### 4.4 Inventario (`src/pages/Inventory/InventoryPage.jsx`)

- Barra superior: Buscador en tiempo real (debounce 300ms) + filtro por categoría + botón "Agregar Producto".
- Tabla con columnas: SKU, Nombre, Categoría, Stock Actual, Stock Mín., Precio Venta, Vencimiento, Estado (badge), Acciones.
- Filas con **fondo ámbar suave** si `stock_actual <= stock_minimo`.
- Filas con **fondo rojo suave** si `stock_actual === 0`.
- Paginación: 20 registros por página.
- Modal de Formulario de Producto (crear/editar): todos los campos del esquema, con validación HTML5 + frontend.

**Lógica de badges de stock:**
```js
const getStockBadge = (actual, minimo) => {
  if (actual === 0)          return { label: 'Agotado',     class: 'badge-critical' };
  if (actual <= minimo)      return { label: 'Stock Bajo',  class: 'badge-low'      };
  return                            { label: 'Disponible',  class: 'badge-ok'       };
};
```

### 4.5 Nueva Venta (`src/pages/Sales/NewSale.jsx`)

Esta es la página más crítica del sistema. Debe ser rápida e intuitiva.

**Layout de 2 columnas:**

**Columna Izquierda — Buscador de Productos:**
- Input de búsqueda con autocompletado (busca por nombre o SKU).
- Resultados en dropdown con: nombre, SKU, precio, stock disponible.
- Al seleccionar: agrega al carrito con cantidad 1.
- Campo de búsqueda por DNI del cliente (opcional).

**Columna Derecha — Carrito / Resumen:**
- Lista de productos seleccionados con: nombre, cantidad (input numérico editable), precio unitario, subtotal.
- Botón eliminar ítem (×).
- Línea de subtotal, descuento (input S/), y total en grande.
- Selector de método de pago (Efectivo / Yape / Plin / Tarjeta).
- Campo de observaciones.
- Botón **"Registrar Venta"** (prominente, `btn-primary` grande).
- Al completar venta: mostrar modal de éxito con número de boleta y opción de imprimir.

**Reglas de negocio:**
- No permitir agregar más unidades que el stock disponible.
- Si producto requiere receta → mostrar alerta amarilla.
- El stock se descuenta automáticamente al confirmar la venta.
- El backend debe verificar el stock antes de aceptar la venta.

### 4.6 Historial de Ventas (`src/pages/Sales/SalesPage.jsx`)

- Filtros: rango de fechas, método de pago, estado.
- Tabla: N° Boleta, Fecha/Hora, Cliente, Cajero, Total, Método Pago, Estado, Ver detalle.
- Modal de detalle: lista de productos vendidos, totales, datos del cliente.
- Botón "Anular Venta" solo para admin.

### 4.7 Proveedores (`src/pages/Suppliers/SuppliersPage.jsx`)

- CRUD completo de proveedores.
- Tabla con: Nombre, RUC, Contacto, Teléfono, Email, Estado, Acciones.
- Modal formulario con validación de RUC (11 dígitos).

### 4.8 Reportes (`src/pages/Reports/ReportsPage.jsx`)

- Reporte de ventas por rango de fechas (gráfico de líneas `Recharts`).
- Productos más vendidos (gráfico de barras horizontal).
- Reporte de stock crítico (tabla exportable).
- Movimientos de inventario del período.

---

## 🔔 Fase 5 — Sistema de Alertas de Stock

### Lógica de Generación (Backend)

En el controller de productos, al actualizar stock (por venta o ajuste), ejecutar:

```js
async function checkAndCreateAlert(conn, productoId, stockActual, stockMinimo) {
  if (stockActual === 0) {
    await conn.query(
      `INSERT INTO alertas_stock (producto_id, tipo, mensaje) 
       VALUES (?, 'agotado', ?) 
       ON DUPLICATE KEY UPDATE leida = FALSE, created_at = NOW()`,
      [productoId, `Producto agotado. Reposición urgente requerida.`]
    );
  } else if (stockActual <= stockMinimo) {
    await conn.query(
      `INSERT INTO alertas_stock (producto_id, tipo, mensaje) 
       VALUES (?, 'bajo_stock', ?) 
       ON DUPLICATE KEY UPDATE leida = FALSE, created_at = NOW()`,
      [productoId, `Stock bajo (${stockActual} unidades). Mínimo: ${stockMinimo}.`]
    );
  }
}
```

### Componente StockAlert (`src/components/shared/StockAlert.jsx`)

- Se muestra en el Navbar como campana con badge rojo (conteo de alertas no leídas).
- Al hacer click: dropdown con lista de alertas ordenadas por severidad.
- Cada alerta muestra: nombre del producto, tipo, mensaje, botón "Reponer" (redirige a proveedor).
- Botón "Marcar todas como leídas".
- Polling automático cada 60 segundos con `setInterval` + limpieza en `useEffect`.

---

## 🔒 Fase 6 — Seguridad

### Implementar en Backend

1. **Sanitización de inputs**: usar `express-validator` en todas las rutas POST/PUT.
2. **Rate limiting**: instalar `express-rate-limit`, limitar login a 5 intentos por 15 min.
3. **Helmet**: instalar `helmet` para headers HTTP seguros.
4. **No exponer contraseñas**: nunca retornar `password_hash` en ningún endpoint.
5. **Roles y permisos**: aplicar middleware `authorize('admin', 'farmaceutico')` en rutas sensibles.

```js
// En server.js, agregar:
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

app.use(helmet());
app.use('/api/auth/login', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { message: 'Demasiados intentos. Intenta en 15 minutos.' }
}));
```

Instalar: `npm install helmet express-rate-limit`

---

## 🚀 Fase 7 — Inicialización y Scripts de Inicio

### Comandos de inicio (en orden)

```bash
# 1. Asegurarse que XAMPP esté corriendo (Apache + MySQL)

# 2. Backend
cd backend
npm install
npm run dev
# → Debe mostrar: ✅ Tablas listas | 🚀 Servidor en http://localhost:3001

# 3. Frontend (nueva terminal)
cd frontend
npm install
npm run dev
# → Debe mostrar: ➜ Local: http://localhost:5173
```

### Credenciales por defecto

| Campo    | Valor                  |
|----------|------------------------|
| Email    | admin@novasalud.com    |
| Password | admin123               |
| Rol      | Administrador          |

> ⚠️ Cambiar la contraseña del admin en el primer login.

---

## ✅ Checklist de Validación Final

### Backend
- [ ] `npm run dev` inicia sin errores
- [ ] BD y tablas se crean automáticamente en XAMPP/MySQL
- [ ] `GET /api/health` retorna `{ status: 'ok' }`
- [ ] Login retorna JWT válido
- [ ] Rutas protegidas rechazan requests sin token
- [ ] Stock se descuenta correctamente al registrar venta
- [ ] Se generan alertas cuando el stock cae bajo el mínimo
- [ ] Anular venta restaura el stock

### Frontend
- [ ] Login funciona y guarda token en localStorage
- [ ] Sidebar con todos los links activos
- [ ] Dashboard carga KPIs y gráfico de ventas
- [ ] Búsqueda de productos en tiempo real (debounce)
- [ ] Nueva venta completa: buscar → agregar al carrito → registrar → modal confirmación
- [ ] Tabla de inventario con badges de stock correctos
- [ ] Alertas visibles en navbar
- [ ] Logout limpia sesión y redirige a login
- [ ] Responsive en pantallas ≥ 1024px

### Diseño
- [ ] Fuente DM Sans cargada correctamente
- [ ] Paleta brand-500 (#34916a) aplicada en elementos primarios
- [ ] Sidebar con link activo resaltado en brand-500
- [ ] Cards con sombra suave y bordes neutral-200
- [ ] Formularios con focus ring brand-500
- [ ] Badges de stock con colores semánticos (verde/ámbar/rojo)

---

## 📌 Notas Importantes para el Agente

1. **Crear los archivos en el orden exacto** de este documento para evitar errores de importación.
2. **Respetar la estructura de carpetas** indicada al 100%.
3. **initDB.js debe ser idempotente**: ejecutarlo múltiples veces no debe romper nada ni duplicar datos.
4. **El proxy de Vite** (`/api → localhost:3001`) evita problemas de CORS en desarrollo. En producción se configurará CORS directamente.
5. **Soft delete**: los productos se desactivan con `activo = FALSE`, nunca se eliminan físicamente.
6. **Número de boleta**: generarlo en el backend con formato `BOL-YYYYMMDD-XXXXX` (timestamp + random).
7. **Transacciones MySQL**: el registro de venta (insertar venta + detalles + actualizar stock) debe estar dentro de una `BEGIN TRANSACTION / COMMIT / ROLLBACK`.
8. **Siempre usar `mysql2/promise`** para async/await, nunca callbacks.
9. **Los gráficos** usan la librería `recharts` ya instalada en el frontend.
10. **No usar `fetch` directamente** en el frontend: siempre usar la instancia `api` de axios configurada en `src/api/axios.js`.