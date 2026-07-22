const express = require('express');
const router = express.Router();
const {
    getCamasDisponibles,
    getMedicosUti,
    crearIngreso,
    getPacientesActivos,
    getEstadoCamas,
    liberarCama,
    asignarCama,
    actualizarEquipamiento,
    getIndicacionesMedicas,
    crearIndicacion,
    getHistorialIndicacionesPaciente,
    editarIndicacion,
    activarIndicacion,
    marcarIndicacionCompletada
} = require('../controllers/ingresoUtiController');

// Middleware de autenticación (asumiendo que existe)
const authenticateToken = require('../middleware/auth');

// Aplicar middleware de autenticación a todas las rutas
router.use(authenticateToken);

// GET /api/ingreso-uti/camas-disponibles - Obtener camas UTI disponibles
router.get('/camas-disponibles', getCamasDisponibles);

// GET /api/ingreso-uti/medicos-uti - Obtener médicos UTI disponibles
router.get('/medicos-uti', getMedicosUti);

// POST /api/ingreso-uti/crear - Crear nuevo ingreso a UTI
router.post('/crear', crearIngreso);

// GET /api/ingreso-uti/pacientes-activos - Obtener pacientes activos en UTI
router.get('/pacientes-activos', getPacientesActivos);

// GET /api/ingreso-uti/estado-camas - Obtener estado completo de todas las camas UTI
router.get('/estado-camas', getEstadoCamas);

// POST /api/ingreso-uti/liberar-cama - Liberar cama UTI
router.post('/liberar-cama', liberarCama);

// POST /api/ingreso-uti/asignar-cama - Asignar paciente a cama UTI
router.post('/asignar-cama', asignarCama);

// PUT /api/ingreso-uti/actualizar-equipamiento - Actualizar equipamiento de cama
router.put('/actualizar-equipamiento', actualizarEquipamiento);

// GET /api/ingreso-uti/indicaciones-medicas - Obtener indicaciones médicas de UTI
router.get('/indicaciones-medicas', getIndicacionesMedicas);

// POST /api/ingreso-uti/crear-indicacion - Crear nueva indicación médica
router.post('/crear-indicacion', crearIndicacion);

// GET /api/ingreso-uti/historial-indicaciones/:ingresoId - Obtener historial de indicaciones de un paciente
router.get('/historial-indicaciones/:ingresoId', getHistorialIndicacionesPaciente);

// PUT /api/ingreso-uti/indicaciones/:indicacionId/editar - Editar indicación médica
router.put('/indicaciones/:indicacionId/editar', editarIndicacion);

// PUT /api/ingreso-uti/indicaciones/:indicacionId/activar - Activar indicación médica
router.put('/indicaciones/:indicacionId/activar', activarIndicacion);

// PUT /api/ingreso-uti/indicaciones/:indicacionId/completar - Marcar indicación como completada
router.put('/indicaciones/:indicacionId/completar', marcarIndicacionCompletada);

module.exports = router;
