const pool = require('../config/db');

const medicoGuardiaController = {
  // Obtener estadísticas del dashboard
  getEstadisticas: async (req, res) => {
    try {
      console.log('🔍 Debug getEstadisticas - req.user:', req.user);
      const usuario_interno_id = req.user.id;

      // Verificar que el usuario sea médico de guardia
      const userQuery = `
        SELECT rol FROM usuarios_internos 
        WHERE id = $1 AND rol = 'medico_guardia'
      `;
      console.log('🔍 Debug getEstadisticas - usuario_interno_id:', usuario_interno_id);
      
      // Primero verificar si el usuario existe en usuarios_internos
      const userExistsQuery = `SELECT * FROM usuarios_internos WHERE id = $1`;
      const userExistsResult = await pool.query(userExistsQuery, [usuario_interno_id]);
      console.log('🔍 Debug getEstadisticas - userExistsResult:', userExistsResult.rows);
      
      const userResult = await pool.query(userQuery, [usuario_interno_id]);
      console.log('🔍 Debug getEstadisticas - userResult:', userResult.rows);
      
      if (userResult.rows.length === 0) {
        console.log('❌ Error: Usuario no es médico de guardia');
        return res.status(403).json({ message: 'Acceso denegado' });
      }

      // Estadísticas de pacientes en guardia
      const statsQuery = `
        SELECT 
          COUNT(CASE WHEN estado = 'en_espera' THEN 1 END) as pacientes_en_espera,
          COUNT(CASE WHEN estado = 'en_atencion' THEN 1 END) as pacientes_en_atencion,
          COUNT(CASE WHEN estado = 'en_atencion' THEN 1 END) as pacientes_con_signos_vitales,
          COUNT(*) as total_ingresos
        FROM ingresos_guardia ig
      `;

      const statsResult = await pool.query(statsQuery);
      const estadisticas = statsResult.rows[0];


      res.json({
        success: true,
        estadisticas: {
          pacientesEnEspera: parseInt(estadisticas.pacientes_en_espera) || 0,
          pacientesEnAtencion: parseInt(estadisticas.pacientes_en_atencion) || 0,
          pacientesConSignosVitales: parseInt(estadisticas.pacientes_con_signos_vitales) || 0,
          totalIngresos: parseInt(estadisticas.total_ingresos) || 0
        }
      });

    } catch (error) {
      console.error('❌ Error en getEstadisticas:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error interno del servidor',
        error: error.message 
      });
    }
  },

  // Obtener lista de pacientes en guardia
  getPacientes: async (req, res) => {
    try {
      console.log('🔍 Debug getPacientes - req.user:', req.user);
      const usuario_interno_id = req.user.id;
      console.log('🔍 Debug getPacientes - usuario_interno_id:', usuario_interno_id);

      // Verificar que el usuario sea médico de guardia
      const userQuery = `
        SELECT rol FROM usuarios_internos 
        WHERE id = $1 AND rol = 'medico_guardia'
      `;
      const userResult = await pool.query(userQuery, [usuario_interno_id]);
      console.log('🔍 Debug getPacientes - userResult:', userResult.rows);
      
      if (userResult.rows.length === 0) {
        console.log('❌ Error: Usuario no es médico de guardia');
        return res.status(403).json({ message: 'Acceso denegado' });
      }

      // Obtener pacientes con información completa
      const pacientesQuery = `
        SELECT 
          ig.id as ingreso_id,
          ig.usuario_id,
          ig.motivo_consulta,
          ig.nivel_urgencia,
          ig.estado,
          ig.fecha_ingreso,
          ig.diagnostico_inicial,
          u.nombre_completo,
          u.dni,
          u.fecha_nacimiento,
          CASE 
            WHEN EXISTS (SELECT 1 FROM signos_vitales_guardia sv WHERE sv.ingreso_guardia_id = ig.id)
            THEN true 
            ELSE false 
          END as tiene_signos_vitales,
          u.nombre_completo,
          EXTRACT(YEAR FROM AGE(u.fecha_nacimiento)) as edad
        FROM ingresos_guardia ig
        INNER JOIN usuarios u ON ig.usuario_id = u.id
        WHERE ig.estado = 'en_atencion'
        ORDER BY 
          CASE ig.nivel_urgencia 
            WHEN 'alta' THEN 1 
            WHEN 'media' THEN 2 
            WHEN 'baja' THEN 3 
          END,
          ig.fecha_ingreso ASC
      `;

      console.log('🔍 Debug getPacientes - Ejecutando consulta de pacientes...');
      const pacientesResult = await pool.query(pacientesQuery);

      const pacientes = pacientesResult.rows;

      res.json({
        success: true,
        pacientes: pacientes
      });

    } catch (error) {
      console.error('❌ Error en getPacientes:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error interno del servidor',
        error: error.message 
      });
    }
  },

  // Obtener datos de un paciente específico
  getPaciente: async (req, res) => {
    try {
      const { ingresoId } = req.params;
      const { usuario_interno_id } = req.user;

      // Verificar que el usuario sea médico de guardia
      const userQuery = `
        SELECT rol FROM usuarios_internos 
        WHERE id = $1 AND rol = 'medico_guardia'
      `;
      const userResult = await pool.query(userQuery, [usuario_interno_id]);
      
      if (userResult.rows.length === 0) {
        return res.status(403).json({ message: 'Acceso denegado' });
      }

      // Obtener datos del paciente
      const pacienteQuery = `
        SELECT 
          ig.id as ingreso_id,
          ig.usuario_id,
          ig.motivo_consulta,
          ig.nivel_urgencia,
          ig.estado,
          ig.fecha_ingreso,
          ig.diagnostico_inicial,
          u.nombre_completo,
          u.dni,
          u.fecha_nacimiento,
          EXTRACT(YEAR FROM AGE(u.fecha_nacimiento)) as edad
        FROM ingresos_guardia ig
        INNER JOIN usuarios u ON ig.usuario_id = u.id
        WHERE ig.id = $1
      `;
      
      const pacienteResult = await pool.query(pacienteQuery, [ingresoId]);
      
      if (pacienteResult.rows.length === 0) {
        return res.status(404).json({ 
          success: false,
          message: 'Paciente no encontrado' 
        });
      }
      
      res.json({
        success: true,
        paciente: pacienteResult.rows[0]
      });
    } catch (error) {
      console.error('Error en getPaciente:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error interno del servidor' 
      });
    }
  },

  // Obtener signos vitales de un paciente específico
  getSignosVitales: async (req, res) => {
    try {
      const { ingresoId } = req.params;
      const { usuario_interno_id } = req.user;

      // Verificar que el usuario sea médico de guardia
      const userQuery = `
        SELECT rol FROM usuarios_internos 
        WHERE id = $1 AND rol = 'medico_guardia'
      `;
      const userResult = await pool.query(userQuery, [usuario_interno_id]);
      
      if (userResult.rows.length === 0) {
        return res.status(403).json({ message: 'Acceso denegado' });
      }

      // Obtener signos vitales del paciente
      const signosQuery = `
        SELECT 
          sv.*,
          ui.nombre_completo as enfermero_nombre
        FROM signos_vitales_guardia sv
        INNER JOIN usuarios_internos ui ON sv.enfermero_id = ui.id
        WHERE sv.ingreso_guardia_id = $1
        ORDER BY sv.fecha_hora_registro DESC
        LIMIT 1
      `;

      const signosResult = await pool.query(signosQuery, [ingresoId]);
      
      if (signosResult.rows.length === 0) {
        return res.json({
          success: true,
          signosVitales: null,
          message: 'No se encontraron signos vitales para este ingreso'
        });
      }

      res.json({
        success: true,
        signosVitales: signosResult.rows[0]
      });

    } catch (error) {
      console.error('Error en getSignosVitales:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error interno del servidor' 
      });
    }
  },

  // Registrar indicación de inyectable
  registrarInyectable: async (req, res) => {
    try {
      const { ingresoId } = req.params;
      const { inyectable, dosis, observaciones, destino_paciente } = req.body;
      const { usuario_interno_id } = req.user;

      // Verificar que el usuario sea médico de guardia
      const userQuery = `
        SELECT rol FROM usuarios_internos 
        WHERE id = $1 AND rol = 'medico_guardia'
      `;
      const userResult = await pool.query(userQuery, [usuario_interno_id]);
      
      if (userResult.rows.length === 0) {
        return res.status(403).json({ message: 'Acceso denegado' });
      }

      // Verificar que el ingreso existe y está en estado válido
      const ingresoQuery = `
        SELECT estado, usuario_id FROM ingresos_guardia WHERE id = $1
      `;
      const ingresoResult = await pool.query(ingresoQuery, [ingresoId]);
      
      if (ingresoResult.rows.length === 0) {
        return res.status(404).json({ message: 'Ingreso no encontrado' });
      }

      if (!['en_espera', 'en_atencion'].includes(ingresoResult.rows[0].estado)) {
        return res.status(400).json({ message: 'El ingreso no está en estado válido para indicar inyectables' });
      }

      // Validar destino_paciente
      if (!destino_paciente || !['alta', 'observacion', 'internado', 'fallecido'].includes(destino_paciente)) {
        return res.status(400).json({ message: 'Destino del paciente es requerido y debe ser válido' });
      }

      // Insertar indicación de inyectable
      const insertQuery = `
        INSERT INTO inyectables_guardia (
          ingreso_guardia_id, 
          medico_id,
          usuario_id,
          inyectable, 
          dosis, 
          observaciones, 
          fecha_hora_indicacion
        ) VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
        RETURNING *
      `;

      const insertResult = await pool.query(insertQuery, [
        ingresoId,
        usuario_interno_id,
        ingresoResult.rows[0].usuario_id,
        inyectable,
        dosis,
        observaciones
      ]);

      // Actualizar estado del ingreso a finalizado y guardar destino
      const updateIngresoQuery = `
        UPDATE ingresos_guardia 
        SET estado = 'finalizado', finalizado = true, destino_paciente = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
      `;
      
      await pool.query(updateIngresoQuery, [destino_paciente, ingresoId]);

      res.json({
        success: true,
        message: 'Inyectable indicado correctamente y paciente finalizado',
        inyectable: insertResult.rows[0]
      });

    } catch (error) {
      console.error('Error en registrarInyectable:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error interno del servidor' 
      });
    }
  },

  // Obtener inyectables indicados para un paciente
  getInyectables: async (req, res) => {
    try {
      const { ingresoId } = req.params;
      const { usuario_interno_id } = req.user;

      // Verificar que el usuario sea médico de guardia
      const userQuery = `
        SELECT rol FROM usuarios_internos 
        WHERE id = $1 AND rol = 'medico_guardia'
      `;
      const userResult = await pool.query(userQuery, [usuario_interno_id]);
      
      if (userResult.rows.length === 0) {
        return res.status(403).json({ message: 'Acceso denegado' });
      }

      // Obtener inyectables indicados
      const inyectablesQuery = `
        SELECT 
          i.*,
          ui.nombre_completo as medico_nombre
        FROM inyectables_guardia i
        INNER JOIN usuarios_internos ui ON i.medico_id = ui.id
        WHERE i.ingreso_guardia_id = $1
        ORDER BY i.fecha_hora_indicacion DESC
      `;

      const inyectablesResult = await pool.query(inyectablesQuery, [ingresoId]);

      res.json({
        success: true,
        inyectables: inyectablesResult.rows
      });

    } catch (error) {
      console.error('Error en getInyectables:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error interno del servidor' 
      });
    }
  }
};

module.exports = medicoGuardiaController; 