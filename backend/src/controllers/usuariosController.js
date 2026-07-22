const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// Registrar un nuevo usuario
async function registrarUsuario(req, res) {
  try {
    const {
      nombre_completo,
      dni,
      sexo,
      fecha_nacimiento,
      direccion,
      obra_social,
      telefono,
      email,
      usuario,
      contrasena,
      estado // opcional, solo para administrativos
    } = req.body;

    // Validación básica
    if (!nombre_completo || !dni || !email || !usuario || !contrasena) {
      return res.status(400).json({ error: 'Faltan datos obligatorios.' });
    }

    // Verificar si el usuario, email o dni ya existen
    const existe = await pool.query(
      'SELECT 1 FROM usuarios WHERE usuario = $1 OR email = $2 OR dni = $3',
      [usuario, email, dni]
    );
    if (existe.rows.length > 0) {
      return res.status(409).json({ error: 'Usuario, email o DNI ya registrados.' });
    }

    // Encriptar la contraseña
    const hash = await bcrypt.hash(contrasena, 10);

    // Determinar estado: si el request viene autenticado y es admin/sistemas, usar el estado pasado o 'aprobado'; si no, 'pendiente'
    let estadoFinal = 'pendiente';
    if (req.user && ['admin', 'sistemas'].includes(req.user.rol)) {
      estadoFinal = estado || 'aprobado';
    }

    // Insertar el usuario
    const resultado = await pool.query(
      `INSERT INTO usuarios
      (nombre_completo, dni, sexo, fecha_nacimiento, direccion, obra_social, telefono, email, usuario, contrasena, estado)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, $11)
      RETURNING id, nombre_completo, email, usuario, identificacion_unica, rol, estado` ,
      [nombre_completo, dni, sexo, fecha_nacimiento, direccion, obra_social, telefono, email, usuario, hash, estadoFinal]
    );

    res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      usuario: resultado.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// Login de usuario
async function loginUsuario(req, res) {
  try {
    const { usuario, password } = req.body;
    if (!usuario || !password) {
      return res.status(400).json({ message: 'Usuario y contraseña son requeridos.' });
    }

    // Buscar usuario por nombre de usuario
    const result = await pool.query('SELECT * FROM usuarios WHERE usuario = $1', [usuario]);
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Usuario o contraseña incorrectos.' });
    }
    const user = result.rows[0];

    // Comparar contraseñas
    const validPassword = await bcrypt.compare(password, user.contrasena);
    if (!validPassword) {
      return res.status(401).json({ message: 'Usuario o contraseña incorrectos.' });
    }

    // Solo permitir login si el usuario está aprobado
    if (user.estado !== 'aprobado') {
      return res.status(403).json({ message: 'Usuario pendiente de aprobación por administración.' });
    }

    // Generar token JWT
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { id: user.id, usuario: user.usuario, rol: user.rol },
      process.env.JWT_SECRET || 'secreto',
      { expiresIn: '8h' }
    );

    res.json({ token });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

// Obtener perfil del usuario autenticado
async function perfilUsuario(req, res) {
  try {
    const userId = req.user.id;
    const result = await pool.query('SELECT id, nombre_completo, email, usuario, dni, rol FROM usuarios WHERE id = $1', [userId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

// GET /api/usuarios - Listar todos los usuarios (con filtros opcionales)
const getAllUsuarios = async (req, res) => {
    const { rol, estado } = req.query;

    let query = 'SELECT id, nombre_completo, dni, email, usuario, rol, estado FROM usuarios';
    const values = [];
    const conditions = [];

    if (rol) {
        values.push(rol);
        conditions.push(`rol = $${values.length}`);
    }

    if (estado) {
        values.push(estado);
        conditions.push(`estado = $${values.length}`);
    }

    if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY nombre_completo ASC';

    try {
        const result = await pool.query(query, values);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Función para buscar usuarios/pacientes
const buscarUsuarios = async (req, res) => {
  try {
    const { termino } = req.query;
    
    if (!termino || termino.length < 3) {
      return res.json({
        success: true,
        data: []
      });
    }

    const query = `
      SELECT id, nombre_completo as nombre, dni, fecha_nacimiento, sexo, telefono, direccion
      FROM usuarios 
      WHERE rol = 'paciente' 
      AND (dni ILIKE $1 OR nombre_completo ILIKE $1)
      ORDER BY nombre_completo
      LIMIT 10
    `;
    
    const result = await pool.query(query, [`%${termino}%`]);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al buscar usuarios:', error);
    res.status(500).json({
      success: false,
      message: 'Error al buscar usuarios'
    });
  }
};

module.exports = { registrarUsuario, loginUsuario, perfilUsuario, getAllUsuarios, buscarUsuarios }; 