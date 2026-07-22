const pool = require('../config/db');

const TIPOS_ESTUDIO_VALIDOS = [
  'radiografia',
  'tomografia',
  'mamografia',
  'ecografia',
  'endoscopia',
];

/** Resuelve medico_id y tipo_profesional del usuario logueado */
async function resolverProfesionalMedico(userId, userRol) {
  const profesionalResult = await pool.query(
    'SELECT id FROM profesionales WHERE usuario_interno_id = $1',
    [userId]
  );
  if (profesionalResult.rows.length > 0) {
    return { profesional_id: profesionalResult.rows[0].id, tipo_profesional: 'medico' };
  }
  if (userRol === 'medico_guardia') {
    const r = await pool.query(
      'SELECT id FROM usuarios_internos WHERE id = $1 AND rol = $2',
      [userId, 'medico_guardia']
    );
    if (r.rows.length > 0) {
      return { profesional_id: r.rows[0].id, tipo_profesional: 'medico_guardia' };
    }
  }
  if (userRol === 'medico_terapia') {
    const r = await pool.query(
      'SELECT id FROM usuarios_internos WHERE id = $1 AND rol = $2',
      [userId, 'medico_terapia']
    );
    if (r.rows.length > 0) {
      return { profesional_id: r.rows[0].id, tipo_profesional: 'medico_uti' };
    }
  }
  return null;
}

