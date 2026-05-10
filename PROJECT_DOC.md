# Nova Salud — Documentacion Tecnica del Proyecto

> Este documento describe cada archivo creado en el proyecto Nova Salud, su proposito y como se relaciona con los demas. Usa esta guia para continuar, modificar o migrar el proyecto.

---

## 1. Resumen del Proyecto

**Cliente:** Botica Nova Salud  
**Tipo:** Sistema Web de Gestion Farmaceutica  
**Frontend:** React 18 + Vite + React Router v6 + Tailwind CSS + Recharts + Lucide React  
**Backend:** Node.js + Express.js  
**Base de datos:** MySQL (XAMPP)  
**Arquitectura:** REST API desacoplada con carpetas separadas

### Puertos por defecto

| Servicio    | Puerto |
|-------------|--------|
| Frontend    | 5173   |
| Backend API | 3001   |
| MySQL       | 3306   |

### Credenciales por defecto

| Campo    | Valor                  |
|----------|------------------------|
| Email    | admin@novasalud.com    |
| Password | admin123               |
| Rol      | Administrador          |

---

## 2. Estructura General del Proyecto

```
NovaSalud/
├── backend/                  # API REST en Node.js + Express
│   ├── server.js             # Entry point de Express
│   ├── package.json          # Dependencias y scripts del backend
│   ├── .env                  # Variables de entorno (NO commitear)
│   ├── .env.example          # Plantilla de .env
│   ├── .gitignore            # Ignora node_modules/ y .env
│   └── src/
│       ├── config/
│       │   └── db.js         # Pool de conexiones MySQL (mysql2/promise)
│       ├── utils/
│       │   └── initDB.js     # Script de creacion de BD y tablas
│       ├── middleware/
│       │   ├── authMiddleware.js  # JWT verify + authorize
│       │   └── errorHandler.js    # Manejador global de errores
│       ├── controllers/
│       │   ├── authController.js      # Login, perfil, cambiar contrasena
│       │   ├── productController.js   # CRUD productos + stock + alertas
│       │   ├── saleController.js     # CRUD ventas con transacciones
│       │   ├── categoryController.js  # CRUD categorias
│       │   ├── supplierController.js # CRUD proveedores
│       │   └── dashboardController.js # KPIs, alertas, reportes
│       └── routes/
│           ├── auth.routes.js
│           ├── product.routes.js
│           ├── sale.routes.js
│           ├── category.routes.js
│           ├── supplier.routes.js
│           └── dashboard.routes.js
│
├── frontend/                 # SPA en React + Vite
│   ├── package.json
│   ├── vite.config.js        # Proxy /api -> localhost:3001
│   ├── tailwind.config.js    # Paleta brand + fuentes DM Sans/Mono
│   ├── postcss.config.js
│   ├── index.html
│   ├── .env                  # Variables entorno frontend
│   ├── .gitignore
│   └── src/
│       ├── main.jsx           # Punto de entrada React
│       ├── App.jsx            # Router principal (BrowserRouter)
│       ├── index.css          # Tailwind + clases reutilizables
│       ├── api/
│       │   └── axios.js       # Instancia Axios con interceptores
│       ├── context/
│       │   ├── AuthContext.jsx    # Estado global de autenticacion
│       │   └── AlertContext.jsx   # Estado global de alertas
│       ├── services/          # Capa de acceso a la API (opcional)
│       │   ├── authService.js
│       │   ├── productService.js
│       │   ├── saleService.js
│       │   └── dashboardService.js
│       ├── hooks/             # Custom hooks
│       │   ├── useAuth.js
│       │   ├── useProducts.js
│       │   └── useSales.js
│       ├── components/
│       │   ├── ui/            # Componentes atomicos
│       │   │   ├── Button.jsx
│       │   │   ├── Input.jsx
│       │   │   ├── Modal.jsx
│       │   │   ├── Badge.jsx
│       │   │   ├── Table.jsx
│       │   │   ├── Card.jsx
│       │   │   ├── Alert.jsx
│       │   │   └── Spinner.jsx
│       │   ├── layout/        # Componentes de estructura
│       │   │   ├── Sidebar.jsx    # Menu lateral fijo con 240px
│       │   │   ├── Navbar.jsx     # Barra superior + campana alertas
│       │   │   └── Layout.jsx     # Combina Sidebar + Navbar + Outlet
│       │   └── shared/        # Componentes de uso generico
│       │       ├── StockAlert.jsx   # Dropdown campana con alertas polling
│       │       ├── ProtectedRoute.jsx # Redirect si no hay usuario
│       │       └── SearchBar.jsx    # Input con debounce
│       └── pages/
│           ├── Login.jsx          # Pantalla de inicio de sesion
│           ├── Dashboard.jsx      # KPIs, graficos, alertas, ventas recientes
│           ├── Inventory/
│           │   └── InventoryPage.jsx  # Tabla productos con CRUD modal
│           ├── Sales/
│           │   ├── NewSale.jsx     # Punto de venta (carrito rapido)
│           │   └── SalesPage.jsx  # Historial con filtros y detalle
│           ├── Suppliers/
│           │   └── SuppliersPage.jsx # CRUD proveedores
│           └── Reports/
│               └── ReportsPage.jsx  # Graficos y exportacion CSV
│
├── plan.md                   # Plan original de desarrollo
└── README.md                # Guia rapida de inicio
```

