const db = require('../config/db');

// GET /api/maternidad/recien-nacidos - Obtener todos los recién nacidos
const getRecienNacidos = async (req, res) => {
    try {
        console.log('🔍 getRecienNacidos - Obteniendo lista de recién nacidos');
        
        const { estado, madre_id, parto_id } = req.query;
        
        let query = `
            SELECT 
                rn.*,
                u.nombre_completo as madre_nombre,
                u.dni as madre_dni,
                p.fecha_hora_parto,
                p.tipo_parto,
                cm.numero_cama as cuna_numero,
                cm.nombre_cama as cuna_nombre
            FROM recien_nacidos rn
            LEFT JOIN usuarios u ON rn.madre_id = u.id
            LEFT JOIN partos p ON rn.parto_id = p.id
            LEFT JOIN camas_maternidad cm ON rn.cama_id = cm.id
        `;
        
        const conditions = [];
        const values = [];
        let paramCount = 1;
        
        if (estado) {
            conditions.push(`rn.estado = $${paramCount}`);
            values.push(estado);
            paramCount++;
        }
        
        if (madre_id) {
            conditions.push(`rn.madre_id = $${paramCount}`);
            values.push(madre_id);
            paramCount++;
        }
        
        if (parto_id) {
            conditions.push(`rn.parto_id = $${paramCount}`);
            values.push(parto_id);
            paramCount++;
        }
        
        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }
        
        query += ' ORDER BY rn.fecha_hora_nacimiento DESC';
        
        const result = await db.query(query, values);
        console.log('✅ getRecienNacidos - Resultado:', result.rows.length, 'recién nacidos encontrados');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener recién nacidos:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener recién nacidos'
        });
    }
};

// GET /api/maternidad/recien-nacidos/activos - Obtener solo recién nacidos activos
const getRecienNacidosActivos = async (req, res) => {
    try {
        console.log('🔍 getRecienNacidosActivos - Obteniendo recién nacidos activos');
        
        const query = `
            SELECT 
                rn.*,
                u.nombre_completo as madre_nombre,
                u.dni as madre_dni,
                p.fecha_hora_parto,
                p.tipo_parto,
                cm.numero_cama as cuna_numero,
                cm.nombre_cama as cuna_nombre
            FROM recien_nacidos rn
            LEFT JOIN usuarios u ON rn.madre_id = u.id
            LEFT JOIN partos p ON rn.parto_id = p.id
            LEFT JOIN camas_maternidad cm ON rn.cama_id = cm.id
            WHERE rn.estado = 'activo'
            ORDER BY rn.fecha_hora_nacimiento DESC
        `;
        
        const result = await db.query(query);
        console.log('✅ getRecienNacidosActivos - Resultado:', result.rows.length, 'recién nacidos activos');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener recién nacidos activos:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener recién nacidos activos'
        });
    }
};

// GET /api/maternidad/recien-nacidos/:id - Obtener un recién nacido específico
const getRecienNacidoById = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('🔍 getRecienNacidoById - Obteniendo recién nacido ID:', id);
        
        const query = `
            SELECT 
                rn.*,
                u.nombre_completo as madre_nombre,
                u.dni as madre_dni,
                u.fecha_nacimiento as madre_fecha_nacimiento,
                u.telefono as madre_telefono,
                p.id as parto_id,
                p.fecha_hora_parto,
                p.tipo_parto,
                p.complicaciones as parto_complicaciones,
                cm.numero_cama as cuna_numero,
                cm.nombre_cama as cuna_nombre
            FROM recien_nacidos rn
            LEFT JOIN usuarios u ON rn.madre_id = u.id
            LEFT JOIN partos p ON rn.parto_id = p.id
            LEFT JOIN camas_maternidad cm ON rn.cama_id = cm.id
            WHERE rn.id = $1
        `;
        
        const result = await db.query(query, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Recién nacido no encontrado'
            });
        }
        
        console.log('✅ getRecienNacidoById - Recién nacido encontrado');
        
        res.json({
            success: true,
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al obtener recién nacido por ID:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener recién nacido'
        });
    }
};