// GET /api/ordenes-imagenes - Obtener todas las órdenes de imágenes
const getOrdenes = async (req, res) => {
  try {
    const { estado, tipo_estudio, paciente_id } = req.query;
    
    console.log('🔍 Obteniendo órdenes con filtros:', { estado, tipo_estudio, paciente_id });
    
    let query = `
      SELECT oi.*, 
             u_paciente.nombre_completo AS paciente_nombre,
             u_paciente.dni AS paciente_dni,
             CASE 
               WHEN oi.tipo_profesional = 'medico' THEN p.nombre
               WHEN oi.tipo_profesional = 'medico_guardia' THEN ui.nombre_completo
               WHEN oi.tipo_profesional = 'medico_uti' THEN ui.nombre_completo
               ELSE 'Profesional no identificado'
             END AS medico_nombre,
             caps.nombre AS caps_nombre,
             caps.direccion AS caps_direccion
      FROM ordenes_imagenes oi
      JOIN usuarios u_paciente ON oi.paciente_id = u_paciente.id
      LEFT JOIN profesionales p ON (oi.medico_id = p.id AND oi.tipo_profesional = 'medico')
      LEFT JOIN usuarios_internos ui ON (oi.medico_id = ui.id AND oi.tipo_profesional IN ('medico_guardia', 'medico_uti'))
      LEFT JOIN caps ON oi.caps_id = caps.id
      WHERE 1=1
    `;
    const params = [];

    if (estado) {
      params.push(estado);
      query += ` AND oi.estado = $${params.length}`;
    }
    if (tipo_estudio) {
      params.push(String(tipo_estudio).trim().toLowerCase());
      query += ` AND LOWER(TRIM(oi.tipo_estudio)) = $${params.length}`;
    }
    if (paciente_id) {
      params.push(paciente_id);
      query += ` AND oi.paciente_id = $${params.length}`;
    }

    query += ' ORDER BY oi.created_at DESC';

    console.log('🔍 Query SQL:', query);
    console.log('🔍 Parámetros:', params);

    const result = await pool.query(query, params);
    
    console.log('✅ Resultados obtenidos:', result.rows);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener órdenes de imágenes:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// GET /api/ordenes-imagenes/paciente/:pacienteId - Obtener órdenes de un paciente específico
const getOrdenesPorPaciente = async (req, res) => {
  try {
    const { pacienteId } = req.params;
    
    const result = await pool.query(`
      SELECT oi.*, 
             CASE 
               WHEN oi.tipo_profesional = 'medico' THEN p.nombre
               WHEN oi.tipo_profesional = 'medico_guardia' THEN ui.nombre_completo
               WHEN oi.tipo_profesional = 'medico_uti' THEN ui.nombre_completo
               ELSE 'Profesional no identificado'
             END AS medico_nombre,
             caps.nombre AS caps_nombre,
             caps.direccion AS caps_direccion
      FROM ordenes_imagenes oi
      LEFT JOIN profesionales p ON (oi.medico_id = p.id AND oi.tipo_profesional = 'medico')
      LEFT JOIN usuarios_internos ui ON (oi.medico_id = ui.id AND oi.tipo_profesional IN ('medico_guardia', 'medico_uti'))
      LEFT JOIN caps ON oi.caps_id = caps.id
      WHERE oi.paciente_id = $1
      ORDER BY oi.created_at DESC
    `, [pacienteId]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener órdenes del paciente:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// POST /api/ordenes-imagenes - Crear una nueva orden de imágenes
const crearOrden = async (req, res) => {
  try {
    const { paciente_id, tipo_estudio: tipoRaw, observaciones_clinicas, caps_id } = req.body;
    const tipo_estudio = String(tipoRaw || '').trim().toLowerCase();

    // Validaciones
    if (!paciente_id || !tipo_estudio) {
      return res.status(400).json({ message: 'Faltan datos requeridos' });
    }

    if (!TIPOS_ESTUDIO_VALIDOS.includes(tipo_estudio)) {
      return res.status(400).json({ message: 'Tipo de estudio no válido' });
    }

    // Verificar que el paciente existe
    const pacienteResult = await pool.query('SELECT id, nombre_completo FROM usuarios WHERE id = $1', [paciente_id]);
    if (pacienteResult.rows.length === 0) {
      return res.status(404).json({ message: 'Paciente no encontrado' });
    }

    const prof = await resolverProfesionalMedico(req.user.id, req.user.rol);
    if (!prof) {
      return res.status(400).json({
        message: 'Usuario no está asociado a un profesional médico válido',
      });
    }
    const { profesional_id, tipo_profesional } = prof;
    
    console.log('🔍 Creando orden con médico_id:', profesional_id, 'tipo:', tipo_profesional);
    console.log('🔍 Usuario logueado:', req.user);
    
    const result = await pool.query(
      `INSERT INTO ordenes_imagenes 
       (paciente_id, medico_id, tipo_profesional, tipo_estudio, observaciones_clinicas, caps_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [paciente_id, profesional_id, tipo_profesional, tipo_estudio, observaciones_clinicas, caps_id || null]
    );

    console.log('✅ Orden creada:', result.rows[0]);

    res.status(201).json({
      message: 'Orden creada exitosamente',
      orden: result.rows[0]
    });
  } catch (error) {
    console.error('Error al crear orden de imágenes:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// PUT /api/ordenes-imagenes/:id - Actualizar una orden de imágenes
const actualizarOrden = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado, observaciones_clinicas, resultado_imagen } = req.body;

    // Verificar que la orden existe
    const ordenExistente = await pool.query('SELECT * FROM ordenes_imagenes WHERE id = $1', [id]);
    if (ordenExistente.rows.length === 0) {
      return res.status(404).json({ message: 'Orden no encontrada' });
    }

    // Actualizar la orden
    const result = await pool.query(
      `UPDATE ordenes_imagenes 
       SET estado = COALESCE($1, estado),
           observaciones_clinicas = COALESCE($2, observaciones_clinicas),
           resultado_imagen = COALESCE($3, resultado_imagen),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [estado, observaciones_clinicas, resultado_imagen, id]
    );

    res.json({
      message: 'Orden actualizada exitosamente',
      orden: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar orden de imágenes:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

/** Nombre del médico solicitante para turno / worklist */
async function obtenerNombreMedicoOrden(orden) {
  if (orden.medico_nombre) return orden.medico_nombre;
  const r = await pool.query(
    `SELECT CASE
       WHEN oi.tipo_profesional = 'medico' THEN p.nombre
       WHEN oi.tipo_profesional IN ('medico_guardia', 'medico_uti') THEN ui.nombre_completo
       ELSE 'Médico solicitante'
     END AS medico_nombre
     FROM ordenes_imagenes oi
     LEFT JOIN profesionales p ON (oi.medico_id = p.id AND oi.tipo_profesional = 'medico')
     LEFT JOIN usuarios_internos ui ON (oi.medico_id = ui.id AND oi.tipo_profesional IN ('medico_guardia', 'medico_uti'))
     WHERE oi.id = $1`,
    [orden.id]
  );
  return r.rows[0]?.medico_nombre || 'Médico solicitante';
}

/** Crea turno vinculado y actualiza la orden (recepción → worklist) */
async function crearTurnoVinculado(orden, { fecha_turno, hora_turno, es_urgencia, estadoOrden, estadoTurno }) {
  const medicoSolicitante = await obtenerNombreMedicoOrden(orden);
  const obsTurno = [
    orden.observaciones_clinicas || '',
    es_urgencia ? '[URGENTE - realizar en el momento]' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const turnoResult = await pool.query(
    `INSERT INTO turnos_imagenes
     (paciente_id, fecha_turno, hora_turno, tipo_estudio, medico_solicitante, observaciones, orden_imagen_id, estado)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      orden.paciente_id,
      fecha_turno,
      hora_turno,
      orden.tipo_estudio,
      medicoSolicitante,
      obsTurno || null,
      orden.id,
      estadoTurno,
    ]
  );
  const turno = turnoResult.rows[0];

  const ordenResult = await pool.query(
    `UPDATE ordenes_imagenes
     SET estado = $1,
         fecha_programada = $2,
         hora_programada = $3,
         es_urgencia = $4,
         turno_imagen_id = $5,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $6
     RETURNING *`,
    [estadoOrden, fecha_turno, hora_turno, !!es_urgencia, turno.id, orden.id]
  );

  return { orden: ordenResult.rows[0], turno };
}

// POST — Recepción asigna fecha/hora a una solicitud médica
const asignarTurnoDesdeOrden = async (req, res) => {
  try {
    const { id } = req.params;
    const { fecha_turno, hora_turno } = req.body;

    if (!fecha_turno || !hora_turno) {
      return res.status(400).json({ message: 'Fecha y hora del turno son obligatorias' });
    }

    const ordenExistente = await pool.query('SELECT * FROM ordenes_imagenes WHERE id = $1', [id]);
    if (ordenExistente.rows.length === 0) {
      return res.status(404).json({ message: 'Orden no encontrada' });
    }
    const orden = ordenExistente.rows[0];

    if (orden.estado !== 'pendiente') {
      return res.status(400).json({
        message: 'Solo se puede asignar turno a órdenes en estado pendiente',
      });
    }

    const duplicado = await pool.query(
      `SELECT id FROM turnos_imagenes
       WHERE paciente_id = $1 AND fecha_turno = $2 AND hora_turno = $3 AND estado != 'cancelado'`,
      [orden.paciente_id, fecha_turno, hora_turno]
    );
    if (duplicado.rows.length > 0) {
      return res.status(409).json({ message: 'Ya existe un turno en esa fecha y hora' });
    }

    const { orden: ordenActualizada, turno } = await crearTurnoVinculado(orden, {
      fecha_turno,
      hora_turno,
      es_urgencia: false,
      estadoOrden: 'programado',
      estadoTurno: 'confirmado',
    });

    res.status(201).json({
      message: 'Turno asignado. El paciente puede figurar en la worklist del equipo.',
      orden: ordenActualizada,
      turno,
    });
  } catch (error) {
    console.error('Error al asignar turno desde orden:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// POST — Urgencia: realizar el estudio en el momento (sin fecha futura)
const marcarUrgenciaInmediata = async (req, res) => {
  try {
    const { id } = req.params;
    const ordenExistente = await pool.query('SELECT * FROM ordenes_imagenes WHERE id = $1', [id]);
    if (ordenExistente.rows.length === 0) {
      return res.status(404).json({ message: 'Orden no encontrada' });
    }
    const orden = ordenExistente.rows[0];

    if (orden.estado !== 'pendiente') {
      return res.status(400).json({
        message: 'Solo se puede marcar urgencia en órdenes pendientes de programar',
      });
    }

    const ahora = new Date();
    const fecha_turno = ahora.toISOString().slice(0, 10);
    const hora_turno = ahora.toTimeString().slice(0, 5);

    const { orden: ordenActualizada, turno } = await crearTurnoVinculado(orden, {
      fecha_turno,
      hora_turno,
      es_urgencia: true,
      estadoOrden: 'en_proceso',
      estadoTurno: 'confirmado',
    });

    res.status(201).json({
      message: 'Marcado como urgencia. Turno inmediato registrado para worklist.',
      orden: ordenActualizada,
      turno,
    });
  } catch (error) {
    console.error('Error al marcar urgencia inmediata:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// DELETE /api/ordenes-imagenes/:id - Cancelar una orden de imágenes
const cancelarOrden = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar que la orden existe
    const ordenExistente = await pool.query('SELECT * FROM ordenes_imagenes WHERE id = $1', [id]);
    if (ordenExistente.rows.length === 0) {
      return res.status(404).json({ message: 'Orden no encontrada' });
    }

    // Actualizar estado a cancelada
    const result = await pool.query(
      'UPDATE ordenes_imagenes SET estado = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      ['cancelada', id]
    );

    res.json({
      message: 'Orden cancelada exitosamente',
      orden: result.rows[0]
    });
  } catch (error) {
    console.error('Error al cancelar orden de imágenes:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// GET /api/ordenes-imagenes/estadisticas - Obtener estadísticas de órdenes
const getEstadisticas = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        COUNT(*) as total_ordenes,
        COUNT(CASE WHEN estado = 'pendiente' THEN 1 END) as ordenes_pendientes,
        COUNT(CASE WHEN estado = 'en_proceso' THEN 1 END) as ordenes_en_proceso,
        COUNT(CASE WHEN estado = 'completada' THEN 1 END) as ordenes_completadas,
        COUNT(CASE WHEN estado = 'cancelada' THEN 1 END) as ordenes_canceladas,
        COUNT(CASE WHEN tipo_estudio = 'tomografia' THEN 1 END) as tomografias,
        COUNT(CASE WHEN tipo_estudio = 'mamografia' THEN 1 END) as mamografias,
        COUNT(CASE WHEN tipo_estudio = 'ecografia' THEN 1 END) as ecografias,
        COUNT(CASE WHEN tipo_estudio = 'radiografia' THEN 1 END) as radiografias,
        COUNT(CASE WHEN tipo_estudio = 'endoscopia' THEN 1 END) as endoscopias
      FROM ordenes_imagenes
    `);

    res.json({
      estadisticas: result.rows[0]
    });
  } catch (error) {
    console.error('Error al obtener estadísticas de órdenes:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// GET órdenes creadas por el médico logueado (todas las modalidades)
const getMisOrdenes = async (req, res) => {
  try {
    const prof = await resolverProfesionalMedico(req.user.id, req.user.rol);
    if (!prof) {
      return res.status(400).json({ message: 'Profesional médico no encontrado' });
    }
    const { profesional_id, tipo_profesional } = prof;

    const result = await pool.query(
      `SELECT oi.*,
              u.nombre_completo AS paciente_nombre,
              u.dni AS paciente_dni
       FROM ordenes_imagenes oi
       JOIN usuarios u ON oi.paciente_id = u.id
       WHERE oi.medico_id = $1 AND oi.tipo_profesional = $2
       ORDER BY oi.created_at DESC
       LIMIT 50`,
      [profesional_id, tipo_profesional]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener mis órdenes de imágenes:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// GET contadores pendientes por modalidad (badge sidebar)
const getContadoresModalidad = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT LOWER(TRIM(tipo_estudio)) AS tipo_estudio, COUNT(*)::int AS total
      FROM (
        SELECT tipo_estudio FROM ordenes_imagenes
        WHERE estado IN ('pendiente', 'programado', 'en_proceso')
        UNION ALL
        SELECT tipo_estudio FROM turnos_imagenes
        WHERE estado IN ('pendiente', 'confirmado')
      ) AS pendientes
      GROUP BY LOWER(TRIM(tipo_estudio))
    `);

    const contadores = {};
    TIPOS_ESTUDIO_VALIDOS.forEach((t) => {
      contadores[t] = 0;
    });
    result.rows.forEach((row) => {
      const key = row.tipo_estudio;
      if (TIPOS_ESTUDIO_VALIDOS.includes(key)) {
        contadores[key] = row.total;
      }
    });

    res.json({ contadores });
  } catch (error) {
    console.error('Error al obtener contadores por modalidad:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// GET listado unificado: órdenes digitales + turnos de recepción por tipo de estudio
const getListadoCompleto = async (req, res) => {
  try {
    const tipo_estudio = String(req.query.tipo_estudio || '').trim().toLowerCase();
    const { estado } = req.query;

    if (!tipo_estudio || !TIPOS_ESTUDIO_VALIDOS.includes(tipo_estudio)) {
      return res.status(400).json({ message: 'Tipo de estudio no válido' });
    }

    let ordenesQuery = `
      SELECT oi.*,
             u_paciente.nombre_completo AS paciente_nombre,
             u_paciente.dni AS paciente_dni,
             CASE
               WHEN oi.tipo_profesional = 'medico' THEN p.nombre
               WHEN oi.tipo_profesional IN ('medico_guardia', 'medico_uti') THEN ui.nombre_completo
               ELSE 'Profesional no identificado'
             END AS medico_nombre,
             caps.nombre AS caps_nombre
      FROM ordenes_imagenes oi
      JOIN usuarios u_paciente ON oi.paciente_id = u_paciente.id
      LEFT JOIN profesionales p ON (oi.medico_id = p.id AND oi.tipo_profesional = 'medico')
      LEFT JOIN usuarios_internos ui ON (oi.medico_id = ui.id AND oi.tipo_profesional IN ('medico_guardia', 'medico_uti'))
      LEFT JOIN caps ON oi.caps_id = caps.id
      WHERE LOWER(TRIM(oi.tipo_estudio)) = $1
    `;
    const ordenesParams = [tipo_estudio];

    if (estado) {
      ordenesParams.push(estado);
      ordenesQuery += ` AND oi.estado = $${ordenesParams.length}`;
    }
    ordenesQuery += ' ORDER BY oi.created_at DESC';

    let turnosQuery = `
      SELECT ti.*,
             u.nombre_completo AS paciente_nombre,
             u.dni AS paciente_dni,
             u.telefono AS paciente_telefono,
             p.nombre AS profesional_nombre
      FROM turnos_imagenes ti
      JOIN usuarios u ON ti.paciente_id = u.id
      LEFT JOIN profesionales p ON ti.profesional_id = p.id
      WHERE LOWER(TRIM(ti.tipo_estudio)) = $1
        AND ti.orden_imagen_id IS NULL
    `;
    const turnosParams = [tipo_estudio];

    if (estado) {
      turnosParams.push(estado);
      turnosQuery += ` AND ti.estado = $${turnosParams.length}`;
    }
    turnosQuery += ' ORDER BY ti.fecha_turno DESC, ti.hora_turno ASC';

    const [ordenesResult, turnosResult] = await Promise.all([
      pool.query(ordenesQuery, ordenesParams),
      pool.query(turnosQuery, turnosParams),
    ]);

    res.json({
      ordenes: ordenesResult.rows,
      turnos: turnosResult.rows,
    });
  } catch (error) {
    console.error('Error al obtener listado completo de imágenes:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  getOrdenes,
  getOrdenesPorPaciente,
  crearOrden,
  actualizarOrden,
  cancelarOrden,
  getEstadisticas,
  getListadoCompleto,
  getContadoresModalidad,
  asignarTurnoDesdeOrden,
  marcarUrgenciaInmediata,
  getMisOrdenes,
  TIPOS_ESTUDIO_VALIDOS,
}; 