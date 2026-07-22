-- =====================================================
-- VERIFICAR TABLAS DE MATERNIDAD
-- Script para verificar que todas las tablas estén creadas
-- =====================================================

-- Verificar existencia de las tablas
SELECT 
    'camas_maternidad' as tabla,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'camas_maternidad') 
        THEN '✅ Existe' 
        ELSE '❌ No existe' 
    END as estado,
    (SELECT COUNT(*) FROM camas_maternidad) as registros
UNION ALL
SELECT 
    'partos' as tabla,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'partos') 
        THEN '✅ Existe' 
        ELSE '❌ No existe' 
    END as estado,
    (SELECT COUNT(*) FROM partos)
UNION ALL
SELECT 
    'recien_nacidos' as tabla,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'recien_nacidos') 
        THEN '✅ Existe' 
        ELSE '❌ No existe' 
    END as estado,
    (SELECT COUNT(*) FROM recien_nacidos)
UNION ALL
SELECT 
    'altas_maternidad' as tabla,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'altas_maternidad') 
        THEN '✅ Existe' 
        ELSE '❌ No existe' 
    END as estado,
    (SELECT COUNT(*) FROM altas_maternidad);

-- Mostrar estructura de la tabla recien_nacidos (si existe)
SELECT 
    column_name,
    data_type,
    character_maximum_length,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'recien_nacidos'
ORDER BY ordinal_position;

