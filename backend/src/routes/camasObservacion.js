const express = require('express');
const router = express.Router();
const {
    getCamas,
    asignarCama,
    finalizarObservacion,
    getPacientesObservacion,
    getPacientesParaObservacion
} = require('../controllers/camasObservacionController');

// Middleware de autenticación (solo adm_guardia y medico_guardia)
const authenticateToken = require('../middleware/auth');

// GET /api/camas-observacion - Ver estado de las 5 camas
router.get('/', authenticateToken, getCamas);

// POST /api/camas-observacion/asignar - Asignar paciente a cama
router.post('/asignar', authenticateToken, asignarCama);

// PUT /api/camas-observacion/finalizar - Finalizar observación
router.put('/finalizar', authenticateToken, finalizarObservacion);

// GET /api/camas-observacion/pacientes - Ver pacientes en observación
router.get('/pacientes', authenticateToken, getPacientesObservacion);

// GET /api/camas-observacion/pacientes-para-asignar - Ver pacientes listos para observación
router.get('/pacientes-para-asignar', authenticateToken, getPacientesParaObservacion);

module.exports = router;
