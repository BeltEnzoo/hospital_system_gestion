-- Verificar si Karina Stadler está asignada a algún CAPS
SELECT 
    ui.id as usuario_interno_id,
    ui.nombre_completo,
    ui.rol,
    p.id as profesional_id,
    p.nombre as profesional_nombre,
    pc.caps_id,
    c.nombre as caps_nombre,
    e.nombre as especialidad_nombre
FROM usuarios_internos ui
LEFT JOIN profesionales p ON ui.id = p.usuario_interno_id
LEFT JOIN profesionales_caps pc ON p.id = pc.profesional_id
LEFT JOIN caps c ON pc.caps_id = c.id
LEFT JOIN especialidades e ON pc.especialidad_id = e.id
WHERE ui.nombre_completo ILIKE '%karina%stadler%'
   OR ui.nombre_completo ILIKE '%stadler%karina%';

-- Ver todos los profesionales asignados a CAPS
SELECT 
    ui.nombre_completo as usuario,
    p.nombre as profesional,
    c.nombre as caps,
    e.nombre as especialidad,
    pc.activo
FROM profesionales_caps pc
JOIN profesionales p ON pc.profesional_id = p.id
JOIN usuarios_internos ui ON p.usuario_interno_id = ui.id
JOIN caps c ON pc.caps_id = c.id
JOIN especialidades e ON pc.especialidad_id = e.id
ORDER BY c.nombre, p.nombre;
