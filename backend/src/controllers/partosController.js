const db = require('../config/db');
const bcrypt = require('bcryptjs');

// GET /api/maternidad/partos - Obtener todos los partos
const getPartos = async (req, res) => {
    try {
        console.log('🔍 getPartos - Obteniendo lista de partos');
        
        const { estado, fecha_desde, fecha_hasta } = req.query;
        
        let query = `
            SELECT 
                p.*,
                u.nombre_completo as madre_nombre,
                u.dni as madre_dni,
                ui.nombre_completo as medico_nombre,
                cm.numero_cama,
                cm.nombre_cama,
                COUNT(rn.id) as total_recien_nacidos
            FROM partos p
            LEFT JOIN usuarios u ON p.madre_id = u.id
            LEFT JOIN usuarios_internos ui ON p.medico_id = ui.id
            LEFT JOIN camas_maternidad cm ON p.cama_id = cm.id
            LEFT JOIN recien_nacidos rn ON p.id = rn.parto_id
        `;
        
        const conditions = [];
        const values = [];
        let paramCount = 1;
        
        if (estado) {
            conditions.push(`p.estado = $${paramCount}`);
            values.push(estado);
            paramCount++;
        }
        
        if (fecha_desde) {
            conditions.push(`p.fecha_hora_parto >= $${paramCount}`);
            values.push(fecha_desde);
            paramCount++;
        }
        
        if (fecha_hasta) {
            // Incluir todo el día hasta las 23:59:59
            conditions.push(`p.fecha_hora_parto <= $${paramCount}::date + INTERVAL '1 day' - INTERVAL '1 second'`);
            values.push(fecha_hasta);
            paramCount++;
        }
        
        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }
        
        query += ' GROUP BY p.id, u.nombre_completo, u.dni, ui.nombre_completo, cm.numero_cama, cm.nombre_cama';
        query += ' ORDER BY p.fecha_hora_parto DESC';
        
        const result = await db.query(query, values);
        console.log('✅ getPartos - Resultado:', result.rows.length, 'partos encontrados');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener partos:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener partos'
        });
    }
};

// GET /api/maternidad/partos/activos - Obtener solo partos activos
const getPartosActivos = async (req, res) => {
    try {
        console.log('🔍 getPartosActivos - Obteniendo partos activos');
        
        const query = `
            SELECT 
                p.*,
                u.nombre_completo as madre_nombre,
                u.dni as madre_dni,
                ui.nombre_completo as medico_nombre,
                cm.numero_cama,
                cm.nombre_cama,
                COUNT(rn.id) as total_recien_nacidos
            FROM partos p
            LEFT JOIN usuarios u ON p.madre_id = u.id
            LEFT JOIN usuarios_internos ui ON p.medico_id = ui.id
            LEFT JOIN camas_maternidad cm ON p.cama_id = cm.id
            LEFT JOIN recien_nacidos rn ON p.id = rn.parto_id
            WHERE p.estado = 'activo'
            GROUP BY p.id, u.nombre_completo, u.dni, ui.nombre_completo, cm.numero_cama, cm.nombre_cama
            ORDER BY p.fecha_hora_parto DESC
        `;
        
        const result = await db.query(query);
        console.log('✅ getPartosActivos - Resultado:', result.rows.length, 'partos activos');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener partos activos:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener partos activos'
        });
    }
};

