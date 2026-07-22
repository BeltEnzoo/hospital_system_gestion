const pool = require('../config/db');

// GET /api/ordenes-laboratorio - Obtener órdenes (con filtros según rol)
const getOrdenes = async (req, res) => {
  try {
    const { paciente_id, medico_id, estado, fecha } = req.query;
    const userRol = req.user.rol;
    const userId = req.user.id;

    let query = `
      SELECT ol.*, 
             u.nombre_completo AS paciente_nombre,
             u.dni AS paciente_dni,
             ui.nombre_completo AS medico_nombre,
             caps.nombre AS caps_nombre,
             caps.direccion AS caps_direccion
      FROM ordenes_laboratorio ol
      JOIN usuarios u ON ol.paciente_id = u.id
      JOIN usuarios_internos ui ON ol.medico_id = ui.id
      LEFT JOIN caps ON ol.caps_id = caps.id
      WHERE 1=1
    `;
    const params = [];

    // Filtros según el rol del usuario
    if (userRol === 'medico' || userRol === 'medico/a' || userRol === 'médico' || userRol === 'médico/a' || userRol === 'medico_guardia' || userRol === 'medico_terapia') {
      // Médicos solo ven sus propias órdenes
      params.push(userId);
      query += ` AND ol.medico_id = $${params.length}`;
    }
    // Laboratorio ve todas las órdenes (no se agrega filtro)

    // Filtros adicionales
    if (paciente_id) {
      params.push(paciente_id);
      query += ` AND ol.paciente_id = $${params.length}`;
    }
    if (medico_id) {
      params.push(medico_id);
      query += ` AND ol.medico_id = $${params.length}`;
    }
    if (estado) {
      params.push(estado);
      query += ` AND ol.estado = $${params.length}`;
    }
    if (fecha) {
      params.push(fecha);
      query += ` AND ol.fecha_solicitud = $${params.length}`;
    }

    query += ' ORDER BY ol.fecha_solicitud DESC, ol.created_at DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener órdenes de laboratorio:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// GET /api/ordenes-laboratorio/paciente/:pacienteId - Obtener órdenes de un paciente específico
const getOrdenesPorPaciente = async (req, res) => {
  try {
    const { pacienteId } = req.params;
    const userRol = req.user.rol;
    const userId = req.user.id;

    let query = `
      SELECT ol.*, 
             u.nombre_completo AS paciente_nombre,
             u.dni AS paciente_dni,
             ui.nombre_completo AS medico_nombre,
             caps.nombre AS caps_nombre,
             caps.direccion AS caps_direccion
      FROM ordenes_laboratorio ol
      JOIN usuarios u ON ol.paciente_id = u.id
      JOIN usuarios_internos ui ON ol.medico_id = ui.id
      LEFT JOIN caps ON ol.caps_id = caps.id
      WHERE ol.paciente_id = $1
    `;
    const params = [pacienteId];

    // Si es médico, solo ver sus órdenes
    if (userRol === 'medico' || userRol === 'medico/a' || userRol === 'médico' || userRol === 'médico/a') {
      params.push(userId);
      query += ` AND ol.medico_id = $${params.length}`;
    }

    query += ' ORDER BY ol.fecha_solicitud DESC, ol.created_at DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener órdenes del paciente:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// POST /api/ordenes-laboratorio - Crear una nueva orden
const crearOrden = async (req, res) => {
  try {
    const { paciente_id, tipos_analisis, observaciones_clinicas, caps_id } = req.body;
    const medico_id = req.user.id;

    // Validaciones
    if (!paciente_id || !tipos_analisis || !Array.isArray(tipos_analisis) || tipos_analisis.length === 0) {
      return res.status(400).json({ message: 'Faltan datos requeridos: paciente_id y tipos_analisis (array no vacío)' });
    }

    // Verificar que el paciente existe
    const pacienteResult = await pool.query('SELECT id, nombre_completo FROM usuarios WHERE id = $1', [paciente_id]);
    if (pacienteResult.rows.length === 0) {
      return res.status(404).json({ message: 'Paciente no encontrado' });
    }

    // Verificar que el usuario es médico, médico de guardia o médico UTI
    const medicoResult = await pool.query('SELECT id, nombre_completo FROM usuarios_internos WHERE id = $1 AND rol IN ($2, $3, $4, $5, $6, $7)', 
      [medico_id, 'medico', 'medico/a', 'médico', 'médico/a', 'medico_guardia', 'medico_terapia']);
    if (medicoResult.rows.length === 0) {
      return res.status(403).json({ message: 'Solo los médicos pueden crear órdenes de laboratorio' });
    }

    // Crear la orden
    const result = await pool.query(
      `INSERT INTO ordenes_laboratorio 
       (paciente_id, medico_id, tipos_analisis, observaciones_clinicas, caps_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [paciente_id, medico_id, tipos_analisis, observaciones_clinicas, caps_id || null]
    );

    res.status(201).json({
      message: 'Orden de laboratorio creada exitosamente',
      orden: result.rows[0]
    });
  } catch (error) {
    console.error('Error al crear orden de laboratorio:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// PUT /api/ordenes-laboratorio/:id - Actualizar una orden
const actualizarOrden = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado, fecha_procesamiento, resultados } = req.body;
    const userRol = req.user.rol;

    // Verificar que la orden existe
    const ordenExistente = await pool.query('SELECT * FROM ordenes_laboratorio WHERE id = $1', [id]);
    if (ordenExistente.rows.length === 0) {
      return res.status(404).json({ message: 'Orden no encontrada' });
    }

    // Solo el laboratorio puede actualizar el estado y resultados
    if (userRol !== 'laboratorio') {
      return res.status(403).json({ message: 'Solo el laboratorio puede actualizar el estado de las órdenes' });
    }

    // Actualizar la orden
    const result = await pool.query(
      `UPDATE ordenes_laboratorio 
       SET estado = COALESCE($1, estado),
           fecha_procesamiento = COALESCE($2, fecha_procesamiento),
           resultados = COALESCE($3, resultados),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [estado, fecha_procesamiento, resultados, id]
    );

    res.json({
      message: 'Orden actualizada exitosamente',
      orden: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar orden de laboratorio:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// DELETE /api/ordenes-laboratorio/:id - Cancelar una orden
const cancelarOrden = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRol = req.user.rol;

    // Verificar que la orden existe
    const ordenExistente = await pool.query('SELECT * FROM ordenes_laboratorio WHERE id = $1', [id]);
    if (ordenExistente.rows.length === 0) {
      return res.status(404).json({ message: 'Orden no encontrada' });
    }

    // Solo el médico que creó la orden o el laboratorio pueden cancelarla
    if (userRol === 'medico' || userRol === 'medico/a' || userRol === 'médico' || userRol === 'médico/a') {
      if (ordenExistente.rows[0].medico_id !== userId) {
        return res.status(403).json({ message: 'Solo puede cancelar sus propias órdenes' });
      }
    } else if (userRol !== 'laboratorio') {
      return res.status(403).json({ message: 'No tiene permisos para cancelar órdenes' });
    }

    // Solo se pueden cancelar órdenes pendientes
    if (ordenExistente.rows[0].estado !== 'pendiente') {
      return res.status(400).json({ message: 'Solo se pueden cancelar órdenes pendientes' });
    }

    // Cancelar la orden
    const result = await pool.query(
      `UPDATE ordenes_laboratorio 
       SET estado = 'cancelada', updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    res.json({
      message: 'Orden cancelada exitosamente',
      orden: result.rows[0]
    });
  } catch (error) {
    console.error('Error al cancelar orden de laboratorio:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// GET /api/ordenes-laboratorio/estadisticas - Obtener estadísticas de órdenes
const getEstadisticas = async (req, res) => {
  try {
    const { fecha } = req.query;
    let whereClause = '';
    const params = [];

    if (fecha) {
      params.push(fecha);
      whereClause = `WHERE fecha_solicitud = $1`;
    }

    // Estadísticas generales
    const statsQuery = `
      SELECT 
        COUNT(*) as total_ordenes,
        COUNT(CASE WHEN estado = 'pendiente' THEN 1 END) as ordenes_pendientes,
        COUNT(CASE WHEN estado = 'en_proceso' THEN 1 END) as ordenes_en_proceso,
        COUNT(CASE WHEN estado = 'completada' THEN 1 END) as ordenes_completadas,
        COUNT(CASE WHEN estado = 'cancelada' THEN 1 END) as ordenes_canceladas
      FROM ordenes_laboratorio
      ${whereClause}
    `;

    const statsResult = await pool.query(statsQuery, params);
    
    console.log('🔍 Debug getEstadisticas - statsResult:', statsResult.rows[0]);

    // Órdenes por médico
    const medicosQuery = `
      SELECT 
        ui.nombre_completo AS medico_nombre,
        COUNT(*) as cantidad_ordenes
      FROM ordenes_laboratorio ol
      JOIN usuarios_internos ui ON ol.medico_id = ui.id
      ${whereClause}
      GROUP BY ui.id, ui.nombre_completo
      ORDER BY cantidad_ordenes DESC
    `;

    const medicosResult = await pool.query(medicosQuery, params);

    const response = {
      estadisticas: statsResult.rows[0],
      medicos: medicosResult.rows
    };
    
    console.log('🔍 Debug getEstadisticas - response:', response);
    
    res.json(response);
  } catch (error) {
    console.error('Error al obtener estadísticas de órdenes:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  getOrdenes,
  getOrdenesPorPaciente,
  crearOrden,
  actualizarOrden,
  cancelarOrden,
  getEstadisticas
}; 