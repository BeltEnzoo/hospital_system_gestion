const db = require('../config/db');
const bcrypt = require('bcryptjs');

// GET /api/maternidad/internaciones-pediatricas - Obtener todas las internaciones
const getInternaciones = async (req, res) => {
    try {
        const { estado, paciente_id, fecha_desde, fecha_hasta } = req.query;
        
        let query = `
            SELECT 
                ip.id,
                ip.paciente_id,
                u.nombre_completo as paciente_nombre,
                u.dni as paciente_dni,
                u.fecha_nacimiento as paciente_fecha_nacimiento,
                ip.cama_id,
                cm.numero_cama,
                cm.nombre_cama,
                ip.medico_id,
                ui.nombre_completo as medico_nombre,
                ip.fecha_ingreso,
                ip.fecha_egreso,
                ip.motivo_internacion,
                ip.diagnostico,
                ip.observaciones,
                ip.condiciones_alta,
                ip.instrucciones_seguimiento,
                ip.proxima_consulta,
                ip.estado,
                ip.created_at,
                ip.updated_at
            FROM internaciones_pediatricas ip
            JOIN usuarios u ON ip.paciente_id = u.id
            LEFT JOIN camas_maternidad cm ON ip.cama_id = cm.id
            LEFT JOIN usuarios_internos ui ON ip.medico_id = ui.id
        `;
        
        const conditions = [];
        const values = [];
        let paramCount = 1;
        
        if (estado) {
            conditions.push(`ip.estado = $${paramCount}`);
            values.push(estado);
            paramCount++;
        }
        
        if (paciente_id) {
            conditions.push(`ip.paciente_id = $${paramCount}`);
            values.push(paciente_id);
            paramCount++;
        }
        
        if (fecha_desde) {
            conditions.push(`ip.fecha_ingreso >= $${paramCount}`);
            values.push(fecha_desde);
            paramCount++;
        }
        
        if (fecha_hasta) {
            conditions.push(`ip.fecha_ingreso <= $${paramCount}`);
            values.push(fecha_hasta);
            paramCount++;
        }
        
        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }
        
        query += ' ORDER BY ip.fecha_ingreso DESC';
        
        const result = await db.query(query, values);
        
        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Error al obtener internaciones pediátricas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener internaciones pediátricas'
        });
    }
};

// GET /api/maternidad/internaciones-pediatricas/activas - Obtener internaciones activas
const getInternacionesActivas = async (req, res) => {
    try {
        const query = `
            SELECT 
                ip.id,
                ip.paciente_id,
                u.nombre_completo as paciente_nombre,
                u.dni as paciente_dni,
                u.fecha_nacimiento as paciente_fecha_nacimiento,
                ip.cama_id,
                cm.numero_cama,
                cm.nombre_cama,
                ip.medico_id,
                ui.nombre_completo as medico_nombre,
                ip.fecha_ingreso,
                ip.motivo_internacion,
                ip.diagnostico,
                ip.observaciones,
                ip.estado
            FROM internaciones_pediatricas ip
            JOIN usuarios u ON ip.paciente_id = u.id
            LEFT JOIN camas_maternidad cm ON ip.cama_id = cm.id
            LEFT JOIN usuarios_internos ui ON ip.medico_id = ui.id
            WHERE ip.estado = 'activa'
            ORDER BY ip.fecha_ingreso DESC
        `;
        
        const result = await db.query(query);
        
        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Error al obtener internaciones activas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener internaciones activas'
        });
    }
};

// GET /api/maternidad/internaciones-pediatricas/:id - Obtener una internación por ID
const getInternacionById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const query = `
            SELECT 
                ip.*,
                u.nombre_completo as paciente_nombre,
                u.dni as paciente_dni,
                u.fecha_nacimiento as paciente_fecha_nacimiento,
                u.telefono as paciente_telefono,
                cm.numero_cama,
                cm.nombre_cama,
                ui.nombre_completo as medico_nombre
            FROM internaciones_pediatricas ip
            JOIN usuarios u ON ip.paciente_id = u.id
            LEFT JOIN camas_maternidad cm ON ip.cama_id = cm.id
            LEFT JOIN usuarios_internos ui ON ip.medico_id = ui.id
            WHERE ip.id = $1
        `;
        
        const result = await db.query(query, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Internación no encontrada'
            });
        }
        
        res.json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error al obtener internación por ID:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener internación'
        });
    }
};

