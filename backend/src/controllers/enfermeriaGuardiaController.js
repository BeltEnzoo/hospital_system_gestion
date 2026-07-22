const pool = require('../config/db');

// GET /api/enfermeria-guardia/estadisticas - Obtener estadísticas del dashboard
const getEstadisticas = async (req, res) => {
  try {
    // Obtener estadísticas de pacientes en espera y signos vitales
    const [pacientesEspera, signosVitalesPendientes, signosVitalesCompletados, totalIngresos, ingresosHoy] = await Promise.all([
      // Pacientes en espera (estado = 'en_espera')
      pool.query(`
        SELECT COUNT(*) as count 
        FROM ingresos_guardia 
        WHERE estado = 'en_espera' 
      `),
      
      // Signos vitales pendientes (pacientes en espera sin signos vitales registrados)
      pool.query(`
        SELECT COUNT(DISTINCT ig.id) as count 
        FROM ingresos_guardia ig
        LEFT JOIN signos_vitales_guardia svg ON ig.id = svg.ingreso_guardia_id
        WHERE ig.estado = 'en_espera' 
        AND svg.id IS NULL
      `),
      
      // Signos vitales completados
      pool.query(`
        SELECT COUNT(*) as count 
        FROM signos_vitales_guardia
      `),
      
      // Total de ingresos (histórico)
      pool.query(`
        SELECT COUNT(*) as count 
        FROM ingresos_guardia
      `),

      // Ingresos de hoy
      pool.query(`
        SELECT COUNT(*) as count 
        FROM ingresos_guardia
        WHERE DATE(fecha_ingreso) = CURRENT_DATE
      `)
    ]);

    const estadisticas = {
      pacientesEnEspera: parseInt(pacientesEspera.rows[0].count),
      signosVitalesPendientes: parseInt(signosVitalesPendientes.rows[0].count),
      signosVitalesCompletados: parseInt(signosVitalesCompletados.rows[0].count),
      totalIngresos: parseInt(totalIngresos.rows[0].count),
      ingresosHoy: parseInt(ingresosHoy.rows[0].count)
    };

    res.json({ estadisticas });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// GET /api/enfermeria-guardia/pacientes-pendientes - Obtener pacientes pendientes de signos vitales
const getPacientesPendientes = async (req, res) => {
  try {
    // Obtener pacientes en espera que no tienen signos vitales registrados
    const result = await pool.query(`
      SELECT 
        ig.id as ingreso_id,
        ig.usuario_id,
        ig.motivo_consulta,
        ig.nivel_urgencia,
        ig.fecha_ingreso,
        u.nombre_completo,
        u.dni,
        u.fecha_nacimiento,
        EXTRACT(YEAR FROM AGE(u.fecha_nacimiento)) as edad
      FROM ingresos_guardia ig
      JOIN usuarios u ON ig.usuario_id = u.id
      LEFT JOIN signos_vitales_guardia svg ON ig.id = svg.ingreso_guardia_id
      WHERE ig.estado = 'en_espera' 
      AND svg.id IS NULL
      ORDER BY ig.fecha_ingreso ASC
    `);

    res.json({ pacientes: result.rows });
  } catch (error) {
    console.error('Error al obtener pacientes pendientes:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// POST /api/enfermeria-guardia/signos-vitales - Registrar signos vitales
const registrarSignosVitales = async (req, res) => {
  const { paciente_id, presion_sistolica, presion_diastolica, temperatura, saturacion_o2, observaciones } = req.body;
  
  if (!paciente_id || !presion_sistolica || !presion_diastolica || !temperatura || !saturacion_o2) {
    return res.status(400).json({ message: 'Faltan campos obligatorios' });
  }

  try {
    // Verificar que el paciente existe y tiene un ingreso activo
    const ingresoResult = await pool.query(`
      SELECT id FROM ingresos_guardia 
      WHERE usuario_id = $1 
      AND estado = 'en_espera' 

      ORDER BY fecha_ingreso DESC 
      LIMIT 1
    `, [paciente_id]);

    if (ingresoResult.rows.length === 0) {
      return res.status(404).json({ message: 'Paciente no encontrado o sin ingreso activo' });
    }

    const ingreso_guardia_id = ingresoResult.rows[0].id;

    // Verificar que no se hayan registrado signos vitales para este ingreso
    const signosExistentes = await pool.query(`
      SELECT id FROM signos_vitales_guardia 
      WHERE ingreso_guardia_id = $1
    `, [ingreso_guardia_id]);

    if (signosExistentes.rows.length > 0) {
      return res.status(400).json({ message: 'Ya se registraron signos vitales para este paciente' });
    }

    // Registrar los signos vitales
    const result = await pool.query(`
      INSERT INTO signos_vitales_guardia 
      (ingreso_guardia_id, paciente_id, presion_sistolica, presion_diastolica, temperatura, saturacion_o2, observaciones, enfermero_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [
      ingreso_guardia_id,
      paciente_id,
      presion_sistolica,
      presion_diastolica,
      temperatura,
      saturacion_o2,
      observaciones || null,
      req.user?.id || null
    ]);

    // CAMBIO AUTOMÁTICO: Actualizar el estado del ingreso a 'en_atencion'
    await pool.query(`
      UPDATE ingresos_guardia 
      SET estado = 'en_atencion' 
      WHERE id = $1
    `, [ingreso_guardia_id]);

    res.status(201).json({ 
      message: 'Signos vitales registrados correctamente. Estado del paciente cambiado a "En atención".',
      signosVitales: result.rows[0]
    });
  } catch (error) {
    console.error('Error al registrar signos vitales:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// GET /api/enfermeria-guardia/signos-vitales/:ingresoId - Obtener signos vitales de un ingreso específico
const getSignosVitales = async (req, res) => {
  const { ingresoId } = req.params;

  try {
    const result = await pool.query(`
      SELECT 
        svg.*,
        u.nombre_completo as paciente_nombre,
        u.dni as paciente_dni
      FROM signos_vitales_guardia svg
      JOIN usuarios u ON svg.paciente_id = u.id
      WHERE svg.ingreso_guardia_id = $1
    `, [ingresoId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Signos vitales no encontrados' });
    }

    res.json({ signosVitales: result.rows[0] });
  } catch (error) {
    console.error('Error al obtener signos vitales:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// GET /api/enfermeria-guardia/inyectables-pendientes - Obtener inyectables pendientes
const getInyectablesPendientes = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        ig.id as inyectable_id,
        ig.inyectable,
        ig.dosis,
        ig.observaciones,
        ig.fecha_hora_indicacion,
        ig.ingreso_guardia_id,
        u_paciente.nombre_completo as paciente_nombre,
        u_paciente.dni as paciente_dni,
        u_medico.nombre_completo as medico_nombre,
        ing.fecha_ingreso,
        ing.motivo_consulta,
        ing.nivel_urgencia
      FROM inyectables_guardia ig
      JOIN ingresos_guardia ing ON ig.ingreso_guardia_id = ing.id
      JOIN usuarios u_paciente ON ing.usuario_id = u_paciente.id
      JOIN usuarios_internos u_medico ON ig.medico_id = u_medico.id
      WHERE ig.aplicado = false
      ORDER BY ig.fecha_hora_indicacion ASC
    `);

    res.json({ inyectables: result.rows });
  } catch (error) {
    console.error('Error al obtener inyectables pendientes:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// PUT /api/enfermeria-guardia/inyectables/:id/aplicar - Marcar inyectable como aplicado
const aplicarInyectable = async (req, res) => {
  const { id } = req.params;
  const enfermero_id = req.user.id;

  try {
    // Verificar que el inyectable existe y no está aplicado
    const inyectableResult = await pool.query(`
      SELECT id, aplicado FROM inyectables_guardia WHERE id = $1
    `, [id]);

    if (inyectableResult.rows.length === 0) {
      return res.status(404).json({ message: 'Inyectable no encontrado' });
    }

    if (inyectableResult.rows[0].aplicado) {
      return res.status(400).json({ message: 'El inyectable ya fue aplicado' });
    }

    // Marcar como aplicado
    const result = await pool.query(`
      UPDATE inyectables_guardia 
      SET aplicado = true, 
          fecha_hora_aplicacion = CURRENT_TIMESTAMP,
          enfermero_id = $1
      WHERE id = $2
      RETURNING *
    `, [enfermero_id, id]);

    res.json({ 
      message: 'Inyectable aplicado correctamente',
      inyectable: result.rows[0]
    });
  } catch (error) {
    console.error('Error al aplicar inyectable:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// GET /api/enfermeria-guardia/historial-inyectables - Obtener historial completo de inyectables
const getHistorialInyectables = async (req, res) => {
  try {
    const { estado, paciente_id, medico_id, fecha_desde, fecha_hasta } = req.query;
    
    let whereClause = 'WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    // Filtros
    if (estado) {
      params.push(estado === 'aplicado');
      whereClause += ` AND ig.aplicado = $${paramIndex}`;
      paramIndex++;
    }
    
    if (paciente_id) {
      params.push(paciente_id);
      whereClause += ` AND ing.usuario_id = $${paramIndex}`;
      paramIndex++;
    }
    
    if (medico_id) {
      params.push(medico_id);
      whereClause += ` AND ig.medico_id = $${paramIndex}`;
      paramIndex++;
    }
    
    if (fecha_desde) {
      params.push(fecha_desde);
      whereClause += ` AND DATE(ig.fecha_hora_indicacion) >= $${paramIndex}`;
      paramIndex++;
    }
    
    if (fecha_hasta) {
      params.push(fecha_hasta);
      whereClause += ` AND DATE(ig.fecha_hora_indicacion) <= $${paramIndex}`;
      paramIndex++;
    }

    // Consulta principal
    const result = await pool.query(`
      SELECT 
        ig.id as inyectable_id,
        ig.inyectable,
        ig.dosis,
        ig.observaciones,
        ig.fecha_hora_indicacion,
        ig.aplicado,
        ig.fecha_hora_aplicacion,
        ig.ingreso_guardia_id,
        u_paciente.nombre_completo as paciente_nombre,
        u_paciente.dni as paciente_dni,
        u_medico.nombre_completo as medico_nombre,
        u_enfermero.nombre_completo as enfermero_nombre,
        ing.fecha_ingreso,
        ing.motivo_consulta,
        ing.nivel_urgencia
      FROM inyectables_guardia ig
      JOIN ingresos_guardia ing ON ig.ingreso_guardia_id = ing.id
      JOIN usuarios u_paciente ON ing.usuario_id = u_paciente.id
      JOIN usuarios_internos u_medico ON ig.medico_id = u_medico.id
      LEFT JOIN usuarios_internos u_enfermero ON ig.enfermero_id = u_enfermero.id
      ${whereClause}
      ORDER BY ig.fecha_hora_indicacion DESC
    `, params);

    // Estadísticas
    const statsResult = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN aplicado = true THEN 1 END) as aplicados,
        COUNT(CASE WHEN aplicado = false THEN 1 END) as pendientes,
        COUNT(CASE WHEN DATE(fecha_hora_indicacion) = CURRENT_DATE THEN 1 END) as indicados_hoy,
        COUNT(CASE WHEN aplicado = true AND DATE(fecha_hora_aplicacion) = CURRENT_DATE THEN 1 END) as aplicados_hoy
      FROM inyectables_guardia
    `);

    // Inyectables más comunes
    const comunesResult = await pool.query(`
      SELECT 
        inyectable,
        COUNT(*) as cantidad
      FROM inyectables_guardia
      GROUP BY inyectable
      ORDER BY cantidad DESC
      LIMIT 5
    `);

    res.json({
      inyectables: result.rows,
      estadisticas: statsResult.rows[0],
      inyectables_comunes: comunesResult.rows
    });
  } catch (error) {
    console.error('Error al obtener historial de inyectables:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  getEstadisticas,
  getPacientesPendientes,
  registrarSignosVitales,
  getSignosVitales,
  getInyectablesPendientes,
  aplicarInyectable,
  getHistorialInyectables
}; 