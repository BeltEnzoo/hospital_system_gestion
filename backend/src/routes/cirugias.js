const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/cirugias - Listar cirugías (con filtros opcionales)
router.get('/', async (req, res) => {
  try {
    const { fecha, estado, paciente_id, quirofano } = req.query;
    let query = `SELECT c.*, 
      p1.nombre AS cirujano_nombre, 
      p2.nombre AS anestesista_nombre,
      u.nombre_completo AS paciente_nombre
      FROM cirugias c
      LEFT JOIN profesionales p1 ON c.cirujano_id = p1.id
      LEFT JOIN profesionales p2 ON c.anestesista_id = p2.id
      LEFT JOIN usuarios u ON c.paciente_id = u.id
      WHERE 1=1`;
    const params = [];

    if (fecha) {
      params.push(fecha);
      query += ` AND c.fecha_programada = $${params.length}`;
    }
    if (estado) {
      params.push(estado);
      query += ` AND c.estado = $${params.length}`;
    }
    if (paciente_id) {
      params.push(paciente_id);
      query += ` AND c.paciente_id = $${params.length}`;
    }
    if (quirofano) {
      params.push(quirofano);
      query += ` AND c.quirofano = $${params.length}`;
    }

    query += ' ORDER BY c.fecha_programada, c.hora_programada';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/cirugias - Programar nueva cirugía
router.post('/', async (req, res) => {
  try {
    const {
      paciente_id, fecha_programada, hora_programada, quirofano,
      especialidad, procedimiento, observaciones,
      diagnostico_preop, cirujano_id, anestesista_id
    } = req.body;

    const result = await pool.query(
      `INSERT INTO cirugias
      (paciente_id, fecha_programada, hora_programada, quirofano, especialidad, procedimiento, equipo, observaciones, diagnostico_preop, cirujano_id, anestesista_id)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING *`,
      [
        paciente_id,
        fecha_programada,
        hora_programada,
        quirofano,
        especialidad,
        procedimiento,
        null, // equipo: lo dejamos null
        observaciones,
        diagnostico_preop,
        cirujano_id,
        anestesista_id
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/cirugias/:id - Actualizar una cirugía existente
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      paciente_id,
      fecha_programada,
      hora_programada,
      quirofano,
      especialidad,
      procedimiento,
      observaciones,
      diagnostico_preop,
      estado
    } = req.body;

    const result = await pool.query(
      `UPDATE cirugias
       SET paciente_id = $1,
           fecha_programada = $2,
           hora_programada = $3,
           quirofano = $4,
           especialidad = $5,
           procedimiento = $6,
           observaciones = $7,
           diagnostico_preop = $8,
           estado = $9
       WHERE id = $10
       RETURNING *`,
      [
        paciente_id,
        fecha_programada,
        hora_programada,
        quirofano,
        especialidad,
        procedimiento,
        observaciones,
        diagnostico_preop,
        estado,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Cirugía no encontrada' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/cirugias/:id/informe - Actualizar solo el informe quirúrgico
router.put('/:id/informe', async (req, res) => {
  try {
    const { id } = req.params;
    const { informe_quirurgico } = req.body;
    const result = await pool.query(
      `UPDATE cirugias SET informe_quirurgico = $1 WHERE id = $2 RETURNING *`,
      [informe_quirurgico, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Cirugía no encontrada' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 