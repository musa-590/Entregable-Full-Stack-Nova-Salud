# Frontend - Nova Salud

Documentación técnica del frontend del sistema de gestión farmaceútica.

---

## Estructura General

```
frontend/src/
├── api/
│   └── axios.js         → Configuración de Axios con interceptores
├── context/
│   ├── AuthContext.jsx   → Estado global de autenticación
│   └── AlertContext.jsx  → Estado global de alertas de stock
├── components/
│   ├── ui/               → Componentes atómicos reutilizables
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── Modal.jsx
│   │   ├── Badge.jsx
│   │   ├── Table.jsx
│   │   ├── Card.jsx
│   │   ├── Alert.jsx
│   │   └── Spinner.jsx
│   ├── layout/           → Componentes de estructura
│   │   ├── Sidebar.jsx   → Menú lateral (escritorio)
│   │   ├── Navbar.jsx    → Barra superior
│   │   └── Layout.jsx    → Contenedor principal + menú móvil
│   └── shared/           → Componentes compartidos
│       ├── StockAlert.jsx    → Campana de alertas con polling
│       ├── ProtectedRoute.jsx → Ruta protegida
│       └── SearchBar.jsx    → Buscador con debounce
├── pages/
│   ├── Login.jsx            → Login y registro
│   ├── Dashboard.jsx        → KPIs y gráficos
│   ├── Inventory/
│   │   └── InventoryPage.jsx → CRUD productos
│   ├── Sales/
│   │   ├── NewSale.jsx      → Punto de venta (carrito)
│   │   └── SalesPage.jsx    → Historial de ventas
│   ├── Suppliers/
│   │   └── SuppliersPage.jsx → CRUD proveedores
│   └── Reports/
│       └── ReportsPage.jsx  → Gráficos y exportación CSV
├── services/             → Capa de acceso a API (wrappers de axios)
│   ├── authService.js
│   ├── productService.js
│   ├── saleService.js
│   └── dashboardService.js
├── hooks/               → Custom hooks
│   ├── useAuth.js
│   ├── useProducts.js
│   └── useSales.js
├── App.jsx              → Router principal
├── main.jsx             → Punto de entrada
└── index.css            → Tailwind + clases personalizadas
```

---

## Detalle por Carpeta

### `api/`

**axios.js** - Configuración centralizada de HTTP
- Base URL: `/api` (proxy hacia backend en desarrollo)
- Timeout: 10 segundos
- Interceptor de peticiones: adjunta token JWT automáticamente
- Interceptor de respuestas: maneja 401 (redirige a login)
- Manejo global de errores

### `context/`

**AuthContext.jsx** - Gestión de autenticación global
- `user`: Datos del usuario logueado
- `login(email, password)`: Inicia sesión
- `logout()`: Cierra sesión
- `isAdmin`: Verifica si es admin
- Persistencia en localStorage

**AlertContext.jsx** - Gestión de alertas de stock
- `alerts`: Lista de alertas no leídas
- `setAlertsList()`: Actualiza lista
- `removeAlert()`: Elimina alerta
- Usado por StockAlert en el Navbar

### `components/ui/`

Componentes atómicos reutilizables:

| Componente | Descripción |
|------------|-------------|
| **Button** | Botón con variantes: primary, secondary, danger |
| **Input** | Input con label y mensaje de error |
| **Modal** | Modal con overlay, tamaños sm/md/lg/xl |
| **Badge** | Etiquetas de estado: ok, low, critical, expired |
| **Table** | Tabla con renderizado personalizado de filas |
| **Card** | Contenedor con estilo de tarjeta |
| **Alert** | Mensajes: info, warning, error, success |
| **Spinner** | Indicador de carga animado |

### `components/layout/`

**Layout.jsx** - Contenedor principal responsivo
- **Desktop**: Sidebar lateral + contenido
- **Mobile**: Menú inferior tipo Instagram con 5 tabs:
  - Dashboard, Ventas, Inventario, Proveedores, Config
- Transiciones suaves al cambiar de sección

**Sidebar.jsx** - Menú lateral (solo desktop)
- Links de navegación con activo automático
- Badge de alertas en Inventario
- Info del usuario y botón logout

**Navbar.jsx** - Barra superior
- Título dinámico según ruta
- Campana de alertas
- Avatar del usuario

### `components/shared/`

**StockAlert.jsx** - Dropdown de alertas
- Polling cada 60 segundos
- Badge con contador de alertas no leídas
- Botón para marcar todas como leídas

**ProtectedRoute.jsx** - Protección de rutas
- Verifica si hay usuario logueado
- Redirige a /login si no hay sesión

**SearchBar.jsx** - Buscador con debounce
- 300ms de delay por defecto
- Callback onSearch con el valor

### `pages/`

| Página | Descripción |
|--------|-------------|
| **Login** | Login + registro de usuarios con modal de éxito |
| **Dashboard** | KPIs (ventas hoy, productos, stock crítico), gráfico semanal, alertas |
| **InventoryPage** | Tabla productos con CRUD, filtros, paginación, búsqueda |
| **NewSale** | Punto de venta con autocompletado, carrito, método de pago |
| **SalesPage** | Historial con filtros, detalle de venta, anular |
| **SuppliersPage** | CRUD proveedores con validación de RUC |
| **ReportsPage** | Gráficos (Recharts), tabla stock crítico, exportar CSV |

### `services/`

Wrappers sobre Axios para cada recurso:
- authService: login, register, me, changePassword
- productService: CRUD, search, lowStock
- saleService: CRUD, dailyReport, cancel
- dashboardService: stats, alerts, topProducts, weeklySales

### `hooks/`

Custom hooks que encapsulan lógica de estado:
- useAuth: acceso rápido al contexto de auth
- useProducts: carga y manejo de productos
- useSales: carga y manejo de ventas

---

## Tecnologías Utilizadas

- **React 18** - Biblioteca de UI
- **Vite** - Build tool y servidor de desarrollo
- **React Router v6** - Navegación
- **Tailwind CSS** - Estilos
- **Recharts** - Gráficos
- **Lucide React** - Iconos
- **Axios** - HTTP client

---

## Configuración de Estilos

### Tailwind Config (`tailwind.config.js`)
- Colores brand: brand-500 (#34916a)
- Fuentes: DM Sans (sans), DM Mono (mono)

### Clases Personalizadas (`index.css`)
```css
.btn-primary    → Verde brand, hover más oscuro
.btn-secondary  → Gris neutro
.btn-danger     → Rojo suave
.card           → Blanco con sombra
.input-field    → Input con borde y focus ring
.badge-ok       → Verde (stock disponible)
.badge-low      → Ámbar (stock bajo)
.badge-critical → Rojo (agotado)
```

---

## Responsive Design

### Breakpoints
- **Mobile**: < 768px → Menú inferior
- **Desktop**: >= 768px → Sidebar lateral

### Transiciones
- Fade de 300ms al cambiar entre secciones
- Animaciones suaves en botones y modales

---

## Flujo de Datos

```
Usuario interactúa
       ↓
Componente llama a API (axios/service)
       ↓
Interceptor adjunta token JWT
       ↓
Backend procesa y responde
       ↓
Componente actualiza estado
       ↓
UI se re-renderiza
```

---

## Dependencias Principales

- **react** y **react-dom**: Core de React
- **react-router-dom**: Navegación
- **axios**: Cliente HTTP
- **tailwindcss**: Estilos
- **recharts**: Gráficos
- **lucide-react**: Iconos