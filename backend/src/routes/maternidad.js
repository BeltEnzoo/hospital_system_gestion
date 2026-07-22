const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

// Controladores
const {
    getCamas,
    getCamasDisponibles,
    crearCama,
    actualizarCama,
    eliminarCama
} = require('../controllers/camasMaternidadController');

const {
    getPartos,
    getPartosActivos,
    getPartoById,
    crearParto,
    actualizarParto
} = require('../controllers/partosController');

const {
    getRecienNacidos,
    getRecienNacidosActivos,
    getRecienNacidoById,
    crearRecienNacido,
    actualizarRecienNacido
} = require('../controllers/recienNacidosController');

const {
    getAltas,
    getAltaById,
    crearAlta
} = require('../controllers/altasMaternidadController');

const {
    getInternaciones,
    getInternacionesActivas,
    getInternacionById,
    crearInternacion,
    actualizarInternacion,
    darAlta,
    eliminarInternacion
} = require('../controllers/internacionesPediatricasController');

// Middleware para autenticar JWT
function authMiddleware(req, res, next) {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(401).json({ message: 'Token requerido' });
    
    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Token inválido' });
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
        req.user = decoded;
        
        // Permitir acceso a roles relacionados con maternidad
        const rolesAutorizados = [
            'sistemas',
            'medico',
            'medico/a',
            'médico',
            'médico/a',
            'medico_guardia',
            'enfermeria',
            'enfermeria_guardia',
            'maternidad',
            'internacion',
            'estadistica' // Agregado para permitir acceso a estadísticas
        ];
        
        if (!rolesAutorizados.includes(req.user.rol)) {
            return res.status(403).json({ 
                message: 'Acceso no autorizado. Rol no autorizado para acceder a esta funcionalidad.' 
            });
        }
        
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Token inválido' });
    }
}

// Aplicar middleware de autenticación a todas las rutas
router.use(authMiddleware);

// ==================== RUTAS CAMAS MATERNIDAD ====================

// GET /api/maternidad/camas - Obtener todas las camas
router.get('/camas', getCamas);

// GET /api/maternidad/camas/disponibles - Obtener camas disponibles
router.get('/camas/disponibles', getCamasDisponibles);

// POST /api/maternidad/camas - Crear nueva cama
router.post('/camas', crearCama);

// PUT /api/maternidad/camas/:id - Actualizar cama
router.put('/camas/:id', actualizarCama);

// DELETE /api/maternidad/camas/:id - Eliminar cama
router.delete('/camas/:id', eliminarCama);

// ==================== RUTAS PARTOS ====================

// GET /api/maternidad/partos - Obtener todos los partos (con filtros opcionales)
router.get('/partos', getPartos);

// GET /api/maternidad/partos/activos - Obtener solo partos activos
router.get('/partos/activos', getPartosActivos);

// GET /api/maternidad/partos/:id - Obtener un parto específico con detalles
router.get('/partos/:id', getPartoById);

// POST /api/maternidad/partos - Crear nuevo parto
router.post('/partos', crearParto);

// PUT /api/maternidad/partos/:id - Actualizar parto
router.put('/partos/:id', actualizarParto);

// ==================== RUTAS RECIÉN NACIDOS ====================

// GET /api/maternidad/recien-nacidos - Obtener todos los recién nacidos (con filtros opcionales)
router.get('/recien-nacidos', getRecienNacidos);

// GET /api/maternidad/recien-nacidos/activos - Obtener solo recién nacidos activos
router.get('/recien-nacidos/activos', getRecienNacidosActivos);

// GET /api/maternidad/recien-nacidos/:id - Obtener un recién nacido específico
router.get('/recien-nacidos/:id', getRecienNacidoById);

// POST /api/maternidad/recien-nacidos - Crear nuevo recién nacido
router.post('/recien-nacidos', crearRecienNacido);

// PUT /api/maternidad/recien-nacidos/:id - Actualizar recién nacido
router.put('/recien-nacidos/:id', actualizarRecienNacido);

// ==================== RUTAS ALTAS ====================

// GET /api/maternidad/altas - Obtener todas las altas (con filtros opcionales)
router.get('/altas', getAltas);

// GET /api/maternidad/altas/:id - Obtener una alta específica
router.get('/altas/:id', getAltaById);

// POST /api/maternidad/altas - Registrar nueva alta
router.post('/altas', crearAlta);

// ==================== RUTAS INTERNACIONES PEDIÁTRICAS ====================

// GET /api/maternidad/internaciones-pediatricas - Obtener todas las internaciones
router.get('/internaciones-pediatricas', getInternaciones);

// GET /api/maternidad/internaciones-pediatricas/activas - Obtener internaciones activas
router.get('/internaciones-pediatricas/activas', getInternacionesActivas);

// GET /api/maternidad/internaciones-pediatricas/:id - Obtener una internación por ID
router.get('/internaciones-pediatricas/:id', getInternacionById);

// POST /api/maternidad/internaciones-pediatricas - Crear nueva internación
router.post('/internaciones-pediatricas', crearInternacion);

// PUT /api/maternidad/internaciones-pediatricas/:id - Actualizar internación
router.put('/internaciones-pediatricas/:id', actualizarInternacion);

// POST /api/maternidad/internaciones-pediatricas/:id/dar-alta - Dar alta a una internación
router.post('/internaciones-pediatricas/:id/dar-alta', darAlta);

// DELETE /api/maternidad/internaciones-pediatricas/:id - Eliminar internación
router.delete('/internaciones-pediatricas/:id', eliminarInternacion);

module.exports = router;