// GET /api/maternidad/partos/:id - Obtener un parto específico con detalles
const getPartoById = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('🔍 getPartoById - Obteniendo parto ID:', id);
        
        // Obtener información del parto
        const partoQuery = `
            SELECT 
                p.*,
                u.nombre_completo as madre_nombre,
                u.dni as madre_dni,
                u.fecha_nacimiento as madre_fecha_nacimiento,
                u.sexo as madre_sexo,
                u.telefono as madre_telefono,
                u.direccion as madre_direccion,
                ui.nombre_completo as medico_nombre,
                cm.numero_cama,
                cm.nombre_cama
            FROM partos p
            LEFT JOIN usuarios u ON p.madre_id = u.id
            LEFT JOIN usuarios_internos ui ON p.medico_id = ui.id
            LEFT JOIN camas_maternidad cm ON p.cama_id = cm.id
            WHERE p.id = $1
        `;
        const partoResult = await db.query(partoQuery, [id]);
        
        if (partoResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Parto no encontrado'
            });
        }
        
        // Obtener recién nacidos del parto
        const rnQuery = `
            SELECT 
                rn.*,
                cm_rn.numero_cama as cuna_numero,
                cm_rn.nombre_cama as cuna_nombre
            FROM recien_nacidos rn
            LEFT JOIN camas_maternidad cm_rn ON rn.cama_id = cm_rn.id
            WHERE rn.parto_id = $1
            ORDER BY rn.fecha_hora_nacimiento
        `;
        const rnResult = await db.query(rnQuery, [id]);
        
        const partoData = {
            ...partoResult.rows[0],
            recien_nacidos: rnResult.rows
        };
        
        console.log('✅ getPartoById - Parto encontrado');
        
        res.json({
            success: true,
            data: partoData
        });
        
    } catch (error) {
        console.error('❌ Error al obtener parto por ID:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener parto'
        });
    }
};