---

## 3. Backend — Archivo por Archivo

### 3.1 `backend/server.js`

**Proposito:** Punto de entrada de Express. Inicializa todos los middlewares y rutas, luego ejecuta `initDB()` y arranca el servidor en el puerto 3001.

**Middlewares aplicados:**
- `helmet()` — Headers HTTP de seguridad
- `cors()` — Permite peticiones desde el frontend (localhost:5173)
- `express.json()` — Parseo de body JSON
- `morgan('dev')` — Logging de peticiones en desarrollo
- `rateLimit` en `/api/auth/login` — Max 5 intentos cada 15 minutos

**Rutas montadas:**
```
/api/health         → GET  (health check)
/api/auth/*         → authRoutes
/api/products/*     → productRoutes
/api/sales/*        → saleRoutes
/api/categories/*   → categoryRoutes
/api/suppliers/*    → supplierRoutes
/api/dashboard/*    → dashboardRoutes
```

**Flujo de inicio:**
1. Carga `.env`
2. Ejecuta `initDB()` — crea BD, tablas y seeds
3. Si hay error en la BD → sale con `process.exit(1)`
4. Si todo OK → `app.listen(PORT)`

---

### 3.2 `backend/package.json`

**Dependencias de produccion:**
- `express` — Framework web
- `mysql2` — Driver MySQL con soporte a promesas
- `bcryptjs` — Hasheo de contrasenas
- `jsonwebtoken` — Generacion y verificacion de JWT
- `cors` — Cross-Origin Resource Sharing
- `dotenv` — Carga de variables de entorno
- `morgan` — Logging HTTP
- `express-validator` — Validacion de inputs
- `helmet` — Seguridad de headers HTTP
- `express-rate-limit` — Limite de peticiones

**Scripts:**
- `npm start` — `node server.js`
- `npm run dev` — `nodemon server.js` (recaraga automatica)

---

### 3.3 `backend/.env`

Variables de entorno necesarias para el backend. **NO commitear este archivo.**

```
DB_HOST=localhost          # Host de MySQL
DB_PORT=3306               # Puerto de MySQL
DB_USER=root               # Usuario de MySQL (XAMPP default)
DB_PASSWORD=                # Contrasena de MySQL (vacio en XAMPP default)
DB_NAME=nova_salud_db      # Nombre de la base de datos a crear

JWT_SECRET=...             # Clave secreta para firmar JWTs
JWT_EXPIRES_IN=8h           # Tiempo de expiracion del token

PORT=3001                  # Puerto del servidor Express
NODE_ENV=development        # Entorno (para mostrar stack traces)
FRONTEND_URL=http://localhost:5173  # Origen permitido por CORS
```