// POST /api/maternidad/internaciones-pediatricas - Crear nueva internación
const crearInternacion = async (req, res) => {
    const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        
        const {
            paciente_id,
            cama_id,
            medico_id,
            profesional_id, // Para profesionales sin usuario_interno
            fecha_ingreso,
            motivo_internacion,
            diagnostico,
            observaciones
        } = req.body;
        
        // Validaciones
        if (!paciente_id || !motivo_internacion) {
            throw new Error('Faltan datos obligatorios: paciente_id, motivo_internacion');
        }
        
        // Verificar que el paciente existe
        const pacienteQuery = `SELECT id, nombre_completo FROM usuarios WHERE id = $1`;
        const pacienteResult = await client.query(pacienteQuery, [paciente_id]);
        
        if (pacienteResult.rows.length === 0) {
            throw new Error('Paciente no encontrado');
        }
        
        // Si se asigna cama, verificar que esté disponible
        if (cama_id) {
            const camaQuery = `
                SELECT id, numero_cama, activa FROM camas_maternidad WHERE id = $1
            `;
            const camaResult = await client.query(camaQuery, [cama_id]);
            
            if (camaResult.rows.length === 0) {
                throw new Error('Cama no encontrada');
            }
            
            if (!camaResult.rows[0].activa) {
                throw new Error('La cama no está activa');
            }
            
            // Verificar que la cama no esté ocupada
            const ocupadaQuery = `
                SELECT id FROM partos 
                WHERE cama_id = $1 AND estado = 'activo'
                UNION ALL
                SELECT id FROM internaciones_pediatricas 
                WHERE cama_id = $1 AND estado = 'activa'
            `;
            const ocupadaResult = await client.query(ocupadaQuery, [cama_id]);
            
            if (ocupadaResult.rows.length > 0) {
                throw new Error('La cama ya está ocupada');
            }
        }
        
        // Manejar médico: puede venir como medico_id (usuario_interno) o profesional_id
        let medicoIdFinal = medico_id;
        
        if (profesional_id && !medico_id) {
            const profesionalQuery = `
                SELECT id, nombre, usuario_interno_id FROM profesionales WHERE id = $1
            `;
            const profesionalResult = await client.query(profesionalQuery, [profesional_id]);
            
            if (profesionalResult.rows.length === 0) {
                throw new Error('Profesional no encontrado');
            }
            
            const profesional = profesionalResult.rows[0];
            
            if (profesional.usuario_interno_id) {
                medicoIdFinal = profesional.usuario_interno_id;
            } else {
                const nombreProf = profesional.nombre.trim();
                const buscarUsuarioQuery = `
                    SELECT id FROM usuarios_internos 
                    WHERE LOWER(nombre_completo) LIKE LOWER($1) 
                    AND estado = 'activo'
                    LIMIT 1
                `;
                const buscarUsuarioResult = await client.query(buscarUsuarioQuery, [`%${nombreProf}%`]);
                
                if (buscarUsuarioResult.rows.length > 0) {
                    medicoIdFinal = buscarUsuarioResult.rows[0].id;
                    await client.query(
                        'UPDATE profesionales SET usuario_interno_id = $1 WHERE id = $2',
                        [medicoIdFinal, profesional_id]
                    );
                } else {
                    const usuario = nombreProf.toLowerCase()
                        .replace(/[^a-z0-9]/g, '')
                        .substring(0, 20) || 'medico' + profesional_id;
                    const email = `${usuario}@hospital.local`;
                    
                    const crearUsuarioQuery = `
                        INSERT INTO usuarios_internos 
                        (nombre_completo, usuario, email, contrasena, rol, estado)
                        VALUES ($1, $2, $3, $4, 'medico', 'activo')
                        RETURNING id
                    `;
                    const contrasenaDefault = await bcrypt.hash('hospital123', 10);
                    const crearUsuarioResult = await client.query(crearUsuarioQuery, [
                        nombreProf,
                        usuario,
                        email,
                        contrasenaDefault
                    ]);
                    
                    medicoIdFinal = crearUsuarioResult.rows[0].id;
                    
                    await client.query(
                        'UPDATE profesionales SET usuario_interno_id = $1 WHERE id = $2',
                        [medicoIdFinal, profesional_id]
                    );
                }
            }
        }
        
        // Verificar médico si se proporciona
        if (medicoIdFinal) {
            const medicoQuery = `
                SELECT id FROM usuarios_internos WHERE id = $1 AND estado = 'activo'
            `;
            const medicoResult = await client.query(medicoQuery, [medicoIdFinal]);
            
            if (medicoResult.rows.length === 0) {
                throw new Error('Médico no encontrado o inactivo');
            }
        }
        
        // Insertar internación
        const insertQuery = `
            INSERT INTO internaciones_pediatricas (
                paciente_id, cama_id, medico_id, fecha_ingreso,
                motivo_internacion, diagnostico, observaciones, estado
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, 'activa')
            RETURNING *
        `;
        
        const result = await client.query(insertQuery, [
            paciente_id,
            cama_id || null,
            medicoIdFinal || null,
            fecha_ingreso || new Date(),
            motivo_internacion,
            diagnostico || null,
            observaciones || null
        ]);
        
        await client.query('COMMIT');
        
        res.status(201).json({
            success: true,
            message: 'Internación registrada exitosamente',
            data: result.rows[0]
        });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al crear internación:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al crear internación'
        });
    } finally {
        client.release();
    }
};

