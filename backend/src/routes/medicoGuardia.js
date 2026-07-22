const express = require('express');
const router = express.Router();
const medicoGuardiaController = require('../controllers/medicoGuardiaController');
const authenticateToken = require('../middleware/auth');

// Middleware para verificar que el usuario sea médico de guardia
const medicoGuardiaAuthMiddleware = (req, res, next) => {
  console.log('🔍 Debug middleware - req.user completo:', JSON.stringify(req.user, null, 2));
  console.log('🔍 Debug middleware - req.user.id:', req.user?.id);
  console.log('🔍 Debug middleware - req.user.rol:', req.user?.rol);
  
  // Primero verificar el token
  authenticateToken(req, res, (err) => {
    if (err) {
      console.log('❌ Error en authenticateToken:', err);
      return; // authenticateToken ya envió la respuesta de error
    }
    
    console.log('🔍 Debug middleware - Después de authenticateToken - req.user:', JSON.stringify(req.user, null, 2));
    
    // Verificar rol - el token tiene 'id' no 'usuario_interno_id'
    if (req.user && req.user.rol === 'medico_guardia') {
      console.log('✅ Usuario autenticado como médico de guardia');
      // Agregar usuario_interno_id para compatibilidad con el controlador
      req.user.usuario_interno_id = req.user.id;
      next();
    } else {
      console.log('❌ Error: Usuario no es médico de guardia. Rol:', req.user?.rol);
      res.status(403).json({ message: 'Acceso denegado. Solo médicos de guardia pueden acceder.' });
    }
  });
};

// Aplicar middleware a todas las rutas
router.use(medicoGuardiaAuthMiddleware);

// Ruta para obtener estadísticas del dashboard
router.get('/estadisticas', medicoGuardiaController.getEstadisticas);

// Ruta para obtener lista de pacientes en guardia
router.get('/pacientes', medicoGuardiaController.getPacientes);

// Ruta para obtener datos de un paciente específico
router.get('/paciente/:ingresoId', medicoGuardiaController.getPaciente);

// Ruta para obtener signos vitales de un paciente específico
router.get('/signos-vitales/:ingresoId', medicoGuardiaController.getSignosVitales);

// Ruta para registrar indicación de inyectable
router.post('/inyectables/:ingresoId', medicoGuardiaController.registrarInyectable);

// Ruta para obtener inyectables indicados para un paciente
router.get('/inyectables/:ingresoId', medicoGuardiaController.getInyectables);

module.exports = router; 