-- =====================================================
-- INSERTAR CAMAS DE MATERNIDAD
-- Script para crear las 10 camas de maternidad
-- =====================================================

-- Insertar las 10 camas de maternidad
INSERT INTO camas_maternidad (numero_cama, nombre_cama, activa, observaciones)
VALUES
    ('M-01', 'Cama Maternidad 1', true, NULL),
    ('M-02', 'Cama Maternidad 2', true, NULL),
    ('M-03', 'Cama Maternidad 3', true, NULL),
    ('M-04', 'Cama Maternidad 4', true, NULL),
    ('M-05', 'Cama Maternidad 5', true, NULL),
    ('M-06', 'Cama Maternidad 6', true, NULL),
    ('M-07', 'Cama Maternidad 7', true, NULL),
    ('M-08', 'Cama Maternidad 8', true, NULL),
    ('M-09', 'Cama Maternidad 9', true, NULL),
    ('M-10', 'Cama Maternidad 10', true, NULL)
ON CONFLICT (numero_cama) DO NOTHING;

-- Verificar que se insertaron correctamente
SELECT 
    id,
    numero_cama,
    nombre_cama,
    activa,
    created_at
FROM camas_maternidad
ORDER BY numero_cama;

-- Mostrar resumen
SELECT 
    COUNT(*) as total_camas,
    COUNT(*) FILTER (WHERE activa = true) as camas_activas,
    COUNT(*) FILTER (WHERE activa = false) as camas_inactivas
FROM camas_maternidad;

