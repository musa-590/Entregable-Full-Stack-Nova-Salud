const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const [users] = await pool.query(
      `SELECT u.id, u.nombre, u.email, u.password_hash, u.activo, r.nombre as rol
       FROM usuarios u JOIN roles r ON u.rol_id = r.id WHERE u.email = ?`,
      [email]
    );
    if (!users.length || !users[0].activo) {
      return res.status(401).json({ message: 'Credenciales invalidas' });
    }
    const user = users[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Credenciales invalidas' });
    }
    const token = jwt.sign(
      { id: user.id, email: user.email, nombre: user.nombre, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    res.json({
      token,
      user: { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol }
    });
  } catch (err) {
    next(err);
  }
};

const me = async (req, res, next) => {
  try {
    const [users] = await pool.query(
      `SELECT u.id, u.nombre, u.email, r.nombre as rol
       FROM usuarios u JOIN roles r ON u.rol_id = r.id WHERE u.id = ?`,
      [req.user.id]
    );
    if (!users.length) return res.status(404).json({ message: 'Usuario no encontrado' });
    res.json(users[0]);
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const [users] = await pool.query(
      'SELECT password_hash FROM usuarios WHERE id = ?',
      [req.user.id]
    );
    if (!users.length) return res.status(404).json({ message: 'Usuario no encontrado' });
    const valid = await bcrypt.compare(currentPassword, users[0].password_hash);
    if (!valid) return res.status(400).json({ message: 'Contrasena actual incorrecta' });
    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE usuarios SET password_hash = ? WHERE id = ?', [hash, req.user.id]);
    res.json({ message: 'Contrasena actualizada' });
  } catch (err) {
    next(err);
  }
};

const register = async (req, res, next) => {
  try {
    const { nombre, email, password, rol_id } = req.body;
    const [existing] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existing.length) {
      return res.status(400).json({ message: 'El correo ya esta registrado' });
    }
    const hash = await bcrypt.hash(password, 10);
    const defaultRol = rol_id || 2;
    await pool.query(
      'INSERT INTO usuarios (nombre, email, password_hash, rol_id) VALUES (?, ?, ?, ?)',
      [nombre, email, hash, defaultRol]
    );
    res.status(201).json({ message: 'Usuario registrado exitosamente' });
  } catch (err) {
    next(err);
  }
};

module.exports = { login, me, changePassword, register };
