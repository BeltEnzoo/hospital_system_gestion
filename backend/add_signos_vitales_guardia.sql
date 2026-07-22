-- Agregar columnas faltantes a la tabla ingresos_guardia
ALTER TABLE ingresos_guardia 
ADD COLUMN signos_vitales JSONB,
ADD COLUMN diagnostico_inicial TEXT;

-- Comentarios para documentar las columnas
COMMENT ON COLUMN ingresos_guardia.signos_vitales IS 'Signos vitales del paciente al momento del ingreso a guardia';
COMMENT ON COLUMN ingresos_guardia.diagnostico_inicial IS 'Diagnóstico inicial del paciente al momento del ingreso a guardia';