// POST /api/maternidad/partos - Crear nuevo parto
const crearParto = async (req, res) => {
    const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        console.log('🤱 crearParto - Creando nuevo parto');
        
        const {
            madre_id,
            cama_id,
            fecha_hora_parto,
            tipo_parto,
            medico_id,
            profesional_id, // Para profesionales sin usuario_interno
            complicaciones,
            observaciones
        } = req.body;
        
        // Validaciones
        if (!madre_id || !fecha_hora_parto || !tipo_parto) {
            throw new Error('Faltan datos obligatorios: madre_id, fecha_hora_parto, tipo_parto');
        }
        
        // Verificar que la madre existe
        const madreQuery = `
            SELECT id, nombre_completo FROM usuarios WHERE id = $1
        `;
        const madreResult = await client.query(madreQuery, [madre_id]);
        
        if (madreResult.rows.length === 0) {
            throw new Error('Madre no encontrada');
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
            `;
            const ocupadaResult = await client.query(ocupadaQuery, [cama_id]);
            
            if (ocupadaResult.rows.length > 0) {
                throw new Error('La cama ya está ocupada');
            }
        }
        
        // Manejar médico: puede venir como medico_id (usuario_interno) o profesional_id
        let medicoIdFinal = medico_id;
        
        if (profesional_id && !medico_id) {
            // Si se envió profesional_id, buscar o crear usuario_interno
            const profesionalQuery = `
                SELECT id, nombre, usuario_interno_id FROM profesionales WHERE id = $1
            `;
            const profesionalResult = await client.query(profesionalQuery, [profesional_id]);
            
            if (profesionalResult.rows.length === 0) {
                throw new Error('Profesional no encontrado');
            }
            
            const profesional = profesionalResult.rows[0];
            
            if (profesional.usuario_interno_id) {
                // Ya tiene usuario_interno, usarlo
                medicoIdFinal = profesional.usuario_interno_id;
            } else {
                // No tiene usuario_interno, buscar por nombre o crear uno básico
                const nombreProf = profesional.nombre.trim();
                
                // Buscar usuario_interno por nombre similar
                const buscarUsuarioQuery = `
                    SELECT id FROM usuarios_internos 
                    WHERE LOWER(nombre_completo) LIKE LOWER($1) 
                    AND estado = 'activo'
                    LIMIT 1
                `;
                const buscarUsuarioResult = await client.query(buscarUsuarioQuery, [`%${nombreProf}%`]);
                
                if (buscarUsuarioResult.rows.length > 0) {
                    // Encontró uno, usarlo y actualizar el profesional
                    medicoIdFinal = buscarUsuarioResult.rows[0].id;
                    await client.query(
                        'UPDATE profesionales SET usuario_interno_id = $1 WHERE id = $2',
                        [medicoIdFinal, profesional_id]
                    );
                } else {
                    // No encontró, crear un usuario_interno básico
                    // Generar usuario y email basado en el nombre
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
                    // Contraseña por defecto (debería cambiarse después)
                    const contrasenaDefault = await bcrypt.hash('hospital123', 10);
                    const crearUsuarioResult = await client.query(crearUsuarioQuery, [
                        nombreProf,
                        usuario,
                        email,
                        contrasenaDefault
                    ]);
                    
                    medicoIdFinal = crearUsuarioResult.rows[0].id;
                    
                    // Actualizar el profesional con el nuevo usuario_interno_id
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
        
        // Insertar parto
        const insertQuery = `
            INSERT INTO partos (
                madre_id, cama_id, fecha_hora_parto, tipo_parto, 
                medico_id, complicaciones, observaciones, estado
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, 'activo')
            RETURNING *
        `;
        
        const result = await client.query(insertQuery, [
            madre_id,
            cama_id || null,
            fecha_hora_parto,
            tipo_parto,
            medicoIdFinal || null,
            complicaciones || null,
            observaciones || null
        ]);
        
        await client.query('COMMIT');
        console.log('✅ Parto creado exitosamente, ID:', result.rows[0].id);
        
        res.status(201).json({
            success: true,
            message: 'Parto registrado exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error al crear parto:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al registrar parto'
        });
    } finally {
        client.release();
    }
};

// PUT /api/maternidad/partos/:id - Actualizar parto
const actualizarParto = async (req, res) => {
    const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        console.log('🤱 actualizarParto - Actualizando parto ID:', req.params.id);
        
        const { id } = req.params;
        const {
            cama_id,
            fecha_hora_parto,
            tipo_parto,
            medico_id,
            complicaciones,
            observaciones,
            estado
        } = req.body;
        
        // Verificar que el parto existe
        const partoQuery = `
            SELECT id, estado FROM partos WHERE id = $1
        `;
        const partoResult = await client.query(partoQuery, [id]);
        
        if (partoResult.rows.length === 0) {
            throw new Error('Parto no encontrado');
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
                
                // Verificar que la cama no esté ocupada por otro parto activo
                const ocupadaQuery = `
                    SELECT id FROM partos 
                    WHERE cama_id = $1 AND estado = 'activo' AND id != $2
                `;
                const ocupadaResult = await client.query(ocupadaQuery, [cama_id, id]);
                
                if (ocupadaResult.rows.length > 0) {
                    throw new Error('La cama ya está ocupada por otro parto');
                }
            }
        }
        
        // Verificar médico si se proporciona
        if (medico_id) {
            const medicoQuery = `
                SELECT id FROM usuarios_internos WHERE id = $1 AND estado = 'activo'
            `;
            const medicoResult = await client.query(medicoQuery, [medico_id]);
            
            if (medicoResult.rows.length === 0) {
                throw new Error('Médico no encontrado o inactivo');
            }
        }
        
        // Actualizar parto
        const updateQuery = `
            UPDATE partos
            SET cama_id = COALESCE($1, cama_id),
                fecha_hora_parto = COALESCE($2, fecha_hora_parto),
                tipo_parto = COALESCE($3, tipo_parto),
                medico_id = COALESCE($4, medico_id),
                complicaciones = COALESCE($5, complicaciones),
                observaciones = COALESCE($6, observaciones),
                estado = COALESCE($7, estado),
                updated_at = NOW()
            WHERE id = $8
            RETURNING *
        `;
        
        const result = await client.query(updateQuery, [
            cama_id !== undefined ? cama_id : null,
            fecha_hora_parto || null,
            tipo_parto || null,
            medico_id || null,
            complicaciones || null,
            observaciones || null,
            estado || null,
            id
        ]);
        
        await client.query('COMMIT');
        console.log('✅ Parto actualizado exitosamente');
        
        res.json({
            success: true,
            message: 'Parto actualizado exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error al actualizar parto:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al actualizar parto'
        });
    } finally {
        client.release();
    }
};

module.exports = {
    getPartos,
    getPartosActivos,
    getPartoById,
    crearParto,
    actualizarParto
};

