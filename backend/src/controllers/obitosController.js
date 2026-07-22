const db = require('../config/db');

// GET /api/estadisticas/obitos - Obtener todos los óbitos con filtros
const getObitos = async (req, res) => {
    try {
        console.log('🔍 getObitos - Obteniendo lista de óbitos');
        
        const { fecha_desde, fecha_hasta, modulo } = req.query;
        
        const detalles = [];
        let total = 0;
        let internacion = 0;
        let uti = 0;
        let guardia = 0;
        let maternidad = 0;

        // Construir condiciones de fecha
        let fechaCondition = '';
        const fechaValues = [];
        let paramCount = 1;

        if (fecha_desde) {
            fechaCondition += ` AND fecha >= $${paramCount}`;
            fechaValues.push(fecha_desde);
            paramCount++;
        }
        if (fecha_hasta) {
            fechaCondition += ` AND fecha <= $${paramCount}::date + INTERVAL '1 day' - INTERVAL '1 second'`;
            fechaValues.push(fecha_hasta);
            paramCount++;
        }

        // 1. Óbitos en INTERNACIÓN (tabla internaciones con estado que indique fallecido)
        try {
            // Primero intentamos con estado que contenga 'fallecido' o 'muerte'
            let internacionQuery = `
                SELECT 
                    COALESCE(i.fecha_egreso, i.updated_at) as fecha,
                    u.nombre_completo as paciente_nombre,
                    u.dni as paciente_dni,
                    COALESCE(i.diagnostico_egreso, i.diagnostico_ingreso, 'Sin diagnóstico') as detalle
                FROM internaciones i
                JOIN usuarios u ON i.paciente_id = u.id
                WHERE (i.estado ILIKE '%fallecido%' OR i.estado ILIKE '%muerte%' OR i.estado ILIKE '%Fallecido%')
            `;
            
            // Agregar condición de fecha si existe
            if (fechaCondition) {
                const fechaCond = fechaCondition.replace(/fecha/g, 'COALESCE(i.fecha_egreso, i.updated_at)');
                internacionQuery += fechaCond;
            }
            
            internacionQuery += ' ORDER BY COALESCE(i.fecha_egreso, i.updated_at) DESC';
            
            const internacionResult = await db.query(internacionQuery, fechaValues);
            internacionResult.rows.forEach(row => {
                detalles.push({
                    ...row,
                    modulo: 'internacion'
                });
                internacion++;
            });
        } catch (err) {
            console.log('⚠️ No se pudieron obtener óbitos de internación:', err.message);
        }

        // 2. Óbitos en UTI (tabla ingresos_uti con estado 'fallecido' o motivo_egreso que indique fallecimiento)
        try {
            let utiQuery = `
                SELECT 
                    COALESCE(iu.fecha_egreso, iu.updated_at) as fecha,
                    u.nombre_completo as paciente_nombre,
                    u.dni as paciente_dni,
                    COALESCE(iu.motivo_egreso, iu.diagnostico_principal, 'Sin detalle') as detalle
                FROM ingresos_uti iu
                JOIN usuarios u ON iu.paciente_id = u.id
                WHERE (
                    iu.estado ILIKE '%fallecido%' 
                    OR iu.estado ILIKE '%muerte%' 
                    OR iu.motivo_egreso ILIKE '%fallecido%' 
                    OR iu.motivo_egreso ILIKE '%muerte%'
                    OR iu.motivo_egreso ILIKE '%fallec%'
                )
                AND (iu.fecha_egreso IS NOT NULL OR iu.updated_at IS NOT NULL)
            `;
            
            // Agregar condición de fecha si existe
            if (fechaCondition) {
                const fechaCond = fechaCondition.replace(/fecha/g, 'COALESCE(iu.fecha_egreso, iu.updated_at)');
                utiQuery += fechaCond;
            }
            
            utiQuery += ' ORDER BY COALESCE(iu.fecha_egreso, iu.updated_at) DESC';
            
            const utiResult = await db.query(utiQuery, fechaValues);
            utiResult.rows.forEach(row => {
                detalles.push({
                    ...row,
                    modulo: 'uti'
                });
                uti++;
            });
        } catch (err) {
            console.log('⚠️ No se pudieron obtener óbitos de UTI:', err.message);
        }

        // 3. Óbitos en GUARDIA (tabla ingresos_guardia con destino_paciente = 'fallecido')
        try {
            // Primero verificamos si existe la columna destino_paciente
            let guardiaQuery = `
                SELECT 
                    COALESCE(ig.fecha_alta, ig.updated_at) as fecha,
                    u.nombre_completo as paciente_nombre,
                    u.dni as paciente_dni,
                    COALESCE(ig.motivo_consulta, 'Sin detalle') as detalle
                FROM ingresos_guardia ig
                JOIN usuarios u ON ig.usuario_id = u.id
                WHERE (
                    ig.destino_paciente = 'fallecido'
                    OR ig.destino_paciente ILIKE '%fallecido%'
                    OR ig.destino_paciente ILIKE '%muerte%'
                )
                AND (ig.fecha_alta IS NOT NULL OR ig.updated_at IS NOT NULL)
            `;
            
            // Agregar condición de fecha si existe
            if (fechaCondition) {
                const fechaCond = fechaCondition.replace(/fecha/g, 'COALESCE(ig.fecha_alta, ig.updated_at)');
                guardiaQuery += fechaCond;
            }
            
            guardiaQuery += ' ORDER BY COALESCE(ig.fecha_alta, ig.updated_at) DESC';
            
            const guardiaResult = await db.query(guardiaQuery, fechaValues);
            guardiaResult.rows.forEach(row => {
                detalles.push({
                    ...row,
                    modulo: 'guardia'
                });
                guardia++;
            });
        } catch (err) {
            console.log('⚠️ No se pudieron obtener óbitos de guardia:', err.message);
            // Si falla por columna destino_paciente, intentamos sin ella
            try {
                let guardiaQueryAlt = `
                    SELECT 
                        COALESCE(ig.fecha_alta, ig.updated_at) as fecha,
                        u.nombre_completo as paciente_nombre,
                        u.dni as paciente_dni,
                        COALESCE(ig.motivo_consulta, 'Sin detalle') as detalle
                    FROM ingresos_guardia ig
                    JOIN usuarios u ON ig.usuario_id = u.id
                    WHERE ig.estado ILIKE '%fallecido%' OR ig.estado ILIKE '%muerte%'
                `;
                if (fechaCondition) {
                    const fechaCond = fechaCondition.replace(/fecha/g, 'COALESCE(ig.fecha_alta, ig.updated_at)');
                    guardiaQueryAlt += fechaCond;
                }
                guardiaQueryAlt += ' ORDER BY COALESCE(ig.fecha_alta, ig.updated_at) DESC';
                const guardiaResultAlt = await db.query(guardiaQueryAlt, fechaValues);
                guardiaResultAlt.rows.forEach(row => {
                    detalles.push({
                        ...row,
                        modulo: 'guardia'
                    });
                    guardia++;
                });
            } catch (err2) {
                console.log('⚠️ No se pudieron obtener óbitos de guardia (método alternativo):', err2.message);
            }
        }

        // 4. Óbitos en MATERNIDAD
        // 4.1 Partos con estado 'fallecido'
        try {
            const partosQuery = `
                SELECT 
                    p.fecha_hora_parto as fecha,
                    u.nombre_completo as paciente_nombre,
                    u.dni as paciente_dni,
                    CONCAT('Parto - ', am.tipo_fallecido) as detalle
                FROM partos p
                JOIN usuarios u ON p.madre_id = u.id
                LEFT JOIN altas_maternidad am ON am.parto_id = p.id AND am.es_fallecido = true
                WHERE p.estado = 'fallecido'
                ${fechaCondition.replace(/fecha/g, 'p.fecha_hora_parto')}
                ORDER BY p.fecha_hora_parto DESC
            `;
            const partosResult = await db.query(partosQuery, fechaValues);
            partosResult.rows.forEach(row => {
                detalles.push({
                    ...row,
                    modulo: 'maternidad'
                });
                maternidad++;
            });
        } catch (err) {
            console.log('⚠️ No se pudieron obtener óbitos de partos:', err.message);
        }

        // 4.2 Recién nacidos con estado 'fallecido'
        try {
            const rnQuery = `
                SELECT 
                    rn.fecha_hora_nacimiento as fecha,
                    u.nombre_completo as paciente_nombre,
                    u.dni as paciente_dni,
                    CONCAT('Recién nacido - ', am.tipo_fallecido) as detalle
                FROM recien_nacidos rn
                JOIN usuarios u ON rn.madre_id = u.id
                LEFT JOIN altas_maternidad am ON am.recien_nacido_id = rn.id AND am.es_fallecido = true
                WHERE rn.estado = 'fallecido'
                ${fechaCondition.replace(/fecha/g, 'rn.fecha_hora_nacimiento')}
                ORDER BY rn.fecha_hora_nacimiento DESC
            `;
            const rnResult = await db.query(rnQuery, fechaValues);
            rnResult.rows.forEach(row => {
                detalles.push({
                    ...row,
                    modulo: 'maternidad'
                });
                maternidad++;
            });
        } catch (err) {
            console.log('⚠️ No se pudieron obtener óbitos de recién nacidos:', err.message);
        }

        // 4.3 Internaciones pediátricas con estado 'fallecido'
        try {
            const intPediaQuery = `
                SELECT 
                    ip.fecha_egreso as fecha,
                    u.nombre_completo as paciente_nombre,
                    u.dni as paciente_dni,
                    ip.motivo_internacion as detalle
                FROM internaciones_pediatricas ip
                JOIN usuarios u ON ip.paciente_id = u.id
                WHERE ip.estado = 'fallecido'
                AND ip.fecha_egreso IS NOT NULL
                ${fechaCondition.replace(/fecha/g, 'ip.fecha_egreso')}
                ORDER BY ip.fecha_egreso DESC
            `;
            const intPediaResult = await db.query(intPediaQuery, fechaValues);
            intPediaResult.rows.forEach(row => {
                detalles.push({
                    ...row,
                    modulo: 'maternidad'
                });
                maternidad++;
            });
        } catch (err) {
            console.log('⚠️ No se pudieron obtener óbitos de internaciones pediátricas:', err.message);
        }

        // Filtrar por módulo si se especifica
        let detallesFiltrados = detalles;
        if (modulo && modulo !== 'todos') {
            detallesFiltrados = detalles.filter(d => d.modulo === modulo);
        }

        // Ordenar por fecha descendente
        detallesFiltrados.sort((a, b) => {
            const fechaA = new Date(a.fecha);
            const fechaB = new Date(b.fecha);
            return fechaB - fechaA;
        });

        total = detallesFiltrados.length;

        // Recalcular totales por módulo si hay filtro
        if (modulo && modulo !== 'todos') {
            internacion = modulo === 'internacion' ? detallesFiltrados.length : 0;
            uti = modulo === 'uti' ? detallesFiltrados.length : 0;
            guardia = modulo === 'guardia' ? detallesFiltrados.length : 0;
            maternidad = modulo === 'maternidad' ? detallesFiltrados.length : 0;
        }

        console.log('✅ getObitos - Resultado:', {
            total,
            internacion,
            uti,
            guardia,
            maternidad,
            detalles: detallesFiltrados.length
        });

        res.json({
            success: true,
            total,
            internacion,
            uti,
            guardia,
            maternidad,
            detalles: detallesFiltrados
        });

    } catch (error) {
        console.error('❌ Error al obtener óbitos:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener óbitos',
            error: error.message
        });
    }
};

module.exports = {
    getObitos
};

