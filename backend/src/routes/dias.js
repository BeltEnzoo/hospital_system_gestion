const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
  const { profesional } = req.query;
  try {
    const result = await pool.query(
      'SELECT * FROM dias_atencion WHERE profesional_id = $1',
      [profesional]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router; 