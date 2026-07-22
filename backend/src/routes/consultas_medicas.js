const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/consultas-medicas?paciente_id=3
router.get('/', async (req, res) => {
  const { paciente_id } = req.query;
  if (!paciente_id) return res.status(400).json({ message: 'Falta paciente_id' });
  try {
    const result = await pool.query(
      `SELECT c.*, p.nombre AS profesional_nombre, e.nombre AS especialidad_nombre,
              caps.nombre AS caps_nombre, caps.direccion AS caps_direccion
       FROM consultas_medicas c
       JOIN profesionales p ON c.profesional_id = p.id
       JOIN especialidades e ON c.especialidad_id = e.id
       LEFT JOIN caps ON c.caps_id = caps.id
       WHERE c.paciente_id = $1
       ORDER BY c.fecha DESC`,
      [paciente_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/consultas-medicas
router.post('/', async (req, res) => {
  const { paciente_id, profesional_id, especialidad_id, motivo_consulta, diagnostico, indicaciones, caps_id } = req.body;
  if (!paciente_id || !profesional_id || !especialidad_id || !motivo_consulta) {
    return res.status(400).json({ message: 'Faltan datos obligatorios' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO consultas_medicas
        (paciente_id, profesional_id, especialidad_id, motivo_consulta, diagnostico, indicaciones, caps_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [paciente_id, profesional_id, especialidad_id, motivo_consulta, diagnostico, indicaciones, caps_id || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 