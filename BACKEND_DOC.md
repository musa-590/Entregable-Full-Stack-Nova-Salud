# Backend - Nova Salud

Documentación técnica del backend del sistema de gestión farmaceútica.

---

## Estructura General

```
backend/src/
├── config/
│   └── db.js          → Configuración de conexión a MySQL
├── middleware/
│   ├── authMiddleware.js → Verifica JWT y permisos de rol
│   └── errorHandler.js   → Manejo centralizado de errores
├── controllers/
│   ├── authController.js      → Login, perfil, registro, cambio contraseña
│   ├── productController.js    → CRUD productos, stock, búsquedas
│   ├── saleController.js       → Registro de ventas, anulación, reportes
│   ├── categoryController.js   → CRUD categorías
│   ├── supplierController.js   → CRUD proveedores
│   └── dashboardController.js  → KPIs, alertas, estadísticas
├── routes/
│   ├── auth.routes.js      → /api/auth/*
│   ├── product.routes.js   → /api/products/*
│   ├── sale.routes.js      → /api/sales/*
│   ├── category.routes.js  → /api/categories/*
│   ├── supplier.routes.js  → /api/suppliers/*
│   └── dashboard.routes.js → /api/dashboard/*
└── utils/
    └── initDB.js        → Script de inicialización de base de datos
```

---

## Detalle por Carpeta

### `config/`

**db.js** - Configuración de conexión a MySQL usando `mysql2/promise`.
- Crea un pool de conexiones reutilizable
- Permite consultas con async/await
- Soporte para transacciones

### `middleware/`

**authMiddleware.js** - Seguridad con JWT
- `authenticate`: Verifica el token JWT en el header Authorization
- `authorize(...roles)`: Permite acceso solo a roles específicos (admin, farmaceutico, cajero)

**errorHandler.js** - Manejo de errores
- Captura todos los errores no controlados
- Responde con formato JSON uniforme
- Muestra stack trace solo en desarrollo

### `controllers/`

| Archivo | Endpoints | Descripción |
|---------|-----------|-------------|
| **authController.js** | POST /login, GET /me, PUT /change-password, POST /register | Autenticación, perfil de usuario, cambio de contraseña, registro |
| **productController.js** | CRUD completo, búsqueda, alertas de stock | Gestión de productos con transacciones MySQL |
| **saleController.js** | POST /, GET /, GET /:id, PUT /:id/cancel | Registro de ventas con transacciones, anulación |
| **categoryController.js** | CRUD categorías | Solo operaciones básicas |
| **supplierController.js** | CRUD proveedores | Gestión de proveedores con soft delete |
| **dashboardController.js** | GET /stats, /alerts, /top-products, /weekly-sales | KPIs, alertas, estadísticas |

### `routes/`

Cada archivo define los endpoints REST y aplica:
- Middleware de autenticación (para rutas protegidas)
- Validación de datos con `express-validator`
- Prefijos: `/api/auth`, `/api/products`, etc.

### `utils/`

**initDB.js** - Inicialización de la base de datos
- Crea la base de datos si no existe
- Crea todas las tablas (roles, usuarios, productos, ventas, etc.)
- Inserta datos iniciales (roles, categorías, admin por defecto)
- Es idempotente (seguro ejecutarlo varias veces)

---

## Flujo de una Petición

```
Petición HTTP
       ↓
   Routes (validación de entrada)
       ↓
Middleware (authMiddleware - verifica JWT)
       ↓
Controller (lógica de negocio)
       ↓
    MySQL (consultas)
       ↓
Middleware (errorHandler - respuesta JSON)
       ↓
Respuesta al cliente
```

---

## Modelos de Datos Principales

### Usuarios
- id, nombre, email, password_hash, rol_id, activo

### Productos
- id, codigo_sku, nombre, descripcion, categoria_id, proveedor_id, precio_compra, precio_venta, stock_actual, stock_minimo, requiere_receta, fecha_vencimiento

### Ventas
- id, numero_boleta, cliente_id, usuario_id, subtotal, descuento, total, metodo_pago, estado

### Alertas Stock
- id, producto_id, tipo (agotado, bajo_stock, por_vencer, vencido), mensaje, leida

---

## Dependencias Principales

- **express**: Servidor web
- **mysql2/promise**: Driver MySQL con soporte async/await
- **bcryptjs**: Hasheo de contraseñas
- **jsonwebtoken**: Generación y verificación de JWT
- **dotenv**: Variables de entorno
- **helmet**: Seguridad de headers HTTP
- **express-rate-limit**: Limitación de peticiones