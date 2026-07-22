-- Crear tabla para inyectables indicados por médicos de guardia
CREATE TABLE IF NOT EXISTS inyectables_guardia (
    id SERIAL PRIMARY KEY,
    ingreso_guardia_id INTEGER NOT NULL REFERENCES ingresos_guardia(id),
    medico_id INTEGER NOT NULL REFERENCES usuarios_internos(id),
    inyectable VARCHAR(200) NOT NULL,
    dosis VARCHAR(100) NOT NULL,
    observaciones TEXT,
    fecha_hora_indicacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    aplicado BOOLEAN DEFAULT FALSE,
    fecha_hora_aplicacion TIMESTAMP,
    enfermero_id INTEGER REFERENCES usuarios_internos(id)
);

-- Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_inyectables_guardia_ingreso ON inyectables_guardia(ingreso_guardia_id);
CREATE INDEX IF NOT EXISTS idx_inyectables_guardia_medico ON inyectables_guardia(medico_id);
CREATE INDEX IF NOT EXISTS idx_inyectables_guardia_fecha ON inyectables_guardia(fecha_hora_indicacion);

-- Agregar comentarios a la tabla
COMMENT ON TABLE inyectables_guardia IS 'Registro de inyectables indicados por médicos de guardia';
COMMENT ON COLUMN inyectables_guardia.inyectable IS 'Nombre del medicamento inyectable';
COMMENT ON COLUMN inyectables_guardia.dosis IS 'Dosis indicada del medicamento';
COMMENT ON COLUMN inyectables_guardia.aplicado IS 'Indica si el inyectable fue aplicado por enfermería';
COMMENT ON COLUMN inyectables_guardia.enfermero_id IS 'ID del enfermero que aplicó el inyectable'; 