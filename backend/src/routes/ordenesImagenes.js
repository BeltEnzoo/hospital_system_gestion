const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { 
  getOrdenes, 
  getOrdenesPorPaciente, 
  crearOrden, 
  actualizarOrden, 
  cancelarOrden, 
  getEstadisticas,
  getListadoCompleto,
  getContadoresModalidad,
  asignarTurnoDesdeOrden,
  marcarUrgenciaInmediata,
  getMisOrdenes,
} = require('../controllers/ordenesImagenesController');

// Middleware para autenticar JWT y verificar rol 'medico'
function medicoAuthMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'Token requerido' });
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Token inválido' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
    req.user = decoded;
    // Verificar si el rol es 'medico', 'medico_guardia' o 'medico_terapia' (UTI)
    if (!['medico', 'medico/a', 'médico', 'médico/a', 'medico_guardia', 'medico_terapia'].includes(req.user.rol)) {
      return res.status(403).json({ message: 'Acceso no autorizado para este rol.' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido' });
  }
}

// Middleware para autenticar JWT y verificar rol 'imagenes'
function imagenesAuthMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'Token requerido' });
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Token inválido' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
    req.user = decoded;
    // Verificar si el rol es 'imagenes'
    if (req.user.rol !== 'imagenes') {
      return res.status(403).json({ message: 'Acceso no autorizado para este rol.' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido' });
  }
}

// Rutas para médicos (crear órdenes y ver órdenes de sus pacientes)
router.use('/medico', medicoAuthMiddleware);

// GET /api/ordenes-imagenes/medico/paciente/:pacienteId - Obtener órdenes de un paciente específico (para médicos)
router.get('/medico/paciente/:pacienteId', getOrdenesPorPaciente);

// POST /api/ordenes-imagenes/medico - Crear una nueva orden de imágenes (para médicos)
router.post('/medico', crearOrden);

// GET /api/ordenes-imagenes/medico/mis-ordenes - Solicitudes del médico logueado
router.get('/medico/mis-ordenes', getMisOrdenes);

// Rutas para personal de imágenes (gestionar todas las órdenes)
router.use('/imagenes', imagenesAuthMiddleware);

// GET /api/ordenes-imagenes/imagenes/contadores - Pendientes por modalidad (badges)
router.get('/imagenes/contadores', getContadoresModalidad);

// GET /api/ordenes-imagenes/imagenes/estadisticas - Obtener estadísticas de órdenes
router.get('/imagenes/estadisticas', getEstadisticas);

// GET /api/ordenes-imagenes/imagenes/listado - Órdenes digitales + turnos recepción por modalidad
router.get('/imagenes/listado', getListadoCompleto);

// GET /api/ordenes-imagenes/imagenes - Obtener todas las órdenes de imágenes (para personal de imágenes)
router.get('/imagenes', getOrdenes);

// POST — Programar turno desde solicitud médica (recepción imágenes)
router.post('/imagenes/:id/asignar-turno', asignarTurnoDesdeOrden);
router.post('/imagenes/:id/urgencia-inmediata', marcarUrgenciaInmediata);

// PUT /api/ordenes-imagenes/imagenes/:id - Actualizar una orden de imágenes
router.put('/imagenes/:id', actualizarOrden);

// DELETE /api/ordenes-imagenes/imagenes/:id - Cancelar una orden de imágenes
router.delete('/imagenes/:id', cancelarOrden);

module.exports = router; 