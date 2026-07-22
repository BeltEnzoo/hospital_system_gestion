const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// POST /api/usuarios-internos/login
router.post('/login', async (req, res) => {
  const { usuario, password } = req.body;
  if (!usuario || !password) {
    return res.status(400).json({ message: 'Usuario y contraseña requeridos.' });
  }
  try {
    const result = await pool.query('SELECT * FROM usuarios_internos WHERE usuario = $1', [usuario]);
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Usuario o contraseña incorrectos.' });
    }
    const user = result.rows[0];
    console.log('Password enviada:', password);
    console.log('Hash en BD:', user.contrasena);
    const validPassword = await bcrypt.compare(password, user.contrasena);
    if (!validPassword) {
      return res.status(401).json({ message: 'Usuario o contraseña incorrectos.' });
    }
    if (user.estado !== 'activo') {
      return res.status(403).json({ message: 'Usuario inactivo o no autorizado.' });
    }
    const token = jwt.sign(
      { id: user.id, usuario: user.usuario, rol: user.rol },
      process.env.JWT_SECRET || 'secreto',
      { expiresIn: '8h' }
    );
    res.json({ token, rol: user.rol, nombre_completo: user.nombre_completo, id: user.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/usuarios-internos - Crear un nuevo usuario interno
router.post('/', async (req, res) => {
  const { nombre_completo, usuario, email, contrasena, rol, estado } = req.body;
  if (!nombre_completo || !usuario || !email || !contrasena || !rol || !estado) {
    return res.status(400).json({ message: 'Todos los campos son requeridos.' });
  }
  try {
    // Validar usuario duplicado
    const userCheck = await pool.query('SELECT 1 FROM usuarios_internos WHERE usuario = $1 OR email = $2', [usuario, email]);
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ message: 'El usuario o email ya existe.' });
    }
    // Encriptar contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(contrasena, salt);
    // Insertar usuario
    const result = await pool.query(
      'INSERT INTO usuarios_internos (nombre_completo, usuario, email, contrasena, rol, estado) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [nombre_completo, usuario, email, hashedPassword, rol, estado]
    );
    res.status(201).json({ success: true, usuario: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/usuarios-internos - Listar todos los usuarios internos
router.get('/', async (req, res) => {
  const { rol } = req.query;
  let query;
  const values = [];

  // Lógica especial para obtener médicos que son profesionales
  if (rol && (rol.toLowerCase() === 'medico' || rol.toLowerCase() === 'medico/a')) {
    query = `
      SELECT 
        ui.id, 
        ui.nombre_completo,
        ui.rol
      FROM usuarios_internos ui
      WHERE ui.id IN (SELECT DISTINCT p.usuario_interno_id FROM profesionales p WHERE p.usuario_interno_id IS NOT NULL)
      ORDER BY ui.nombre_completo ASC
    `;
  } else {
    // Lógica original para otros roles o para obtener todos los usuarios
    query = 'SELECT id, nombre_completo, usuario, email, rol, estado FROM usuarios_internos';
    if (rol) {
      query += ' WHERE LOWER(rol) = LOWER($1)';
      values.push(rol);
    }
    query += ' ORDER BY nombre_completo ASC';
  }

  try {
    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 