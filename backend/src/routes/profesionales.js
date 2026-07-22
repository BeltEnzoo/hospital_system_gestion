const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const jwt = require('jsonwebtoken');

// Middleware para autenticar JWT y verificar rol 'sistemas'
function sistemasAuthMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'Token requerido' });
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Token inválido' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
    req.user = decoded;
    // Verificar si el rol es 'sistemas'
    if (req.user.rol !== 'sistemas') {
      return res.status(403).json({ message: 'Acceso no autorizado para este rol.' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido' });
  }
}

router.get('/', async (req, res) => {
  const { usuario_interno_id, especialidad } = req.query;
  try {
    let result;
    if (usuario_interno_id) {
      result = await pool.query(
        'SELECT * FROM profesionales WHERE usuario_interno_id = $1',
        [usuario_interno_id]
      );
      return res.json(result.rows);
    } else if (especialidad) {
      result = await pool.query(
        'SELECT * FROM profesionales WHERE especialidad_id = $1',
        [especialidad]
      );
    } else {
      result = await pool.query('SELECT * FROM profesionales');
    }
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/profesionales/:id - Obtener un profesional por su ID (protegido para sistemas)
router.get('/:id', sistemasAuthMiddleware, async (req, res) => {
  const profesionalId = req.params.id;
  try {
    const result = await pool.query('SELECT * FROM profesionales WHERE id = $1', [profesionalId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Profesional no encontrado.' });
    }
    // Asegúrate de devolver un objeto con la clave 'profesional' como espera el frontend
    res.json({ success: true, profesional: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/profesionales - Agregar un nuevo profesional (protegido para sistemas)
router.post('/', sistemasAuthMiddleware, async (req, res) => {
  const { nombre, especialidad_id } = req.body;
  if (!nombre || !especialidad_id) {
    return res.status(400).json({ message: 'Nombre y especialidad son requeridos.' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO profesionales (nombre, especialidad_id) VALUES ($1, $2) RETURNING *'
      , [nombre, especialidad_id]
    );
    res.status(201).json({ success: true, profesional: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /api/profesionales/:id - Actualizar un profesional (protegido para sistemas)
router.put('/:id', sistemasAuthMiddleware, async (req, res) => {
  const profesionalId = req.params.id;
  const { nombre, especialidad_id } = req.body;
  // Permitimos actualizar solo si al menos un campo es enviado
  if (!nombre && !especialidad_id) {
    return res.status(400).json({ message: 'Se requiere al menos un campo para actualizar (nombre o especialidad_id).' });
  }
  
  let query = 'UPDATE profesionales SET';
  const params = [];
  let paramIndex = 1;

  if (nombre) {
    query += ` nombre = $${paramIndex}`;
    params.push(nombre);
    paramIndex++;
  }
  if (especialidad_id) {
    if (paramIndex > 1) query += ', ';
    query += ` especialidad_id = $${paramIndex}`;
    params.push(especialidad_id);
    paramIndex++;
  }

  query += ` WHERE id = $${paramIndex} RETURNING *`;
  params.push(profesionalId);

  try {
    const result = await pool.query(query, params);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Profesional no encontrado.' });
    }
    res.json({ success: true, profesional: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/profesionales/:id - Eliminar un profesional (protegido para sistemas)
router.delete('/:id', sistemasAuthMiddleware, async (req, res) => {
  const profesionalId = req.params.id;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Eliminar los días de atención asociados a este profesional
    await client.query('DELETE FROM dias_atencion WHERE profesional_id = $1', [profesionalId]);

    // 2. Eliminar al profesional
    const result = await client.query('DELETE FROM profesionales WHERE id = $1 RETURNING *', [profesionalId]);

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Profesional no encontrado.' });
    }

    await client.query('COMMIT');
    res.json({ success: true, message: 'Profesional y sus días de atención eliminados exitosamente.' });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ success: false, error: error.message });
  } finally {
    client.release();
  }
});

module.exports = router; 