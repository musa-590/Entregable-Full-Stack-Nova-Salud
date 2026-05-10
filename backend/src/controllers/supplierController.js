const pool = require('../config/db');

const getAll = async (req, res, next) => {
  try {
    const { buscar } = req.query;
    let where = '';
    const params = [];
    if (buscar) {
      where = 'WHERE nombre LIKE ? OR ruc LIKE ?';
      params.push(`%${buscar}%`, `%${buscar}%`);
    }
    const [rows] = await pool.query(
      `SELECT * FROM proveedores ${where} ORDER BY nombre ASC`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM proveedores WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Proveedor no encontrado' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { nombre, ruc, telefono, email, direccion, contacto_nombre } = req.body;
    const [result] = await pool.query(
      `INSERT INTO proveedores (nombre, ruc, telefono, email, direccion, contacto_nombre)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nombre, ruc, telefono, email, direccion, contacto_nombre]
    );
    res.status(201).json({ id: result.insertId, message: 'Proveedor creado' });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const { nombre, ruc, telefono, email, direccion, contacto_nombre, activo } = req.body;
    await pool.query(
      `UPDATE proveedores SET nombre = ?, ruc = ?, telefono = ?, email = ?, direccion = ?, contacto_nombre = ?, activo = ?
       WHERE id = ?`,
      [nombre, ruc, telefono, email, direccion, contacto_nombre, activo, req.params.id]
    );
    res.json({ message: 'Proveedor actualizado' });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await pool.query('UPDATE proveedores SET activo = FALSE WHERE id = ?', [req.params.id]);
    res.json({ message: 'Proveedor desactivado' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };
