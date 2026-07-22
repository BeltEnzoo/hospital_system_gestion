const db = require('../config/db');

// Obtener camas UTI disponibles
const getCamasDisponibles = async (req, res) => {
    try {
        console.log('🔍 getCamasDisponibles - Obteniendo camas UTI disponibles');
        
        const query = `
            SELECT 
                cu.id,
                cu.numero_cama,
                cu.nombre_cama,
                cu.activa,
                cu.equipamiento,
                CASE 
                    WHEN iu.id IS NOT NULL AND iu.estado = 'activo' THEN 'ocupada'
                    ELSE 'disponible'
                END as estado_cama,
                iu.id as ingreso_activo_id,
                u.nombre_completo as paciente_actual,
                iu.prioridad as prioridad_actual
            FROM camas_uti cu
            LEFT JOIN ingresos_uti iu ON cu.id = iu.cama_uti_id AND iu.estado = 'activo'
            LEFT JOIN usuarios u ON iu.paciente_id = u.id
            WHERE cu.activa = true
            ORDER BY cu.numero_cama
        `;
        
        const result = await db.query(query);
        console.log('✅ getCamasDisponibles - Resultado:', result.rows);
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener camas UTI:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener camas UTI disponibles'
        });
    }
};

// Obtener médicos UTI disponibles
const getMedicosUti = async (req, res) => {
    try {
        console.log('🔍 getMedicosUti - Obteniendo médicos UTI');
        
        const query = `
            SELECT 
                ui.id,
                ui.nombre_completo as nombre,
                ui.rol as especialidad,
                ui.estado as activo
            FROM usuarios_internos ui
            WHERE ui.estado = 'activo' 
            AND ui.rol = 'medico_terapia'
            ORDER BY ui.nombre_completo
        `;
        
        const result = await db.query(query);
        console.log('✅ getMedicosUti - Resultado:', result.rows);
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener médicos UTI:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener médicos UTI'
        });
    }
};

// Crear nuevo ingreso a UTI
const crearIngreso = async (req, res) => {
  const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        console.log('🏥 crearIngreso - Iniciando transacción para nuevo ingreso UTI');
        
        const {
            // Datos del paciente
            nombre,
            apellido,
            dni,
            fechaNacimiento,
            sexo,
            telefono,
            direccion,
            contactoEmergencia,
            telefonoEmergencia,
            
            // Datos médicos
            diagnostico,
            diagnosticoSecundario,
            motivoIngreso,
            antecedentes,
            alergias,
            medicamentosActuales,
            
            // Datos de ingreso
            cama,
            medicoResponsable,
            procedencia,
            fechaIngreso,
            prioridad,
            
            // Signos vitales iniciales
            presionSistolica,
            presionDiastolica,
            frecuenciaCardiaca,
            temperatura,
            saturacionOxigeno,
            frecuenciaRespiratoria,
            peso,
            talla,
            
            // Indicaciones iniciales
            indicaciones
        } = req.body;

        // Validaciones básicas
        if (!nombre || !apellido || !dni || !diagnostico || !motivoIngreso || !cama || !medicoResponsable) {
            throw new Error('Faltan datos obligatorios para el ingreso');
        }

        // 1. Verificar si el paciente ya existe o crear uno nuevo
        let pacienteId;
        
        if (pacienteId && pacienteId !== '') {
            // Si se proporciona un ID de paciente, verificar que existe
            const pacienteQuery = `
                SELECT id FROM usuarios 
                WHERE id = $1 AND rol = 'paciente'
            `;
            const pacienteResult = await client.query(pacienteQuery, [pacienteId]);
            
            if (pacienteResult.rows.length > 0) {
                pacienteId = pacienteResult.rows[0].id;
                console.log('👤 Paciente existente seleccionado, ID:', pacienteId);
            } else {
                throw new Error('Paciente seleccionado no válido');
            }
        } else {
            // Buscar por DNI
            const pacienteQuery = `
                SELECT id FROM usuarios 
                WHERE dni = $1 AND rol = 'paciente'
            `;
            const pacienteResult = await client.query(pacienteQuery, [dni]);
            
            if (pacienteResult.rows.length > 0) {
                // Paciente existe, usar su ID
                pacienteId = pacienteResult.rows[0].id;
                console.log('👤 Paciente existente encontrado por DNI, ID:', pacienteId);
            } else {
                // Crear nuevo paciente (solo campos básicos que existen en la tabla)
                const nuevoPacienteQuery = `
                    INSERT INTO usuarios (
                        nombre_completo, dni, fecha_nacimiento, sexo, 
                        telefono, direccion, rol, estado
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                    RETURNING id
                `;
                
                const nombreCompleto = `${nombre} ${apellido}`;
                const nuevoPacienteResult = await client.query(nuevoPacienteQuery, [
                    nombreCompleto, dni, fechaNacimiento, sexo,
                    telefono, direccion, 'paciente', 'aprobado'
                ]);
                
                pacienteId = nuevoPacienteResult.rows[0].id;
                console.log('👤 Nuevo paciente creado, ID:', pacienteId);
            }
        }

        // 2. Verificar que la cama esté disponible
        const camaQuery = `
            SELECT id, numero_cama FROM camas_uti 
            WHERE numero_cama = $1 AND activa = true
        `;
        const camaResult = await client.query(camaQuery, [cama]);
        
        if (camaResult.rows.length === 0) {
            throw new Error('Cama UTI no válida o inactiva');
        }
        
        const camaId = camaResult.rows[0].id;
        
        // Verificar que la cama no esté ocupada
        const camaOcupadaQuery = `
            SELECT iu.id, iu.estado, cu.numero_cama 
            FROM ingresos_uti iu 
            JOIN camas_uti cu ON iu.cama_uti_id = cu.id 
            WHERE cu.numero_cama = $1 AND iu.estado = 'activo'
        `;
        const camaOcupadaResult = await client.query(camaOcupadaQuery, [cama]);
        
        console.log('🔍 Verificando cama:', cama);
        console.log('🔍 Resultado de verificación:', camaOcupadaResult.rows);
        
        if (camaOcupadaResult.rows.length > 0) {
            console.log('❌ Cama ocupada por:', camaOcupadaResult.rows[0]);
            throw new Error('La cama seleccionada ya está ocupada');
        }
        
        console.log('✅ Cama disponible');

        // 3. Obtener ID del médico responsable
        const medicoQuery = `
            SELECT id FROM usuarios_internos 
            WHERE nombre_completo = $1 AND estado = 'activo'
        `;
        const medicoResult = await client.query(medicoQuery, [medicoResponsable]);
        
        if (medicoResult.rows.length === 0) {
            throw new Error('Médico responsable no encontrado');
        }
        
        const medicoId = medicoResult.rows[0].id;

        // 4. Crear el ingreso a UTI
        const ingresoQuery = `
            INSERT INTO ingresos_uti (
                paciente_id, cama_uti_id, medico_responsable_id,
                diagnostico_principal, diagnostico_secundario, motivo_ingreso,
                antecedentes, alergias, medicamentos_actuales,
                procedencia, fecha_ingreso, prioridad, estado
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
            RETURNING id
        `;
        
        const ingresoResult = await client.query(ingresoQuery, [
            pacienteId, camaId, medicoId,
            diagnostico, diagnosticoSecundario, motivoIngreso,
            antecedentes, alergias, medicamentosActuales,
            procedencia, fechaIngreso, prioridad, 'activo'
        ]);
        
        const ingresoId = ingresoResult.rows[0].id;
        console.log('🏥 Ingreso UTI creado, ID:', ingresoId);

        // 5. Registrar signos vitales iniciales
        if (presionSistolica || presionDiastolica || frecuenciaCardiaca || temperatura || 
            saturacionOxigeno || frecuenciaRespiratoria || peso || talla) {
            
            const signosQuery = `
                INSERT INTO signos_vitales_uti (
                    ingreso_uti_id, presion_sistolica, presion_diastolica,
                    frecuencia_cardiaca, temperatura, saturacion_oxigeno,
                    frecuencia_respiratoria, peso, talla, registrado_por
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            `;
            
            await client.query(signosQuery, [
                ingresoId, presionSistolica, presionDiastolica,
                frecuenciaCardiaca, temperatura, saturacionOxigeno,
                frecuenciaRespiratoria, peso, talla, medicoId
            ]);
            
            console.log('💓 Signos vitales iniciales registrados');
        }

        // 6. Registrar indicaciones iniciales
        if (indicaciones && indicaciones.length > 0) {
            for (const indicacion of indicaciones) {
                const indicacionQuery = `
                    INSERT INTO indicaciones_uti (
                        ingreso_uti_id, medico_id, medicamento, dosis,
                        frecuencia, via_administracion, observaciones,
                        estado, prioridad
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                `;
                
                await client.query(indicacionQuery, [
                    ingresoId, medicoId, indicacion.medicamento, indicacion.dosis,
                    indicacion.frecuencia, indicacion.via, indicacion.observaciones,
                    'activa', prioridad
                ]);
            }
            
            console.log('💊 Indicaciones iniciales registradas:', indicaciones.length);
        }

        await client.query('COMMIT');
        console.log('✅ Transacción completada exitosamente');

        res.json({
            success: true,
            message: 'Paciente ingresado exitosamente a UTI',
            data: {
                ingresoId,
                pacienteId,
                camaId,
                medicoId
            }
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error en crearIngreso:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al crear ingreso a UTI'
        });
    } finally {
        client.release();
    }
};

// Obtener pacientes activos en UTI
const getPacientesActivos = async (req, res) => {
    try {
        console.log('🔍 getPacientesActivos - Obteniendo pacientes activos en UTI');
        
        const query = `
            SELECT 
                iu.id as ingreso_id,
                iu.paciente_id,
                u.nombre_completo as paciente_nombre,
                u.dni as paciente_dni,
                u.fecha_nacimiento,
                cu.numero_cama,
                cu.nombre_cama,
                ui.nombre_completo as medico_nombre,
                iu.diagnostico_principal,
                iu.prioridad,
                iu.fecha_ingreso,
                iu.estado,
                -- Signos vitales más recientes
                sv.presion_sistolica,
                sv.presion_diastolica,
                sv.frecuencia_cardiaca,
                sv.temperatura,
                sv.saturacion_oxigeno,
                sv.tiene_alerta,
                sv.tipo_alerta
            FROM ingresos_uti iu
            JOIN usuarios u ON iu.paciente_id = u.id
            JOIN camas_uti cu ON iu.cama_uti_id = cu.id
            JOIN usuarios_internos ui ON iu.medico_responsable_id = ui.id
            LEFT JOIN LATERAL (
                SELECT * FROM signos_vitales_uti sv2
                WHERE sv2.ingreso_uti_id = iu.id
                ORDER BY sv2.fecha_registro DESC
                LIMIT 1
            ) sv ON true
            WHERE iu.estado = 'activo'
            ORDER BY cu.numero_cama
        `;
        
        const result = await db.query(query);
        console.log('✅ getPacientesActivos - Resultado:', result.rows.length, 'pacientes');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener pacientes activos:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener pacientes activos en UTI'
        });
    }
};

// Obtener estado completo de todas las camas UTI
const getEstadoCamas = async (req, res) => {
    try {
        console.log('🔍 getEstadoCamas - Obteniendo estado de todas las camas UTI');
        
        const query = `
            SELECT 
                cu.id as cama_id,
                cu.numero_cama,
                cu.nombre_cama,
                cu.activa,
                cu.equipamiento,
                CASE 
                    WHEN iu.id IS NOT NULL AND iu.estado = 'activo' THEN 'ocupada'
                    ELSE 'disponible'
                END as estado_cama,
                iu.id as ingreso_id,
                u.nombre_completo as paciente_nombre,
                u.dni as paciente_dni,
                ui.nombre_completo as medico_nombre,
                iu.diagnostico_principal,
                iu.prioridad,
                iu.fecha_ingreso,
                iu.estado as estado_ingreso,
                -- Signos vitales más recientes
                sv.presion_sistolica,
                sv.presion_diastolica,
                sv.frecuencia_cardiaca,
                sv.temperatura,
                sv.saturacion_oxigeno,
                sv.frecuencia_respiratoria,
                sv.peso,
                sv.talla,
                sv.presion_arterial_media
            FROM camas_uti cu
            LEFT JOIN ingresos_uti iu ON cu.id = iu.cama_uti_id AND iu.estado = 'activo'
            LEFT JOIN usuarios u ON iu.paciente_id = u.id
            LEFT JOIN usuarios_internos ui ON iu.medico_responsable_id = ui.id
            LEFT JOIN LATERAL (
                SELECT * FROM signos_vitales_uti 
                WHERE ingreso_uti_id = iu.id 
                ORDER BY id DESC 
                LIMIT 1
            ) sv ON true
            ORDER BY cu.numero_cama
        `;
        
        const result = await db.query(query);
        console.log('✅ getEstadoCamas - Resultado:', result.rows);
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener estado de camas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener estado de camas UTI'
        });
    }
};

// Liberar cama UTI
const liberarCama = async (req, res) => {
    const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        console.log('🛏️ liberarCama - Iniciando liberación de cama');
        
        const { camaId, motivoEgreso, estadoEgreso } = req.body;
        
        if (!camaId) {
            throw new Error('ID de cama es requerido');
        }

        // 1. Obtener el ingreso activo en la cama
        const ingresoQuery = `
            SELECT id, paciente_id, fecha_ingreso 
            FROM ingresos_uti 
            WHERE cama_uti_id = $1 AND estado = 'activo'
        `;
        const ingresoResult = await client.query(ingresoQuery, [camaId]);
        
        if (ingresoResult.rows.length === 0) {
            throw new Error('No hay paciente activo en esta cama');
        }
        
        const ingresoId = ingresoResult.rows[0].id;
        const pacienteId = ingresoResult.rows[0].paciente_id;
        const fechaIngreso = ingresoResult.rows[0].fecha_ingreso;

        // 2. Actualizar el ingreso a inactivo
        const actualizarIngresoQuery = `
            UPDATE ingresos_uti 
            SET estado = $1, fecha_egreso = CURRENT_TIMESTAMP, motivo_egreso = $2
            WHERE id = $3
        `;
        await client.query(actualizarIngresoQuery, [estadoEgreso || 'alta', motivoEgreso || 'Alta médica', ingresoId]);

        // 3. Obtener equipamiento actual de la cama antes de liberarla
        const equipamientoQuery = `
            SELECT equipamiento FROM camas_uti WHERE id = $1
        `;
        const equipamientoResult = await client.query(equipamientoQuery, [camaId]);
        const equipamientoUsado = equipamientoResult.rows[0]?.equipamiento || {};

        // 4. Crear registro en historial UTI
        // Calcular duración en formato INTERVAL de PostgreSQL
        const fechaEgreso = new Date();
        const duracionMs = fechaEgreso - new Date(fechaIngreso);
        const duracionHoras = Math.floor(duracionMs / (1000 * 60 * 60));
        const duracionDias = Math.floor(duracionHoras / 24);
        const duracionInterval = duracionDias > 0 ? `${duracionDias} days ${duracionHoras % 24} hours` : `${duracionHoras} hours`;
        
        const historialQuery = `
            INSERT INTO historial_uti (
                ingreso_uti_id, paciente_id, fecha_egreso, estado_egreso,
                motivo_egreso, duracion_estancia, equipamiento_usado
            ) VALUES ($1, $2, CURRENT_TIMESTAMP, $3, $4, $5::INTERVAL, $6)
        `;
        await client.query(historialQuery, [
            ingresoId, pacienteId, estadoEgreso || 'alta_medica', 
            motivoEgreso || 'Alta médica', duracionInterval, JSON.stringify(equipamientoUsado)
        ]);

        await client.query('COMMIT');
        console.log('✅ Cama liberada exitosamente');

        res.json({
            success: true,
            message: 'Cama liberada exitosamente',
            data: {
                camaId,
                ingresoId,
                pacienteId
            }
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error en liberarCama:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al liberar cama UTI'
        });
    } finally {
        client.release();
    }
};

