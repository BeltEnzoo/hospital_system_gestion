const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
    getMedicosUti,
    crearMedicoUti,
    actualizarMedicoUti,
    eliminarMedicoUti
} = require('../controllers/medicosUtiController');

// Middleware para verificar que sea rol sistemas
const sistemasAuthMiddleware = (req, res, next) => {
    if (req.user.rol !== 'sistemas') {
        return res.status(403).json({
            success: false,
            message: 'Solo el rol sistemas puede acceder a esta funcionalidad'
        });
    }
    next();
};

// Aplicar middleware de autenticación y autorización a todas las rutas
router.use(authenticateToken, sistemasAuthMiddleware);

// GET /api/medicos-uti - Obtener todos los médicos UTI
router.get('/', getMedicosUti);

// POST /api/medicos-uti - Crear nuevo médico UTI
router.post('/', crearMedicoUti);

// PUT /api/medicos-uti/:id - Actualizar médico UTI
router.put('/:id', actualizarMedicoUti);

// DELETE /api/medicos-uti/:id - Eliminar médico UTI
router.delete('/:id', eliminarMedicoUti);

module.exports = router;
