const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {
    asignarModo,
    desasignarModo,
    getProfesionalesConModos
} = require('../controllers/sistemasModosController');

// Middleware para autenticar JWT y verificar rol 'sistemas'
function sistemasAuthMiddleware(req, res, next) {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(401).json({ message: 'Token requerido' });
    
    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Token inválido' });
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
        req.user = decoded;
        
        // Verificar que sea rol sistemas
        if (req.user.rol !== 'sistemas') {
            return res.status(403).json({ 
                message: 'Acceso no autorizado. Solo el rol sistemas puede gestionar modos de profesionales.' 
            });
        }
        
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Token inválido' });
    }
}

// Aplicar middleware de autenticación a todas las rutas
router.use(sistemasAuthMiddleware);

// ==================== RUTAS GESTIÓN DE MODOS ====================

// GET /api/sistemas/profesionales-con-modos - Obtener profesionales con sus modos
router.get('/profesionales-con-modos', getProfesionalesConModos);

// POST /api/sistemas/profesional/asignar-modo - Asignar modo a un profesional
router.post('/profesional/asignar-modo', asignarModo);

// DELETE /api/sistemas/profesional/desasignar-modo - Desasignar modo de un profesional
router.delete('/profesional/desasignar-modo', desasignarModo);

module.exports = router;

