const pool = require('../config/db');

const getStats = async (req, res, next) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const monthStart = today.slice(0, 7) + '-01';

    const [[todaySales]] = await pool.query(
      `SELECT COALESCE(SUM(total), 0) as total FROM ventas
       WHERE DATE(created_at) = ? AND estado = 'completada'`,
      [today]
    );

    const [[yesterdaySales]] = await pool.query(
      `SELECT COALESCE(SUM(total), 0) as total FROM ventas
       WHERE DATE(created_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY) AND estado = 'completada'`,
      []
    );

    const [[monthSales]] = await pool.query(
      `SELECT COALESCE(SUM(total), 0) as total FROM ventas
       WHERE DATE(created_at) >= ? AND estado = 'completada'`,
      [monthStart]
    );

    const [[{ totalProducts }]] = await pool.query(
      'SELECT COUNT(*) as total FROM productos WHERE activo = TRUE'
    );

    const [[{ criticalStock }]] = await pool.query(
      'SELECT COUNT(*) as criticalStock FROM productos WHERE activo = TRUE AND stock_actual <= stock_minimo'
    );

    const diff = todaySales.total - (yesterdaySales?.total || 0);
    const pctChange = yesterdaySales?.total ? Math.round((diff / yesterdaySales.total) * 100) : 0;

    res.json({
      todaySales: todaySales.total,
      pctChange,
      totalProducts,
      criticalStock,
      monthSales: monthSales.total,
    });
  } catch (err) {
    next(err);
  }
};

const getAlerts = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, p.nombre as producto, p.codigo_sku
       FROM alertas_stock a
       LEFT JOIN productos p ON a.producto_id = p.id
       WHERE a.leida = FALSE
       ORDER BY a.tipo = 'agotado' DESC, a.created_at DESC
       LIMIT 20`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

const getTopProducts = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const [rows] = await pool.query(
      `SELECT p.nombre, p.codigo_sku, SUM(vd.cantidad) as total_vendido, SUM(vd.subtotal) as total_ingresos
       FROM venta_detalles vd
       LEFT JOIN productos p ON vd.producto_id = p.id
       LEFT JOIN ventas v ON vd.venta_id = v.id
       WHERE v.created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY) AND v.estado = 'completada'
       GROUP BY p.id
       ORDER BY total_vendido DESC
       LIMIT 10`,
      [parseInt(days)]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

const markAlertRead = async (req, res, next) => {
  try {
    await pool.query('UPDATE alertas_stock SET leida = TRUE WHERE id = ?', [req.params.id]);
    res.json({ message: 'Alerta marcada como leida' });
  } catch (err) {
    next(err);
  }
};

const getWeeklySales = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT DATE(created_at) as fecha, SUM(total) as total, COUNT(*) as num_ventas
       FROM ventas
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) AND estado = 'completada'
       GROUP BY DATE(created_at)
       ORDER BY fecha ASC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats, getAlerts, getTopProducts, markAlertRead, getWeeklySales };
