const express = require('express');
const router = express.Router();
const {
    getAllInternaciones,
    getInternacionById,
    createInternacion,
    updateInternacion,
    getEvoluciones,
    addEvolucion
} = require('../controllers/internacionController');

// Middleware de autenticación (opcional, pero recomendado)
// const authMiddleware = require('../middleware/auth');
// router.use(authMiddleware);

// Rutas para Internaciones
router.get('/', getAllInternaciones);
router.post('/', createInternacion);
router.get('/:id', getInternacionById);
router.put('/:id', updateInternacion);

// Rutas para Evoluciones de una internación
router.get('/:id/evoluciones', getEvoluciones);
router.post('/:id/evoluciones', addEvolucion);

module.exports = router; 