-- =====================================================
-- AGREGAR OPCIÓN "FALLECIDO" AL MÓDULO DE MATERNIDAD
-- =====================================================

-- 1. Actualizar tabla partos para incluir estado 'fallecido'
ALTER TABLE partos 
DROP CONSTRAINT IF EXISTS partos_estado_check;

ALTER TABLE partos 
ADD CONSTRAINT partos_estado_check 
CHECK (estado IN ('activo', 'finalizado', 'fallecido'));

-- 2. Agregar campos para registrar fallecidos en altas_maternidad
ALTER TABLE altas_maternidad 
ADD COLUMN IF NOT EXISTS es_fallecido BOOLEAN DEFAULT false;

ALTER TABLE altas_maternidad 
ADD COLUMN IF NOT EXISTS tipo_fallecido VARCHAR(50) 
CHECK (tipo_fallecido IN ('madre', 'bebe', 'ambos') OR tipo_fallecido IS NULL);

-- Comentarios
COMMENT ON COLUMN altas_maternidad.es_fallecido IS 'Indica si el alta corresponde a un fallecimiento';
COMMENT ON COLUMN altas_maternidad.tipo_fallecido IS 'Indica quién falleció: madre, bebe o ambos';

-- 3. Verificar que recien_nacidos ya tiene el estado 'fallecido' (ya está en el schema)
-- No necesita cambios, ya tiene: CHECK (estado IN ('activo', 'alta', 'fallecido', 'transferido'))

-- 4. Verificar que internaciones_pediatricas ya tiene el estado 'fallecido' (ya está en el schema)
-- No necesita cambios, ya tiene: CHECK (estado IN ('activa', 'alta', 'transferida', 'fallecido'))


