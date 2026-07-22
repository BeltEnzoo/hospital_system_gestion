const db = require('./src/config/db');

const seedPacientesUTI = async () => {
    try {
        console.log('🌱 Creando pacientes de prueba para UTI...');
        
        // Primero, verificar que existan las tablas necesarias
        const checkTables = await db.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name IN ('usuarios', 'camas_uti', 'usuarios_internos', 'ingresos_uti')
        `);
        
        console.log('📋 Tablas encontradas:', checkTables.rows.map(r => r.table_name));
        
        // Verificar si ya existen pacientes en UTI
        const existingPacientes = await db.query(`
            SELECT COUNT(*) as total FROM ingresos_uti WHERE estado = 'activo'
        `);
        
        console.log('👥 Pacientes activos en UTI:', existingPacientes.rows[0].total);
        
        if (existingPacientes.rows[0].total > 0) {
            console.log('✅ Ya existen pacientes en UTI, no es necesario crear más');
            return;
        }
        
        // Obtener usuarios de prueba
        const usuarios = await db.query(`
            SELECT id, nombre_completo, dni 
            FROM usuarios 
            WHERE nombre_completo IN ('Enzo Donadio', 'Tiziana Lucero')
            LIMIT 2
        `);
        
        if (usuarios.rows.length < 2) {
            console.log('❌ No se encontraron los usuarios de prueba (Enzo Donadio, Tiziana Lucero)');
            return;
        }
        
        // Obtener camas UTI disponibles
        const camas = await db.query(`
            SELECT id, numero_cama 
            FROM camas_uti 
            WHERE activa = true 
            ORDER BY numero_cama 
            LIMIT 2
        `);
        
        if (camas.rows.length < 2) {
            console.log('❌ No hay suficientes camas UTI disponibles');
            return;
        }
        
        // Obtener médico de terapia
        const medico = await db.query(`
            SELECT id, nombre_completo 
            FROM usuarios_internos 
            WHERE rol = 'medico_terapia' 
            AND estado = 'activo'
            LIMIT 1
        `);
        
        if (medico.rows.length === 0) {
            console.log('❌ No se encontró médico de terapia');
            return;
        }
        
        // Crear ingresos a UTI
        const ingresos = [
            {
                paciente_id: usuarios.rows[0].id,
                cama_uti_id: camas.rows[0].id,
                medico_responsable_id: medico.rows[0].id,
                diagnostico_principal: 'Insuficiencia respiratoria aguda',
                prioridad: 'alta',
                estado: 'activo',
                fecha_ingreso: new Date()
            },
            {
                paciente_id: usuarios.rows[1].id,
                cama_uti_id: camas.rows[1].id,
                medico_responsable_id: medico.rows[0].id,
                diagnostico_principal: 'Shock séptico',
                prioridad: 'critica',
                estado: 'activo',
                fecha_ingreso: new Date()
            }
        ];
        
        for (const ingreso of ingresos) {
            await db.query(`
                INSERT INTO ingresos_uti (
                    paciente_id, cama_uti_id, medico_responsable_id,
                    diagnostico_principal, prioridad, estado, fecha_ingreso
                ) VALUES ($1, $2, $3, $4, $5, $6, $7)
            `, [
                ingreso.paciente_id,
                ingreso.cama_uti_id,
                ingreso.medico_responsable_id,
                ingreso.diagnostico_principal,
                ingreso.prioridad,
                ingreso.estado,
                ingreso.fecha_ingreso
            ]);
        }
        
        console.log('✅ Pacientes de UTI creados exitosamente');
        
        // Verificar que se crearon
        const nuevosPacientes = await db.query(`
            SELECT 
                iu.id,
                u.nombre_completo as paciente_nombre,
                cu.numero_cama,
                iu.diagnostico_principal,
                iu.prioridad
            FROM ingresos_uti iu
            JOIN usuarios u ON iu.paciente_id = u.id
            JOIN camas_uti cu ON iu.cama_uti_id = cu.id
            WHERE iu.estado = 'activo'
        `);
        
        console.log('👥 Pacientes creados:', nuevosPacientes.rows);
        
    } catch (error) {
        console.error('❌ Error al crear pacientes UTI:', error);
    } finally {
        process.exit(0);
    }
};

seedPacientesUTI();



