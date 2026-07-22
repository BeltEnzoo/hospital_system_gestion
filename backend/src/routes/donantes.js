const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Middleware de autenticación básica por token (usado en otros módulos)
function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'Token requerido' });
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Token inválido' });
  try {
    require('jsonwebtoken').verify(token, process.env.JWT_SECRET || 'secreto');
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido' });
  }
}

// POST /api/donantes - Registrar un nuevo donante
router.post('/', authMiddleware, async (req, res) => {
  const { nombre_completo, dni, grupo_sanguineo, telefono, email, fecha_nacimiento, fecha_ultima_donacion, usuario_id } = req.body;
  if (!nombre_completo || !dni || !grupo_sanguineo) {
    return res.status(400).json({ message: 'Faltan datos obligatorios.' });
  }
  try {
    let query, values;
    if (usuario_id) {
      query = `INSERT INTO donantes (nombre_completo, dni, grupo_sanguineo, telefono, email, fecha_nacimiento, fecha_ultima_donacion, usuario_id)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`;
      values = [nombre_completo, dni, grupo_sanguineo, telefono, email, fecha_nacimiento, fecha_ultima_donacion, usuario_id];
    } else {
      query = `INSERT INTO donantes (nombre_completo, dni, grupo_sanguineo, telefono, email, fecha_nacimiento, fecha_ultima_donacion)
               VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`;
      values = [nombre_completo, dni, grupo_sanguineo, telefono, email, fecha_nacimiento, fecha_ultima_donacion];
    }
    const result = await pool.query(query, values);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ message: 'El DNI ya está registrado como donante.' });
    }
    res.status(500).json({ message: error.message });
  }
});

// GET /api/donantes - Listar todos los donantes
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM donantes ORDER BY nombre_completo ASC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 