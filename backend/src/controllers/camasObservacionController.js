const db = require('../config/db');

// Obtener estado de las 5 camas de observación
const getCamas = async (req, res) => {
    try {
        console.log('🔍 getCamas - Iniciando consulta de camas');
        const query = `
            SELECT 
                cog.id,
                cog.numero_cama,
                cog.nombre_cama,
                cog.activa,
                ao.ingreso_guardia_id,
                ig.usuario_id as paciente_id,
                SPLIT_PART(u.nombre_completo, ' ', 1) as nombre,
                SPLIT_PART(u.nombre_completo, ' ', 2) as apellido,
                u.dni,
                ao.fecha_asignacion,
                ao.estado as estado_asignacion,
                ao.tipo_finalizacion
            FROM camas_observacion_guardia cog
            LEFT JOIN asignaciones_observacion ao ON cog.id = ao.cama_observacion_id 
                AND ao.estado = 'activa'
            LEFT JOIN ingresos_guardia ig ON ao.ingreso_guardia_id = ig.id
            LEFT JOIN usuarios u ON ig.usuario_id = u.id
            ORDER BY cog.numero_cama
        `;
        
        const result = await db.query(query);
        console.log('🔍 getCamas - Resultado de la consulta:', result.rows);
        
        res.json({
            success: true,
            camas: result.rows
        });
    } catch (error) {
        console.error('Error al obtener camas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener el estado de las camas'
        });
    }
};

// Asignar paciente a cama de observación
const asignarCama = async (req, res) => {
    try {
        const { ingreso_guardia_id, cama_observacion_id, observaciones } = req.body;
        
        // Verificar que la cama esté libre
        const camaQuery = `
            SELECT * FROM asignaciones_observacion 
            WHERE cama_observacion_id = $1 AND estado = 'activa'
        `;
        const camaResult = await db.query(camaQuery, [cama_observacion_id]);
        
        if (camaResult.rows.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'La cama ya está ocupada'
            });
        }
        
        // Crear asignación
        const insertQuery = `
            INSERT INTO asignaciones_observacion 
            (ingreso_guardia_id, cama_observacion_id, observaciones)
            VALUES ($1, $2, $3)
            RETURNING *
        `;
        
        const result = await db.query(insertQuery, [
            ingreso_guardia_id, 
            cama_observacion_id, 
            observaciones
        ]);
        
        // Actualizar ingreso_guardia
        const updateQuery = `
            UPDATE ingresos_guardia 
            SET cama_observacion_id = $1, estado = 'en_observacion'
            WHERE id = $2
        `;
        await db.query(updateQuery, [cama_observacion_id, ingreso_guardia_id]);
        
        res.json({
            success: true,
            message: 'Paciente asignado a cama de observación',
            asignacion: result.rows[0]
        });
        
    } catch (error) {
        console.error('Error al asignar cama:', error);
        res.status(500).json({
            success: false,
            message: 'Error al asignar cama de observación'
        });
    }
};

// Finalizar observación (alta o traslado)
const finalizarObservacion = async (req, res) => {
    try {
        const { asignacion_id, tipo_finalizacion, observaciones } = req.body;
        
        // Actualizar asignación
        const updateQuery = `
            UPDATE asignaciones_observacion 
            SET estado = 'finalizada', 
                tipo_finalizacion = $1, 
                fecha_finalizacion = CURRENT_TIMESTAMP,
                observaciones = COALESCE($2, observaciones)
            WHERE id = $3
            RETURNING *
        `;
        
        const result = await db.query(updateQuery, [
            tipo_finalizacion, 
            observaciones, 
            asignacion_id
        ]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Asignación no encontrada'
            });
        }
        
        // Actualizar ingreso_guardia
        const estadoFinal = 'finalizada';
        const destinoFinal = tipo_finalizacion === 'alta' ? 'alta' : 'internado';
        const updateIngresoQuery = `
            UPDATE ingresos_guardia 
            SET estado = $1, 
                cama_observacion_id = NULL,
                destino_paciente = $2
            WHERE id = (SELECT ingreso_guardia_id FROM asignaciones_observacion WHERE id = $3)
        `;
        await db.query(updateIngresoQuery, [estadoFinal, destinoFinal, asignacion_id]);
        
        res.json({
            success: true,
            message: `Observación finalizada: ${tipo_finalizacion}`,
            asignacion: result.rows[0]
        });
        
    } catch (error) {
        console.error('Error al finalizar observación:', error);
        res.status(500).json({
            success: false,
            message: 'Error al finalizar observación'
        });
    }
};

// Obtener pacientes en observación
const getPacientesObservacion = async (req, res) => {
    try {
        console.log('🔍 getPacientesObservacion - Iniciando consulta');
        const query = `
            SELECT 
                ao.id as asignacion_id,
                ao.fecha_asignacion,
                ao.observaciones,
                ig.id as ingreso_id,
                ig.usuario_id as paciente_id,
                SPLIT_PART(u.nombre_completo, ' ', 1) as nombre,
                SPLIT_PART(u.nombre_completo, ' ', 2) as apellido,
                u.dni,
                cog.numero_cama,
                cog.nombre_cama,
                ig.estado as estado_ingreso
            FROM asignaciones_observacion ao
            JOIN ingresos_guardia ig ON ao.ingreso_guardia_id = ig.id
            JOIN usuarios u ON ig.usuario_id = u.id
            JOIN camas_observacion_guardia cog ON ao.cama_observacion_id = cog.id
            WHERE ao.estado = 'activa'
            ORDER BY ao.fecha_asignacion DESC
        `;
        
        const result = await db.query(query);
        console.log('🔍 getPacientesObservacion - Resultado:', result.rows);
        
        res.json({
            success: true,
            pacientes: result.rows
        });
        
    } catch (error) {
        console.error('Error al obtener pacientes en observación:', error);
        // Si hay error, devolver array vacío en lugar de 500
        res.json({
            success: true,
            pacientes: []
        });
    }
};

// Obtener pacientes listos para observación (destino_paciente = 'observacion' y sin cama asignada)
const getPacientesParaObservacion = async (req, res) => {
    try {
        console.log('🔍 getPacientesParaObservacion - Iniciando consulta');
        const query = `
            SELECT 
                ig.id as ingreso_guardia_id,
                ig.usuario_id as paciente_id,
                SPLIT_PART(u.nombre_completo, ' ', 1) as nombre,
                SPLIT_PART(u.nombre_completo, ' ', 2) as apellido,
                u.dni,
                ig.motivo_consulta,
                ig.nivel_urgencia,
                ig.created_at as fecha_ingreso
            FROM ingresos_guardia ig
            LEFT JOIN usuarios u ON ig.usuario_id = u.id
            WHERE ig.destino_paciente = 'observacion'
            AND ig.cama_observacion_id IS NULL
            ORDER BY ig.created_at DESC
        `;
        
        const result = await db.query(query);
        console.log('🔍 getPacientesParaObservacion - Resultado:', result.rows);
        
        res.json({
            success: true,
            pacientes: result.rows
        });
        
    } catch (error) {
        console.error('Error al obtener pacientes para observación:', error);
        res.json({
            success: true,
            pacientes: []
        });
    }
};

module.exports = {
    getCamas,
    asignarCama,
    finalizarObservacion,
    getPacientesObservacion,
    getPacientesParaObservacion
};
