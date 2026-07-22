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

// GET /api/horarios/:profesionalId - Obtener horarios y cupos de un profesional (protegido para sistemas)
router.get('/:profesionalId', sistemasAuthMiddleware, async (req, res) => {
  const profesionalId = req.params.profesionalId;
  try {
    // Obtener los horarios de la tabla horarios para el profesional dado
    const result = await pool.query(
      'SELECT id, profesional_id, dia_semana, hora AS hora_inicio, cupo_maximo AS cupo FROM horarios WHERE profesional_id = $1 ORDER BY dia_semana, hora',
      [profesionalId]
    );
    // El frontend espera directamente el array de horarios
    res.json(result.rows);
  } catch (error) {
    console.error('Error en consulta de horarios:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/horarios?profesional=30&dia=Martes - Horarios por profesional y día (para portal paciente)
router.get('/', async (req, res) => {
  const { profesional, dia } = req.query;
  if (!profesional || !dia) {
    return res.status(400).json({ message: 'Faltan parámetros requeridos' });
  }
  try {
    const result = await pool.query(
      'SELECT * FROM horarios WHERE profesional_id = $1 AND dia_semana = $2 ORDER BY hora',
      [profesional, dia]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/horarios - Agregar un nuevo horario (protegido para sistemas)
router.post('/', sistemasAuthMiddleware, async (req, res) => {
  const { profesional_id, dia_semana, hora, cupo_maximo } = req.body;

  // Validar que los campos requeridos estén presentes (excepto cupo_maximo para validar tipo después)
  if (!profesional_id || !dia_semana || !hora) {
    return res.status(400).json({ message: 'Faltan campos requeridos: profesional_id, dia_semana, y hora.' });
  }

  // Convertir cupo_maximo a número entero y validar si es válido
  const parsedCupoMaximo = parseInt(cupo_maximo, 10);

  if (isNaN(parsedCupoMaximo) || parsedCupoMaximo <= 0) {
     return res.status(400).json({ message: 'Cupo máximo debe ser un número entero positivo.' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Insertar el horario en la tabla horarios
    const result = await client.query(
      'INSERT INTO horarios (profesional_id, dia_semana, hora, cupo_maximo) VALUES ($1, $2, $3, $4) RETURNING *'
      , [profesional_id, dia_semana, hora, parsedCupoMaximo] // Usar el valor parseado
    );
    const nuevoHorario = result.rows[0];

    // 2. Verificar si el día ya existe en dias_atencion para este profesional
    const checkDia = await client.query(
      'SELECT id FROM dias_atencion WHERE profesional_id = $1 AND dia_semana = $2'
      , [profesional_id, dia_semana]
    );

    // 3. Si no existe, insertar el día en dias_atencion
    if (checkDia.rows.length === 0) {
      await client.query(
        'INSERT INTO dias_atencion (profesional_id, dia_semana) VALUES ($1, $2)'
        , [profesional_id, dia_semana]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ success: true, horario: nuevoHorario });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al insertar horario y/o día de atención:', error);
    res.status(500).json({ success: false, error: error.message });
  } finally {
    client.release();
  }
});

// PUT /api/horarios/:id - Actualizar un horario (protegido para sistemas)
router.put('/:id', sistemasAuthMiddleware, async (req, res) => {
  const horarioId = req.params.id;
  const { dia_semana, hora, cupo_maximo } = req.body;

  // Validar que al menos un campo esté presente para actualizar (excepto cupo_maximo para validar tipo después)
  if (!dia_semana && !hora && (cupo_maximo === undefined || cupo_maximo === null)) {
     return res.status(400).json({ message: 'Se requiere al menos un campo para actualizar (dia_semana, hora, o cupo_maximo).' });
  }

  const params = [];
  let paramIndex = 1;
  const updates = [];

  if (dia_semana !== undefined) {
    updates.push(`dia_semana = $${paramIndex}`);
    params.push(dia_semana);
    paramIndex++;
  }
  if (hora !== undefined) {
    updates.push(`hora = $${paramIndex}`);
    params.push(hora);
    paramIndex++;
  }

  // Validar y convertir cupo_maximo si está presente
   if (cupo_maximo !== undefined && cupo_maximo !== null) {
    const parsedCupoMaximo = parseInt(cupo_maximo, 10);
    if (isNaN(parsedCupoMaximo) || parsedCupoMaximo <= 0) {
       return res.status(400).json({ message: 'Cupo máximo debe ser un número entero positivo.' });
    }
    updates.push(`cupo_maximo = $${paramIndex}`);
    params.push(parsedCupoMaximo);
    paramIndex++;
  }

   // Si no hay campos para actualizar después de la validación
  if (updates.length === 0) {
       return res.status(400).json({ message: 'Se requiere al menos un campo válido para actualizar.' });
  }

  let query = `UPDATE horarios SET ${updates.join(', ')}`;;
  query += ` WHERE id = $${paramIndex} RETURNING *`;
  params.push(horarioId);

  try {
    const result = await pool.query(query, params);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Horario no encontrado.' });
    }
    res.json({ success: true, horario: result.rows[0] });
  } catch (error) {
    console.error('Error al actualizar horario:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/horarios/:id - Eliminar un horario (protegido para sistemas)
router.delete('/:id', sistemasAuthMiddleware, async (req, res) => {
  const horarioId = req.params.id;

  try {
    const result = await pool.query('DELETE FROM horarios WHERE id = $1 RETURNING *', [horarioId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Horario no encontrado.' });
    }
    
    res.json({ success: true, message: 'Horario eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar horario:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router; 