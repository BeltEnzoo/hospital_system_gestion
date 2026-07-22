const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM especialidades');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/especialidades - Agregar una nueva especialidad
router.post('/', async (req, res) => {
  const { nombre } = req.body;
  if (!nombre) {
    return res.status(400).json({ message: 'El nombre es requerido.' });
  }
  try {
    const result = await pool.query('INSERT INTO especialidades (nombre) VALUES ($1) RETURNING *', [nombre]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/especialidades/:id - Editar una especialidad
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre } = req.body;
  if (!nombre) {
    return res.status(400).json({ message: 'El nombre es requerido.' });
  }
  try {
    const result = await pool.query('UPDATE especialidades SET nombre = $1 WHERE id = $2 RETURNING *', [nombre, id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Especialidad no encontrada.' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/especialidades/:id - Eliminar una especialidad
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // Validar que no haya profesionales asociados a esta especialidad
    const check = await pool.query('SELECT 1 FROM profesionales WHERE especialidad_id = $1 LIMIT 1', [id]);
    if (check.rows.length > 0) {
      return res.status(400).json({ message: 'No se puede eliminar la especialidad porque hay profesionales asociados.' });
    }
    const result = await pool.query('DELETE FROM especialidades WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Especialidad no encontrada.' });
    }
    res.json({ success: true, message: 'Especialidad eliminada correctamente.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router; 