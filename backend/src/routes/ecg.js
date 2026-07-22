const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const pool = require('../config/db');

// Ruta base configurable para almacenamiento de ECGs
const ECG_STORAGE_PATH = process.env.ECG_STORAGE_PATH || path.join(__dirname, '../../ecg');

// Configuración de multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const pacienteId = req.body.paciente_id;
    const dir = path.join(ECG_STORAGE_PATH, `paciente_${pacienteId}`);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const fecha = new Date().toISOString().slice(0,10);
    cb(null, `ecg_${fecha}_${Date.now()}${ext}`);
  }
});
const upload = multer({ storage });

// POST /api/ecg - Subir un ECG
router.post('/', upload.single('archivo'), async (req, res) => {
  const { paciente_id, fecha, observaciones, usuario_interno_id, caps_id } = req.body;
  const archivo = req.file ? req.file.filename : null;
  if (!paciente_id || !fecha || !archivo || !usuario_interno_id) {
    return res.status(400).json({ message: 'Faltan datos obligatorios.' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO ecg_paciente (paciente_id, fecha, archivo, observaciones, usuario_interno_id, caps_id)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [paciente_id, fecha, archivo, observaciones, usuario_interno_id, caps_id || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/ecg?paciente_id=... - Listar ECG de un paciente
router.get('/', async (req, res) => {
  const { paciente_id } = req.query;
  if (!paciente_id) return res.status(400).json({ message: 'Falta paciente_id' });
  
  console.log('🔍 GET /api/ecg - paciente_id:', paciente_id);
  
  try {
    // Primero, vamos a ver qué hay en ecg_paciente
    const ecgResult = await pool.query(
      `SELECT * FROM ecg_paciente WHERE paciente_id = $1`,
      [paciente_id]
    );
    console.log('📋 ECGs encontrados:', ecgResult.rows);
    
         // Ahora probamos el JOIN con la tabla correcta
     const result = await pool.query(
       `SELECT 
         ep.*,
         ui.nombre_completo as profesional_nombre,
         ui.usuario as profesional_usuario,
         caps.nombre as caps_nombre,
         caps.direccion as caps_direccion
        FROM ecg_paciente ep
        LEFT JOIN usuarios_internos ui ON ep.usuario_interno_id = ui.id
        LEFT JOIN caps ON ep.caps_id = caps.id
        WHERE ep.paciente_id = $1 
        ORDER BY ep.fecha DESC, ep.id DESC`,
       [paciente_id]
     );
    
    console.log('🔗 Resultado del JOIN:', result.rows);
    res.json(result.rows);
  } catch (error) {
    console.error('❌ Error en GET /api/ecg:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 