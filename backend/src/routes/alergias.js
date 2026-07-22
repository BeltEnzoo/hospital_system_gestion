const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/alergias?paciente_id=3
router.get('/', async (req, res) => {
  const { paciente_id } = req.query;
  if (!paciente_id) return res.status(400).json({ message: 'Falta paciente_id' });
  try {
    const result = await pool.query(
      `SELECT a.*, u.nombre_completo AS cargado_por
       FROM alergias_paciente a
       LEFT JOIN usuarios_internos u ON a.usuario_interno_id = u.id
       WHERE a.paciente_id = $1
       ORDER BY a.fecha_registro DESC`,
      [paciente_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/alergias
router.post('/', async (req, res) => {
  const { paciente_id, descripcion, usuario_interno_id } = req.body;
  if (!paciente_id || !descripcion || !usuario_interno_id) {
    return res.status(400).json({ message: 'Faltan datos obligatorios' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO alergias_paciente (paciente_id, descripcion, usuario_interno_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [paciente_id, descripcion, usuario_interno_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 