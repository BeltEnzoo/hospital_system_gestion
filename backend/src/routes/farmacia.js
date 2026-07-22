const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const {
  getEstadisticas,
  getMedicamentos,
  crearMedicamento,
  actualizarMedicamento,
  eliminarMedicamento,
  getRecetasPendientes,
  getStock,
  getMovimientos,
  registrarMovimiento
} = require('../controllers/farmaciaController');

// Middleware para autenticar JWT y verificar rol 'farmacia'
function farmaciaAuthMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'Token no proporcionado' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
    req.user = decoded;
    
    // Verificar si el rol es 'farmacia'
    if (req.user.rol !== 'farmacia') {
      return res.status(403).json({ message: 'Acceso denegado. Rol no autorizado.' });
    }
    
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido' });
  }
}

// Aplicar middleware de autenticación a todas las rutas
router.use(farmaciaAuthMiddleware);

// GET /api/farmacia/estadisticas - Obtener estadísticas del dashboard
router.get('/estadisticas', getEstadisticas);

// GET /api/farmacia/medicamentos - Obtener lista de medicamentos
router.get('/medicamentos', getMedicamentos);

// POST /api/farmacia/medicamentos - Crear nuevo medicamento
router.post('/medicamentos', crearMedicamento);

// PUT /api/farmacia/medicamentos/:id - Actualizar medicamento
router.put('/medicamentos/:id', actualizarMedicamento);

// DELETE /api/farmacia/medicamentos/:id - Eliminar medicamento
router.delete('/medicamentos/:id', eliminarMedicamento);

// GET /api/farmacia/recetas-pendientes - Obtener recetas pendientes
router.get('/recetas-pendientes', getRecetasPendientes);

// GET /api/farmacia/stock - Obtener control de stock
router.get('/stock', getStock);

// GET /api/farmacia/movimientos - Obtener movimientos de stock
router.get('/movimientos', getMovimientos);

// POST /api/farmacia/movimientos - Registrar movimiento de stock
router.post('/movimientos', registrarMovimiento);

// GET /api/farmacia/medicamentos/stats - Obtener estadísticas de medicamentos
router.get('/medicamentos/stats', async (req, res) => {
  try {
    const pool = require('../config/db');
    
    // Obtener total de medicamentos
    const totalResult = await pool.query('SELECT COUNT(*) as total FROM medicamentos');
    const totalMedicamentos = parseInt(totalResult.rows[0].total);
    
    // Obtener medicamentos con stock bajo (menos de 10 unidades)
    const stockBajoResult = await pool.query('SELECT COUNT(*) as total FROM medicamentos WHERE stock < 10');
    const stockBajo = parseInt(stockBajoResult.rows[0].total);
    
    res.json({
      total_medicamentos: totalMedicamentos,
      stock_bajo: stockBajo
    });
  } catch (error) {
    console.error('Error al obtener estadísticas de medicamentos:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// GET /api/farmacia/recetas/stats - Obtener estadísticas de recetas
router.get('/recetas/stats', async (req, res) => {
  try {
    const pool = require('../config/db');
    
    // Obtener total de recetas
    const totalResult = await pool.query('SELECT COUNT(*) as total FROM recetas');
    const totalRecetas = parseInt(totalResult.rows[0].total);
    
    // Obtener recetas pendientes
    const pendientesResult = await pool.query("SELECT COUNT(*) as total FROM recetas WHERE estado = 'pendiente'");
    const recetasPendientes = parseInt(pendientesResult.rows[0].total);
    
    // Obtener recetas de hoy
    const hoyResult = await pool.query("SELECT COUNT(*) as total FROM recetas WHERE DATE(fecha_prescripcion) = CURRENT_DATE");
    const recetasHoy = parseInt(hoyResult.rows[0].total);
    
    res.json({
      total_recetas: totalRecetas,
      recetas_pendientes: recetasPendientes,
      recetas_hoy: recetasHoy
    });
  } catch (error) {
    console.error('Error al obtener estadísticas de recetas:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

module.exports = router; 