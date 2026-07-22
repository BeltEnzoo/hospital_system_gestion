const express = require('express');
const router = express.Router();
const {
  buscarPaciente,
  obtenerHistorialVacunas,
  aplicarVacuna,
  obtenerEstadisticas,
  obtenerStock,
  registrarEntradaStock,
  registrarSalidaStock,
  obtenerProximasDosis,
  obtenerConfiguracionRecordatorios,
  guardarConfiguracionRecordatorios,
  enviarRecordatorio
} = require('../controllers/vacunacionController');

// Middleware para autenticar JWT y verificar rol 'vacunacion'
function vacunacionAuthMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'Token requerido' });
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Token inválido' });
  try {
    const decoded = require('jsonwebtoken').verify(token, process.env.JWT_SECRET || 'secreto');
    req.user = decoded;
    // Verificar si el rol es 'vacunacion' o 'estadistica'
    const rolesAutorizados = ['vacunacion', 'estadistica'];
    if (!rolesAutorizados.includes(req.user.rol)) {
      return res.status(403).json({ message: 'Acceso no autorizado para este rol.' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido' });
  }
}

// Aplicar middleware de autenticación a todas las rutas
router.use(vacunacionAuthMiddleware);

// GET /api/vacunacion/buscar-paciente - Buscar paciente por DNI o nombre
router.get('/buscar-paciente', buscarPaciente);

// GET /api/vacunacion/historial/:pacienteId - Obtener historial de vacunas de un paciente
router.get('/historial/:pacienteId', obtenerHistorialVacunas);

// POST /api/vacunacion/aplicar-vacuna - Aplicar nueva vacuna
router.post('/aplicar-vacuna', aplicarVacuna);

// GET /api/vacunacion/estadisticas - Obtener estadísticas del dashboard
router.get('/estadisticas', obtenerEstadisticas);

// GET /api/vacunacion/stock - Obtener stock de vacunas
router.get('/stock', obtenerStock);

// POST /api/vacunacion/stock/entrada - Registrar entrada de stock
router.post('/stock/entrada', registrarEntradaStock);

// POST /api/vacunacion/stock/salida - Registrar salida de stock
router.post('/stock/salida', registrarSalidaStock);

// GET /api/vacunacion/proximas-dosis - Obtener próximas dosis programadas
router.get('/proximas-dosis', obtenerProximasDosis);

// GET /api/vacunacion/configuracion-recordatorios - Obtener configuración de recordatorios
router.get('/configuracion-recordatorios', obtenerConfiguracionRecordatorios);

// POST /api/vacunacion/configuracion-recordatorios - Guardar configuración de recordatorios
router.post('/configuracion-recordatorios', guardarConfiguracionRecordatorios);

// POST /api/vacunacion/enviar-recordatorio - Enviar recordatorio manual
router.post('/enviar-recordatorio', enviarRecordatorio);

module.exports = router; 