---

### 3.4 `backend/src/config/db.js`

**Proposito:** Pool de conexiones MySQL reutilizable. Usa `mysql2/promise` para poder usar `async/await` en todos los controllers.

```js
pool.query()    // Para SELECT, INSERT, UPDATE, DELETE
pool.getConnection() // Para transacciones (beginTransaction / commit / rollback)
```

**Importante:** Todas las queries usan el pool de este archivo. Nunca usar callbacks ni el driver `mysql` (sin `2`).

---

### 3.5 `backend/src/utils/initDB.js`

**Proposito:** Script idempotente que se ejecuta al iniciar el servidor. Crea la base de datos, todas las tablas y los datos iniciales (seeds).

**Flujo de ejecucion:**

1. **Conexion sin DB** — Se conecta a MySQL sin especificar base de datos para crear `nova_salud_db` si no existe.

2. **Creacion de tablas** — Ejecuta 10 `CREATE TABLE IF NOT EXISTS` en orden, respetando foreign keys:
   - `roles` → `usuarios` → `categorias` → `proveedores` → `productos` → `clientes` → `ventas` → `venta_detalles` → `alertas_stock` → `movimientos_inventario`

3. **Seeds** — Inserta roles por defecto (admin, farmaceutico, cajero) y categorias base. Usa `INSERT IGNORE` para no duplicar.

4. **Usuario admin** — Si no existe `admin@novasalud.com`, lo crea con contrasena `admin123` hasheada con bcrypt.

**Idempotencia:** Es seguro ejecutarlo multiples veces. Si las tablas ya existen, solo las recrea (IF NOT EXISTS). Los seeds usan `INSERT IGNORE`.

---

### 3.6 `backend/src/middleware/authMiddleware.js`

**`authenticate` (middleware):** Verifica el JWT en el header `Authorization: Bearer <token>`. Si no hay token → 401. Si es invalido → 403. Si es valido → adjunta `req.user` con los datos del payload y llama a `next()`.

**`authorize(...roles)` (middleware factory):** Verifica que `req.user.rol` este en la lista de roles permitidos. Si no → 403.

**Ejemplo de uso en rutas:**
```js
// Ruta publica
router.get('/products', authenticate, productController.getAll);

// Ruta protegida por rol
router.post('/products', authenticate, authorize('admin', 'farmaceutico'), productController.create);
```

---

### 3.7 `backend/src/middleware/errorHandler.js`

Middleware global de manejo de errores. Siempre va al final de la cadena de middlewares. Loguea el error en consola y retorna una respuesta JSON con `status` y `message`. En desarrollo incluye el `stack`.

---

### 3.8 `backend/src/controllers/authController.js`

**`login`:** Recibe email y password, busca el usuario en DB, verifica contrasena con bcrypt, genera un JWT con `{id, email, nombre, rol}` y retorna `{token, user}`.

**`me`:** Retorna el perfil del usuario autenticado (busca por `req.user.id` del JWT).

**`changePassword`:** Verifica la contrasena actual, hashea la nueva con bcrypt y la actualiza en DB.

**Seguridad:** Nunca retorna `password_hash`. La contrasena se verifica con `bcrypt.compare()`.

---

### 3.9 `backend/src/controllers/productController.js`

**`getAll`:** Lista productos con paginacion, filtro por categoria y busqueda por nombre/SKU. Retorna `{ productos, total, page, limit }`.

**`getById`:** Detalle completo de un producto incluyendo nombre de categoria y proveedor.

