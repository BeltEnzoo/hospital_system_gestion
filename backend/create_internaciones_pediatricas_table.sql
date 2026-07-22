-- =====================================================
-- TABLA: internaciones_pediatricas
-- Gestiona las internaciones de pacientes pediátricos
-- que se alojan en el sector de maternidad
-- =====================================================

CREATE TABLE IF NOT EXISTS internaciones_pediatricas (
    id SERIAL PRIMARY KEY,
    paciente_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    cama_id INTEGER REFERENCES camas_maternidad(id) ON DELETE SET NULL,
    medico_id INTEGER REFERENCES usuarios_internos(id) ON DELETE SET NULL,
    fecha_ingreso TIMESTAMP NOT NULL DEFAULT NOW(),
    fecha_egreso TIMESTAMP,
    motivo_internacion TEXT NOT NULL,
    diagnostico TEXT,
    observaciones TEXT,
    condiciones_alta TEXT,
    instrucciones_seguimiento TEXT,
    proxima_consulta DATE,
    estado VARCHAR(20) DEFAULT 'activa' CHECK (estado IN ('activa', 'alta', 'transferida', 'fallecido')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE internaciones_pediatricas IS 'Registro de internaciones de pacientes pediátricos en el sector de maternidad.';
COMMENT ON COLUMN internaciones_pediatricas.paciente_id IS 'Referencia al ID del usuario (paciente pediátrico) internado.';
COMMENT ON COLUMN internaciones_pediatricas.cama_id IS 'Referencia a la cama de maternidad asignada al paciente.';
COMMENT ON COLUMN internaciones_pediatricas.medico_id IS 'Referencia al ID del pediatra a cargo de la internación.';
COMMENT ON COLUMN internaciones_pediatricas.fecha_ingreso IS 'Fecha y hora en que el paciente ingresó a internación.';
COMMENT ON COLUMN internaciones_pediatricas.fecha_egreso IS 'Fecha y hora en que el paciente fue dado de alta (NULL si está activa).';
COMMENT ON COLUMN internaciones_pediatricas.motivo_internacion IS 'Motivo por el cual se internó al paciente.';
COMMENT ON COLUMN internaciones_pediatricas.diagnostico IS 'Diagnóstico médico del paciente.';
COMMENT ON COLUMN internaciones_pediatricas.estado IS 'Estado actual de la internación (activa, alta, transferida, fallecido).';

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_internaciones_ped_paciente ON internaciones_pediatricas(paciente_id);
CREATE INDEX IF NOT EXISTS idx_internaciones_ped_cama ON internaciones_pediatricas(cama_id);
CREATE INDEX IF NOT EXISTS idx_internaciones_ped_medico ON internaciones_pediatricas(medico_id);
CREATE INDEX IF NOT EXISTS idx_internaciones_ped_estado ON internaciones_pediatricas(estado);
CREATE INDEX IF NOT EXISTS idx_internaciones_ped_fecha_ingreso ON internaciones_pediatricas(fecha_ingreso);
CREATE INDEX IF NOT EXISTS idx_internaciones_ped_fecha_egreso ON internaciones_pediatricas(fecha_egreso);

