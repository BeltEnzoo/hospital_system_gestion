const db = require('../config/db');

// GET /api/caps - Obtener todos los CAPS
const getCaps = async (req, res) => {
    try {
        console.log('🔍 getCaps - Obteniendo lista de CAPS');
        
        const query = `
            SELECT 
                c.*,
                COUNT(ce.especialidad_id) as total_especialidades,
                COUNT(pc.profesional_id) as total_profesionales
            FROM caps c
            LEFT JOIN caps_especialidades ce ON c.id = ce.caps_id AND ce.activa = true
            LEFT JOIN profesionales_caps pc ON c.id = pc.caps_id AND pc.activo = true
            GROUP BY c.id
            ORDER BY c.nombre
        `;
        
        const result = await db.query(query);
        console.log('✅ getCaps - Resultado:', result.rows.length, 'CAPS encontrados');
        console.log('🔍 getCaps - CAPS encontrados:', result.rows.map(c => ({id: c.id, nombre: c.nombre, estado: c.estado})));
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener CAPS:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// GET /api/caps/:id - Obtener un CAPS específico con detalles
const getCapsById = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('🔍 getCapsById - Obteniendo CAPS ID:', id);
        
        // Obtener información del CAPS
        const capsQuery = `
            SELECT * FROM caps WHERE id = $1 AND estado = 'activo'
        `;
        const capsResult = await db.query(capsQuery, [id]);
        
        if (capsResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'CAPS no encontrado'
            });
        }
        
        // Obtener especialidades del CAPS
        const especialidadesQuery = `
            SELECT 
                e.id,
                e.nombre,
                ce.activa
            FROM especialidades e
            JOIN caps_especialidades ce ON e.id = ce.especialidad_id
            WHERE ce.caps_id = $1 AND ce.activa = true
            ORDER BY e.nombre
        `;
        const especialidadesResult = await db.query(especialidadesQuery, [id]);
        
        // Obtener profesionales del CAPS
        const profesionalesQuery = `
            SELECT 
                p.id,
                p.nombre,
                e.nombre as especialidad,
                pc.horarios,
                pc.activo
            FROM profesionales p
            JOIN profesionales_caps pc ON p.id = pc.profesional_id
            JOIN especialidades e ON pc.especialidad_id = e.id
            WHERE pc.caps_id = $1 AND pc.activo = true
            ORDER BY p.nombre
        `;
        const profesionalesResult = await db.query(profesionalesQuery, [id]);
        
        const capsData = {
            ...capsResult.rows[0],
            especialidades: especialidadesResult.rows,
            profesionales: profesionalesResult.rows
        };
        
        console.log('✅ getCapsById - CAPS encontrado:', capsData.nombre);
        
        res.json({
            success: true,
            data: capsData
        });
        
    } catch (error) {
        console.error('❌ Error al obtener CAPS por ID:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// POST /api/caps - Crear nuevo CAPS
const crearCaps = async (req, res) => {
    const client = await db.connect();
    
    try {
        const { nombre, direccion, telefono, tipo } = req.body;
        
        console.log('🔍 crearCaps - Creando nuevo CAPS:', { nombre, tipo });
        
        // Validaciones
        if (!nombre || !direccion) {
            return res.status(400).json({
                success: false,
                message: 'Nombre y dirección son obligatorios'
            });
        }
        
        if (!['basico', 'especial'].includes(tipo)) {
            return res.status(400).json({
                success: false,
                message: 'Tipo debe ser "basico" o "especial"'
            });
        }
        
        await client.query('BEGIN');
        
        // Crear el CAPS
        const capsQuery = `
            INSERT INTO caps (nombre, direccion, telefono, tipo, estado)
            VALUES ($1, $2, $3, $4, 'activo')
            RETURNING *
        `;
        const capsResult = await client.query(capsQuery, [nombre, direccion, telefono, tipo]);
        const nuevoCaps = capsResult.rows[0];
        
        // Si es tipo básico, asignar especialidades básicas por defecto
        if (tipo === 'basico') {
            const especialidadesBasicas = await client.query(`
                SELECT id FROM especialidades 
                WHERE nombre IN ('Médico Clínico', 'Nutricionista', 'Psicología')
            `);
            
            for (const especialidad of especialidadesBasicas.rows) {
                await client.query(`
                    INSERT INTO caps_especialidades (caps_id, especialidad_id, activa)
                    VALUES ($1, $2, true)
                `, [nuevoCaps.id, especialidad.id]);
            }
        }
        
        await client.query('COMMIT');
        
        console.log('✅ crearCaps - CAPS creado exitosamente:', nuevoCaps.nombre);
        
        res.status(201).json({
            success: true,
            message: 'CAPS creado exitosamente',
            data: nuevoCaps
        });
        
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error al crear CAPS:', error);
        
        if (error.code === '23505') { // Unique violation
            res.status(400).json({
                success: false,
                message: 'Ya existe un CAPS con ese nombre'
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    } finally {
        client.release();
    }
};

// PUT /api/caps/:id - Actualizar CAPS
const actualizarCaps = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, direccion, telefono, tipo, estado } = req.body;
        
        console.log('🔍 actualizarCaps - Actualizando CAPS ID:', id);
        
        // Validaciones
        if (!['basico', 'especial'].includes(tipo)) {
            return res.status(400).json({
                success: false,
                message: 'Tipo debe ser "basico" o "especial"'
            });
        }
        
        if (!['activo', 'inactivo'].includes(estado)) {
            return res.status(400).json({
                success: false,
                message: 'Estado debe ser "activo" o "inactivo"'
            });
        }
        
        const query = `
            UPDATE caps 
            SET nombre = COALESCE($1, nombre),
                direccion = COALESCE($2, direccion),
                telefono = COALESCE($3, telefono),
                tipo = COALESCE($4, tipo),
                estado = COALESCE($5, estado),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $6
            RETURNING *
        `;
        
        const result = await db.query(query, [nombre, direccion, telefono, tipo, estado, id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'CAPS no encontrado'
            });
        }
        
        console.log('✅ actualizarCaps - CAPS actualizado:', result.rows[0].nombre);
        
        res.json({
            success: true,
            message: 'CAPS actualizado exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al actualizar CAPS:', error);
        
        if (error.code === '23505') { // Unique violation
            res.status(400).json({
                success: false,
                message: 'Ya existe un CAPS con ese nombre'
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }
};

// DELETE /api/caps/:id - Eliminar CAPS (hard delete)
const eliminarCaps = async (req, res) => {
    const client = await db.connect();
    
    try {
        const { id } = req.params;
        
        console.log('🔍 eliminarCaps - Eliminando CAPS ID:', id);
        
        await client.query('BEGIN');
        
        // Eliminar relaciones primero
        await client.query('DELETE FROM caps_especialidades WHERE caps_id = $1', [id]);
        await client.query('DELETE FROM profesionales_caps WHERE caps_id = $1', [id]);
        
        // Eliminar el CAPS
        const result = await client.query('DELETE FROM caps WHERE id = $1 RETURNING *', [id]);
        
        if (result.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({
                success: false,
                message: 'CAPS no encontrado'
            });
        }
        
        await client.query('COMMIT');
        
        console.log('✅ eliminarCaps - CAPS eliminado permanentemente:', result.rows[0].nombre);
        
        res.json({
            success: true,
            message: 'CAPS eliminado exitosamente'
        });
        
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error al eliminar CAPS:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    } finally {
        client.release();
    }
};

module.exports = {
    getCaps,
    getCapsById,
    crearCaps,
    actualizarCaps,
    eliminarCaps
};

