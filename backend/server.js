const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const initDB = require('./src/utils/initDB');
const errorHandler = require('./src/middleware/errorHandler');

const authRoutes      = require('./src/routes/auth.routes');
const productRoutes   = require('./src/routes/product.routes');
const saleRoutes      = require('./src/routes/sale.routes');
const categoryRoutes  = require('./src/routes/category.routes');
const supplierRoutes  = require('./src/routes/supplier.routes');
const dashboardRoutes = require('./src/routes/dashboard.routes');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/auth/login', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { message: 'Demasiados intentos. Intenta en 15 minutos.' }
}));

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'Nova Salud API' }));

app.use(errorHandler);

const PORT = process.env.PORT || 3001;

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
