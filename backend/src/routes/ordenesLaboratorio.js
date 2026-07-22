const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {
  getOrdenes,
  getOrdenesPorPaciente,
  crearOrden,
  actualizarOrden,
  cancelarOrden,
  getEstadisticas
} = require('../controllers/ordenesLaboratorioController');

// Middleware para autenticar JWT y verificar roles autorizados
function ordenesLaboratorioAuthMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'Token requerido' });
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Token inválido' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
    req.user = decoded;
    
    // Verificar si el rol es autorizado (médico, médico de guardia, médico UTI, laboratorio o estadistica)
    const rolesAutorizados = ['medico', 'medico/a', 'médico', 'médico/a', 'medico_guardia', 'medico_terapia', 'laboratorio', 'estadistica'];
    if (!rolesAutorizados.includes(req.user.rol)) {
      return res.status(403).json({ message: 'Acceso no autorizado para este rol.' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido' });
  }
}

// Aplicar middleware de autenticación a todas las rutas
router.use(ordenesLaboratorioAuthMiddleware);

// GET /api/ordenes-laboratorio - Obtener órdenes (con filtros según rol)
router.get('/', getOrdenes);

// GET /api/ordenes-laboratorio/paciente/:pacienteId - Obtener órdenes de un paciente específico
router.get('/paciente/:pacienteId', getOrdenesPorPaciente);

// POST /api/ordenes-laboratorio - Crear una nueva orden (solo médicos)
router.post('/', (req, res, next) => {
  const userRol = req.user.rol;
  const rolesMedicos = ['medico', 'medico/a', 'médico', 'médico/a', 'medico_guardia', 'medico_terapia'];
  
  if (!rolesMedicos.includes(userRol)) {
    return res.status(403).json({ message: 'Solo los médicos pueden crear órdenes de laboratorio' });
  }
  next();
}, crearOrden);

// PUT /api/ordenes-laboratorio/:id - Actualizar una orden (solo laboratorio)
router.put('/:id', (req, res, next) => {
  if (req.user.rol !== 'laboratorio') {
    return res.status(403).json({ message: 'Solo el laboratorio puede actualizar órdenes' });
  }
  next();
}, actualizarOrden);

// DELETE /api/ordenes-laboratorio/:id - Cancelar una orden
router.delete('/:id', cancelarOrden);

// GET /api/ordenes-laboratorio/estadisticas - Obtener estadísticas de órdenes
router.get('/estadisticas', getEstadisticas);

module.exports = router; 