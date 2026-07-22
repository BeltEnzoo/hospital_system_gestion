const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {
  getEstadisticas,
  getPacientesPendientes,
  registrarSignosVitales,
  getSignosVitales,
  getInyectablesPendientes,
  aplicarInyectable,
  getHistorialInyectables
} = require('../controllers/enfermeriaGuardiaController');

// Middleware para autenticar JWT y verificar rol 'enfermeria_guardia'
function enfermeriaGuardiaAuthMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({ message: 'Token requerido' });
  }
  
  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Token inválido' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
    req.user = decoded;
    
    // Verificar si el rol es 'enfermeria_guardia' o 'estadistica' (para estadísticas)
    const rolesAutorizados = ['enfermeria_guardia', 'estadistica'];
    if (!rolesAutorizados.includes(req.user.rol)) {
      return res.status(403).json({ message: 'Acceso no autorizado para este rol.' });
    }
    
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido' });
  }
}

// Aplicar middleware de autenticación a todas las rutas
router.use(enfermeriaGuardiaAuthMiddleware);

// GET /api/enfermeria-guardia/estadisticas - Obtener estadísticas del dashboard
router.get('/estadisticas', getEstadisticas);

// GET /api/enfermeria-guardia/pacientes-pendientes - Obtener pacientes pendientes de signos vitales
router.get('/pacientes-pendientes', getPacientesPendientes);

// POST /api/enfermeria-guardia/signos-vitales - Registrar signos vitales
router.post('/signos-vitales', registrarSignosVitales);

// GET /api/enfermeria-guardia/signos-vitales/:ingresoId - Obtener signos vitales de un ingreso específico
router.get('/signos-vitales/:ingresoId', getSignosVitales);

// GET /api/enfermeria-guardia/inyectables-pendientes - Obtener inyectables pendientes
router.get('/inyectables-pendientes', getInyectablesPendientes);

// PUT /api/enfermeria-guardia/inyectables/:id/aplicar - Marcar inyectable como aplicado
router.put('/inyectables/:id/aplicar', aplicarInyectable);

// GET /api/enfermeria-guardia/historial-inyectables - Obtener historial completo de inyectables
router.get('/historial-inyectables', getHistorialInyectables);

module.exports = router; 