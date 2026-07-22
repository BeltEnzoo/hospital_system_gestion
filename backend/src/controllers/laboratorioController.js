const pool = require('../config/db');
const client = require('../config/twilio');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configuración de multer para subida de archivos
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/ordenes-laboratorio';
    if (!fs.existsSync(uploadDir)){
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'orden-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    // Solo permitir imágenes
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

// GET /api/laboratorio/turnos - Obtener todos los turnos de laboratorio
const getTurnos = async (req, res) => {
  try {
    const { fecha, estado, paciente_id } = req.query;
    let query = `
      SELECT tl.*, 
             u.nombre_completo AS paciente_nombre,
             u.dni AS paciente_dni,
             u.telefono AS paciente_telefono,
             p.nombre AS profesional_nombre
      FROM turnos_laboratorio tl
      JOIN usuarios u ON tl.paciente_id = u.id
      LEFT JOIN profesionales p ON tl.profesional_id = p.id
      WHERE 1=1
    `;
    const params = [];

    if (fecha) {
      params.push(fecha);
      query += ` AND tl.fecha_turno = $${params.length}`;
    }
    if (estado) {
      params.push(estado);
      query += ` AND tl.estado = $${params.length}`;
    }
    if (paciente_id) {
      params.push(paciente_id);
      query += ` AND tl.paciente_id = $${params.length}`;
    }

    query += ' ORDER BY tl.fecha_turno DESC, tl.hora_turno ASC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener turnos de laboratorio:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// POST /api/laboratorio/turnos - Crear un nuevo turno de laboratorio
const crearTurno = async (req, res) => {
  try {
    const { paciente_id, fecha_turno, hora_turno, tipo_analisis, observaciones, medico_solicitante, orden_escaneada } = req.body;

    // Validaciones
    if (!paciente_id || !fecha_turno || !hora_turno || !tipo_analisis) {
      return res.status(400).json({ message: 'Faltan datos requeridos' });
    }

    // Verificar que el paciente existe y obtener su teléfono
    const pacienteResult = await pool.query('SELECT id, nombre_completo, telefono FROM usuarios WHERE id = $1', [paciente_id]);
    if (pacienteResult.rows.length === 0) {
      return res.status(404).json({ message: 'Paciente no encontrado' });
    }

    const paciente = pacienteResult.rows[0];

    // Verificar que no haya un turno duplicado para el mismo paciente en la misma fecha y hora
    const turnoExistente = await pool.query(
      'SELECT id FROM turnos_laboratorio WHERE paciente_id = $1 AND fecha_turno = $2 AND hora_turno = $3 AND estado != $4',
      [paciente_id, fecha_turno, hora_turno, 'cancelado']
    );

    if (turnoExistente.rows.length > 0) {
      return res.status(409).json({ message: 'Ya existe un turno para este paciente en la fecha y hora especificada' });
    }

    // Crear el turno
    const result = await pool.query(
      `INSERT INTO turnos_laboratorio 
       (paciente_id, fecha_turno, hora_turno, tipo_analisis, observaciones, medico_solicitante, orden_escaneada, profesional_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [paciente_id, fecha_turno, hora_turno, tipo_analisis, observaciones, medico_solicitante, orden_escaneada, req.user?.id || null]
    );

    // Enviar WhatsApp de confirmación
    if (paciente.telefono) {
      const fechaFormateada = new Date(fecha_turno).toLocaleDateString('es-AR');
      const mensaje = `🔬 Confirmación de Turno - Laboratorio

¡Hola ${paciente.nombre_completo}! 

Su turno de laboratorio ha sido confirmado:
📅 Fecha: ${fechaFormateada}
🕐 Hora: ${hora_turno}
🔬 Análisis: ${tipo_analisis}

🏥 Hospital Eva Perón
📞 Para reprogramar: 2281-123456

*Importante:*
• Presentarse 10 minutos antes del horario
• Traer orden médica si corresponde
• Ayuno según indicaciones del médico`;

      console.log('Intentando enviar WhatsApp a:', `+549${paciente.telefono}`);
      console.log('Mensaje:', mensaje);
      
      try {
        await client.messages.create({
          from: 'whatsapp:+14155238886',
          to: `whatsapp:+549${paciente.telefono}`,
          body: mensaje
        });
        console.log('Mensaje de WhatsApp enviado correctamente');
      } catch (whatsappError) {
        console.error('Error al enviar WhatsApp:', whatsappError);
        // No fallamos la creación del turno si falla el WhatsApp
      }
    }

    res.status(201).json({
      message: 'Turno creado exitosamente',
      turno: result.rows[0]
    });
  } catch (error) {
    console.error('Error al crear turno de laboratorio:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// PUT /api/laboratorio/turnos/:id - Actualizar un turno
const actualizarTurno = async (req, res) => {
  try {
    const { id } = req.params;
    const { fecha_turno, hora_turno, tipo_analisis, estado, observaciones, medico_solicitante, orden_escaneada } = req.body;

    // Verificar que el turno existe
    const turnoExistente = await pool.query('SELECT * FROM turnos_laboratorio WHERE id = $1', [id]);
    if (turnoExistente.rows.length === 0) {
      return res.status(404).json({ message: 'Turno no encontrado' });
    }

    // Actualizar el turno
    const result = await pool.query(
      `UPDATE turnos_laboratorio 
       SET fecha_turno = COALESCE($1, fecha_turno),
           hora_turno = COALESCE($2, hora_turno),
           tipo_analisis = COALESCE($3, tipo_analisis),
           estado = COALESCE($4, estado),
           observaciones = COALESCE($5, observaciones),
           medico_solicitante = COALESCE($6, medico_solicitante),
           orden_escaneada = COALESCE($7, orden_escaneada),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *`,
      [fecha_turno, hora_turno, tipo_analisis, estado, observaciones, medico_solicitante, orden_escaneada, id]
    );

    // Si el estado cambió a 'confirmado', enviar WhatsApp de confirmación
    if (estado === 'confirmado' && turnoExistente.rows[0].estado !== 'confirmado') {
      const turno = result.rows[0];
      
      // Obtener datos del paciente
      const pacienteResult = await pool.query(
        'SELECT nombre_completo, telefono FROM usuarios WHERE id = $1',
        [turno.paciente_id]
      );
      
      if (pacienteResult.rows.length > 0) {
        const paciente = pacienteResult.rows[0];
        
        if (paciente.telefono) {
          const fechaFormateada = new Date(turno.fecha_turno).toLocaleDateString('es-AR');
          const mensaje = `🔬 Confirmación de Turno - Laboratorio

¡Hola ${paciente.nombre_completo}! 

Su turno de laboratorio ha sido confirmado:
📅 Fecha: ${fechaFormateada}
🕐 Hora: ${turno.hora_turno}
🔬 Análisis: ${turno.tipo_analisis}

🏥 Hospital Eva Perón
📞 Para reprogramar: 2281-123456

*Importante:*
• Presentarse 10 minutos antes del horario
• Traer orden médica si corresponde
• Ayuno según indicaciones del médico`;

          console.log('Enviando confirmación WhatsApp a:', `+549${paciente.telefono}`);
          
          try {
            await client.messages.create({
              from: 'whatsapp:+14155238886',
              to: `whatsapp:+549${paciente.telefono}`,
              body: mensaje
            });
            console.log('Mensaje de confirmación enviado correctamente');
          } catch (whatsappError) {
            console.error('Error al enviar WhatsApp de confirmación:', whatsappError);
            // No fallamos la actualización si falla el WhatsApp
          }
        }
      }
    }

    // Si el estado cambió a 'completado', enviar WhatsApp de finalización
    if (estado === 'completado' && turnoExistente.rows[0].estado !== 'completado') {
      const turno = result.rows[0];
      
      // Obtener datos del paciente
      const pacienteResult = await pool.query(
        'SELECT nombre_completo, telefono FROM usuarios WHERE id = $1',
        [turno.paciente_id]
      );
      
      if (pacienteResult.rows.length > 0) {
        const paciente = pacienteResult.rows[0];
        
        if (paciente.telefono) {
          const fechaFormateada = new Date(turno.fecha_turno).toLocaleDateString('es-AR');
          const mensaje = `✅ Turno Completado - Laboratorio

¡Hola ${paciente.nombre_completo}! 

Su turno de laboratorio ha sido completado:
📅 Fecha: ${fechaFormateada}
🕐 Hora: ${turno.hora_turno}
🔬 Análisis: ${turno.tipo_analisis}

🏥 Hospital Eva Perón

*Próximos pasos:*
• Los resultados estarán disponibles en 24-48 horas
• Consulte con su médico para obtener los resultados
• Si tiene alguna consulta, comuníquese al 2281-123456

¡Gracias por confiar en nosotros!`;

          console.log('Enviando completado WhatsApp a:', `+549${paciente.telefono}`);
          
          try {
            await client.messages.create({
              from: 'whatsapp:+14155238886',
              to: `whatsapp:+549${paciente.telefono}`,
              body: mensaje
            });
            console.log('Mensaje de completado enviado correctamente');
          } catch (whatsappError) {
            console.error('Error al enviar WhatsApp de completado:', whatsappError);
            // No fallamos la actualización si falla el WhatsApp
          }
        }
      }
    }

    // Si se reprogramó el turno (cambió fecha u hora), enviar WhatsApp de reprogramación
    const turnoAnterior = turnoExistente.rows[0];
    const turnoNuevo = result.rows[0];
    
    if ((fecha_turno && fecha_turno !== turnoAnterior.fecha_turno) || 
        (hora_turno && hora_turno !== turnoAnterior.hora_turno)) {
      
      // Obtener datos del paciente
      const pacienteResult = await pool.query(
        'SELECT nombre_completo, telefono FROM usuarios WHERE id = $1',
        [turnoNuevo.paciente_id]
      );
      
      if (pacienteResult.rows.length > 0) {
        const paciente = pacienteResult.rows[0];
        
        if (paciente.telefono) {
          const fechaFormateada = new Date(turnoNuevo.fecha_turno).toLocaleDateString('es-AR');
          const mensaje = `🔄 Reprogramación de Turno - Laboratorio

¡Hola ${paciente.nombre_completo}! 

Su turno de laboratorio ha sido reprogramado:
📅 Nueva fecha: ${fechaFormateada}
🕐 Nueva hora: ${turnoNuevo.hora_turno}
🔬 Análisis: ${turnoNuevo.tipo_analisis}

🏥 Hospital Eva Perón
📞 Para consultas: 2281-123456

*Importante:*
• Presentarse 10 minutos antes del horario
• Traer orden médica si corresponde
• Ayuno según indicaciones del médico`;

          console.log('Enviando reprogramación WhatsApp a:', `+549${paciente.telefono}`);
          
          try {
            await client.messages.create({
              from: 'whatsapp:+14155238886',
              to: `whatsapp:+549${paciente.telefono}`,
              body: mensaje
            });
            console.log('Mensaje de reprogramación enviado correctamente');
          } catch (whatsappError) {
            console.error('Error al enviar WhatsApp de reprogramación:', whatsappError);
            // No fallamos la actualización si falla el WhatsApp
          }
        }
      }
    }

    res.json({
      message: 'Turno actualizado exitosamente',
      turno: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar turno de laboratorio:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// DELETE /api/laboratorio/turnos/:id - Cancelar un turno
const cancelarTurno = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar que el turno existe
    const turnoExistente = await pool.query('SELECT * FROM turnos_laboratorio WHERE id = $1', [id]);
    if (turnoExistente.rows.length === 0) {
      return res.status(404).json({ message: 'Turno no encontrado' });
    }

    // Cancelar el turno
    const result = await pool.query(
      `UPDATE turnos_laboratorio 
       SET estado = 'cancelado', updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    // Enviar WhatsApp de cancelación
    const turno = result.rows[0];
    
    // Obtener datos del paciente
    const pacienteResult = await pool.query(
      'SELECT nombre_completo, telefono FROM usuarios WHERE id = $1',
      [turno.paciente_id]
    );
    
    if (pacienteResult.rows.length > 0) {
      const paciente = pacienteResult.rows[0];
      
      if (paciente.telefono) {
        const fechaFormateada = new Date(turno.fecha_turno).toLocaleDateString('es-AR');
        const mensaje = `❌ Cancelación de Turno - Laboratorio

¡Hola ${paciente.nombre_completo}! 

Su turno de laboratorio ha sido cancelado:
📅 Fecha: ${fechaFormateada}
🕐 Hora: ${turno.hora_turno}
🔬 Análisis: ${turno.tipo_analisis}

🏥 Hospital Eva Perón
📞 Para reprogramar: 2281-123456

Si necesita un nuevo turno, por favor comuníquese con nosotros.`;

        console.log('Enviando cancelación WhatsApp a:', `+549${paciente.telefono}`);
        
        try {
          await client.messages.create({
            from: 'whatsapp:+14155238886',
            to: `whatsapp:+549${paciente.telefono}`,
            body: mensaje
          });
          console.log('Mensaje de cancelación enviado correctamente');
        } catch (whatsappError) {
          console.error('Error al enviar WhatsApp de cancelación:', whatsappError);
          // No fallamos la cancelación si falla el WhatsApp
        }
      }
    }

    res.json({
      message: 'Turno cancelado exitosamente',
      turno: result.rows[0]
    });
  } catch (error) {
    console.error('Error al cancelar turno de laboratorio:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// GET /api/laboratorio/estadisticas - Obtener estadísticas del laboratorio
const getEstadisticas = async (req, res) => {
  try {
    const { fecha } = req.query;
    let whereClause = '';
    const params = [];

    if (fecha) {
      params.push(fecha);
      whereClause = `WHERE fecha_turno = $1`;
    }

    // Estadísticas generales
    const statsQuery = `
      SELECT 
        COUNT(*) as total_turnos,
        COUNT(CASE WHEN estado = 'pendiente' THEN 1 END) as turnos_pendientes,
        COUNT(CASE WHEN estado = 'confirmado' THEN 1 END) as turnos_confirmados,
        COUNT(CASE WHEN estado = 'completado' THEN 1 END) as turnos_completados,
        COUNT(CASE WHEN estado = 'cancelado' THEN 1 END) as turnos_cancelados
      FROM turnos_laboratorio
      ${whereClause}
    `;

    const statsResult = await pool.query(statsQuery, params);

    // Turnos por tipo de análisis
    const tiposQuery = `
      SELECT 
        tipo_analisis,
        COUNT(*) as cantidad
      FROM turnos_laboratorio
      ${whereClause}
      GROUP BY tipo_analisis
      ORDER BY cantidad DESC
    `;

    const tiposResult = await pool.query(tiposQuery, params);

    res.json({
      estadisticas: statsResult.rows[0],
      tipos_analisis: tiposResult.rows
    });
  } catch (error) {
    console.error('Error al obtener estadísticas de laboratorio:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Función para enviar recordatorios automáticos de turnos de laboratorio
const enviarRecordatorios = async () => {
  try {
    // Obtener turnos confirmados para mañana
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const turnosQuery = `
      SELECT tl.*, u.nombre_completo, u.telefono
      FROM turnos_laboratorio tl
      JOIN usuarios u ON tl.paciente_id = u.id
      WHERE tl.fecha_turno = $1 
      AND tl.estado = 'confirmado'
      AND u.telefono IS NOT NULL
    `;

    const turnosResult = await pool.query(turnosQuery, [tomorrowStr]);

    for (const turno of turnosResult.rows) {
      const fechaFormateada = new Date(turno.fecha_turno).toLocaleDateString('es-AR');
      const mensaje = `🔬 Recordatorio - Turno de Laboratorio

¡Hola ${turno.nombre_completo}! 

Le recordamos su turno de laboratorio para mañana:
📅 Fecha: ${fechaFormateada}
🕐 Hora: ${turno.hora_turno}
🔬 Análisis: ${turno.tipo_analisis}

🏥 Hospital Eva Perón

*Recordatorio importante:*
• Presentarse 10 minutos antes del horario
• Traer orden médica si corresponde
• Verificar si requiere ayuno
• Traer DNI

📞 Para reprogramar: 2281-123456

¡Los esperamos!`;

      console.log('Enviando recordatorio WhatsApp a:', `+549${turno.telefono}`);
      
      try {
        await client.messages.create({
          from: 'whatsapp:+14155238886',
          to: `whatsapp:+549${turno.telefono}`,
          body: mensaje
        });
        console.log('Recordatorio enviado correctamente a:', turno.nombre_completo);
      } catch (whatsappError) {
        console.error('Error al enviar recordatorio a:', turno.nombre_completo, whatsappError);
      }
    }

    console.log(`Se enviaron ${turnosResult.rows.length} recordatorios de laboratorio`);
  } catch (error) {
    console.error('Error al enviar recordatorios de laboratorio:', error);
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

module.exports = {
  getTurnos,
  crearTurno,
  actualizarTurno,
  cancelarTurno,
  getEstadisticas,
  enviarRecordatorios,
  subirOrden,
  upload
}; 