const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {
    getCaps,
    getCapsById,
    crearCaps,
    actualizarCaps,
    eliminarCaps
} = require('../controllers/capsController');

const {
    getEspecialidadesByCaps,
    getEspecialidadesDisponibles,
    agregarEspecialidadACaps,
    toggleEspecialidadCaps,
    quitarEspecialidadDeCaps
} = require('../controllers/especialidadesCapsController');

const {
    getProfesionalesByCaps,
    getProfesionalesDisponibles,
    asignarProfesionalACaps,
    actualizarAsignacionProfesional,
    quitarProfesionalDeCaps,
    getProfesionalByUsuarioInterno
} = require('../controllers/profesionalesCapsController');

// Middleware para autenticar JWT y verificar rol 'sistemas'
function sistemasAuthMiddleware(req, res, next) {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(401).json({ message: 'Token requerido' });
    
    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Token inválido' });
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
        req.user = decoded;
        
        // Permitir acceso a sistemas, profesionales médicos y estadistica
        const rolesAutorizados = ['sistemas', 'medico', 'medico/a', 'médico', 'médico/a', 'medico_guardia', 'medico_terapia', 'enfermeria_uti', 'internacion', 'estadistica'];
        
        if (!rolesAutorizados.includes(req.user.rol)) {
            return res.status(403).json({ message: 'Acceso no autorizado. Rol no autorizado para acceder a esta funcionalidad.' });
        }
        
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Token inválido' });
    }
}

// Aplicar middleware de autenticación a todas las rutas
router.use(sistemasAuthMiddleware);

// ==================== RUTAS CAPS ====================

// GET /api/caps - Obtener todos los CAPS
router.get('/', getCaps);

// GET /api/caps/:id - Obtener un CAPS específico con detalles
router.get('/:id', getCapsById);

// POST /api/caps - Crear nuevo CAPS
router.post('/', crearCaps);

// PUT /api/caps/:id - Actualizar CAPS
router.put('/:id', actualizarCaps);

// DELETE /api/caps/:id - Eliminar CAPS (hard delete)
router.delete('/:id', eliminarCaps);


// ==================== RUTAS ESPECIALIDADES ====================

// GET /api/caps/:capsId/especialidades - Obtener especialidades de un CAPS
router.get('/:capsId/especialidades', getEspecialidadesByCaps);

// GET /api/especialidades/disponibles - Obtener especialidades disponibles para agregar
router.get('/especialidades/disponibles', getEspecialidadesDisponibles);

// POST /api/caps/:capsId/especialidades - Agregar especialidad a un CAPS
router.post('/:capsId/especialidades', agregarEspecialidadACaps);

// PUT /api/caps/:capsId/especialidades/:especialidadId - Activar/desactivar especialidad
router.put('/:capsId/especialidades/:especialidadId', toggleEspecialidadCaps);

// DELETE /api/caps/:capsId/especialidades/:especialidadId - Quitar especialidad del CAPS
router.delete('/:capsId/especialidades/:especialidadId', quitarEspecialidadDeCaps);

// ==================== RUTAS PROFESIONALES ====================

// GET /api/caps/:capsId/profesionales - Obtener profesionales de un CAPS
router.get('/:capsId/profesionales', getProfesionalesByCaps);

// GET /api/profesionales/disponibles - Obtener profesionales disponibles para asignar
router.get('/profesionales/disponibles', getProfesionalesDisponibles);

// POST /api/caps/:capsId/profesionales - Asignar profesional a un CAPS
router.post('/:capsId/profesionales', asignarProfesionalACaps);

// PUT /api/caps/:capsId/profesionales/:profesionalId - Actualizar asignación de profesional
router.put('/:capsId/profesionales/:profesionalId', actualizarAsignacionProfesional);

// DELETE /api/caps/:capsId/profesionales/:profesionalId - Quitar profesional del CAPS
router.delete('/:capsId/profesionales/:profesionalId', quitarProfesionalDeCaps);

// GET /api/profesionales-caps - Obtener profesional por usuario_interno_id y caps_id
router.get('/profesionales-caps', getProfesionalByUsuarioInterno);

module.exports = router;
