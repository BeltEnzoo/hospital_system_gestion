const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const client = require('../config/twilio');

// Middleware para autenticar JWT
function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'Token requerido' });
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Token inválido' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido' });
  }
}

// POST /api/turnos - Crear un nuevo turno
router.post('/', authMiddleware, async (req, res) => {
  const { profesional_id, especialidad_id, dia, hora, paciente_id: pacienteIdBody } = req.body;
  let paciente_id = req.user.id;

  // Si el usuario es administrativo/sistemas y se envía paciente_id, usarlo
  if (req.user && ['administrativo', 'sistemas'].includes(req.user.rol) && pacienteIdBody) {
    paciente_id = pacienteIdBody;
  }

  if (!profesional_id || !especialidad_id || !dia || !hora) {
    return res.status(400).json({ message: 'Faltan datos requeridos' });
  }

  try {
    // Obtener identificacion_unica y penalización del usuario
    const userResult = await pool.query('SELECT identificacion_unica, penalizado_hasta, motivo_penalizacion, telefono, nombre_completo FROM usuarios WHERE id = $1', [paciente_id]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    const { identificacion_unica, penalizado_hasta, motivo_penalizacion, telefono, nombre_completo } = userResult.rows[0];

    // Validar penalización
    if (penalizado_hasta && new Date(penalizado_hasta) >= new Date()) {
      return res.status(403).json({
        message: `No puede solicitar turnos hasta el ${penalizado_hasta}. Motivo: ${motivo_penalizacion || 'Penalización por ausencias consecutivas.'}`,
        penalizado_hasta,
        motivo_penalizacion
      });
    }

    // Validar cupo máximo
    const [year, month, day] = dia.split('-').map(Number);
    // Usar la fecha local para calcular el día de la semana
    const fechaObj = new Date(year, month - 1, day);
    const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const diaSemanaCapitalizado = diasSemana[fechaObj.getDay()];
    console.log('Buscando cupo para:', profesional_id, diaSemanaCapitalizado, hora);
    const cupoResult = await pool.query(
      'SELECT cupo_maximo FROM horarios WHERE profesional_id = $1 AND dia_semana = $2 AND hora = $3',
      [profesional_id, diaSemanaCapitalizado, hora]
    );
    if (cupoResult.rows.length === 0) {
      return res.status(400).json({ message: 'No se encontró la configuración de cupo para este profesional, día y horario.' });
    }
    const cupo_maximo = cupoResult.rows[0].cupo_maximo;
    // Contar turnos ya asignados para ese profesional, día y hora
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM turnos WHERE profesional_id = $1 AND dia = $2 AND hora = $3 AND estado != $4',
      [profesional_id, dia, hora, 'cancelado']
    );
    const turnosAsignados = parseInt(countResult.rows[0].count, 10);
    if (turnosAsignados >= cupo_maximo) {
      return res.status(400).json({ message: 'No hay más turnos disponibles para este profesional en esta fecha y horario.' });
    }

    const result = await pool.query(
      'INSERT INTO turnos (paciente_id, identificacion_unica, profesional_id, especialidad_id, dia, hora, estado) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [paciente_id, identificacion_unica, profesional_id, especialidad_id, dia, hora, 'pendiente']
    );

    // Obtener información del profesional y especialidad para el mensaje
    const turnoInfo = await pool.query(`
      SELECT p.nombre as profesional_nombre, e.nombre as especialidad_nombre
      FROM profesionales p
      JOIN especialidades e ON e.id = $1
      WHERE p.id = $2
    `, [especialidad_id, profesional_id]);

    // Enviar WhatsApp de confirmación
    if (telefono) {
      const mensaje = `¡Hola ${nombre_completo}! Tu turno ha sido confirmado para el ${dia} a las ${hora} con el Dr. ${turnoInfo.rows[0].profesional_nombre} (${turnoInfo.rows[0].especialidad_nombre}). ¡Te esperamos!`;
      console.log('Intentando enviar WhatsApp a:', `+549${telefono}`);
      console.log('Mensaje:', mensaje);
      try {
        await client.messages.create({
          from: 'whatsapp:+14155238886',
          to: `whatsapp:+549${telefono}`,
          body: mensaje
        });
        console.log('Mensaje de WhatsApp enviado correctamente');
      } catch (whatsappError) {
        console.error('Error al enviar WhatsApp:', whatsappError);
        // No fallamos la creación del turno si falla el WhatsApp
      }
    }

    res.status(201).json({ success: true, turno: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/turnos/mis-turnos - Listar turnos del paciente autenticado
router.get('/mis-turnos', authMiddleware, async (req, res) => {
  const paciente_id = req.user.id;
  try {
    const result = await pool.query(`
      SELECT t.id, t.dia, t.hora, t.estado,
             e.nombre AS especialidad,
             p.nombre AS medico
      FROM turnos t
      JOIN especialidades e ON t.especialidad_id = e.id
      JOIN profesionales p ON t.profesional_id = p.id
      WHERE t.paciente_id = $1
      ORDER BY t.dia, t.hora
    `, [paciente_id]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/turnos/:id/cancelar - Cancelar un turno
router.patch('/:id/cancelar', authMiddleware, async (req, res) => {
  const turno_id = req.params.id;
  try {
    let check;
    // Si es administrativo/sistemas puede cancelar cualquier turno
    if (req.user && ['administrativo', 'sistemas'].includes(req.user.rol)) {
      check = await pool.query('SELECT * FROM turnos WHERE id = $1', [turno_id]);
    } else {
      // Si es paciente, solo puede cancelar los suyos
      const paciente_id = req.user.id;
      check = await pool.query('SELECT * FROM turnos WHERE id = $1 AND paciente_id = $2', [turno_id, paciente_id]);
    }
    if (check.rows.length === 0) {
      return res.status(404).json({ message: 'Turno no encontrado o no autorizado' });
    }
    // Cambiar estado a cancelado
    await pool.query('UPDATE turnos SET estado = $1 WHERE id = $2', ['cancelado', turno_id]);
    res.json({ success: true, message: 'Turno cancelado' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/turnos/admin - Listar todos los turnos (para administrativos), con filtros opcionales
router.get('/admin', authMiddleware, async (req, res) => {
  const { fecha, profesional, profesional_id, paciente, estado } = req.query;
  let query = `
    SELECT t.id, t.dia, t.hora, t.estado,
           e.nombre AS especialidad,
           p.nombre AS medico,
           u.nombre_completo AS paciente,
           t.profesional_id
    FROM turnos t
    JOIN especialidades e ON t.especialidad_id = e.id
    JOIN profesionales p ON t.profesional_id = p.id
    JOIN usuarios u ON t.paciente_id = u.id
    WHERE 1=1
  `;
  const params = [];
  if (fecha) {
    params.push(fecha);
    query += ` AND t.dia = $${params.length}`;
  }
  // Permitir filtrar por profesional_id (nuevo) o profesional (legacy)
  const profId = profesional_id || profesional;
  if (profId) {
    params.push(profId);
    query += ` AND t.profesional_id = $${params.length}`;
  }
  if (paciente) {
    params.push(paciente);
    query += ` AND t.paciente_id = $${params.length}`;
  }
  if (estado) {
    params.push(estado);
    query += ` AND t.estado = $${params.length}`;
  }
  query += ' ORDER BY t.dia DESC, t.hora DESC';
  try {
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/turnos/:id/asistio - Marcar turno como asistido
router.patch('/:id/asistio', authMiddleware, async (req, res) => {
  const turno_id = req.params.id;
  try {
    await pool.query('UPDATE turnos SET estado = $1 WHERE id = $2', ['asistio', turno_id]);
    res.json({ success: true, message: 'Turno marcado como asistido' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH /api/turnos/:id/ausente - Marcar turno como ausente
router.patch('/:id/ausente', authMiddleware, async (req, res) => {
  const turno_id = req.params.id;
  try {
    // Marcar el turno como ausente
    await pool.query('UPDATE turnos SET estado = $1 WHERE id = $2', ['ausente', turno_id]);

    // Obtener el paciente del turno
    const turno = await pool.query('SELECT paciente_id FROM turnos WHERE id = $1', [turno_id]);
    if (turno.rows.length === 0) return res.status(404).json({ message: 'Turno no encontrado' });
    const paciente_id = turno.rows[0].paciente_id;

    // Sumar 1 a ausencias_consecutivas
    const userResult = await pool.query('SELECT ausencias_consecutivas FROM usuarios WHERE id = $1', [paciente_id]);
    let ausencias = (userResult.rows[0]?.ausencias_consecutivas || 0) + 1;

    let penalizado_hasta = null;
    let motivo_penalizacion = null;

    if (ausencias >= 2) {
      // Penalizar por 14 días
      const hoy = new Date();
      hoy.setDate(hoy.getDate() + 14);
      penalizado_hasta = hoy.toISOString().split('T')[0];
      motivo_penalizacion = '2 ausencias consecutivas sin aviso';
      ausencias = 0; // Reiniciar contador
    }

    await pool.query(
      'UPDATE usuarios SET ausencias_consecutivas = $1, penalizado_hasta = $2, motivo_penalizacion = $3 WHERE id = $4',
      [ausencias, penalizado_hasta, motivo_penalizacion, paciente_id]
    );

    res.json({ success: true, message: 'Turno marcado como ausente' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/turnos/medico-dia - Listar turnos del día para el médico autenticado
router.get('/medico-dia', authMiddleware, async (req, res) => {
  const usuario_interno_id = req.user.id;
  const hoy = new Date().toISOString().slice(0, 10);
  try {
    // Buscar el profesional asociado a este usuario interno
    const profResult = await pool.query('SELECT id FROM profesionales WHERE usuario_interno_id = $1', [usuario_interno_id]);
    if (profResult.rows.length === 0) {
      return res.status(404).json({ message: 'No se encontró el profesional asociado a este usuario.' });
    }
    const profesional_id = profResult.rows[0].id;
    // Buscar los turnos del día para este profesional
    const turnosResult = await pool.query(`
      SELECT t.id, t.dia, t.hora, t.estado,
             e.nombre AS especialidad,
             u.nombre_completo AS paciente
      FROM turnos t
      JOIN especialidades e ON t.especialidad_id = e.id
      JOIN usuarios u ON t.paciente_id = u.id
      WHERE t.profesional_id = $1 AND t.dia = $2
      ORDER BY t.hora
    `, [profesional_id, hoy]);
    res.json(turnosResult.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router; 