**`create`:** Inserta un producto dentro de una transaccion. Registra el stock inicial en `movimientos_inventario`. Genera alertas si el stock inicial es 0 o bajo el minimo.

**`update`:** Actualiza campos de producto. Si cambia `stock_actual`, registra un movimiento de inventario y genera alertas de stock.

**`remove`:** Soft delete — establece `activo = FALSE`. No elimina fisicamente el producto.

**`getLowStock`:** Lista productos donde `stock_actual <= stock_minimo`.

**`updateStock`:** Ajuste manual de stock (entrada o salida). Registra en `movimientos_inventario` y genera alertas.

**`search`:** Busqueda rapida por nombre o SKU, max 20 resultados. Usado por el autocompletado en Nueva Venta.

**`checkAndCreateAlert` (helper):** Funcion auxiliar que genera una alerta en `alertas_stock` si el stock es 0 (tipo `agotado`) o menor/igual al minimo (tipo `bajo_stock`). Usa `ON DUPLICATE KEY UPDATE` para no duplicar alertas y marcar como no leidas.

---

### 3.10 `backend/src/controllers/saleController.js`

**`getAll`:** Lista ventas con filtros opcionales (rango de fechas, metodo de pago, estado). Incluye datos del cajero y cliente.

**`getById`:** Detalle completo de una venta incluyendo el array `detalles` con todos los productos vendidos.

**`create`:** La operacion mas critica. Dentro de una transaccion:

1. Verifica stock disponible de cada producto
2. Genera numero de boleta: `BOL-YYYYMMDD-XXXXX`
3. Calcula subtotal y total
4. Inserta la venta en `ventas`
5. Inserta cada item en `venta_detalles`
6. Descuenta el stock en `productos`
7. Genera alertas de bajo stock automaticamente
8. COMMIT en exito, ROLLBACK en error

**`cancel`:** Anula una venta. Restaura el stock de todos los productos vendidos y cambia el estado a `anulada`.

**`getDailyReport`:** Reporte de ventas de un dia especifico con totales y lista de ventas.

---

### 3.11 `backend/src/controllers/categoryController.js`

CRUD simple de categorias. Solo `getAll`, `create`, `update`, `remove`.

---

### 3.12 `backend/src/controllers/supplierController.js`

CRUD de proveedores. El metodo `remove` hace soft delete (`activo = FALSE`). La validacion de RUC (11 digitos) se hace en el frontend.

---

### 3.13 `backend/src/controllers/dashboardController.js`

**`getStats`:** KPIs principales:
- Ventas de hoy y % de cambio vs ayer
- Total de productos activos
- Cantidad de productos en stock critico
- Ventas del mes

**`getAlerts`:** Lista de alertas no leidas ordenadas por severidad (agotado primero), max 20.

**`getTopProducts`:** Productos mas vendidos en los ultimos N dias (default 30), con cantidad total vendida e ingresos.

**`getWeeklySales`:** Ventas diarias de los ultimos 7 dias, para graficar.

**`markAlertRead`:** Marca una alerta individual como leida.

---

### 3.14 Rutas del Backend

Cada archivo de rutas define las rutas REST y aplica los middlewares de autenticacion y autorizacion correspondientes:

| Archivo | Rutas |
|---------|-------|
| `auth.routes.js` | POST /login, GET /me, PUT /change-password |
| `product.routes.js` | GET /, GET /:id, POST /, PUT /:id, DELETE /:id, GET /search, GET /alerts/low-stock, PATCH /:id/stock |
| `sale.routes.js` | GET /, GET /:id, POST /, PUT /:id/cancel, GET /report/daily |
| `category.routes.js` | GET /, POST /, PUT /:id, DELETE /:id |
| `supplier.routes.js` | GET /, GET /:id, POST /, PUT /:id, DELETE /:id |
| `dashboard.routes.js` | GET /stats, GET /alerts, GET /top-products, GET /weekly-sales, PATCH /alerts/:id/read |

---

