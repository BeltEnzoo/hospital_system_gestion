const db = require('../config/db');

// POST /api/sistemas/profesional/asignar-modo - Asignar modo a un profesional
const asignarModo = async (req, res) => {
    try {
        const { profesional_id, modo, caps_id } = req.body;
        
        console.log('🔍 asignarModo - Profesional ID:', profesional_id, 'Modo:', modo, 'CAPS ID:', caps_id);
        
        // Validaciones
        if (!profesional_id || !modo) {
            return res.status(400).json({
                success: false,
                message: 'profesional_id y modo son obligatorios'
            });
        }
        
        if (!['hospital', 'caps'].includes(modo)) {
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
        
        // Verificar que el profesional existe
        const profesionalExists = await db.query(
            'SELECT id FROM usuarios_internos WHERE id = $1 AND estado = $2',
            [profesional_id, 'activo']
        );
        
        if (profesionalExists.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Profesional no encontrado'
            });
        }
        
        // Si es modo caps, verificar que el CAPS existe
        if (modo === 'caps') {
            const capsExists = await db.query(
                'SELECT id FROM caps WHERE id = $1 AND estado = $2',
                [caps_id, 'activo']
            );
            
            if (capsExists.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'CAPS no encontrado'
                });
            }
        }
        
        // Verificar que no esté ya asignado
        const yaAsignado = await db.query(
            `SELECT id FROM profesionales_modos 
             WHERE profesional_id = $1 AND modo = $2 AND caps_id = $3`,
            [profesional_id, modo, caps_id]
        );
        
        if (yaAsignado.rows.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Este modo ya está asignado al profesional'
            });
        }
        
        // Asignar modo
        const query = `
            INSERT INTO profesionales_modos (profesional_id, caps_id, modo, activo)
            VALUES ($1, $2, $3, true)
            RETURNING *
        `;
        
        const result = await db.query(query, [profesional_id, caps_id, modo]);
        
        console.log('✅ asignarModo - Modo asignado exitosamente');
        
        res.status(201).json({
            success: true,
            message: 'Modo asignado exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al asignar modo:', error);
        
        if (error.code === '23505') { // Unique violation
            res.status(400).json({
                success: false,
                message: 'Este modo ya está asignado al profesional'
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }
};

// DELETE /api/sistemas/profesional/desasignar-modo - Desasignar modo de un profesional
const desasignarModo = async (req, res) => {
    try {
        const { profesional_id, modo, caps_id } = req.body;
        
        console.log('🔍 desasignarModo - Profesional ID:', profesional_id, 'Modo:', modo, 'CAPS ID:', caps_id);
        
        // Validaciones
        if (!profesional_id || !modo) {
            return res.status(400).json({
                success: false,
                message: 'profesional_id y modo son obligatorios'
            });
        }
        
        if (!['hospital', 'caps'].includes(modo)) {
            return res.status(400).json({
                success: false,
                message: 'Modo debe ser "hospital" o "caps"'
            });
        }
        
        // Desasignar modo
        const query = `
            DELETE FROM profesionales_modos 
            WHERE profesional_id = $1 AND modo = $2 AND caps_id = $3
            RETURNING *
        `;
        
        const result = await db.query(query, [profesional_id, modo, caps_id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Modo no encontrado para este profesional'
            });
        }
        
        console.log('✅ desasignarModo - Modo desasignado exitosamente');
        
        res.json({
            success: true,
            message: 'Modo desasignado exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al desasignar modo:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// GET /api/sistemas/profesionales-con-modos - Obtener profesionales con sus modos
const getProfesionalesConModos = async (req, res) => {
    try {
        console.log('🔍 getProfesionalesConModos - Obteniendo profesionales con modos');
        
        const query = `
            SELECT 
                ui.id,
                ui.nombre_completo,
                ui.email,
                ui.rol,
                ui.estado,
                COALESCE(
                    json_agg(
                        json_build_object(
                            'id', pm.id,
                            'modo', pm.modo,
                            'caps_id', pm.caps_id,
                            'caps_nombre', c.nombre,
                            'caps_direccion', c.direccion,
                            'activo', pm.activo
                        )
                    ) FILTER (WHERE pm.id IS NOT NULL), 
                    '[]'::json
                ) as modos
            FROM usuarios_internos ui
            LEFT JOIN profesionales_modos pm ON ui.id = pm.profesional_id
            LEFT JOIN caps c ON pm.caps_id = c.id
            WHERE ui.rol IN ('medico', 'medico/a', 'médico', 'médico/a', 'medico_guardia', 'medico_terapia', 'enfermeria_uti', 'internacion')
            AND ui.estado = 'activo'
            GROUP BY ui.id, ui.nombre_completo, ui.email, ui.rol, ui.estado
            ORDER BY ui.nombre_completo
        `;
        
        const result = await db.query(query);
        
        console.log('✅ getProfesionalesConModos - Resultado:', result.rows.length, 'profesionales');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener profesionales con modos:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

module.exports = {
    asignarModo,
    desasignarModo,
    getProfesionalesConModos
};
