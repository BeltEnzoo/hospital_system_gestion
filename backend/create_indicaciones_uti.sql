-- Crear tabla indicaciones_uti
CREATE TABLE IF NOT EXISTS indicaciones_uti (
    id SERIAL PRIMARY KEY,
    ingreso_uti_id INTEGER NOT NULL,
    medico_id INTEGER NOT NULL,
    medicamento VARCHAR(255) NOT NULL,
    dosis VARCHAR(100),
    frecuencia VARCHAR(100),
    via_administracion VARCHAR(50),
    observaciones TEXT,
    estado VARCHAR(20) DEFAULT 'activa' CHECK (estado IN ('activa', 'completada', 'cancelada')),
    prioridad VARCHAR(20) DEFAULT 'media' CHECK (prioridad IN ('baja', 'media', 'alta')),
    fecha_indicacion TIMESTAMP DEFAULT NOW(),
    fecha_suspension TIMESTAMP,
    observaciones_completado TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    FOREIGN KEY (ingreso_uti_id) REFERENCES ingresos_uti(id) ON DELETE CASCADE,
    FOREIGN KEY (medico_id) REFERENCES usuarios_internos(id) ON DELETE CASCADE
);

-- Crear índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_indicaciones_uti_ingreso ON indicaciones_uti(ingreso_uti_id);
CREATE INDEX IF NOT EXISTS idx_indicaciones_uti_medico ON indicaciones_uti(medico_id);
CREATE INDEX IF NOT EXISTS idx_indicaciones_uti_estado ON indicaciones_uti(estado);
CREATE INDEX IF NOT EXISTS idx_indicaciones_uti_prioridad ON indicaciones_uti(prioridad);

-- Insertar datos de prueba
INSERT INTO indicaciones_uti (
    ingreso_uti_id, 
    medico_id, 
    medicamento, 
    dosis, 
    frecuencia, 
    via_administracion, 
    observaciones, 
    estado, 
    prioridad
) VALUES 
(
    (SELECT id FROM ingresos_uti WHERE estado = 'activo' LIMIT 1),
    (SELECT id FROM usuarios_internos WHERE rol = 'medico_terapia' LIMIT 1),
    'Ibuprofeno',
    '20mg',
    'continuo',
    'EV',
    'Titular según respuesta',
    'activa',
    'baja'
),
(
    (SELECT id FROM ingresos_uti WHERE estado = 'activo' LIMIT 1),
    (SELECT id FROM usuarios_internos WHERE rol = 'medico_terapia' LIMIT 1),
    'Morfina',
    '10mg',
    'continuo',
    'EV',
    'Monitorear respiración',
    'activa',
    'media'
);

-- Actualizar la columna fecha_indicacion para que tenga fechas realistas
UPDATE indicaciones_uti 
SET fecha_indicacion = NOW() - INTERVAL '2 hours' 
WHERE medicamento = 'Ibuprofeno';

UPDATE indicaciones_uti 
SET fecha_indicacion = NOW() - INTERVAL '12 hours' 
WHERE medicamento = 'Morfina';



