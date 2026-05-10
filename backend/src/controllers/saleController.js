const pool = require('../config/db');

const getAll = async (req, res, next) => {
  try {
    const { fechaDesde, fechaHasta, metodo, estado } = req.query;
    let where = 'WHERE v.estado != "anulada" OR 1=1';
    const params = [];

    if (fechaDesde) {
      where += ' AND DATE(v.created_at) >= ?';
      params.push(fechaDesde);
    }
    if (fechaHasta) {
      where += ' AND DATE(v.created_at) <= ?';
      params.push(fechaHasta);
    }
    if (metodo) {
      where += ' AND v.metodo_pago = ?';
      params.push(metodo);
    }
    if (estado) {
      where = 'WHERE v.estado = ?';
      params.push(estado);
      if (fechaDesde) { where += ' AND DATE(v.created_at) >= ?'; params.push(fechaDesde); }
      if (fechaHasta) { where += ' AND DATE(v.created_at) <= ?'; params.push(fechaHasta); }
      if (metodo) { where += ' AND v.metodo_pago = ?'; params.push(metodo); }
    }

    const [rows] = await pool.query(
      `SELECT v.*, u.nombre as cajero, cl.nombre as cliente
       FROM ventas v
       LEFT JOIN usuarios u ON v.usuario_id = u.id
       LEFT JOIN clientes cl ON v.cliente_id = cl.id
       ${where}
       ORDER BY v.created_at DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const [venta] = await pool.query(
      `SELECT v.*, u.nombre as cajero, cl.nombre as cliente, cl.dni, cl.telefono
       FROM ventas v
       LEFT JOIN usuarios u ON v.usuario_id = u.id
       LEFT JOIN clientes cl ON v.cliente_id = cl.id
       WHERE v.id = ?`,
      [req.params.id]
    );
    if (!venta.length) return res.status(404).json({ message: 'Venta no encontrada' });

    const [detalles] = await pool.query(
      `SELECT vd.*, p.nombre as producto, p.codigo_sku
       FROM venta_detalles vd
       LEFT JOIN productos p ON vd.producto_id = p.id
       WHERE vd.venta_id = ?`,
      [req.params.id]
    );

    res.json({ ...venta[0], detalles });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const { cliente_id, items, descuento = 0, metodo_pago = 'efectivo', observaciones } = req.body;

    for (const item of items) {
      const [[prod]] = await conn.query('SELECT stock_actual FROM productos WHERE id = ?', [item.producto_id]);
      if (!prod || prod.stock_actual < item.cantidad) {
        await conn.rollback();
        return res.status(400).json({ message: `Stock insuficiente para producto ID ${item.producto_id}` });
      }
    }

    const [[todayCount]] = await conn.query(
      'SELECT COUNT(*) as count FROM ventas WHERE DATE(created_at) = CURDATE()'
    );
    const numBoleta = `BOL-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(todayCount.count + 1).padStart(5, '0')}`;

    let subtotal = 0;
    for (const item of items) {
      const [[prod]] = await conn.query('SELECT precio_venta FROM productos WHERE id = ?', [item.producto_id]);
      subtotal += prod.precio_venta * item.cantidad;
    }
    const total = subtotal - descuento;

    const [ventaResult] = await conn.query(
      `INSERT INTO ventas (numero_boleta, cliente_id, usuario_id, subtotal, descuento, total, metodo_pago, observaciones)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [numBoleta, cliente_id || null, req.user.id, subtotal, descuento, total, metodo_pago, observaciones]
    );
    const ventaId = ventaResult.insertId;

    for (const item of items) {
      const [[prod]] = await conn.query('SELECT precio_venta, stock_actual FROM productos WHERE id = ?', [item.producto_id]);
      const itemSubtotal = prod.precio_venta * item.cantidad;
      await conn.query(
        `INSERT INTO venta_detalles (venta_id, producto_id, cantidad, precio_unitario, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [ventaId, item.producto_id, item.cantidad, prod.precio_venta, itemSubtotal]
      );
      await conn.query(
        'UPDATE productos SET stock_actual = stock_actual - ? WHERE id = ?',
        [item.cantidad, item.producto_id]
      );
      const [[updated]] = await conn.query('SELECT stock_actual, stock_minimo FROM productos WHERE id = ?', [item.producto_id]);
      if (updated.stock_actual <= updated.stock_minimo) {
        await conn.query(
          `INSERT INTO alertas_stock (producto_id, tipo, mensaje, leida)
           VALUES (?, 'bajo_stock', ?, FALSE)
           ON DUPLICATE KEY UPDATE leida = FALSE, created_at = NOW()`,
          [item.producto_id, `Stock bajo (${updated.stock_actual} unidades). Minimo: ${updated.stock_minimo}.`]
        );
      }
    }

    await conn.commit();
    res.status(201).json({ message: 'Venta registrada', numero_boleta: numBoleta, venta_id: ventaId });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

const cancel = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [venta] = await conn.query('SELECT * FROM ventas WHERE id = ?', [req.params.id]);
    if (!venta.length) return res.status(404).json({ message: 'Venta no encontrada' });
    if (venta[0].estado === 'anulada') {
      await conn.rollback();
      return res.status(400).json({ message: 'La venta ya esta anulada' });
    }

    const [detalles] = await conn.query('SELECT * FROM venta_detalles WHERE venta_id = ?', [req.params.id]);
    for (const item of detalles) {
      await conn.query('UPDATE productos SET stock_actual = stock_actual + ? WHERE id = ?', [item.cantidad, item.producto_id]);
    }

    await conn.query('UPDATE ventas SET estado = "anulada" WHERE id = ?', [req.params.id]);
    await conn.commit();
    res.json({ message: 'Venta anulada y stock restaurado' });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

const getDailyReport = async (req, res, next) => {
  try {
    const { fecha } = req.query;
    const targetDate = fecha || new Date().toISOString().slice(0, 10);

    const [ventas] = await pool.query(
      `SELECT v.*, u.nombre as cajero FROM ventas v
       LEFT JOIN usuarios u ON v.usuario_id = u.id
       WHERE DATE(v.created_at) = ? AND v.estado = 'completada'
       ORDER BY v.created_at DESC`,
      [targetDate]
    );

    const [[{ totalVentas, numVentas }]] = await pool.query(
      `SELECT COALESCE(SUM(total), 0) as totalVentas, COUNT(*) as numVentas
       FROM ventas WHERE DATE(created_at) = ? AND estado = 'completada'`,
      [targetDate]
    );

    res.json({ fecha: targetDate, totalVentas, numVentas, ventas });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, cancel, getDailyReport };
