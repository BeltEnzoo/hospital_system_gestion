-- Script para agregar caps_id a las tablas existentes
-- Esto permite registrar si una acción se realizó en el Hospital o en un CAPS

-- 1. Agregar caps_id a consultas_medicas
ALTER TABLE consultas_medicas 
ADD COLUMN caps_id INTEGER REFERENCES caps(id) ON DELETE SET NULL;

-- 2. Agregar caps_id a recetas
ALTER TABLE recetas 
ADD COLUMN caps_id INTEGER REFERENCES caps(id) ON DELETE SET NULL;

-- 3. Agregar caps_id a ordenes_laboratorio
ALTER TABLE ordenes_laboratorio 
ADD COLUMN caps_id INTEGER REFERENCES caps(id) ON DELETE SET NULL;

-- 4. Agregar caps_id a ordenes_imagenes
ALTER TABLE ordenes_imagenes 
ADD COLUMN caps_id INTEGER REFERENCES caps(id) ON DELETE SET NULL;

-- 5. Agregar caps_id a ecg_paciente
ALTER TABLE ecg_paciente 
ADD COLUMN caps_id INTEGER REFERENCES caps(id) ON DELETE SET NULL;

-- 6. Agregar caps_id a vacunas_aplicadas
ALTER TABLE vacunas_aplicadas 
ADD COLUMN caps_id INTEGER REFERENCES caps(id) ON DELETE SET NULL;

-- Crear índices para mejorar el rendimiento de las consultas
CREATE INDEX idx_consultas_medicas_caps ON consultas_medicas(caps_id);
CREATE INDEX idx_recetas_caps ON recetas(caps_id);
CREATE INDEX idx_ordenes_laboratorio_caps ON ordenes_laboratorio(caps_id);
CREATE INDEX idx_ordenes_imagenes_caps ON ordenes_imagenes(caps_id);
CREATE INDEX idx_ecg_paciente_caps ON ecg_paciente(caps_id);
CREATE INDEX idx_vacunas_aplicadas_caps ON vacunas_aplicadas(caps_id);

-- Verificar los cambios
SELECT 
    'consultas_medicas' as tabla,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name = 'consultas_medicas' AND column_name = 'caps_id'

UNION ALL

SELECT 
    'recetas' as tabla,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name = 'recetas' AND column_name = 'caps_id'

UNION ALL

SELECT 
    'ordenes_laboratorio' as tabla,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name = 'ordenes_laboratorio' AND column_name = 'caps_id'

UNION ALL

SELECT 
    'ordenes_imagenes' as tabla,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name = 'ordenes_imagenes' AND column_name = 'caps_id'

UNION ALL

SELECT 
    'ecg_paciente' as tabla,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name = 'ecg_paciente' AND column_name = 'caps_id'

UNION ALL

SELECT 
    'vacunas_aplicadas' as tabla,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name = 'vacunas_aplicadas' AND column_name = 'caps_id';

