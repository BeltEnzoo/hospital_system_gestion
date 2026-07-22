const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { getObitos } = require('../controllers/obitosController');

// Middleware para autenticar JWT y verificar rol 'estadistica'
function estadisticasAuthMiddleware(req, res, next) {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(401).json({ message: 'Token requerido' });
    
    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Token inválido' });
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
        req.user = decoded;
        
        // Verificar si el rol es 'estadistica' o 'sistemas'
        const rolesAutorizados = ['estadistica', 'sistemas'];
        if (!rolesAutorizados.includes(req.user.rol)) {
            return res.status(403).json({ 
                message: 'Acceso no autorizado. Solo el rol estadistica puede acceder a esta funcionalidad.' 
            });
        }
        
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Token inválido' });
    }
}

// Aplicar middleware de autenticación a todas las rutas
router.use(estadisticasAuthMiddleware);

// GET /api/estadisticas/obitos - Obtener todos los óbitos con filtros
router.get('/obitos', getObitos);

module.exports = router;


