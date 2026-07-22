const db = require('../config/db');

// GET /api/caps/:capsId/profesionales - Obtener profesionales de un CAPS
const getProfesionalesByCaps = async (req, res) => {
    try {
        const { capsId } = req.params;
        
        console.log('🔍 getProfesionalesByCaps - Obteniendo profesionales para CAPS ID:', capsId);
        
        const query = `
            SELECT 
                p.id,
                p.nombre,
                p.especialidad,
                p.matricula,
                p.telefono,
                p.email,
                e.nombre as especialidad_nombre,
                pc.horarios,
                pc.activo,
                pc.created_at
            FROM profesionales p
            JOIN profesionales_caps pc ON p.id = pc.profesional_id
            JOIN especialidades e ON pc.especialidad_id = e.id
            WHERE pc.caps_id = $1
            ORDER BY p.nombre
        `;
        
        const result = await db.query(query, [capsId]);
        
        console.log('✅ getProfesionalesByCaps - Resultado:', result.rows.length, 'profesionales');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener profesionales del CAPS:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// GET /api/profesionales/disponibles - Obtener profesionales disponibles para asignar
const getProfesionalesDisponibles = async (req, res) => {
    try {
        const { capsId, especialidadId } = req.query;
        
        console.log('🔍 getProfesionalesDisponibles - Para CAPS ID:', capsId, 'Especialidad ID:', especialidadId);
        
        let query = `
            SELECT 
                p.id,
                p.nombre,
                p.especialidad,
                p.matricula,
                p.telefono,
                p.email,
                CASE WHEN pc.caps_id IS NOT NULL THEN true ELSE false END as ya_asignado,
                pc.caps_id as caps_actual
            FROM profesionales p
            LEFT JOIN profesionales_caps pc ON p.id = pc.profesional_id AND pc.caps_id = $1 AND pc.activo = true
            WHERE p.estado = 'activo'
        `;
        
        const params = [capsId];
        
        if (especialidadId) {
            query += ` AND p.especialidad = (SELECT nombre FROM especialidades WHERE id = $2)`;
            params.push(especialidadId);
        }
        
        query += ` ORDER BY p.nombre`;
        
        const result = await db.query(query, params);
        
        console.log('✅ getProfesionalesDisponibles - Resultado:', result.rows.length, 'profesionales');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener profesionales disponibles:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// POST /api/caps/:capsId/profesionales - Asignar profesional a un CAPS
const asignarProfesionalACaps = async (req, res) => {
    try {
        const { capsId } = req.params;
        const { profesional_id, especialidad_id, horarios } = req.body;
        
        console.log('🔍 asignarProfesionalACaps - CAPS ID:', capsId, 'Profesional ID:', profesional_id, 'Especialidad ID:', especialidad_id);
        
        // Validaciones
        if (!profesional_id || !especialidad_id) {
            return res.status(400).json({
                success: false,
                message: 'ID de profesional y especialidad son obligatorios'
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
        
        // Verificar que el profesional existe
        const profesionalExists = await db.query('SELECT id FROM profesionales WHERE id = $1 AND estado = $2', [profesional_id, 'activo']);
        if (profesionalExists.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Profesional no encontrado'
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
        
        // Verificar que la especialidad esté asignada al CAPS
        const especialidadEnCaps = await db.query(
            'SELECT id FROM caps_especialidades WHERE caps_id = $1 AND especialidad_id = $2 AND activa = true',
            [capsId, especialidad_id]
        );
        if (especialidadEnCaps.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'La especialidad no está disponible en este CAPS'
            });
        }
        
        // Verificar que no esté ya asignado a la misma especialidad en el mismo CAPS
        const yaAsignado = await db.query(
            'SELECT id FROM profesionales_caps WHERE caps_id = $1 AND profesional_id = $2 AND especialidad_id = $3',
            [capsId, profesional_id, especialidad_id]
        );
        
        if (yaAsignado.rows.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Este profesional ya está asignado a esta especialidad en este CAPS'
            });
        }
        
        // Asignar profesional al CAPS
        const query = `
            INSERT INTO profesionales_caps (caps_id, profesional_id, especialidad_id, horarios, activo)
            VALUES ($1, $2, $3, $4, true)
            RETURNING *
        `;
        
        const result = await db.query(query, [capsId, profesional_id, especialidad_id, JSON.stringify(horarios || {})]);
        
        console.log('✅ asignarProfesionalACaps - Profesional asignado exitosamente');
        
        res.status(201).json({
            success: true,
            message: 'Profesional asignado al CAPS exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al asignar profesional al CAPS:', error);
        
        if (error.code === '23505') { // Unique violation
            res.status(400).json({
                success: false,
                message: 'Este profesional ya está asignado a esta especialidad en este CAPS'
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }
};

// PUT /api/caps/:capsId/profesionales/:profesionalId - Actualizar asignación de profesional
const actualizarAsignacionProfesional = async (req, res) => {
    try {
        const { capsId, profesionalId } = req.params;
        const { especialidad_id, horarios, activo } = req.body;
        
        console.log('🔍 actualizarAsignacionProfesional - CAPS ID:', capsId, 'Profesional ID:', profesionalId);
        
        // Validaciones
        if (activo !== undefined && typeof activo !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'El campo "activo" debe ser un booleano'
            });
        }
        
        // Construir query dinámicamente
        let query = 'UPDATE profesionales_caps SET ';
        const params = [];
        let paramCount = 1;
        
        if (especialidad_id !== undefined) {
            query += `especialidad_id = $${paramCount}, `;
            params.push(especialidad_id);
            paramCount++;
        }
        
        if (horarios !== undefined) {
            query += `horarios = $${paramCount}, `;
            params.push(JSON.stringify(horarios));
            paramCount++;
        }
        
        if (activo !== undefined) {
            query += `activo = $${paramCount}, `;
            params.push(activo);
            paramCount++;
        }
        
        query += `updated_at = CURRENT_TIMESTAMP WHERE caps_id = $${paramCount} AND profesional_id = $${paramCount + 1} RETURNING *`;
        params.push(capsId, profesionalId);
        
        const result = await db.query(query, params);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Asignación no encontrada'
            });
        }
        
        console.log('✅ actualizarAsignacionProfesional - Asignación actualizada exitosamente');
        
        res.json({
            success: true,
            message: 'Asignación actualizada exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al actualizar asignación de profesional:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// DELETE /api/caps/:capsId/profesionales/:profesionalId - Quitar profesional del CAPS
const quitarProfesionalDeCaps = async (req, res) => {
    try {
        const { capsId, profesionalId } = req.params;
        
        console.log('🔍 quitarProfesionalDeCaps - CAPS ID:', capsId, 'Profesional ID:', profesionalId);
        
        const query = `
            DELETE FROM profesionales_caps 
            WHERE caps_id = $1 AND profesional_id = $2
            RETURNING *
        `;
        
        const result = await db.query(query, [capsId, profesionalId]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Asignación no encontrada'
            });
        }
        
        console.log('✅ quitarProfesionalDeCaps - Profesional quitado exitosamente');
        
        res.json({
            success: true,
            message: 'Profesional quitado del CAPS exitosamente'
        });
        
    } catch (error) {
        console.error('❌ Error al quitar profesional del CAPS:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// GET /api/profesionales-caps?usuario_interno_id=X&caps_id=Y - Obtener profesional por usuario_interno_id y caps_id
const getProfesionalByUsuarioInterno = async (req, res) => {
    try {
        const { usuario_interno_id, caps_id } = req.query;
        
        if (!usuario_interno_id || !caps_id) {
            return res.status(400).json({
                success: false,
                message: 'Faltan parámetros: usuario_interno_id y caps_id son requeridos'
            });
        }
        
        console.log('🔍 getProfesionalByUsuarioInterno - Buscando profesional:', { usuario_interno_id, caps_id });
        
        const query = `
            SELECT 
                p.id,
                p.nombre,
                p.especialidad,
                p.matricula,
                p.telefono,
                p.email,
                e.id as especialidad_id,
                e.nombre as especialidad_nombre,
                pc.horarios,
                pc.activo,
                pc.created_at
            FROM profesionales p
            JOIN profesionales_caps pc ON p.id = pc.profesional_id
            JOIN especialidades e ON pc.especialidad_id = e.id
            JOIN usuarios_internos ui ON p.usuario_interno_id = ui.id
            WHERE ui.id = $1 AND pc.caps_id = $2 AND pc.activo = true
        `;
        
        const result = await db.query(query, [usuario_interno_id, caps_id]);
        
        console.log('✅ getProfesionalByUsuarioInterno - Resultado:', result.rows.length, 'profesionales');
        
        if (result.rows.length > 0) {
            res.json(result.rows);
        } else {
            res.json([]);
        }
        
    } catch (error) {
        console.error('❌ Error al obtener profesional por usuario_interno_id:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

module.exports = {
    getProfesionalesByCaps,
    getProfesionalesDisponibles,
    asignarProfesionalACaps,
    actualizarAsignacionProfesional,
    quitarProfesionalDeCaps,
    getProfesionalByUsuarioInterno
};

