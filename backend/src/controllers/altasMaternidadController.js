const db = require('../config/db');
const bcrypt = require('bcryptjs');

// GET /api/maternidad/altas - Obtener todas las altas
const getAltas = async (req, res) => {
    try {
        console.log('🔍 getAltas - Obteniendo lista de altas');
        
        const { fecha_desde, fecha_hasta, tipo_alta } = req.query;
        
        let query = `
            SELECT 
                am.*,
                u.nombre_completo as madre_nombre,
                u.dni as madre_dni,
                rn.nombre as rn_nombre,
                rn.sexo as rn_sexo,
                rn.peso_nacimiento as rn_peso,
                p.fecha_hora_parto,
                ui.nombre_completo as medico_nombre
            FROM altas_maternidad am
            LEFT JOIN usuarios u ON am.madre_id = u.id
            LEFT JOIN recien_nacidos rn ON am.recien_nacido_id = rn.id
            LEFT JOIN partos p ON am.parto_id = p.id
            LEFT JOIN usuarios_internos ui ON am.medico_id = ui.id
        `;
        
        const conditions = [];
        const values = [];
        let paramCount = 1;
        
        if (fecha_desde) {
            conditions.push(`am.fecha_hora_alta >= $${paramCount}`);
            values.push(fecha_desde);
            paramCount++;
        }
        
        if (fecha_hasta) {
            conditions.push(`am.fecha_hora_alta <= $${paramCount}`);
            values.push(fecha_hasta);
            paramCount++;
        }
        
        if (tipo_alta) {
            conditions.push(`am.tipo_alta = $${paramCount}`);
            values.push(tipo_alta);
            paramCount++;
        }
        
        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }
        
        query += ' ORDER BY am.fecha_hora_alta DESC';
        
        const result = await db.query(query, values);
        console.log('✅ getAltas - Resultado:', result.rows.length, 'altas encontradas');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener altas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener altas'
        });
    }
};

// GET /api/maternidad/altas/:id - Obtener una alta específica
const getAltaById = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('🔍 getAltaById - Obteniendo alta ID:', id);
        
        const query = `
            SELECT 
                am.*,
                u.nombre_completo as madre_nombre,
                u.dni as madre_dni,
                u.telefono as madre_telefono,
                rn.nombre as rn_nombre,
                rn.sexo as rn_sexo,
                rn.peso_nacimiento as rn_peso,
                rn.talla_nacimiento as rn_talla,
                p.fecha_hora_parto,
                p.tipo_parto,
                ui.nombre_completo as medico_nombre
            FROM altas_maternidad am
            LEFT JOIN usuarios u ON am.madre_id = u.id
            LEFT JOIN recien_nacidos rn ON am.recien_nacido_id = rn.id
            LEFT JOIN partos p ON am.parto_id = p.id
            LEFT JOIN usuarios_internos ui ON am.medico_id = ui.id
            WHERE am.id = $1
        `;
        
        const result = await db.query(query, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Alta no encontrada'
            });
        }
        
        console.log('✅ getAltaById - Alta encontrada');
        
        res.json({
            success: true,
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al obtener alta por ID:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener alta'
        });
    }
};