// Asignar paciente a cama UTI
const asignarCama = async (req, res) => {
    const client = await db.connect();
    
    try {
        await client.query('BEGIN');
        console.log('🛏️ asignarCama - Iniciando asignación de cama');
        
        const { camaId, ingresoId } = req.body;
        
        if (!camaId || !ingresoId) {
            throw new Error('ID de cama e ingreso son requeridos');
        }

        // 1. Verificar que la cama esté disponible
        const camaQuery = `
            SELECT id, numero_cama FROM camas_uti 
            WHERE id = $1 AND activa = true
        `;
        const camaResult = await client.query(camaQuery, [camaId]);
        
        if (camaResult.rows.length === 0) {
            throw new Error('Cama no válida o inactiva');
        }

        // 2. Verificar que la cama no esté ocupada
        const camaOcupadaQuery = `
            SELECT id FROM ingresos_uti 
            WHERE cama_uti_id = $1 AND estado = 'activo'
        `;
        const camaOcupadaResult = await client.query(camaOcupadaQuery, [camaId]);
        
        if (camaOcupadaResult.rows.length > 0) {
            throw new Error('La cama ya está ocupada');
        }

        // 3. Verificar que el ingreso existe y está activo
        const ingresoQuery = `
            SELECT id, paciente_id FROM ingresos_uti 
            WHERE id = $1 AND estado = 'activo'
        `;
        const ingresoResult = await client.query(ingresoQuery, [ingresoId]);
        
        if (ingresoResult.rows.length === 0) {
            throw new Error('Ingreso no válido o inactivo');
        }

        // 4. Asignar cama al ingreso
        const asignarQuery = `
            UPDATE ingresos_uti 
            SET cama_uti_id = $1, fecha_ingreso = CURRENT_TIMESTAMP
            WHERE id = $2
        `;
        await client.query(asignarQuery, [camaId, ingresoId]);

        await client.query('COMMIT');
        console.log('✅ Cama asignada exitosamente');

        res.json({
            success: true,
            message: 'Cama asignada exitosamente',
            data: {
                camaId,
                ingresoId,
                numeroCama: camaResult.rows[0].numero_cama
            }
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error en asignarCama:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al asignar cama UTI'
        });
    } finally {
        client.release();
    }
};

// Actualizar equipamiento de cama
const actualizarEquipamiento = async (req, res) => {
    try {
        console.log('🔧 actualizarEquipamiento - Actualizando equipamiento de cama');
        
        const { camaId, equipamiento } = req.body;
        
        console.log('📥 Datos recibidos:', { camaId, equipamiento });
        console.log('📥 Tipo de equipamiento:', typeof equipamiento);
        
        if (!camaId || !equipamiento) {
            throw new Error('ID de cama y equipamiento son requeridos');
        }

        const query = `
            UPDATE camas_uti 
            SET equipamiento = $1, updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
        `;
        
        const result = await db.query(query, [JSON.stringify(equipamiento), camaId]);
        
        if (result.rows.length === 0) {
            throw new Error('Cama no encontrada');
        }

        console.log('✅ Equipamiento actualizado exitosamente');

        res.json({
            success: true,
            message: 'Equipamiento actualizado exitosamente',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('❌ Error en actualizarEquipamiento:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error al actualizar equipamiento'
        });
    }
};

// Obtener indicaciones médicas de UTI
const getIndicacionesMedicas = async (req, res) => {
    try {
        console.log('🔍 getIndicacionesMedicas - Obteniendo indicaciones médicas de UTI');
        
        const query = `
            SELECT 
                i.id as indicacion_id,
                i.medicamento,
                i.dosis,
                i.frecuencia,
                i.via_administracion,
                i.observaciones,
                i.estado,
                i.prioridad,
                i.fecha_indicacion as fecha_creacion,
                i.fecha_suspension as fecha_modificacion,
                -- Información del paciente
                u.nombre_completo as paciente_nombre,
                u.dni as paciente_dni,
                cu.numero_cama,
                -- Información del médico
                ui.nombre_completo as medico_nombre,
                -- Información del ingreso
                iu.diagnostico_principal,
                iu.prioridad as prioridad_ingreso
            FROM indicaciones_uti i
            JOIN ingresos_uti iu ON i.ingreso_uti_id = iu.id
            JOIN usuarios u ON iu.paciente_id = u.id
            JOIN camas_uti cu ON iu.cama_uti_id = cu.id
            JOIN usuarios_internos ui ON i.medico_id = ui.id
            WHERE iu.estado = 'activo'
            ORDER BY i.fecha_indicacion DESC
        `;
        
        const result = await db.query(query);
        console.log('✅ getIndicacionesMedicas - Resultado:', result.rows.length, 'indicaciones');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener indicaciones médicas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener indicaciones médicas de UTI'
        });
    }
};