## 4. Frontend — Archivo por Archivo

### 4.1 `frontend/vite.config.js`

Configuracion de Vite con el plugin `react()`. **Clave:** el `proxy` envia todas las peticiones a `/api/*` hacia `http://localhost:3001`. Esto evita problemas de CORS en desarrollo y permite usar rutas relativas (`/api/...`) en Axios.

---

### 4.2 `frontend/tailwind.config.js`

Extiende la configuracion por defecto de Tailwind con:

**Colores brand** (verde salud):
- `brand-500`: `#34916a` — Color primario de toda la app
- Rango completo de 50 a 950 para usar con modificadores Tailwind

**Fuentes:**
- `font-sans`: DM Sans (para texto general)
- `font-mono`: DM Mono (para SKUs, precios, cantidades)

---

### 4.3 `frontend/src/index.css`

**Imports:**
- Google Fonts (DM Sans + DM Mono)

**Directivas Tailwind:**
- `@tailwind base`, `@tailwind components`, `@tailwind utilities`

**Clases reutilizables definidas con `@layer components`:**

| Clase | Equivalente |
|-------|-------------|
| `.btn-primary` | Verde brand-500, hover brand-600, texto blanco |
| `.btn-secondary` | Fondo neutral-100, hover neutral-200 |
| `.btn-danger` | Fondo rojo suave, texto rojo |
| `.card` | Blanco con borde neutral-200 y sombra suave |
| `.input-field` | Borde neutral-300, focus ring brand-500 |
| `.badge-ok` | Verde suave para stock disponible |
| `.badge-low` | Ambar suave para stock bajo |
| `.badge-critical` | Rojo suave para agotado |
| `.table-header` | Fondo neutral-50, texto uppercase pequeno |
| `.table-cell` | Texto neutreal-700, borde inferior suave |
| `.sidebar-link` | Hover brand-50, texto neutral-600 |
| `.sidebar-link.active` | Fondo brand-500, texto blanco |

---

### 4.4 `frontend/src/api/axios.js`

Instancia configurada de Axios que se usa en toda la app en lugar de `fetch`.

**Configuracion base:**
- `baseURL: '/api'` — Se combina con el proxy de Vite
- `timeout: 10000` — 10 segundos de timeout
- `Content-Type: application/json`

**Interceptor de peticion:** Adjunta el token JWT del `localStorage` en el header `Authorization: Bearer <token>`.

**Interceptor de respuesta:**
- En respuesta **200-299** → pasa directo
- En respuesta **401** → limpia localStorage, redirige a `/login`
- En cualquier otro error → rechaza la promesa (para que el caller la maneje)

**Uso en toda la app:** `import api from '../api/axios'` y luego `api.get()`, `api.post()`, etc.

---

### 4.5 `frontend/src/context/AuthContext.jsx`

Contexto global de autenticacion. Provee:

- `user` — Datos del usuario logueado (del localStorage al iniciar)
- `login(email, password)` — Hace peticion POST, guarda token y user en localStorage
- `logout()` — Limpia localStorage y setea user a null
- `isAdmin` — Booleano, true si `user.rol === 'admin'`

El estado se inicializa desde `localStorage` para mantener la sesion al recargar.

---

### 4.6 `frontend/src/context/AlertContext.jsx`

Contexto global de alertas de stock. Provee:

- `alerts` — Lista de alertas no leidas
- `setAlertsList(list)` — Para actualizar la lista desde StockAlert
- `removeAlert(id)` — Para eliminar una alerta individual

Es usado principalmente por el componente `StockAlert` en el Navbar.

---

### 4.7 `frontend/src/App.jsx`

Router principal de la aplicacion. Estructura:

