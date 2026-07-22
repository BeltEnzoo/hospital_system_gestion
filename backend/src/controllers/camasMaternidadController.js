const db = require('../config/db');

// GET /api/maternidad/camas - Obtener todas las camas de maternidad
const getCamas = async (req, res) => {
    try {
        console.log('🔍 getCamas - Obteniendo camas de maternidad');
        
        const query = `
            SELECT 
                cm.id,
                cm.numero_cama,
                cm.nombre_cama,
                cm.activa,
                cm.observaciones,
                CASE 
                    WHEN p.id IS NOT NULL AND p.estado = 'activo' THEN 'ocupada'
                    ELSE 'disponible'
                END as estado_cama,
                p.id as parto_activo_id,
                u.nombre_completo as madre_actual,
                p.fecha_hora_parto
            FROM camas_maternidad cm
            LEFT JOIN partos p ON cm.id = p.cama_id AND p.estado = 'activo'
            LEFT JOIN usuarios u ON p.madre_id = u.id
            ORDER BY cm.numero_cama
        `;
        
        const result = await db.query(query);
        console.log('✅ getCamas - Resultado:', result.rows.length, 'camas encontradas');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener camas de maternidad:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener camas de maternidad'
        });
    }
};

// GET /api/maternidad/camas/disponibles - Obtener solo camas disponibles
const getCamasDisponibles = async (req, res) => {
    try {
        console.log('🔍 getCamasDisponibles - Obteniendo camas disponibles');
        
        const query = `
            SELECT 
                cm.id,
                cm.numero_cama,
                cm.nombre_cama,
                cm.activa,
                cm.observaciones
            FROM camas_maternidad cm
            WHERE cm.activa = true
            AND cm.id NOT IN (
                SELECT DISTINCT cama_id 
                FROM partos 
                WHERE estado = 'activo' AND cama_id IS NOT NULL
                UNION
                SELECT DISTINCT cama_id 
                FROM internaciones_pediatricas 
                WHERE estado = 'activa' AND cama_id IS NOT NULL
            )
            ORDER BY cm.numero_cama
        `;
        
        const result = await db.query(query);
        console.log('✅ getCamasDisponibles - Resultado:', result.rows.length, 'camas disponibles');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener camas disponibles:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener camas disponibles'
        });
    }
};

// POST /api/maternidad/camas - Crear nueva cama
const crearCama = async (req, res) => {
    const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        console.log('🛏️ crearCama - Creando nueva cama de maternidad');
        
        const { numero_cama, nombre_cama, observaciones } = req.body;
        
        // Validaciones
        if (!numero_cama) {
            throw new Error('El número de cama es obligatorio');
        }
        
        // Verificar que no exista otra cama con el mismo número
        const existeQuery = `
            SELECT id FROM camas_maternidad WHERE numero_cama = $1
        `;
        const existeResult = await client.query(existeQuery, [numero_cama]);
        
        if (existeResult.rows.length > 0) {
            throw new Error('Ya existe una cama con ese número');
        }
        
        // Insertar nueva cama
        const insertQuery = `
            INSERT INTO camas_maternidad (numero_cama, nombre_cama, observaciones, activa)
            VALUES ($1, $2, $3, true)
            RETURNING *
        `;
        
        const result = await client.query(insertQuery, [
            numero_cama,
            nombre_cama || null,
            observaciones || null
        ]);
        
        await client.query('COMMIT');
        console.log('✅ Cama creada exitosamente:', result.rows[0].numero_cama);
        
        res.status(201).json({
            success: true,
            message: 'Cama creada exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error al crear cama:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al crear cama de maternidad'
        });
    } finally {
        client.release();
    }
};

// PUT /api/maternidad/camas/:id - Actualizar cama
const actualizarCama = async (req, res) => {
    const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        console.log('🛏️ actualizarCama - Actualizando cama ID:', req.params.id);
        
        const { id } = req.params;
        const { numero_cama, nombre_cama, activa, observaciones } = req.body;
        
        // Verificar que la cama existe
        const camaQuery = `
            SELECT id FROM camas_maternidad WHERE id = $1
        `;
        const camaResult = await client.query(camaQuery, [id]);
        
        if (camaResult.rows.length === 0) {
            throw new Error('Cama no encontrada');
        }
        
        // Si se cambia el número, verificar que no exista otra cama con ese número
        if (numero_cama) {
            const existeQuery = `
                SELECT id FROM camas_maternidad 
                WHERE numero_cama = $1 AND id != $2
            `;
            const existeResult = await client.query(existeQuery, [numero_cama, id]);
            
            if (existeResult.rows.length > 0) {
                throw new Error('Ya existe otra cama con ese número');
            }
        }
        
        // Actualizar cama
        const updateQuery = `
            UPDATE camas_maternidad
            SET numero_cama = COALESCE($1, numero_cama),
                nombre_cama = COALESCE($2, nombre_cama),
                activa = COALESCE($3, activa),
                observaciones = COALESCE($4, observaciones),
                updated_at = NOW()
            WHERE id = $5
            RETURNING *
        `;
        
        const result = await client.query(updateQuery, [
            numero_cama || null,
            nombre_cama || null,
            activa !== undefined ? activa : null,
            observaciones || null,
            id
        ]);
        
        await client.query('COMMIT');
        console.log('✅ Cama actualizada exitosamente');
        
        res.json({
            success: true,
            message: 'Cama actualizada exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error al actualizar cama:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al actualizar cama'
        });
    } finally {
        client.release();
    }
};

// DELETE /api/maternidad/camas/:id - Eliminar cama (hard delete)
const eliminarCama = async (req, res) => {
    const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        console.log('🗑️ eliminarCama - Eliminando cama ID:', req.params.id);
        
        const { id } = req.params;
        
        // Verificar que la cama existe
        const camaQuery = `
            SELECT id, numero_cama FROM camas_maternidad WHERE id = $1
        `;
        const camaResult = await client.query(camaQuery, [id]);
        
        if (camaResult.rows.length === 0) {
            throw new Error('Cama no encontrada');
        }
        
        // Verificar que la cama no esté ocupada
        const ocupadaQuery = `
            SELECT id FROM partos 
            WHERE cama_id = $1 AND estado = 'activo'
        `;
        const ocupadaResult = await client.query(ocupadaQuery, [id]);
        
        if (ocupadaResult.rows.length > 0) {
            throw new Error('No se puede eliminar una cama que está ocupada');
        }
        
        // Eliminar cama
        const deleteQuery = `
            DELETE FROM camas_maternidad WHERE id = $1
        `;
        await client.query(deleteQuery, [id]);
        
        await client.query('COMMIT');
        console.log('✅ Cama eliminada exitosamente');
        
        res.json({
            success: true,
            message: 'Cama eliminada exitosamente'
        });
        
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error al eliminar cama:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al eliminar cama'
        });
    } finally {
        client.release();
    }
};

module.exports = {
    getCamas,
    getCamasDisponibles,
    crearCama,
    actualizarCama,
    eliminarCama
};