// Crear nueva indicación médica
const crearIndicacion = async (req, res) => {
    try {
        const {
            ingreso_uti_id,
            medicamento,
            dosis,
            frecuencia,
            via_administracion,
            observaciones,
            prioridad,
            estado
        } = req.body;
        
        console.log('🔍 crearIndicacion - Creando nueva indicación:', {
            ingreso_uti_id,
            medicamento,
            dosis,
            frecuencia,
            via_administracion,
            prioridad
        });
        
        // Validaciones básicas
        if (!ingreso_uti_id || !medicamento || !dosis || !frecuencia || !via_administracion) {
            return res.status(400).json({
                success: false,
                message: 'Faltan datos obligatorios para la indicación'
            });
        }
        
        // Obtener el médico actual (asumiendo que viene del token)
        const medicoId = req.user.id; // Asumiendo que el middleware auth agrega el usuario
        
        // Crear la indicación
        const query = `
            INSERT INTO indicaciones_uti (
                ingreso_uti_id, medico_id, medicamento, dosis,
                frecuencia, via_administracion, observaciones,
                estado, prioridad, fecha_indicacion
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
            RETURNING *
        `;
        
        const result = await db.query(query, [
            ingreso_uti_id,
            medicoId,
            medicamento,
            dosis,
            frecuencia,
            via_administracion,
            observaciones || null,
            estado || 'activa',
            prioridad || 'media'
        ]);
        
        console.log('✅ crearIndicacion - Indicación creada:', result.rows[0]);
        
        res.json({
            success: true,
            message: 'Indicación creada exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al crear indicación:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear indicación',
            error: error.message
        });
    }
};

// Obtener historial de indicaciones de un paciente específico
const getHistorialIndicacionesPaciente = async (req, res) => {
    try {
        const { ingresoId } = req.params;
        
        console.log('🔍 getHistorialIndicacionesPaciente - Obteniendo historial para ingreso:', ingresoId);
        
        const query = `
            SELECT 
                i.id as indicacion_id,
                i.medicamento,
                i.dosis,
                i.frecuencia,
                i.via_administracion,
                i.observaciones,
                i.estado,
                i.prioridad,
                i.fecha_indicacion as fecha_creacion,
                i.fecha_suspension as fecha_modificacion,
                i.fecha_completacion,
                -- Información del médico
                ui.nombre_completo as medico_nombre
            FROM indicaciones_uti i
            JOIN ingresos_uti iu ON i.ingreso_uti_id = iu.id
            JOIN usuarios_internos ui ON i.medico_id = ui.id
            WHERE iu.id = $1
            ORDER BY i.fecha_indicacion DESC
        `;
        
        const result = await db.query(query, [ingresoId]);
        console.log('✅ getHistorialIndicacionesPaciente - Resultado:', result.rows.length, 'indicaciones');
        
        res.json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('❌ Error al obtener historial de indicaciones:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener historial de indicaciones del paciente'
        });
    }
};

// Editar indicación médica
const editarIndicacion = async (req, res) => {
    try {
        const { indicacionId } = req.params;
        const {
            medicamento,
            dosis,
            frecuencia,
            via_administracion,
            observaciones,
            prioridad
        } = req.body;
        
        console.log('🔍 editarIndicacion - Editando indicación:', indicacionId);
        
        // Validaciones básicas
        if (!medicamento || !dosis || !frecuencia || !via_administracion) {
            return res.status(400).json({
                success: false,
                message: 'Faltan datos obligatorios para la indicación'
            });
        }
        
        // Actualizar la indicación
        const query = `
            UPDATE indicaciones_uti 
            SET 
                medicamento = $2,
                dosis = $3,
                frecuencia = $4,
                via_administracion = $5,
                observaciones = $6,
                prioridad = $7,
                updated_at = NOW()
            WHERE id = $1
            RETURNING *
        `;
        
        const result = await db.query(query, [
            indicacionId,
            medicamento,
            dosis,
            frecuencia,
            via_administracion,
            observaciones || null,
            prioridad || 'media'
        ]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Indicación no encontrada'
            });
        }
        
        console.log('✅ editarIndicacion - Indicación editada:', result.rows[0]);
        
        res.json({
            success: true,
            message: 'Indicación editada exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al editar indicación:', error);
        res.status(500).json({
            success: false,
            message: 'Error al editar indicación',
            error: error.message
        });
    }
};