// PUT /api/maternidad/internaciones-pediatricas/:id - Actualizar internación
const actualizarInternacion = async (req, res) => {
    const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        
        const { id } = req.params;
        const {
            cama_id,
            medico_id,
            motivo_internacion,
            diagnostico,
            observaciones
        } = req.body;
        
        // Obtener internación actual
        const currentQuery = `SELECT cama_id FROM internaciones_pediatricas WHERE id = $1`;
        const currentResult = await client.query(currentQuery, [id]);
        
        if (currentResult.rows.length === 0) {
            throw new Error('Internación no encontrada');
        }
        
        const oldCamaId = currentResult.rows[0].cama_id;
        
        // Si la cama cambia, verificar que la nueva esté disponible
        if (cama_id && oldCamaId !== cama_id) {
            const camaQuery = `
                SELECT id FROM camas_maternidad WHERE id = $1 AND activa = TRUE
            `;
            const camaResult = await client.query(camaQuery, [cama_id]);
            
            if (camaResult.rows.length === 0) {
                throw new Error('La nueva cama no existe o no está activa');
            }
            
            const ocupadaQuery = `
                SELECT id FROM partos 
                WHERE cama_id = $1 AND estado = 'activo'
                UNION ALL
                SELECT id FROM internaciones_pediatricas 
                WHERE cama_id = $1 AND estado = 'activa' AND id != $2
            `;
            const ocupadaResult = await client.query(ocupadaQuery, [cama_id, id]);
            
            if (ocupadaResult.rows.length > 0) {
                throw new Error('La nueva cama ya está ocupada');
            }
        }
        
        // Actualizar internación
        const updateQuery = `
            UPDATE internaciones_pediatricas SET
                cama_id = COALESCE($1, cama_id),
                medico_id = COALESCE($2, medico_id),
                motivo_internacion = COALESCE($3, motivo_internacion),
                diagnostico = COALESCE($4, diagnostico),
                observaciones = COALESCE($5, observaciones),
                updated_at = NOW()
            WHERE id = $6
            RETURNING *
        `;
        
        const result = await client.query(updateQuery, [
            cama_id,
            medico_id,
            motivo_internacion,
            diagnostico,
            observaciones,
            id
        ]);
        
        await client.query('COMMIT');
        
        res.json({
            success: true,
            message: 'Internación actualizada exitosamente',
            data: result.rows[0]
        });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al actualizar internación:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al actualizar internación'
        });
    } finally {
        client.release();
    }
};

// POST /api/maternidad/internaciones-pediatricas/:id/dar-alta - Dar alta a una internación
const darAlta = async (req, res) => {
    const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        
        const { id } = req.params;
        const {
            fecha_egreso,
            condiciones_alta,
            instrucciones_seguimiento,
            proxima_consulta,
            es_fallecido // Nuevo campo para indicar si es fallecimiento
        } = req.body;
        
        // Verificar que la internación existe y está activa
        const internacionQuery = `
            SELECT id, cama_id, estado FROM internaciones_pediatricas WHERE id = $1
        `;
        const internacionResult = await client.query(internacionQuery, [id]);
        
        if (internacionResult.rows.length === 0) {
            throw new Error('Internación no encontrada');
        }
        
        if (internacionResult.rows[0].estado !== 'activa') {
            throw new Error('La internación no está activa');
        }
        
        // Determinar el estado final: 'alta' o 'fallecido'
        const estadoFinal = es_fallecido ? 'fallecido' : 'alta';
        
        // Actualizar internación con alta o fallecimiento
        const updateQuery = `
            UPDATE internaciones_pediatricas SET
                fecha_egreso = $1,
                condiciones_alta = $2,
                instrucciones_seguimiento = $3,
                proxima_consulta = $4,
                estado = $5,
                updated_at = NOW()
            WHERE id = $6
            RETURNING *
        `;
        
        const result = await client.query(updateQuery, [
            fecha_egreso || new Date(),
            condiciones_alta || null,
            instrucciones_seguimiento || null,
            proxima_consulta || null,
            estadoFinal,
            id
        ]);
        
        // Liberar la cama si estaba asignada (tanto para alta como para fallecido)
        if (internacionResult.rows[0].cama_id) {
            await client.query(
                'UPDATE camas_maternidad SET activa = TRUE, updated_at = NOW() WHERE id = $1',
                [internacionResult.rows[0].cama_id]
            );
        }
        
        await client.query('COMMIT');
        
        res.json({
            success: true,
            message: 'Alta registrada exitosamente',
            data: result.rows[0]
        });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al dar alta:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al dar alta'
        });
    } finally {
        client.release();
    }
};

// DELETE /api/maternidad/internaciones-pediatricas/:id - Eliminar internación (hard delete)
const eliminarInternacion = async (req, res) => {
    const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        
        const { id } = req.params;
        
        const result = await client.query(
            'DELETE FROM internaciones_pediatricas WHERE id = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            throw new Error('Internación no encontrada');
        }
        
        await client.query('COMMIT');
        
        res.json({
            success: true,
            message: 'Internación eliminada exitosamente'
        });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al eliminar internación:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al eliminar internación'
        });
    } finally {
        client.release();
    }
};

module.exports = {
    getInternaciones,
    getInternacionesActivas,
    getInternacionById,
    crearInternacion,
    actualizarInternacion,
    darAlta,
    eliminarInternacion
};