```
BrowserRouter
└── AuthProvider
    └── Routes
        ├── /login                          → Login (publica)
        └── ProtectedRoute (con Outlet)
            └── Layout
                ├── /dashboard              → Dashboard
                ├── /inventory              → InventoryPage
                ├── /sales/new              → NewSale
                ├── /sales                  → SalesPage
                ├── /suppliers              → SuppliersPage
                ├── /reports                → ReportsPage
                └── *                       → Navigate /dashboard
```

**Nota sobre ProtectedRoute:** El componente `ProtectedRoute` verifica si hay usuario logueado. Si no hay, redirige a `/login`. Si hay, renderiza `<Outlet />` que muestra las rutas anidadas (Layout).

---

### 4.8 Componentes UI

| Componente | Proposito |
|------------|-----------|
| `Button` | Boton reutilizable con variantes primary/secondary/danger. Aplica clases `.btn-*` automaticamente. |
| `Input` | Wrapper de input que incluye label y mensaje de error. Aplica `.input-field`. |
| `Modal` | Modal reutilizable con overlay oscuro, titulo, boton cerrar. Body scrolleable. Tamaños sm/md/lg/xl. Bloquea scroll del body cuando abierto. |
| `Badge` | Etiqueta de estado con variantes ok/low/critical/expired. Aplica clases `.badge-*`. |
| `Table` | Wrapper de tabla HTML con header, body con empty state, y prop `renderRow` para renderizado personalizado. |
| `Card` | Wrapper de div `.card` con padding estandar. |
| `Alert` | Caja de mensaje con variantes info/warning/error/success. Incluye icono. |
| `Spinner` | Indicador de carga circular animado. Tamaños sm/md/lg. |

---

### 4.9 Componentes de Layout

**`Sidebar.jsx`:**
- Menu lateral fijo de 240px de ancho, blanco con borde derecho
- Logo "Nova Salud" en la parte superior
- Links de navegacion con NavLink de React Router (resaltado activo automatico)
- Campana de alertas en el link de Inventario (muestra badge con conteo)
- Parte inferior: nombre + rol del usuario + boton de logout

**`Navbar.jsx`:**
- Barra superior fija de 64px, posicionada a la derecha del sidebar
- Muestra titulo dinamico segun la ruta
- Campana de alertas (StockAlert) + avatar con inicial del usuario

**`Layout.jsx`:**
- Wrapper que combina Sidebar + Navbar + contenido con `<Outlet />`
- El contenido se renderiza debajo del Navbar (pt-16) con scroll vertical

---

### 4.10 Componentes Shared

**`StockAlert.jsx`:**
- Boton de campana en el Navbar con badge rojo (conteo de alertas no leidas)
- Dropdown con lista de alertas ordenadas por severidad
- Cada alerta muestra: indicador de color (rojo=agotado, ambar=bajo), nombre del producto, mensaje
- Boton "Marcar leidas" que llama PATCH en cada alerta
- **Polling automatico:** cada 60 segundos hace GET `/dashboard/alerts`. El intervalo se limpia en el `useEffect` cleanup.

**`ProtectedRoute.jsx`:**
- Verifica si existe `user` en AuthContext
- Si no existe → `navigate('/login')`
- Si existe → renderiza `<Outlet />` para mostrar las rutas protegidas

**`SearchBar.jsx`:**
- Input con icono de lupa y debounce configurable (default 300ms)
- Llama `onSearch(val)` despues del debounce

---

### 4.11 Paginas

#### `Login.jsx`
- Pantalla dividida: izquierda con gradiente brand (40%) + derecha con formulario (60%)
- Campos: email y password
- Muestra error inline si falla el login
- En exito → `navigate('/dashboard')`
- En movil: solo muestra el panel derecho

#### `Dashboard.jsx`
- Carga paralelo: `/dashboard/stats`, `/dashboard/alerts`, `/dashboard/weekly-sales`, `/sales/report/daily`
- **4 KPI Cards:** Ventas hoy (+ % vs ayer), Total productos, Stock critico, Ventas mes
- **Grafico de barras** (Recharts): ventas ultimos 7 dias
- **Lista de alertas** (max 5) con link "Ver todas"
- **Tabla ventas recientes** (ultimas 5 del dia)

