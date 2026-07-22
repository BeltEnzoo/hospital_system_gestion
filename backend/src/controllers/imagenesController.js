const pool = require('../config/db');
const client = require('../config/twilio');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configuración de multer para subida de archivos
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/ordenes-imagenes';
    if (!fs.existsSync(uploadDir)){
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'orden-imagen-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos de imagen'), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB máximo
  }
});

// GET /api/imagenes/estadisticas - Obtener estadísticas de imágenes
const getEstadisticas = async (req, res) => {
  try {
    const { fecha } = req.query;
    let whereClause = '';
    const params = [];

    if (fecha) {
      params.push(fecha);
      whereClause = `WHERE fecha_turno = $1`;
    }

    // Estadísticas de turnos
    const statsQuery = `
      SELECT 
        COUNT(*) as total_turnos,
        COUNT(CASE WHEN estado = 'pendiente' THEN 1 END) as turnos_pendientes,
        COUNT(CASE WHEN estado = 'confirmado' THEN 1 END) as turnos_confirmados,
        COUNT(CASE WHEN estado = 'completado' THEN 1 END) as turnos_completados
      FROM turnos_imagenes
      ${whereClause}
    `;

    const statsResult = await pool.query(statsQuery, params);

    // Estadísticas de órdenes
    const ordenesQuery = `
      SELECT 
        COUNT(*) as total_ordenes,
        COUNT(CASE WHEN estado = 'pendiente' THEN 1 END) as ordenes_pendientes,
        COUNT(CASE WHEN estado = 'en_proceso' THEN 1 END) as ordenes_en_proceso,
        COUNT(CASE WHEN estado = 'completada' THEN 1 END) as ordenes_completadas
      FROM ordenes_imagenes
    `;

    const ordenesResult = await pool.query(ordenesQuery);

    res.json({
      estadisticas: {
        ...statsResult.rows[0],
        ...ordenesResult.rows[0]
      }
    });
  } catch (error) {
    console.error('Error al obtener estadísticas de imágenes:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// GET /api/imagenes/turnos - Obtener todos los turnos de imágenes
const getTurnos = async (req, res) => {
  try {
    const { fecha, estado, paciente_id, tipo_estudio } = req.query;
    let query = `
      SELECT ti.*, 
             u.nombre_completo AS paciente_nombre,
             u.dni AS paciente_dni,
             u.telefono AS paciente_telefono,
             p.nombre AS profesional_nombre
      FROM turnos_imagenes ti
      JOIN usuarios u ON ti.paciente_id = u.id
      LEFT JOIN profesionales p ON ti.profesional_id = p.id
      WHERE 1=1
    `;
    const params = [];

    if (fecha) {
      params.push(fecha);
      query += ` AND ti.fecha_turno = $${params.length}`;
    }
    if (estado) {
      params.push(estado);
      query += ` AND ti.estado = $${params.length}`;
    }
    if (paciente_id) {
      params.push(paciente_id);
      query += ` AND ti.paciente_id = $${params.length}`;
    }
    if (tipo_estudio) {
      params.push(String(tipo_estudio).trim().toLowerCase());
      query += ` AND LOWER(TRIM(ti.tipo_estudio)) = $${params.length}`;
    }

    query += ' ORDER BY ti.fecha_turno DESC, ti.hora_turno ASC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener turnos de imágenes:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

/** Aplica filtros de fecha comunes (día exacto o rango) */
function appendFiltroFecha(alias, campoFecha, { fecha, fecha_desde, fecha_hasta }, params) {
  let sql = '';
  if (fecha) {
    params.push(fecha);
    sql += ` AND ${alias}.${campoFecha} = $${params.length}`;
  } else {
    if (fecha_desde) {
      params.push(fecha_desde);
      sql += ` AND ${alias}.${campoFecha} >= $${params.length}`;
    }
    if (fecha_hasta) {
      params.push(fecha_hasta);
      sql += ` AND ${alias}.${campoFecha} <= $${params.length}`;
    }
  }
  return sql;
}

// GET /api/imagenes/registro-estudios — Historial unificado (turnos + solicitudes pendientes)
const getRegistroEstudios = async (req, res) => {
  try {
    const {
      fecha,
      fecha_desde,
      fecha_hasta,
      estado,
      tipo_estudio,
      origen,
      busqueda,
    } = req.query;

    const params = [];
    const tipoEstudioNorm = tipo_estudio
      ? String(tipo_estudio).trim().toLowerCase()
      : null;

    let turnosSql = `
      SELECT
        ti.id AS turno_id,
        oi.id AS orden_id,
        'turno' AS tipo_registro,
        u.nombre_completo AS paciente_nombre,
        u.dni AS paciente_dni,
        u.telefono AS paciente_telefono,
        ti.fecha_turno AS fecha,
        ti.hora_turno AS hora,
        ti.tipo_estudio,
        ti.estado AS estado_turno,
        oi.estado AS estado_orden,
        COALESCE(oi.es_urgencia, false) AS es_urgencia,
        ti.medico_solicitante,
        ti.orden_escaneada,
        ti.observaciones,
        ti.created_at,
        ti.updated_at,
        CASE
          WHEN COALESCE(oi.es_urgencia, false) THEN 'urgencia'
          WHEN ti.orden_imagen_id IS NOT NULL THEN 'solicitud_medica'
          ELSE 'recepcion'
        END AS origen
      FROM turnos_imagenes ti
      JOIN usuarios u ON ti.paciente_id = u.id
      LEFT JOIN ordenes_imagenes oi ON ti.orden_imagen_id = oi.id
      WHERE 1=1
    `;

    if (tipoEstudioNorm) {
      params.push(tipoEstudioNorm);
      turnosSql += ` AND LOWER(TRIM(ti.tipo_estudio)) = $${params.length}`;
    }
    if (origen === 'recepcion') {
      turnosSql += ' AND ti.orden_imagen_id IS NULL';
    } else if (origen === 'solicitud_medica') {
      turnosSql += ' AND ti.orden_imagen_id IS NOT NULL AND COALESCE(oi.es_urgencia, false) = false';
    } else if (origen === 'urgencia') {
      turnosSql += ' AND COALESCE(oi.es_urgencia, false) = true';
    }
    if (estado) {
      params.push(estado);
      turnosSql += ` AND (ti.estado = $${params.length} OR oi.estado = $${params.length})`;
    }
    if (busqueda && String(busqueda).trim().length >= 2) {
      params.push(`%${String(busqueda).trim()}%`);
      turnosSql += ` AND (u.nombre_completo ILIKE $${params.length} OR u.dni::text ILIKE $${params.length})`;
    }
    turnosSql += appendFiltroFecha('ti', 'fecha_turno', { fecha, fecha_desde, fecha_hasta }, params);

    let solicitudesSql = `
      SELECT
        NULL::integer AS turno_id,
        oi.id AS orden_id,
        'solicitud' AS tipo_registro,
        u.nombre_completo AS paciente_nombre,
        u.dni AS paciente_dni,
        u.telefono AS paciente_telefono,
        NULL::date AS fecha,
        NULL::time AS hora,
        oi.tipo_estudio,
        NULL::varchar AS estado_turno,
        oi.estado AS estado_orden,
        COALESCE(oi.es_urgencia, false) AS es_urgencia,
        CASE
          WHEN oi.tipo_profesional = 'medico' THEN p.nombre
          WHEN oi.tipo_profesional IN ('medico_guardia', 'medico_uti') THEN ui.nombre_completo
          ELSE 'Médico solicitante'
        END AS medico_solicitante,
        NULL::varchar AS orden_escaneada,
        oi.observaciones_clinicas AS observaciones,
        oi.created_at,
        oi.updated_at,
        'solicitud_medica' AS origen
      FROM ordenes_imagenes oi
      JOIN usuarios u ON oi.paciente_id = u.id
      LEFT JOIN profesionales p ON (oi.medico_id = p.id AND oi.tipo_profesional = 'medico')
      LEFT JOIN usuarios_internos ui ON (oi.medico_id = ui.id AND oi.tipo_profesional IN ('medico_guardia', 'medico_uti'))
      WHERE oi.estado = 'pendiente'
        AND oi.turno_imagen_id IS NULL
    `;

    if (tipoEstudioNorm) {
      params.push(tipoEstudioNorm);
      solicitudesSql += ` AND LOWER(TRIM(oi.tipo_estudio)) = $${params.length}`;
    }
    if (busqueda && String(busqueda).trim().length >= 2) {
      params.push(`%${String(busqueda).trim()}%`);
      solicitudesSql += ` AND (u.nombre_completo ILIKE $${params.length} OR u.dni::text ILIKE $${params.length})`;
    }
    if (fecha) {
      params.push(fecha);
      solicitudesSql += ` AND oi.created_at::date = $${params.length}`;
    } else {
      if (fecha_desde) {
        params.push(fecha_desde);
        solicitudesSql += ` AND oi.created_at::date >= $${params.length}`;
      }
      if (fecha_hasta) {
        params.push(fecha_hasta);
        solicitudesSql += ` AND oi.created_at::date <= $${params.length}`;
      }
    }

    const incluirSolicitudes =
      (!origen || origen === 'solicitud_medica') && (!estado || estado === 'pendiente');

    let fullSql = `SELECT * FROM (${turnosSql}) AS t`;
    if (incluirSolicitudes) {
      fullSql += ` UNION ALL SELECT * FROM (${solicitudesSql}) AS s`;
    }
    fullSql += ` ORDER BY fecha DESC NULLS LAST, hora DESC NULLS LAST, created_at DESC`;

    const result = await pool.query(fullSql, params);

    const resumen = {
      total: result.rows.length,
      turnos: result.rows.filter((r) => r.tipo_registro === 'turno').length,
      solicitudes_pendientes: result.rows.filter((r) => r.tipo_registro === 'solicitud').length,
    };

    res.json({ registros: result.rows, resumen });
  } catch (error) {
    console.error('Error al obtener registro de estudios:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// POST /api/imagenes/turnos - Crear un nuevo turno de imágenes
const crearTurno = async (req, res) => {
  try {
    const { paciente_id, fecha_turno, hora_turno, tipo_estudio, medico_solicitante, orden_escaneada, observaciones } = req.body;

    // Validaciones
    if (!paciente_id || !fecha_turno || !hora_turno || !tipo_estudio) {
      return res.status(400).json({ message: 'Faltan datos requeridos' });
    }

    // Verificar que el tipo de estudio sea válido
    const tiposValidos = ['radiografia', 'tomografia', 'mamografia', 'ecografia', 'endoscopia'];
    if (!tiposValidos.includes(tipo_estudio)) {
      return res.status(400).json({ message: 'Tipo de estudio no válido' });
    }

    // Verificar que el paciente existe y obtener su teléfono
    const pacienteResult = await pool.query('SELECT id, nombre_completo, telefono FROM usuarios WHERE id = $1', [paciente_id]);
    if (pacienteResult.rows.length === 0) {
      return res.status(404).json({ message: 'Paciente no encontrado' });
    }

    const paciente = pacienteResult.rows[0];

    // Verificar que no haya un turno duplicado
    const turnoExistente = await pool.query(
      'SELECT id FROM turnos_imagenes WHERE paciente_id = $1 AND fecha_turno = $2 AND hora_turno = $3 AND estado != $4',
      [paciente_id, fecha_turno, hora_turno, 'cancelado']
    );

    if (turnoExistente.rows.length > 0) {
      return res.status(409).json({ message: 'Ya existe un turno para este paciente en la fecha y hora especificada' });
    }

    // Crear el turno
    const result = await pool.query(
      `INSERT INTO turnos_imagenes 
       (paciente_id, fecha_turno, hora_turno, tipo_estudio, medico_solicitante, orden_escaneada, observaciones, profesional_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [paciente_id, fecha_turno, hora_turno, tipo_estudio, medico_solicitante, orden_escaneada, observaciones, req.user?.id || null]
    );

    // Enviar WhatsApp de confirmación
    if (paciente.telefono) {
      const fechaFormateada = new Date(fecha_turno).toLocaleDateString('es-AR');
      const tipoEstudioFormateado = tipo_estudio.charAt(0).toUpperCase() + tipo_estudio.slice(1);
      
      const mensaje = `🏥 Confirmación de Turno - Diagnóstico por Imagen

¡Hola ${paciente.nombre_completo}! 

Su turno de diagnóstico por imagen ha sido confirmado:
📅 Fecha: ${fechaFormateada}
🕐 Hora: ${hora_turno}
🔬 Estudio: ${tipoEstudioFormateado}

🏥 Hospital Eva Perón
📞 Para reprogramar: 2281-123456

*Importante:*
• Presentarse 15 minutos antes del horario
• Traer orden médica si corresponde
• Seguir indicaciones específicas del estudio
• Traer DNI`;

      console.log('Intentando enviar WhatsApp a:', `+549${paciente.telefono}`);
      
      try {
        await client.messages.create({
          from: 'whatsapp:+14155238886',
          to: `whatsapp:+549${paciente.telefono}`,
          body: mensaje
        });
        console.log('Mensaje de WhatsApp enviado correctamente');
      } catch (whatsappError) {
        console.error('Error al enviar WhatsApp:', whatsappError);
      }
    }

    res.status(201).json({
      message: 'Turno creado exitosamente',
      turno: result.rows[0]
    });
  } catch (error) {
    console.error('Error al crear turno de imágenes:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Función para subir orden escaneada
const subirOrden = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No se ha subido ningún archivo' });
    }

    const filePath = req.file.path;
    const fileName = req.file.filename;
    
    res.json({
      message: 'Archivo subido correctamente',
      fileName: fileName,
      filePath: filePath
    });
  } catch (error) {
    console.error('Error al subir archivo:', error);
    res.status(500).json({ message: 'Error al subir archivo' });
  }
};

// PUT /api/imagenes/turnos/:id - Actualizar estado de un turno
const actualizarTurno = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado, fecha_turno, hora_turno, medico_solicitante, orden_escaneada, observaciones } = req.body;

    // Verificar que el turno existe
    const turnoExistente = await pool.query(
      'SELECT ti.*, u.nombre_completo, u.telefono FROM turnos_imagenes ti JOIN usuarios u ON ti.paciente_id = u.id WHERE ti.id = $1',
      [id]
    );

    if (turnoExistente.rows.length === 0) {
      return res.status(404).json({ message: 'Turno no encontrado' });
    }

    const turno = turnoExistente.rows[0];
    const estadoAnterior = turno.estado;

    // Actualizar el turno
    const result = await pool.query(
      `UPDATE turnos_imagenes 
       SET estado = COALESCE($1, estado),
           fecha_turno = COALESCE($2, fecha_turno),
           hora_turno = COALESCE($3, hora_turno),
           medico_solicitante = COALESCE($4, medico_solicitante),
           orden_escaneada = COALESCE($5, orden_escaneada),
           observaciones = COALESCE($6, observaciones),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
      [estado, fecha_turno, hora_turno, medico_solicitante, orden_escaneada, observaciones, id]
    );

    const turnoActualizado = result.rows[0];

    // Enviar WhatsApp si el estado cambió
    if (estado && estado !== estadoAnterior && turno.telefono) {
      let mensaje = '';
      
      if (estado === 'confirmado') {
        const fechaFormateada = new Date(turnoActualizado.fecha_turno).toLocaleDateString('es-AR');
        const tipoEstudioFormateado = turnoActualizado.tipo_estudio.charAt(0).toUpperCase() + turnoActualizado.tipo_estudio.slice(1);
        
        mensaje = `🏥 Confirmación de Turno - Diagnóstico por Imagen

¡Hola ${turno.nombre_completo}! 

Su turno de diagnóstico por imagen ha sido confirmado:
📅 Fecha: ${fechaFormateada}
🕐 Hora: ${turnoActualizado.hora_turno}
🔬 Estudio: ${tipoEstudioFormateado}

🏥 Hospital Eva Perón
📞 Para reprogramar: 2281-123456

*Importante:*
• Presentarse 15 minutos antes del horario
• Traer orden médica si corresponde
• Seguir indicaciones específicas del estudio
• Traer DNI`;
      } else if (estado === 'completado') {
        mensaje = `✅ Estudio Completado - Diagnóstico por Imagen

¡Hola ${turno.nombre_completo}! 

Su estudio de diagnóstico por imagen ha sido completado exitosamente.

🏥 Hospital Eva Perón
📞 Consultas: 2281-123456

*Próximos pasos:*
• Los resultados estarán disponibles en breve
• Consulte con su médico tratante
• Gracias por confiar en nosotros`;
      }

      if (mensaje) {
        try {
          await client.messages.create({
            from: 'whatsapp:+14155238886',
            to: `whatsapp:+549${turno.telefono}`,
            body: mensaje
          });
          console.log('Mensaje de WhatsApp enviado correctamente');
        } catch (whatsappError) {
          console.error('Error al enviar WhatsApp:', whatsappError);
        }
      }
    }

    res.json({
      message: 'Turno actualizado exitosamente',
      turno: turnoActualizado
    });
  } catch (error) {
    console.error('Error al actualizar turno:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// DELETE /api/imagenes/turnos/:id - Cancelar un turno
const cancelarTurno = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar que el turno existe
    const turnoExistente = await pool.query(
      'SELECT ti.*, u.nombre_completo, u.telefono FROM turnos_imagenes ti JOIN usuarios u ON ti.paciente_id = u.id WHERE ti.id = $1',
      [id]
    );

    if (turnoExistente.rows.length === 0) {
      return res.status(404).json({ message: 'Turno no encontrado' });
    }

    const turno = turnoExistente.rows[0];

    // Actualizar estado a cancelado
    const result = await pool.query(
      'UPDATE turnos_imagenes SET estado = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      ['cancelado', id]
    );

    // Enviar WhatsApp de cancelación
    if (turno.telefono) {
      const fechaFormateada = new Date(turno.fecha_turno).toLocaleDateString('es-AR');
      const tipoEstudioFormateado = turno.tipo_estudio.charAt(0).toUpperCase() + turno.tipo_estudio.slice(1);
      
      const mensaje = `❌ Turno Cancelado - Diagnóstico por Imagen

¡Hola ${turno.nombre_completo}! 

Su turno de diagnóstico por imagen ha sido cancelado:
📅 Fecha: ${fechaFormateada}
🕐 Hora: ${turno.hora_turno}
🔬 Estudio: ${tipoEstudioFormateado}

🏥 Hospital Eva Perón
📞 Para reprogramar: 2281-123456

*Si necesita reprogramar, comuníquese con nosotros.*`;

      try {
        await client.messages.create({
          from: 'whatsapp:+14155238886',
          to: `whatsapp:+549${turno.telefono}`,
          body: mensaje
        });
        console.log('Mensaje de WhatsApp enviado correctamente');
      } catch (whatsappError) {
        console.error('Error al enviar WhatsApp:', whatsappError);
      }
    }

    res.json({
      message: 'Turno cancelado exitosamente',
      turno: result.rows[0]
    });
  } catch (error) {
    console.error('Error al cancelar turno:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  getEstadisticas,
  getTurnos,
  getRegistroEstudios,
  crearTurno,
  actualizarTurno,
  cancelarTurno,
  subirOrden,
  upload,
}; 