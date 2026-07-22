const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {
  getTurnos,
  crearTurno,
  actualizarTurno,
  cancelarTurno,
  getEstadisticas,
  enviarRecordatorios,
  subirOrden,
  upload
} = require('../controllers/laboratorioController');

// Middleware para autenticar JWT y verificar rol 'laboratorio'
function laboratorioAuthMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'Token requerido' });
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Token inválido' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
    req.user = decoded;
    // Verificar si el rol es 'laboratorio' o 'estadistica'
    const rolesAutorizados = ['laboratorio', 'estadistica'];
    if (!rolesAutorizados.includes(req.user.rol)) {
      return res.status(403).json({ message: 'Acceso no autorizado para este rol.' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido' });
  }
}

// Aplicar middleware de autenticación a todas las rutas
router.use(laboratorioAuthMiddleware);

// GET /api/laboratorio/turnos - Obtener todos los turnos de laboratorio
router.get('/turnos', getTurnos);

// POST /api/laboratorio/turnos - Crear un nuevo turno de laboratorio
router.post('/turnos', crearTurno);

// PUT /api/laboratorio/turnos/:id - Actualizar un turno
router.put('/turnos/:id', actualizarTurno);

// DELETE /api/laboratorio/turnos/:id - Cancelar un turno
router.delete('/turnos/:id', cancelarTurno);

// GET /api/laboratorio/estadisticas - Obtener estadísticas del laboratorio
router.get('/estadisticas', getEstadisticas);

// POST /api/laboratorio/recordatorios - Enviar recordatorios manualmente
router.post('/recordatorios', async (req, res) => {
  try {
    await enviarRecordatorios();
    res.json({ message: 'Recordatorios enviados correctamente' });
  } catch (error) {
    console.error('Error al enviar recordatorios:', error);
    res.status(500).json({ message: 'Error al enviar recordatorios' });
  }
});

// POST /api/laboratorio/subir-orden - Subir orden escaneada
router.post('/subir-orden', upload.single('orden'), subirOrden);

module.exports = router; 