#### `InventoryPage.jsx`
- **Tabla** con columnas: SKU, Nombre, Categoria, Stock, Precio, Vencimiento, Estado (Badge), Acciones
- **Fondo condicional de filas:** rojo si agotado, ambar si stock bajo
- **Filtros:** input de busqueda con debounce 300ms + select por categoria
- **Paginacion:** 20 por pagina, botones Anterior/Siguiente
- **Modal producto:** crear o editar. Todos los campos del esquema. Validacion HTML5.
- **Funcion `getStockBadge`:** devuelve el tipo de badge segun stock actual vs minimo

#### `NewSale.jsx`
- **2 columnas:** busqueda izquierda / resumen derecha
- **Autocompletado:** input que busca en `/products/search` con debounce 200ms, dropdown con resultados (nombre, SKU, precio, stock)
- **Carrito:** lista de items con cantidad editable (+/-), precio unitario, subtotal, boton eliminar
- **Validaciones:** no permite agregar mas de lo que hay en stock
- **Alerta amarilla:** si algun producto requiere receta, muestra warning
- **Metodo de pago:** 5 botones (efectivo/yape/plin/tarjeta/otro)
- **Resumen:** subtotal, descuento, total
- **Boton registrar:** POST `/sales` con todos los items, descontando stock automaticamente
- **Modal exito:** muestra numero de boleta al completar

#### `SalesPage.jsx`
- Filtros: rango de fechas, metodo de pago, estado
- Tabla con boleta, fecha, cajero, cliente, total, metodo, estado (Badge), acciones
- Boton ver detalle: GET `/sales/:id`, muestra modal con productos vendidos
- Boton anular (solo admin): PUT `/sales/:id/cancel`, restaura stock

#### `SuppliersPage.jsx`
- CRUD completo de proveedores
- Tabla con nombre, RUC, contacto, telefono, email, estado
- Modal con validacion de RUC (11 digitos)
- Soft delete (desactivar)

#### `ReportsPage.jsx`
- **Grafico de lineas** (Recharts): ventas por rango de fechas (seleccionable con 2 inputs date)
- **Grafico de barras horizontal** (Recharts): productos mas vendidos (ultimos 30 dias)
- **Tabla stock critico** + boton exportar a CSV (genera y descarga archivo)

---

### 4.12 Services y Hooks

**Services** son wrappers sobre `api` (Axios) que exponen metodos para cada recurso. Son opcionales pero facilitan el cambio de implementacion.

**Hooks** son hooks React simples que encapsulan logica de estado relacionada con recursos (cargar listas, estados de carga). Usan los services internamente.

---

## 5. Base de Datos MySQL

### Tablas creadas por `initDB.js`

| Tabla | Proposito | Notas |
|-------|-----------|-------|
| `roles` | Roles de usuario (admin, farmaceutico, cajero) | FK en `usuarios.rol_id` |
| `usuarios` | Usuarios del sistema con contrasena hasheada | |
| `categorias` | Categorias de productos | FK en `productos.categoria_id` |
| `proveedores` | Proveedores con RUC unico | FK en `productos.proveedor_id` |
| `productos` | Catalogo de medicamentos/productos | FK a categoria y proveedor |
| `clientes` | Clientes (DNI unico, opcional) | FK en `ventas.cliente_id` |
| `ventas` | Cabecera de ventas con numero de boleta unico | FK a cliente y usuario |
| `venta_detalles` | Lineas de detalle de cada venta | FK a venta (cascade) y producto |
| `alertas_stock` | Alertas generadas automaticamente | No FK a producto para evitar cascada |
| `movimientos_inventario` | Auditoria de cambios de stock | Registro de todas las entradas/salidas |

### Seeds insertados

