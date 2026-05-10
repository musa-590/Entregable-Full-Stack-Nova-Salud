const pool = require('../config/db');

const checkAndCreateAlert = async (conn, productoId, stockActual, stockMinimo) => {
  if (stockActual === 0) {
    await conn.query(
      `INSERT INTO alertas_stock (producto_id, tipo, mensaje, leida)
       VALUES (?, 'agotado', ?, FALSE)
       ON DUPLICATE KEY UPDATE leida = FALSE, created_at = NOW()`,
      [productoId, 'Producto agotado. Reposicion urgente requerida.']
    );
  } else if (stockActual <= stockMinimo) {
    await conn.query(
      `INSERT INTO alertas_stock (producto_id, tipo, mensaje, leida)
       VALUES (?, 'bajo_stock', ?, FALSE)
       ON DUPLICATE KEY UPDATE leida = FALSE, created_at = NOW()`,
      [productoId, `Stock bajo (${stockActual} unidades). Minimo: ${stockMinimo}.`]
    );
  }
};

const getAll = async (req, res, next) => {
  try {
    const { categoria, buscar, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    let where = 'WHERE p.activo = TRUE';
    const params = [];

    if (categoria) {
      where += ' AND p.categoria_id = ?';
      params.push(categoria);
    }
    if (buscar) {
      where += ' AND (p.nombre LIKE ? OR p.codigo_sku LIKE ?)';
      params.push(`%${buscar}%`, `%${buscar}%`);
    }

    const [rows] = await pool.query(
      `SELECT p.*, c.nombre as categoria, pr.nombre as proveedor
       FROM productos p
       LEFT JOIN categorias c ON p.categoria_id = c.id
       LEFT JOIN proveedores pr ON p.proveedor_id = pr.id
       ${where}
       ORDER BY p.id DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), parseInt(offset)]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total FROM productos p ${where}`,
      params
    );

    res.json({ productos: rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, c.nombre as categoria, pr.nombre as proveedor
       FROM productos p
       LEFT JOIN categorias c ON p.categoria_id = c.id
       LEFT JOIN proveedores pr ON p.proveedor_id = pr.id
       WHERE p.id = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Producto no encontrado' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const {
      codigo_sku, nombre, descripcion, categoria_id, proveedor_id,
      precio_compra, precio_venta, stock_actual, stock_minimo,
      unidad_medida, requiere_receta, fecha_vencimiento, ubicacion_estante
    } = req.body;

    const catId = categoria_id === '' || categoria_id === null ? null : parseInt(categoria_id);
    const provId = proveedor_id === '' || proveedor_id === null ? null : parseInt(proveedor_id);

    await conn.query(
      `INSERT INTO productos (codigo_sku, nombre, descripcion, categoria_id, proveedor_id,
       precio_compra, precio_venta, stock_actual, stock_minimo, unidad_medida,
       requiere_receta, fecha_vencimiento, ubicacion_estante)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [codigo_sku, nombre, descripcion, catId, provId,
       precio_compra || 0, precio_venta || 0, stock_actual || 0, stock_minimo || 10, unidad_medida,
       requiere_receta || false, fecha_vencimiento || null, ubicacion_estante]
    );

    const [[{ id: newProductId }]] = await conn.query('SELECT LAST_INSERT_ID() as id');

    await conn.query(
      `INSERT INTO movimientos_inventario (producto_id, usuario_id, tipo, cantidad, stock_anterior, stock_nuevo, motivo)
       VALUES (?, ?, 'entrada', ?, 0, ?, 'Stock inicial')`,
      [newProductId, req.user.id, stock_actual || 0, stock_actual || 0]
    );

    await checkAndCreateAlert(conn, newProductId, stock_actual || 0, stock_minimo || 10);

    await conn.commit();
    res.status(201).json({ message: 'Producto creado' });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

const update = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [current] = await conn.query('SELECT stock_actual, stock_minimo FROM productos WHERE id = ?', [req.params.id]);
    if (!current.length) return res.status(404).json({ message: 'Producto no encontrado' });

    const transformValue = (key, value) => {
      if ((key === 'categoria_id' || key === 'proveedor_id') && (value === '' || value === null)) return null;
      return value;
    };

    const fields = [];
    const values = [];
    const allowed = ['nombre','descripcion','categoria_id','proveedor_id','precio_compra',
      'precio_venta','stock_actual','stock_minimo','unidad_medida','requiere_receta',
      'fecha_vencimiento','ubicacion_estante'];

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(transformValue(key, req.body[key]));
      }
    }

    if (req.body.stock_actual !== undefined && req.body.stock_actual !== current[0].stock_actual) {
      const diff = req.body.stock_actual - current[0].stock_actual;
      const tipo = diff > 0 ? 'entrada' : 'salida';
      await conn.query(
        `INSERT INTO movimientos_inventario (producto_id, usuario_id, tipo, cantidad, stock_anterior, stock_nuevo, motivo)
         VALUES (?, ?, ?, ?, ?, ?, 'Ajuste de stock')`,
        [req.params.id, req.user.id, tipo, Math.abs(diff), current[0].stock_actual, req.body.stock_actual]
      );
      await checkAndCreateAlert(conn, req.params.id, req.body.stock_actual, req.body.stock_minimo || current[0].stock_minimo);
    }

    values.push(req.params.id);
    await conn.query(`UPDATE productos SET ${fields.join(', ')} WHERE id = ?`, values);
    await conn.commit();
    res.json({ message: 'Producto actualizado' });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

const remove = async (req, res, next) => {
  try {
    await pool.query('UPDATE productos SET activo = FALSE WHERE id = ?', [req.params.id]);
    res.json({ message: 'Producto desactivado' });
  } catch (err) {
    next(err);
  }
};

const getLowStock = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, c.nombre as categoria FROM productos p
       LEFT JOIN categorias c ON p.categoria_id = c.id
       WHERE p.activo = TRUE AND p.stock_actual <= p.stock_minimo
       ORDER BY p.stock_actual ASC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

const updateStock = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { cantidad, motivo } = req.body;
    const [current] = await conn.query('SELECT stock_actual, stock_minimo FROM productos WHERE id = ?', [req.params.id]);
    if (!current.length) return res.status(404).json({ message: 'Producto no encontrado' });

    const stockAnterior = current[0].stock_actual;
    const stockNuevo = stockAnterior + cantidad;
    const tipo = cantidad > 0 ? 'entrada' : 'salida';

    await conn.query('UPDATE productos SET stock_actual = ? WHERE id = ?', [stockNuevo, req.params.id]);
    await conn.query(
      `INSERT INTO movimientos_inventario (producto_id, usuario_id, tipo, cantidad, stock_anterior, stock_nuevo, motivo)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.params.id, req.user.id, tipo, Math.abs(cantidad), stockAnterior, stockNuevo, motivo || 'Ajuste manual']
    );
    await checkAndCreateAlert(conn, req.params.id, stockNuevo, current[0].stock_minimo);
    await conn.commit();
    res.json({ message: 'Stock actualizado' });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

const search = async (req, res, next) => {
  try {
    const { q } = req.query;
    const [rows] = await pool.query(
      `SELECT p.id, p.codigo_sku, p.nombre, p.precio_venta, p.stock_actual,
              p.requiere_receta, p.stock_minimo, c.nombre as categoria
       FROM productos p
       LEFT JOIN categorias c ON p.categoria_id = c.id
       WHERE p.activo = TRUE AND (p.nombre LIKE ? OR p.codigo_sku LIKE ?)
       LIMIT 20`,
      [`%${q}%`, `%${q}%`]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove, getLowStock, updateStock, search };
