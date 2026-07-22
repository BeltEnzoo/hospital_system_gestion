const db = require('../config/db');

// GET /api/profesional/modos - Obtener modos disponibles para un profesional
const getModosDisponibles = async (req, res) => {
    try {
        const profesionalId = req.user.id;
        
        console.log('🔍 getModosDisponibles - Profesional ID:', profesionalId);
        
        const query = `
            SELECT 
                pm.id,
                pm.modo,
                pm.caps_id,
                pm.activo,
                pm.horarios,
                c.nombre as caps_nombre,
                c.direccion as caps_direccion,
                c.tipo as caps_tipo
            FROM profesionales_modos pm
            LEFT JOIN caps c ON pm.caps_id = c.id
            WHERE pm.profesional_id = $1 AND pm.activo = true
            ORDER BY pm.modo, c.nombre
        `;
        
        const result = await db.query(query, [profesionalId]);
        
        console.log('✅ getModosDisponibles - Resultado:', result.rows.length, 'modos');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener modos disponibles:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// POST /api/profesional/sesion/iniciar - Iniciar sesión en un modo específico
const iniciarSesionModo = async (req, res) => {
    const client = await db.connect();
    
    try {
        const { modo, caps_id } = req.body;
        const profesionalId = req.user.id;
        
        console.log('🔍 iniciarSesionModo - Profesional ID:', profesionalId, 'Modo:', modo, 'CAPS ID:', caps_id);
        
        // Validaciones
        if (!modo || !['hospital', 'caps'].includes(modo)) {
            return res.status(400).json({
                success: false,
                message: 'Modo debe ser "hospital" o "caps"'
            });
        }
        
        if (modo === 'caps' && !caps_id) {
            return res.status(400).json({
                success: false,
                message: 'caps_id es obligatorio cuando el modo es "caps"'
            });
        }
        
        await client.query('BEGIN');
        
        // Verificar que el profesional tiene acceso a este modo
        const modoDisponible = await client.query(
            `SELECT id FROM profesionales_modos 
             WHERE profesional_id = $1 AND modo = $2 AND caps_id IS NOT DISTINCT FROM $3 AND activo = true`,
            [profesionalId, modo, caps_id || null]
        );
        
        if (modoDisponible.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(403).json({
                success: false,
                message: 'No tienes acceso a este modo'
            });
        }
        
        // Cerrar sesiones activas anteriores
        await client.query(
            `UPDATE sesiones_profesionales 
             SET fecha_fin = CURRENT_TIMESTAMP, activa = false
             WHERE profesional_id = $1 AND activa = true`,
            [profesionalId]
        );
        
        // Crear nueva sesión
        const sesionQuery = `
            INSERT INTO sesiones_profesionales (profesional_id, modo, caps_id, activa)
            VALUES ($1, $2, $3, true)
            RETURNING *
        `;
        
        const sesionResult = await client.query(sesionQuery, [profesionalId, modo, caps_id]);
        const nuevaSesion = sesionResult.rows[0];
        
        await client.query('COMMIT');
        
        console.log('✅ iniciarSesionModo - Sesión iniciada:', nuevaSesion.id);
        
        res.json({
            success: true,
            message: `Sesión iniciada en modo ${modo}`,
            data: {
                sesion: nuevaSesion,
                modo: modo,
                caps_id: caps_id
            }
        });
        
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error al iniciar sesión:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    } finally {
        client.release();
    }
};

// GET /api/profesional/sesion/actual - Obtener sesión actual
const getSesionActual = async (req, res) => {
    try {
        const profesionalId = req.user.id;
        
        console.log('🔍 getSesionActual - Profesional ID:', profesionalId);
        
        const query = `
            SELECT 
                sp.id,
                sp.modo,
                sp.caps_id,
                sp.fecha_inicio,
                sp.activa,
                c.nombre as caps_nombre,
                c.direccion as caps_direccion
            FROM sesiones_profesionales sp
            LEFT JOIN caps c ON sp.caps_id = c.id
            WHERE sp.profesional_id = $1 AND sp.activa = true
            ORDER BY sp.fecha_inicio DESC
            LIMIT 1
        `;
        
        const result = await db.query(query, [profesionalId]);
        
        if (result.rows.length === 0) {
            return res.json({
                success: true,
                data: null,
                message: 'No hay sesión activa'
            });
        }
        
        console.log('✅ getSesionActual - Sesión encontrada:', result.rows[0].modo);
        
        res.json({
            success: true,
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al obtener sesión actual:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// POST /api/profesional/sesion/cerrar - Cerrar sesión actual
const cerrarSesion = async (req, res) => {
    try {
        const profesionalId = req.user.id;
        
        console.log('🔍 cerrarSesion - Profesional ID:', profesionalId);
        
        const query = `
            UPDATE sesiones_profesionales 
            SET fecha_fin = CURRENT_TIMESTAMP, activa = false
            WHERE profesional_id = $1 AND activa = true
            RETURNING *
        `;
        
        const result = await db.query(query, [profesionalId]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No hay sesión activa para cerrar'
            });
        }
        
        console.log('✅ cerrarSesion - Sesión cerrada:', result.rows[0].id);
        
        res.json({
            success: true,
            message: 'Sesión cerrada exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al cerrar sesión:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// GET /api/profesional/historial-sesiones - Obtener historial de sesiones
const getHistorialSesiones = async (req, res) => {
    try {
        const profesionalId = req.user.id;
        const { limite = 20, offset = 0 } = req.query;
        
        console.log('🔍 getHistorialSesiones - Profesional ID:', profesionalId);
        
        const query = `
            SELECT 
                sp.id,
                sp.modo,
                sp.caps_id,
                sp.fecha_inicio,
                sp.fecha_fin,
                sp.activa,
                c.nombre as caps_nombre
            FROM sesiones_profesionales sp
            LEFT JOIN caps c ON sp.caps_id = c.id
            WHERE sp.profesional_id = $1
            ORDER BY sp.fecha_inicio DESC
            LIMIT $2 OFFSET $3
        `;
        
        const result = await db.query(query, [profesionalId, limite, offset]);
        
        console.log('✅ getHistorialSesiones - Resultado:', result.rows.length, 'sesiones');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener historial de sesiones:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

module.exports = {
    getModosDisponibles,
    iniciarSesionModo,
    getSesionActual,
    cerrarSesion,
    getHistorialSesiones
};