- 3 roles: admin, farmaceutico, cajero
- 10 categorias base de farmacia
- 1 usuario admin: `admin@novasalud.com` / `admin123`

---

## 6. Paleta de Colores

```css
/* Primary (brand-500): #34916a — Verde salud */
/* Ambar (para warnings de stock bajo): #f59e0b */
/* Rojo (para agotado / critico): #ef4444 */
/* Neutros: #f8f9fa a #212529 (estilos Tailwind neutral-*) */
```

---

## 7. Formato de Numero de Boleta

```
BOL-YYYYMMDD-XXXXX
Ejemplo: BOL-20260509-00001
```

Generado en el backend (`saleController.create`) con el conteo de ventas del dia.

---

## 8. Transacciones MySQL

Las siguientes operaciones usan transacciones MySQL (BEGIN/COMMIT/ROLLBACK):

- **Crear producto** (`productController.create`) — inserta producto + movimiento de inventario
- **Actualizar producto** (`productController.update`) — actualiza + movimiento si cambia stock
- **Ajustar stock** (`productController.updateStock`) — actualiza stock + movimiento
- **Registrar venta** (`saleController.create`) — inserta venta + detalles + descuenta stock + alertas
- **Anular venta** (`saleController.cancel`) — actualiza estado + restaura stock

---

## 9. Flujo de Alertas de Stock

```
1. Venta registrada (descuenta stock)
   ↓
2. Backend verifica stock_actual vs stock_minimo
   ↓
3. Si stock_actual === 0 → inserta alerta 'agotado'
   Si stock_actual <= stock_minimo → inserta alerta 'bajo_stock'
   ↓
4. Frontend: StockAlert polling cada 60s → GET /dashboard/alerts
   ↓
5. Navbar muestra badge con conteo de alertas no leidas
   ↓
6. Usuario hace click → ve dropdown con alertas
   ↓
7. "Marcar leidas" → PATCH /dashboard/alerts/:id/read por cada una
```

---

## 10. Seguridad Implementada

- **JWT** en todas las rutas protegidas (excepto `/api/auth/login`)
- **Rate limiting** en login: 5 intentos por 15 minutos
- **Helmet** para headers HTTP seguros
- **bcrypt** para hashear contrasenas (nunca se guardan en texto plano)
- **express-validator** en rutas POST/PUT de auth
- **No exposicion de password_hash** en ningun endpoint
- **Roles y permisos** aplicados con middleware `authorize()` en rutas sensibles
- **Soft delete** en productos y proveedores (no se eliminan fisicamente)

---

## 11. Notas Importantes

1. **Siempre usar `mysql2/promise`** — nunca callbacks
2. **initDB.js es idempotente** — seguro ejecutarlo multiples veces
3. **Proxy de Vite** — en desarrollo, Axios usa `/api/...` que se transforma a `localhost:3001`
4. **En produccion** — se configuraria CORS directamente o un proxy reverso (Nginx)
5. **Recharts** usa nombres de props camelCase (`dataKey`, `tickFormatter`) en lugar de kebab-case
6. **El modal de producto** en Inventario comparte logica para crear y editar (variable `editing` nula = crear)
7. **El logout** limpia `nova_token` y `nova_user` del localStorage y redirige a `/login`
8. **Cambiar contrasena del admin** en el primer login

---

## 12. Para Continuar / Migrar

Al tomar este proyecto, sigue estos pasos:

```bash
# 1. Instalar dependencias
cd backend && npm install
cd ../frontend && npm install

# 2. Asegurarte que XAMPP este corriendo

# 3. Iniciar backend (creara BD automaticamente al primer inicio)
cd backend && npm run dev

# 4. Iniciar frontend
cd frontend && npm run dev
```

Luego abre `http://localhost:5173` e ingresa con:
- Email: `admin@novasalud.com`
- Password: `admin123`

---

**Plan original de referencia:** `plan.md`