// POST /api/maternidad/altas - Registrar nueva alta
const crearAlta = async (req, res) => {
    const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        console.log('✅ crearAlta - Registrando nueva alta');
        
        const {
            parto_id,
            recien_nacido_id,
            fecha_hora_alta,
            tipo_alta,
            condiciones_alta,
            instrucciones_seguimiento,
            proxima_consulta,
            medico_id,
            profesional_id, // Para profesionales sin usuario_interno
            observaciones,
            es_fallecido, // Nuevo campo para indicar si es fallecimiento
            tipo_fallecido // Nuevo campo: 'madre', 'bebe', 'ambos'
        } = req.body;
        
        // Validaciones básicas
        if (!parto_id || !fecha_hora_alta) {
            throw new Error('Faltan datos obligatorios: parto_id, fecha_hora_alta');
        }
        
        // Validar según si es fallecimiento o alta normal
        if (es_fallecido) {
            if (!tipo_fallecido) {
                throw new Error('Faltan datos obligatorios: tipo_fallecido (requerido cuando es fallecimiento)');
            }
        } else {
            if (!tipo_alta) {
                throw new Error('Faltan datos obligatorios: tipo_alta (requerido cuando es alta normal)');
            }
        }
        
        // Verificar que el parto existe
        const partoQuery = `
            SELECT id, madre_id, estado FROM partos WHERE id = $1
        `;
        const partoResult = await client.query(partoQuery, [parto_id]);
        
        if (partoResult.rows.length === 0) {
            throw new Error('Parto no encontrado');
        }
        
        const madre_id = partoResult.rows[0].madre_id;
        
        // Si es alta de recién nacido, verificar que existe y pertenece al parto
        if (recien_nacido_id) {
            const rnQuery = `
                SELECT id, parto_id, estado FROM recien_nacidos WHERE id = $1
            `;
            const rnResult = await client.query(rnQuery, [recien_nacido_id]);
            
            if (rnResult.rows.length === 0) {
                throw new Error('Recién nacido no encontrado');
            }
            
            if (rnResult.rows[0].parto_id !== parseInt(parto_id)) {
                throw new Error('El recién nacido no pertenece a este parto');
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
        
        // Validar según si es fallecimiento o alta normal
        if (es_fallecido) {
            // Validaciones para fallecimiento
            if (!tipo_fallecido || !['madre', 'bebe', 'ambos'].includes(tipo_fallecido)) {
                throw new Error('Si es fallecimiento, debe especificar tipo_fallecido: madre, bebe o ambos');
            }
            // Validar que si falleció el bebé o ambos, hay recién nacido
            if ((tipo_fallecido === 'bebe' || tipo_fallecido === 'ambos') && !recien_nacido_id) {
                throw new Error('Para fallecimiento de bebé, debe especificar recien_nacido_id');
            }
        } else {
            // Validaciones para alta normal
            if (tipo_alta === 'bebe' && !recien_nacido_id) {
                throw new Error('Para alta de bebé se debe especificar recien_nacido_id');
            }
            
            if (tipo_alta === 'conjunta' && !recien_nacido_id) {
                throw new Error('Para alta conjunta se debe especificar recien_nacido_id');
            }
        }
        
        // Insertar alta
        const insertQuery = `
            INSERT INTO altas_maternidad (
                parto_id, madre_id, recien_nacido_id, fecha_hora_alta,
                tipo_alta, condiciones_alta, instrucciones_seguimiento,
                proxima_consulta, medico_id, observaciones,
                es_fallecido, tipo_fallecido
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING *
        `;
        
        const result = await client.query(insertQuery, [
            parto_id,
            madre_id,
            recien_nacido_id || null,
            fecha_hora_alta,
            es_fallecido ? null : (tipo_alta || null), // Si es fallecimiento, tipo_alta es NULL
            condiciones_alta || null,
            instrucciones_seguimiento || null,
            proxima_consulta || null,
            medicoIdFinal || null,
            observaciones || null,
            es_fallecido || false,
            tipo_fallecido || null
        ]);
        
        // Actualizar estados según si es fallecimiento o alta normal
        if (es_fallecido) {
            // Caso de fallecimiento
            if (tipo_fallecido === 'madre' || tipo_fallecido === 'ambos') {
                // La madre falleció, marcar parto como fallecido
                await client.query(
                    `UPDATE partos SET estado = 'fallecido', updated_at = NOW() WHERE id = $1`,
                    [parto_id]
                );
                // Liberar cama de la madre
                await client.query(
                    `UPDATE partos SET cama_id = NULL WHERE id = $1`,
                    [parto_id]
                );
            }
            
            if (tipo_fallecido === 'bebe' || tipo_fallecido === 'ambos') {
                // El bebé falleció, marcar RN como fallecido
                if (recien_nacido_id) {
                    await client.query(
                        `UPDATE recien_nacidos SET estado = 'fallecido', updated_at = NOW() WHERE id = $1`,
                        [recien_nacido_id]
                    );
                    // Liberar cama del RN
                    await client.query(
                        `UPDATE recien_nacidos SET cama_id = NULL WHERE id = $1`,
                        [recien_nacido_id]
                    );
                }
            }
            
            // Si ambos fallecieron, también finalizar el parto
            if (tipo_fallecido === 'ambos') {
                await client.query(
                    `UPDATE partos SET estado = 'fallecido', updated_at = NOW() WHERE id = $1`,
                    [parto_id]
                );
            }
        } else {
            // Caso de alta normal
            if (tipo_alta === 'madre' || tipo_alta === 'conjunta' || tipo_alta === 'separada') {
                // Si la madre se da de alta, finalizar el parto
                await client.query(
                    `UPDATE partos SET estado = 'finalizado', updated_at = NOW() WHERE id = $1`,
                    [parto_id]
                );
            }
            
            if (tipo_alta === 'bebe' || tipo_alta === 'conjunta' || tipo_alta === 'separada') {
                // Si el bebé se da de alta, actualizar estado del RN
                if (recien_nacido_id) {
                    await client.query(
                        `UPDATE recien_nacidos SET estado = 'alta', updated_at = NOW() WHERE id = $1`,
                        [recien_nacido_id]
                    );
                }
            }
            
            // Liberar camas si corresponde
            // Liberar cama de la madre (si el parto se finaliza)
            if (tipo_alta === 'madre' || tipo_alta === 'conjunta' || tipo_alta === 'separada') {
                await client.query(
                    `UPDATE partos SET cama_id = NULL WHERE id = $1`,
                    [parto_id]
                );
            }
            
            // Liberar cama del RN (si se da de alta)
            if (tipo_alta === 'bebe' || tipo_alta === 'conjunta' || tipo_alta === 'separada') {
                if (recien_nacido_id) {
                    await client.query(
                        `UPDATE recien_nacidos SET cama_id = NULL WHERE id = $1`,
                        [recien_nacido_id]
                    );
                }
            }
        }
        
        await client.query('COMMIT');
        console.log('✅ Alta registrada exitosamente, ID:', result.rows[0].id);
        
        res.status(201).json({
            success: true,
            message: 'Alta registrada exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error al registrar alta:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al registrar alta'
        });
    } finally {
        client.release();
    }
};

module.exports = {
    getAltas,
    getAltaById,
    crearAlta
};

