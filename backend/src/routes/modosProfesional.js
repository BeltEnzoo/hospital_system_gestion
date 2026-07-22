const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {
    getModosDisponibles,
    iniciarSesionModo,
    getSesionActual,
    cerrarSesion,
    getHistorialSesiones
} = require('../controllers/modosProfesionalController');

// Middleware para autenticar JWT y verificar que sea un profesional
function profesionalAuthMiddleware(req, res, next) {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(401).json({ message: 'Token requerido' });
    
    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Token inválido' });
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
        req.user = decoded;
        
        // Verificar que sea un profesional médico
        const rolesProfesionales = [
            'medico', 'medico/a', 'médico', 'médico/a',
            'medico_guardia', 'medico_terapia', 'enfermeria_uti',
            'internacion', // enfermería / internación — también usa selección de modo
        ];
        
        if (!rolesProfesionales.includes(req.user.rol)) {
            return res.status(403).json({ 
                message: 'Acceso no autorizado. Solo profesionales médicos pueden usar esta funcionalidad.' 
            });
        }
        
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Token inválido' });
    }
}

// Aplicar middleware de autenticación a todas las rutas
router.use(profesionalAuthMiddleware);

// ==================== RUTAS MODOS ====================

// GET /api/profesional/modos - Obtener modos disponibles para el profesional
router.get('/modos', getModosDisponibles);

// GET /api/profesional/sesion/actual - Obtener sesión actual
router.get('/sesion/actual', getSesionActual);

// POST /api/profesional/sesion/iniciar - Iniciar sesión en un modo específico
router.post('/sesion/iniciar', iniciarSesionModo);

// POST /api/profesional/sesion/cerrar - Cerrar sesión actual
router.post('/sesion/cerrar', cerrarSesion);

// GET /api/profesional/historial-sesiones - Obtener historial de sesiones
router.get('/historial-sesiones', getHistorialSesiones);

module.exports = router;