// POST /api/maternidad/recien-nacidos - Crear nuevo recién nacido
const crearRecienNacido = async (req, res) => {
    const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        console.log('👶 crearRecienNacido - Creando nuevo recién nacido');
        
        const {
            parto_id,
            nombre,
            sexo,
            fecha_hora_nacimiento,
            peso_nacimiento,
            talla_nacimiento,
            pc_nacimiento,
            apgar_1min,
            apgar_5min,
            cama_id,
            observaciones
        } = req.body;
        
        // Validaciones
        if (!parto_id || !fecha_hora_nacimiento || !peso_nacimiento) {
            throw new Error('Faltan datos obligatorios: parto_id, fecha_hora_nacimiento, peso_nacimiento');
        }
        
        // Verificar que el parto existe
        const partoQuery = `
            SELECT id, madre_id FROM partos WHERE id = $1
        `;
        const partoResult = await client.query(partoQuery, [parto_id]);
        
        if (partoResult.rows.length === 0) {
            throw new Error('Parto no encontrado');
        }
        
        const madre_id = partoResult.rows[0].madre_id;
        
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
            
            // Verificar que la cama no esté ocupada por otro RN activo
            const ocupadaQuery = `
                SELECT id FROM recien_nacidos 
                WHERE cama_id = $1 AND estado = 'activo'
            `;
            const ocupadaResult = await client.query(ocupadaQuery, [cama_id]);
            
            if (ocupadaResult.rows.length > 0) {
                throw new Error('La cama ya está ocupada por otro recién nacido');
            }
        }
        
        // Validar Apgar si se proporciona
        if (apgar_1min !== undefined && (apgar_1min < 0 || apgar_1min > 10)) {
            throw new Error('Apgar 1 minuto debe estar entre 0 y 10');
        }
        
        if (apgar_5min !== undefined && (apgar_5min < 0 || apgar_5min > 10)) {
            throw new Error('Apgar 5 minutos debe estar entre 0 y 10');
        }
        
        // Insertar recién nacido
        const insertQuery = `
            INSERT INTO recien_nacidos (
                parto_id, madre_id, nombre, sexo, fecha_hora_nacimiento,
                peso_nacimiento, talla_nacimiento, pc_nacimiento,
                apgar_1min, apgar_5min, cama_id, observaciones, estado
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'activo')
            RETURNING *
        `;
        
        const result = await client.query(insertQuery, [
            parto_id,
            madre_id,
            nombre || null,
            sexo || null,
            fecha_hora_nacimiento,
            peso_nacimiento,
            talla_nacimiento || null,
            pc_nacimiento || null,
            apgar_1min || null,
            apgar_5min || null,
            cama_id || null,
            observaciones || null
        ]);
        
        await client.query('COMMIT');
        console.log('✅ Recién nacido creado exitosamente, ID:', result.rows[0].id);
        
        res.status(201).json({
            success: true,
            message: 'Recién nacido registrado exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error al crear recién nacido:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al registrar recién nacido'
        });
    } finally {
        client.release();
    }
};

// PUT /api/maternidad/recien-nacidos/:id - Actualizar recién nacido
const actualizarRecienNacido = async (req, res) => {
    const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        console.log('👶 actualizarRecienNacido - Actualizando recién nacido ID:', req.params.id);
        
        const { id } = req.params;
        const {
            nombre,
            sexo,
            fecha_hora_nacimiento,
            peso_nacimiento,
            talla_nacimiento,
            pc_nacimiento,
            apgar_1min,
            apgar_5min,
            cama_id,
            observaciones,
            estado
        } = req.body;
        
        // Verificar que el recién nacido existe
        const rnQuery = `
            SELECT id, estado FROM recien_nacidos WHERE id = $1
        `;
        const rnResult = await client.query(rnQuery, [id]);
        
        if (rnResult.rows.length === 0) {
            throw new Error('Recién nacido no encontrado');
        }
        
        // Si se cambia la cama, verificar disponibilidad
        if (cama_id !== undefined) {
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
                
                // Verificar que la cama no esté ocupada por otro RN activo
                const ocupadaQuery = `
                    SELECT id FROM recien_nacidos 
                    WHERE cama_id = $1 AND estado = 'activo' AND id != $2
                `;
                const ocupadaResult = await client.query(ocupadaQuery, [cama_id, id]);
                
                if (ocupadaResult.rows.length > 0) {
                    throw new Error('La cama ya está ocupada por otro recién nacido');
                }
            }
        }
        
        // Validar Apgar si se proporciona
        if (apgar_1min !== undefined && apgar_1min !== null && (apgar_1min < 0 || apgar_1min > 10)) {
            throw new Error('Apgar 1 minuto debe estar entre 0 y 10');
        }
        
        if (apgar_5min !== undefined && apgar_5min !== null && (apgar_5min < 0 || apgar_5min > 10)) {
            throw new Error('Apgar 5 minutos debe estar entre 0 y 10');
        }
        
        // Actualizar recién nacido
        const updateQuery = `
            UPDATE recien_nacidos
            SET nombre = COALESCE($1, nombre),
                sexo = COALESCE($2, sexo),
                fecha_hora_nacimiento = COALESCE($3, fecha_hora_nacimiento),
                peso_nacimiento = COALESCE($4, peso_nacimiento),
                talla_nacimiento = COALESCE($5, talla_nacimiento),
                pc_nacimiento = COALESCE($6, pc_nacimiento),
                apgar_1min = COALESCE($7, apgar_1min),
                apgar_5min = COALESCE($8, apgar_5min),
                cama_id = COALESCE($9, cama_id),
                observaciones = COALESCE($10, observaciones),
                estado = COALESCE($11, estado),
                updated_at = NOW()
            WHERE id = $12
            RETURNING *
        `;
        
        const result = await client.query(updateQuery, [
            nombre !== undefined ? nombre : null,
            sexo || null,
            fecha_hora_nacimiento || null,
            peso_nacimiento || null,
            talla_nacimiento || null,
            pc_nacimiento || null,
            apgar_1min !== undefined ? apgar_1min : null,
            apgar_5min !== undefined ? apgar_5min : null,
            cama_id !== undefined ? cama_id : null,
            observaciones || null,
            estado || null,
            id
        ]);
        
        await client.query('COMMIT');
        console.log('✅ Recién nacido actualizado exitosamente');
        
        res.json({
            success: true,
            message: 'Recién nacido actualizado exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error al actualizar recién nacido:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al actualizar recién nacido'
        });
    } finally {
        client.release();
    }
};

module.exports = {
    getRecienNacidos,
    getRecienNacidosActivos,
    getRecienNacidoById,
    crearRecienNacido,
    actualizarRecienNacido
};

