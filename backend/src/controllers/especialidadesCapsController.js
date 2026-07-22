const db = require('../config/db');

// GET /api/caps/:capsId/especialidades - Obtener especialidades de un CAPS
const getEspecialidadesByCaps = async (req, res) => {
    try {
        const { capsId } = req.params;
        
        console.log('🔍 getEspecialidadesByCaps - Obteniendo especialidades para CAPS ID:', capsId);
        
        const query = `
            SELECT 
                e.id,
                e.nombre,
                ce.activa,
                ce.created_at
            FROM especialidades e
            JOIN caps_especialidades ce ON e.id = ce.especialidad_id
            WHERE ce.caps_id = $1
            ORDER BY e.nombre
        `;
        
        const result = await db.query(query, [capsId]);
        
        console.log('✅ getEspecialidadesByCaps - Resultado:', result.rows.length, 'especialidades');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener especialidades del CAPS:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// GET /api/especialidades/disponibles - Obtener especialidades disponibles para agregar
const getEspecialidadesDisponibles = async (req, res) => {
    try {
        const { capsId } = req.query;
        
        console.log('🔍 getEspecialidadesDisponibles - Para CAPS ID:', capsId);
        
        let query = `
            SELECT 
                e.id,
                e.nombre,
                CASE WHEN ce.caps_id IS NOT NULL THEN true ELSE false END as ya_asignada
            FROM especialidades e
            LEFT JOIN caps_especialidades ce ON e.id = ce.especialidad_id AND ce.caps_id = $1
            ORDER BY e.nombre
        `;
        
        const result = await db.query(query, [capsId]);
        
        console.log('✅ getEspecialidadesDisponibles - Resultado:', result.rows.length, 'especialidades');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener especialidades disponibles:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// POST /api/caps/:capsId/especialidades - Agregar especialidad a un CAPS
const agregarEspecialidadACaps = async (req, res) => {
    try {
        const { capsId } = req.params;
        const { especialidad_id } = req.body;
        
        console.log('🔍 agregarEspecialidadACaps - CAPS ID:', capsId, 'Especialidad ID:', especialidad_id);
        
        // Validaciones
        if (!especialidad_id) {
            return res.status(400).json({
                success: false,
                message: 'ID de especialidad es obligatorio'
            });
        }
        
        // Verificar que el CAPS existe
        const capsExists = await db.query('SELECT id FROM caps WHERE id = $1 AND estado = $2', [capsId, 'activo']);
        if (capsExists.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'CAPS no encontrado'
            });
        }
        
        // Verificar que la especialidad existe
        const especialidadExists = await db.query('SELECT id FROM especialidades WHERE id = $1', [especialidad_id]);
        if (especialidadExists.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Especialidad no encontrada'
            });
        }
        
        // Verificar que no esté ya asignada
        const yaAsignada = await db.query(
            'SELECT id FROM caps_especialidades WHERE caps_id = $1 AND especialidad_id = $2',
            [capsId, especialidad_id]
        );
        
        if (yaAsignada.rows.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Esta especialidad ya está asignada al CAPS'
            });
        }
        
        // Agregar especialidad al CAPS
        const query = `
            INSERT INTO caps_especialidades (caps_id, especialidad_id, activa)
            VALUES ($1, $2, true)
            RETURNING *
        `;
        
        const result = await db.query(query, [capsId, especialidad_id]);
        
        console.log('✅ agregarEspecialidadACaps - Especialidad agregada exitosamente');
        
        res.status(201).json({
            success: true,
            message: 'Especialidad agregada al CAPS exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al agregar especialidad al CAPS:', error);
        
        if (error.code === '23505') { // Unique violation
            res.status(400).json({
                success: false,
                message: 'Esta especialidad ya está asignada al CAPS'
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }
};

// PUT /api/caps/:capsId/especialidades/:especialidadId - Activar/desactivar especialidad
const toggleEspecialidadCaps = async (req, res) => {
    try {
        const { capsId, especialidadId } = req.params;
        const { activa } = req.body;
        
        console.log('🔍 toggleEspecialidadCaps - CAPS ID:', capsId, 'Especialidad ID:', especialidadId, 'Activa:', activa);
        
        // Validaciones
        if (typeof activa !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'El campo "activa" debe ser un booleano'
            });
        }
        
        const query = `
            UPDATE caps_especialidades 
            SET activa = $1
            WHERE caps_id = $2 AND especialidad_id = $3
            RETURNING *
        `;
        
        const result = await db.query(query, [activa, capsId, especialidadId]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Relación CAPS-Especialidad no encontrada'
            });
        }
        
        const mensaje = activa ? 'Especialidad activada' : 'Especialidad desactivada';
        console.log('✅ toggleEspecialidadCaps -', mensaje);
        
        res.json({
            success: true,
            message: mensaje + ' exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al cambiar estado de especialidad:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// DELETE /api/caps/:capsId/especialidades/:especialidadId - Quitar especialidad del CAPS
const quitarEspecialidadDeCaps = async (req, res) => {
    try {
        const { capsId, especialidadId } = req.params;
        
        console.log('🔍 quitarEspecialidadDeCaps - CAPS ID:', capsId, 'Especialidad ID:', especialidadId);
        
        const query = `
            DELETE FROM caps_especialidades 
            WHERE caps_id = $1 AND especialidad_id = $2
            RETURNING *
        `;
        
        const result = await db.query(query, [capsId, especialidadId]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Relación CAPS-Especialidad no encontrada'
            });
        }
        
        console.log('✅ quitarEspecialidadDeCaps - Especialidad quitada exitosamente');
        
        res.json({
            success: true,
            message: 'Especialidad quitada del CAPS exitosamente'
        });
        
    } catch (error) {
        console.error('❌ Error al quitar especialidad del CAPS:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

module.exports = {
    getEspecialidadesByCaps,
    getEspecialidadesDisponibles,
    agregarEspecialidadACaps,
    toggleEspecialidadCaps,
    quitarEspecialidadDeCaps
};

