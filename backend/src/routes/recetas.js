const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authenticateToken = require('../middleware/auth');

// Middleware para verificar rol de farmacia
const requireFarmacia = (req, res, next) => {
  if (req.user.rol !== 'farmacia') {
    return res.status(403).json({ message: 'Acceso denegado. Se requiere rol de farmacia.' });
  }
  next();
};

// GET - Obtener todas las recetas
router.get('/', authenticateToken, requireFarmacia, async (req, res) => {
  try {
    const query = `
      SELECT 
        r.id,
        r.fecha_prescripcion,
        r.estado,
        r.observaciones,
        p.nombre_completo as paciente_nombre,
        p.dni as paciente_dni,
        m.nombre_completo as medico_nombre,
        caps.nombre as caps_nombre,
        caps.direccion as caps_direccion,
        COUNT(rm.id) as total_medicamentos
      FROM recetas r
      LEFT JOIN usuarios p ON r.paciente_id = p.id
      LEFT JOIN usuarios m ON r.medico_id = m.id
      LEFT JOIN recetas_medicamentos rm ON r.id = rm.receta_id
      LEFT JOIN caps ON r.caps_id = caps.id
      GROUP BY r.id, p.nombre_completo, p.dni, m.nombre_completo, caps.nombre, caps.direccion
      ORDER BY r.fecha_prescripcion DESC
    `;
    
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener recetas:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// GET - Obtener receta específica con sus medicamentos
router.get('/:id', authenticateToken, requireFarmacia, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Obtener información de la receta
    const recetaQuery = `
      SELECT 
        r.*,
        p.nombre_completo as paciente_nombre,
        p.dni as paciente_dni,
        m.nombre_completo as medico_nombre
      FROM recetas r
      LEFT JOIN usuarios p ON r.paciente_id = p.id
      LEFT JOIN usuarios m ON r.medico_id = m.id
      WHERE r.id = $1
    `;
    
    const recetaResult = await pool.query(recetaQuery, [id]);
    
    if (recetaResult.rows.length === 0) {
      return res.status(404).json({ message: 'Receta no encontrada' });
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
    
    const medicamentosResult = await pool.query(medicamentosQuery, [id]);
    
    const receta = recetaResult.rows[0];
    receta.medicamentos = medicamentosResult.rows;
    
    res.json(receta);
  } catch (error) {
    console.error('Error al obtener receta:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// PUT - Procesar receta (cambiar estado a procesada)
router.put('/:id/procesar', authenticateToken, requireFarmacia, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    const { id } = req.params;
    const { observaciones } = req.body;
    
    // Verificar que la receta existe y está pendiente
    const recetaQuery = 'SELECT estado FROM recetas WHERE id = $1';
    const recetaResult = await client.query(recetaQuery, [id]);
    
    if (recetaResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Receta no encontrada' });
    }
    
    if (recetaResult.rows[0].estado !== 'pendiente') {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'La receta ya ha sido procesada' });
    }
    
    // Obtener medicamentos de la receta
    const medicamentosQuery = `
      SELECT rm.*, med.stock, med.nombre
      FROM recetas_medicamentos rm
      LEFT JOIN medicamentos med ON rm.medicamento_id = med.id
      WHERE rm.receta_id = $1
    `;
    
    const medicamentosResult = await client.query(medicamentosQuery, [id]);
    
    // Verificar stock y procesar cada medicamento
    for (const medicamento of medicamentosResult.rows) {
      if (medicamento.stock < medicamento.cantidad) {
        await client.query('ROLLBACK');
        return res.status(400).json({ 
          message: `Stock insuficiente para ${medicamento.nombre}. Disponible: ${medicamento.stock}, Requerido: ${medicamento.cantidad}` 
        });
      }
      
      // Actualizar stock
      await client.query(
        'UPDATE medicamentos SET stock = stock - $1 WHERE id = $2',
        [medicamento.cantidad, medicamento.medicamento_id]
      );
      
      // Actualizar estado del medicamento en la receta (si existe la columna estado)
      try {
        await client.query(
          'UPDATE recetas_medicamentos SET estado = $1 WHERE id = $2',
          ['dispensado', medicamento.id]
        );
      } catch (error) {
        console.log('Columna estado no existe en recetas_medicamentos, continuando...');
      }
    }
    
    // Actualizar estado de la receta
    await client.query(
      'UPDATE recetas SET estado = $1, fecha_procesamiento = CURRENT_TIMESTAMP WHERE id = $2',
      ['procesada', id]
    );
    
    await client.query('COMMIT');
    res.json({ message: 'Receta procesada exitosamente' });
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al procesar receta:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  } finally {
    client.release();
  }
});

// GET - Obtener recetas por estado
router.get('/estado/:estado', authenticateToken, requireFarmacia, async (req, res) => {
  try {
    const { estado } = req.params;
    
    const query = `
      SELECT 
        r.id,
        r.fecha_prescripcion,
        r.estado,
        r.observaciones,
        p.nombre_completo as paciente_nombre,
        p.dni as paciente_dni,
        m.nombre_completo as medico_nombre,
        COUNT(rm.id) as total_medicamentos
      FROM recetas r
      LEFT JOIN usuarios p ON r.paciente_id = p.id
      LEFT JOIN usuarios m ON r.medico_id = m.id
      LEFT JOIN recetas_medicamentos rm ON r.id = rm.receta_id
      WHERE r.estado = $1
      GROUP BY r.id, p.nombre_completo, p.dni, m.nombre_completo
      ORDER BY r.fecha_prescripcion DESC
    `;
    
    const result = await pool.query(query, [estado]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener recetas por estado:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// GET - Estadísticas de recetas
router.get('/stats/overview', authenticateToken, requireFarmacia, async (req, res) => {
  try {
    const statsQuery = `
      SELECT 
        COUNT(*) as total_recetas,
        COUNT(CASE WHEN estado = 'pendiente' THEN 1 END) as recetas_pendientes,
        COUNT(CASE WHEN estado = 'procesada' THEN 1 END) as recetas_procesadas,
        COUNT(CASE WHEN estado = 'entregada' THEN 1 END) as recetas_entregadas,
        COUNT(CASE WHEN fecha_prescripcion >= CURRENT_DATE THEN 1 END) as recetas_hoy
      FROM recetas
    `;
    
    const result = await pool.query(statsQuery);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

module.exports = router; 