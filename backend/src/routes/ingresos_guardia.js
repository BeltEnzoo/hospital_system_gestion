const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// POST /api/ingresos-guardia - Registrar un nuevo ingreso de guardia
router.post('/', async (req, res) => {
  const { usuario_id, motivo_consulta, nivel_urgencia, signos_vitales, diagnostico_inicial, medico_id, fecha_alta } = req.body;
  if (!usuario_id || !motivo_consulta || !nivel_urgencia) {
    return res.status(400).json({ message: 'Faltan datos obligatorios.' });
  }
  try {
    // Estado automático: siempre 'en_espera' para nuevos ingresos
    const estado = 'en_espera';
    
    console.log('🏥 Registrando ingreso con estado automático:', { usuario_id, motivo_consulta, nivel_urgencia, medico_id, estado });
    
    const result = await pool.query(
      `INSERT INTO ingresos_guardia (usuario_id, motivo_consulta, nivel_urgencia, signos_vitales, diagnostico_inicial, medico_id, estado, fecha_alta)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [usuario_id, motivo_consulta, nivel_urgencia, signos_vitales, diagnostico_inicial, medico_id, estado, fecha_alta]
    );
    
    console.log('✅ Ingreso registrado exitosamente:', result.rows[0]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('💥 Error al registrar ingreso:', error);
    res.status(500).json({ message: error.message });
  }
});

// GET /api/ingresos-guardia - Listar todos los ingresos de guardia o por paciente
router.get('/', async (req, res) => {
  const { usuario_id } = req.query;
  try {
    let query = `
      SELECT ig.*, u.nombre_completo, u.dni, mg.nombre AS medico_nombre, mg.especialidad AS medico_especialidad
      FROM ingresos_guardia ig
      JOIN usuarios u ON ig.usuario_id = u.id
      LEFT JOIN medicos_guardia mg ON ig.medico_id = mg.id
    `;
    const params = [];
    if (usuario_id) {
      query += ' WHERE ig.usuario_id = $1';
      params.push(usuario_id);
    }
    query += ' ORDER BY ig.fecha_ingreso DESC';
    const result = await pool.query(query, params);
    
    console.log('🔍 GET /api/ingresos-guardia - Resultados:', result.rows);
    
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/ingresos-guardia/:id - Actualizar el estado o finalizado de un ingreso
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { estado, finalizado } = req.body;
  
  console.log('🔄 PUT /api/ingresos-guardia/:id', { id, estado, finalizado });
  
  if (estado === undefined && finalizado === undefined) {
    console.log('❌ Faltan campos para actualizar');
    return res.status(400).json({ message: 'Falta el estado o finalizado' });
  }
  
  try {
    let query = 'UPDATE ingresos_guardia SET ';
    const fields = [];
    const values = [];
    let idx = 1;
    
    if (estado !== undefined) {
      fields.push(`estado = $${idx++}`);
      values.push(estado);
      console.log('📝 Actualizando estado a:', estado);
    }
    
    if (finalizado !== undefined) {
      fields.push(`finalizado = $${idx++}`);
      values.push(finalizado);
      console.log('📝 Actualizando finalizado a:', finalizado);
    }
    
    fields.push(`updated_at = NOW()`);
    query += fields.join(', ') + ' WHERE id = $' + idx + ' RETURNING *';
    values.push(id);
    
    console.log('🔍 Query SQL:', query);
    console.log('📊 Valores:', values);
    
    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      console.log('❌ Ingreso no encontrado');
      return res.status(404).json({ message: 'Ingreso no encontrado' });
    }
    
    console.log('✅ Estado actualizado correctamente:', result.rows[0]);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('💥 Error al actualizar ingreso:', error);
    res.status(500).json({ message: error.message });
  }
});

// GET /api/medicos-guardia - Listar todos los médicos de guardia
router.get('/medicos-guardia', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, nombre, especialidad,matricula FROM medicos_guardia'
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/ingresos-guardia/medicos-guardia - Crear médico de guardia
router.post('/medicos-guardia', async (req, res) => {
  const { nombre, especialidad, matricula, fecha_guardia } = req.body;
  if (!nombre || !especialidad) {
    return res.status(400).json({ message: 'Nombre y especialidad son obligatorios.' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO medicos_guardia (nombre, especialidad, matricula, fecha_guardia) VALUES ($1, $2, $3, $4) RETURNING *',
      [nombre, especialidad, matricula || null, fecha_guardia || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/ingresos-guardia/medicos-guardia/:id - Editar médico de guardia
router.put('/medicos-guardia/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, especialidad, matricula, fecha_guardia } = req.body;
  if (!nombre || !especialidad) {
    return res.status(400).json({ message: 'Nombre y especialidad son obligatorios.' });
  }
  try {
    const result = await pool.query(
      'UPDATE medicos_guardia SET nombre = $1, especialidad = $2, matricula = $3, fecha_guardia = $4 WHERE id = $5 RETURNING *',
      [nombre, especialidad, matricula || null, fecha_guardia || null, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Médico no encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/ingresos-guardia/medicos-guardia/:id - Eliminar médico de guardia
router.delete('/medicos-guardia/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM medicos_guardia WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Médico no encontrado' });
    res.json({ message: 'Médico eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
