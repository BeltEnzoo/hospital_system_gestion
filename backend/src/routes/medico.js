const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');

// Endpoint de prueba sin autenticación
router.get('/test', async (req, res) => {
  try {
    console.log('🔍 Debug - Endpoint de prueba sin autenticación');
    const result = await pool.query('SELECT COUNT(*) as total FROM medicamentos');
    res.json({ 
      message: 'Endpoint de prueba funcionando',
      total_medicamentos: result.rows[0].total,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Error en endpoint de prueba:', error);
    res.status(500).json({ message: 'Error en endpoint de prueba' });
  }
});

// Middleware para verificar rol de médico
const requireMedico = (req, res, next) => {
  console.log('🔍 Debug requireMedico - req.user:', req.user);
  console.log('🔍 Debug requireMedico - rol:', req.user.rol);
  
  const rol = req.user.rol?.toLowerCase();
  console.log('🔍 Debug requireMedico - rol lowercase:', rol);
  
  if (!['medico', 'medico/a', 'médico', 'médico/a'].includes(rol)) {
    console.log('❌ Acceso denegado - rol no válido:', rol);
    return res.status(403).json({ message: 'Acceso denegado. Se requiere rol de médico.' });
  }
  
  console.log('✅ Acceso permitido para rol:', rol);
  next();
};

// GET - Obtener catálogo de medicamentos disponibles
router.get('/medicamentos', authenticateToken, requireMedico, async (req, res) => {
  try {
    console.log('🔍 Debug - Iniciando consulta de medicamentos');
    console.log('🔍 Debug - Usuario autenticado:', req.user);
    
    const query = `
      SELECT 
        id,
        nombre,
        laboratorio,
        concentracion,
        forma_farmaceutica,
        stock,
        precio,
        requiere_receta,
        descripcion
      FROM medicamentos 
      WHERE stock > 0
      ORDER BY nombre ASC
    `;
    
    console.log('🔍 Debug - Ejecutando query:', query);
    const result = await pool.query(query);
    console.log('🔍 Debug - Resultado:', result.rows.length, 'medicamentos encontrados');
    
    res.json(result.rows);
  } catch (error) {
    console.error('❌ Error al obtener medicamentos:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// GET - Buscar pacientes
router.get('/pacientes', authenticateToken, requireMedico, async (req, res) => {
  try {
    console.log('🔍 Debug - Iniciando búsqueda de pacientes');
    console.log('🔍 Debug - Parámetros de búsqueda:', req.query);
    
    const { search } = req.query;
    let query = `
      SELECT 
        id,
        nombre_completo,
        dni,
        fecha_nacimiento,
        telefono,
        email
      FROM usuarios 
      WHERE rol = 'paciente'
    `;
    
    const params = [];
    if (search) {
      query += ` AND (nombre_completo ILIKE $1 OR dni ILIKE $1)`;
      params.push(`%${search}%`);
    }
    
    query += ` ORDER BY nombre_completo ASC LIMIT 50`;
    
    console.log('🔍 Debug - Query final:', query);
    console.log('🔍 Debug - Parámetros:', params);
    
    const result = await pool.query(query, params);
    console.log('🔍 Debug - Resultado:', result.rows.length, 'pacientes encontrados');
    
    res.json(result.rows);
  } catch (error) {
    console.error('❌ Error al buscar pacientes:', error);
    console.error('❌ Stack trace:', error.stack);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// POST - Crear nueva receta
router.post('/recetas', authenticateToken, requireMedico, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    const { paciente_id, observaciones, medicamentos, caps_id } = req.body;
    const medico_id = req.user.id;
    
    // Validar que el paciente existe
    const pacienteQuery = 'SELECT id FROM usuarios WHERE id = $1 AND rol = $2';
    const pacienteResult = await client.query(pacienteQuery, [paciente_id, 'paciente']);
    
    if (pacienteResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Paciente no encontrado' });
    }
    
    // Crear la receta
    const recetaQuery = `
      INSERT INTO recetas (paciente_id, medico_id, fecha_prescripcion, estado, observaciones, caps_id)
      VALUES ($1, $2, CURRENT_TIMESTAMP, 'pendiente', $3, $4)
      RETURNING id
    `;
    
    const recetaResult = await client.query(recetaQuery, [paciente_id, medico_id, observaciones, caps_id || null]);
    const receta_id = recetaResult.rows[0].id;
    
    // Agregar medicamentos a la receta
    for (const medicamento of medicamentos) {
      const { medicamento_id, cantidad, dosis, instrucciones } = medicamento;
      
      // Validar que el medicamento existe y tiene stock
      const medQuery = 'SELECT id, stock FROM medicamentos WHERE id = $1';
      const medResult = await client.query(medQuery, [medicamento_id]);
      
      if (medResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ message: `Medicamento con ID ${medicamento_id} no encontrado` });
      }
      
      if (medResult.rows[0].stock < cantidad) {
        await client.query('ROLLBACK');
        return res.status(400).json({ 
          message: `Stock insuficiente para el medicamento con ID ${medicamento_id}` 
        });
      }
      
      // Insertar medicamento en la receta
      await client.query(
        `INSERT INTO recetas_medicamentos (receta_id, medicamento_id, cantidad, dosis, instrucciones, estado)
         VALUES ($1, $2, $3, $4, $5, 'pendiente')`,
        [receta_id, medicamento_id, cantidad, dosis, instrucciones]
      );
    }
    
    await client.query('COMMIT');
    
    // Obtener la receta creada con detalles
    const recetaCompleta = await getRecetaCompleta(receta_id);
    res.status(201).json(recetaCompleta);
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al crear receta:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  } finally {
    client.release();
  }
});

// GET - Obtener recetas del médico
router.get('/recetas', authenticateToken, requireMedico, async (req, res) => {
  try {
    const { estado, search } = req.query;
    const medico_id = req.user.id;
    
    let query = `
      SELECT 
        r.id,
        r.fecha_prescripcion,
        r.estado,
        r.observaciones,
        p.nombre_completo as paciente_nombre,
        p.dni as paciente_dni,
        COUNT(rm.id) as total_medicamentos
      FROM recetas r
      LEFT JOIN usuarios p ON r.paciente_id = p.id
      LEFT JOIN recetas_medicamentos rm ON r.id = rm.receta_id
      WHERE r.medico_id = $1
    `;
    
    const params = [medico_id];
    let paramIndex = 2;
    
    if (estado && estado !== 'todos') {
      query += ` AND r.estado = $${paramIndex}`;
      params.push(estado);
      paramIndex++;
    }
    
    if (search) {
      query += ` AND (p.nombre_completo ILIKE $${paramIndex} OR p.dni ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
    }
    
    query += ` GROUP BY r.id, p.nombre_completo, p.dni ORDER BY r.fecha_prescripcion DESC`;
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener recetas del médico:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// GET - Obtener receta específica del médico
router.get('/recetas/:id', authenticateToken, requireMedico, async (req, res) => {
  try {
    const { id } = req.params;
    const medico_id = req.user.id;
    
    const receta = await getRecetaCompleta(id, medico_id);
    
    if (!receta) {
      return res.status(404).json({ message: 'Receta no encontrada' });
    }
    
    res.json(receta);
  } catch (error) {
    console.error('Error al obtener receta:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// GET - Estadísticas de recetas del médico
router.get('/recetas/stats/overview', authenticateToken, requireMedico, async (req, res) => {
  try {
    const medico_id = req.user.id;
    
    const statsQuery = `
      SELECT 
        COUNT(*) as total_recetas,
        COUNT(CASE WHEN estado = 'pendiente' THEN 1 END) as recetas_pendientes,
        COUNT(CASE WHEN estado = 'procesada' THEN 1 END) as recetas_procesadas,
        COUNT(CASE WHEN estado = 'entregada' THEN 1 END) as recetas_entregadas,
        COUNT(CASE WHEN fecha_prescripcion >= CURRENT_DATE THEN 1 END) as recetas_hoy
      FROM recetas
      WHERE medico_id = $1
    `;
    
    const result = await pool.query(statsQuery, [medico_id]);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// Función auxiliar para obtener receta completa
async function getRecetaCompleta(receta_id, medico_id = null) {
  try {
    let recetaQuery = `
      SELECT 
        r.*,
        p.nombre_completo as paciente_nombre,
        p.dni as paciente_dni,
        m.nombre_completo as medico_nombre,
        caps.nombre as caps_nombre,
        caps.direccion as caps_direccion
      FROM recetas r
      LEFT JOIN usuarios p ON r.paciente_id = p.id
      LEFT JOIN usuarios m ON r.medico_id = m.id
      LEFT JOIN caps ON r.caps_id = caps.id
      WHERE r.id = $1
    `;
    
    const params = [receta_id];
    if (medico_id) {
      recetaQuery += ` AND r.medico_id = $2`;
      params.push(medico_id);
    }
    
    const recetaResult = await pool.query(recetaQuery, params);
    
    if (recetaResult.rows.length === 0) {
      return null;
    }
    
    // Obtener medicamentos de la receta
    const medicamentosQuery = `
      SELECT 
        rm.*,
        med.nombre as medicamento_nombre,
        med.laboratorio,
        med.concentracion,
        med.forma_farmaceutica,
        med.stock,
        med.precio,
        med.requiere_receta
      FROM recetas_medicamentos rm
      LEFT JOIN medicamentos med ON rm.medicamento_id = med.id
      WHERE rm.receta_id = $1
    `;
    
    const medicamentosResult = await pool.query(medicamentosQuery, [receta_id]);
    
    const receta = recetaResult.rows[0];
    receta.medicamentos = medicamentosResult.rows;
    
    return receta;
  } catch (error) {
    console.error('Error en getRecetaCompleta:', error);
    throw error;
  }
}

// GET - Obtener mis recetas (del médico autenticado)
router.get('/mis-recetas', authenticateToken, requireMedico, async (req, res) => {
  try {
    const medico_id = req.user.id;
    
    const query = `
      SELECT 
        r.id,
        r.fecha_prescripcion,
        r.estado,
        r.observaciones,
        p.nombre_completo as paciente_nombre,
        p.dni as paciente_dni,
        caps.nombre as caps_nombre,
        caps.direccion as caps_direccion,
        COUNT(rm.id) as total_medicamentos
      FROM recetas r
      LEFT JOIN usuarios p ON r.paciente_id = p.id
      LEFT JOIN recetas_medicamentos rm ON r.id = rm.receta_id
      LEFT JOIN caps ON r.caps_id = caps.id
      WHERE r.medico_id = $1
      GROUP BY r.id, p.nombre_completo, p.dni, caps.nombre, caps.direccion
      ORDER BY r.fecha_prescripcion DESC
    `;
    
    const result = await pool.query(query, [medico_id]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener mis recetas:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// GET - Obtener mis recetas por estado
router.get('/mis-recetas/estado/:estado', authenticateToken, requireMedico, async (req, res) => {
  try {
    const medico_id = req.user.id;
    const { estado } = req.params;
    
    const query = `
      SELECT 
        r.id,
        r.fecha_prescripcion,
        r.estado,
        r.observaciones,
        p.nombre_completo as paciente_nombre,
        p.dni as paciente_dni,
        caps.nombre as caps_nombre,
        caps.direccion as caps_direccion,
        COUNT(rm.id) as total_medicamentos
      FROM recetas r
      LEFT JOIN usuarios p ON r.paciente_id = p.id
      LEFT JOIN recetas_medicamentos rm ON r.id = rm.receta_id
      LEFT JOIN caps ON r.caps_id = caps.id
      WHERE r.medico_id = $1 AND r.estado = $2
      GROUP BY r.id, p.nombre_completo, p.dni, caps.nombre, caps.direccion
      ORDER BY r.fecha_prescripcion DESC
    `;
    
    const result = await pool.query(query, [medico_id, estado]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener mis recetas por estado:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// GET - Estadísticas de mis recetas (debe ir ANTES de /mis-recetas/:id)
router.get('/mis-recetas/stats', authenticateToken, requireMedico, async (req, res) => {
  try {
    const medico_id = req.user.id;
    
    const statsQuery = `
      SELECT 
        COUNT(*)::int as total_recetas,
        COUNT(CASE WHEN estado = 'pendiente' THEN 1 END)::int as recetas_pendientes,
        COUNT(CASE WHEN estado = 'procesada' THEN 1 END)::int as recetas_procesadas,
        COUNT(CASE WHEN estado = 'entregada' THEN 1 END)::int as recetas_entregadas,
        COUNT(CASE WHEN fecha_prescripcion >= CURRENT_DATE THEN 1 END)::int as recetas_hoy
      FROM recetas
      WHERE medico_id = $1
    `;
    
    const result = await pool.query(statsQuery, [medico_id]);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener estadísticas de mis recetas:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// GET - Obtener detalle de mi receta específica
router.get('/mis-recetas/:id', authenticateToken, requireMedico, async (req, res) => {
  try {
    const { id } = req.params;
    const medico_id = req.user.id;
    
    const receta = await getRecetaCompleta(id, medico_id);
    
    if (!receta) {
      return res.status(404).json({ message: 'Receta no encontrada' });
    }
    
    res.json(receta);
  } catch (error) {
    console.error('Error al obtener detalle de mi receta:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// PUT - Cancelar mi receta
router.put('/mis-recetas/:id/cancelar', authenticateToken, requireMedico, async (req, res) => {
  try {
    const { id } = req.params;
    const medico_id = req.user.id;
    
    // Verificar que la receta existe y pertenece al médico
    const recetaQuery = 'SELECT estado FROM recetas WHERE id = $1 AND medico_id = $2';
    const recetaResult = await pool.query(recetaQuery, [id, medico_id]);
    
    if (recetaResult.rows.length === 0) {
      return res.status(404).json({ message: 'Receta no encontrada' });
    }
    
    if (recetaResult.rows[0].estado !== 'pendiente') {
      return res.status(400).json({ message: 'Solo se pueden cancelar recetas pendientes' });
    }
    
    // Actualizar estado de la receta
    await pool.query(
      'UPDATE recetas SET estado = $1 WHERE id = $2 AND medico_id = $3',
      ['cancelada', id, medico_id]
    );
    
    res.json({ message: 'Receta cancelada exitosamente' });
  } catch (error) {
    console.error('Error al cancelar receta:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

module.exports = router; 