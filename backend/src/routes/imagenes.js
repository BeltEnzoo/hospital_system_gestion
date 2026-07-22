const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {
  getEstadisticas,
  getTurnos,
  getRegistroEstudios,
  crearTurno,
  actualizarTurno,
  cancelarTurno,
  subirOrden,
  upload,
} = require('../controllers/imagenesController');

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

// Aplicar middleware de autenticación a todas las rutas
router.use(imagenesAuthMiddleware);

// GET /api/imagenes/estadisticas - Obtener estadísticas de imágenes
router.get('/estadisticas', getEstadisticas);

// GET /api/imagenes/turnos - Obtener todos los turnos de imágenes
router.get('/turnos', getTurnos);

// GET /api/imagenes/registro-estudios - Registro / historial con filtros
router.get('/registro-estudios', getRegistroEstudios);

// POST /api/imagenes/turnos - Crear un nuevo turno de imágenes
router.post('/turnos', crearTurno);

// PUT /api/imagenes/turnos/:id - Actualizar un turno de imágenes
router.put('/turnos/:id', actualizarTurno);

// DELETE /api/imagenes/turnos/:id - Cancelar un turno de imágenes
router.delete('/turnos/:id', cancelarTurno);

// POST /api/imagenes/subir-orden - Subir orden escaneada
router.post('/subir-orden', upload.single('orden'), subirOrden);

module.exports = router; 