-- Script para actualizar el equipamiento de las camas UTI
-- Cambiar de nombres antiguos a nuevos nombres más específicos

-- 1. Actualizar equipamiento existente en camas_uti
UPDATE camas_uti 
SET equipamiento = jsonb_set(
  jsonb_set(
    equipamiento::jsonb,
    '{bomba_inf}',
    equipamiento->'bomba'
  ),
  '{oxigeno_airvo2}',
  equipamiento->'oxigeno'
) - 'bomba' - 'oxigeno'
WHERE equipamiento ? 'bomba' OR equipamiento ? 'oxigeno';

-- 2. Actualizar equipamiento en historial_uti (si existe)
UPDATE historial_uti 
SET equipamiento_usado = jsonb_set(
  jsonb_set(
    equipamiento_usado::jsonb,
    '{bomba_inf}',
    equipamiento_usado->'bomba'
  ),
  '{oxigeno_airvo2}',
  equipamiento_usado->'oxigeno'
) - 'bomba' - 'oxigeno'
WHERE equipamiento_usado ? 'bomba' OR equipamiento_usado ? 'oxigeno';

-- 3. Verificar los cambios
SELECT 'camas_uti' as tabla, id, numero_cama, equipamiento FROM camas_uti
UNION ALL
SELECT 'historial_uti' as tabla, id::text, fecha_egreso::text, equipamiento_usado FROM historial_uti
WHERE equipamiento_usado IS NOT NULL;