// Activar indicación médica
const activarIndicacion = async (req, res) => {
    try {
        const { indicacionId } = req.params;
        
        console.log('🔍 activarIndicacion - Activando indicación:', indicacionId);
        
        // Activar la indicación
        const query = `
            UPDATE indicaciones_uti 
            SET 
                estado = 'activa',
                updated_at = NOW()
            WHERE id = $1
            RETURNING *
        `;
        
        const result = await db.query(query, [indicacionId]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Indicación no encontrada'
            });
        }
        
        console.log('✅ activarIndicacion - Indicación activada:', result.rows[0]);
        
        res.json({
            success: true,
            message: 'Indicación activada exitosamente',
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Error al activar indicación:', error);
        res.status(500).json({
            success: false,
            message: 'Error al activar indicación',
            error: error.message
        });
    }
};

// Marcar indicación como completada
const marcarIndicacionCompletada = async (req, res) => {
    try {
        const { indicacionId } = req.params;
        const { observaciones } = req.body;
        
        console.log('🔍 marcarIndicacionCompletada - Marcando indicación como completada:', indicacionId);
        console.log('🔍 Parámetros recibidos:', { indicacionId, observaciones });
        
        // Verificar que la indicación existe y está activa
        const checkQuery = `
            SELECT i.id, i.estado, u.nombre_completo as paciente_nombre
            FROM indicaciones_uti i
            JOIN ingresos_uti iu ON i.ingreso_uti_id = iu.id
            JOIN usuarios u ON iu.paciente_id = u.id
            WHERE i.id = $1 AND iu.estado = 'activo'
        `;
        
        const checkResult = await db.query(checkQuery, [indicacionId]);
        console.log('🔍 Resultado de verificación:', checkResult.rows);
        
        if (checkResult.rows.length === 0) {
            console.log('❌ Indicación no encontrada o paciente no activo');
            return res.status(404).json({
                success: false,
                message: 'Indicación no encontrada o paciente no activo'
            });
        }
        
        if (checkResult.rows[0].estado === 'completada') {
            return res.status(400).json({
                success: false,
                message: 'La indicación ya está marcada como completada'
            });
        }
        
        // Marcar como completada
        const updateQuery = `
            UPDATE indicaciones_uti 
            SET 
                estado = 'completada',
                fecha_completacion = NOW(),
                updated_at = NOW()
            WHERE id = $1
            RETURNING *
        `;
        
        console.log('🔍 Ejecutando query de actualización:', updateQuery);
        const result = await db.query(updateQuery, [indicacionId]);
        console.log('🔍 Resultado de actualización:', result.rows);
        
        console.log('✅ marcarIndicacionCompletada - Indicación marcada como completada');
        
        res.json({
            success: true,
            message: 'Indicación marcada como completada exitosamente',
            data: {
                indicacion_id: result.rows[0].id,
                estado: result.rows[0].estado,
                fecha_completado: result.rows[0].fecha_completacion,
                paciente: checkResult.rows[0].paciente_nombre
            }
        });
        
    } catch (error) {
        console.error('❌ Error al marcar indicación como completada:', error);
        console.error('❌ Stack trace:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Error al marcar indicación como completada',
            error: error.message
        });
    }
};

module.exports = {
    getCamasDisponibles,
    getMedicosUti,
    crearIngreso,
    getPacientesActivos,
    getEstadoCamas,
    liberarCama,
    asignarCama,
    actualizarEquipamiento,
    getIndicacionesMedicas,
    crearIndicacion,
    getHistorialIndicacionesPaciente,
    editarIndicacion,
    activarIndicacion,
    marcarIndicacionCompletada
};
