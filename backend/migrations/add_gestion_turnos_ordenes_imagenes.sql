-- Vincular órdenes médicas con turnos de recepción (worklist / agenda)
-- Ejecutar una vez en la base del hospital

ALTER TABLE ordenes_imagenes
  ADD COLUMN IF NOT EXISTS fecha_programada DATE,
  ADD COLUMN IF NOT EXISTS hora_programada TIME,
  ADD COLUMN IF NOT EXISTS es_urgencia BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS turno_imagen_id INTEGER;

ALTER TABLE turnos_imagenes
  ADD COLUMN IF NOT EXISTS orden_imagen_id INTEGER;

-- FK opcionales (si ya existían datos, no falla)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'ordenes_imagenes_turno_imagen_id_fkey'
  ) THEN
    ALTER TABLE ordenes_imagenes
      ADD CONSTRAINT ordenes_imagenes_turno_imagen_id_fkey
      FOREIGN KEY (turno_imagen_id) REFERENCES turnos_imagenes(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'turnos_imagenes_orden_imagen_id_fkey'
  ) THEN
    ALTER TABLE turnos_imagenes
      ADD CONSTRAINT turnos_imagenes_orden_imagen_id_fkey
      FOREIGN KEY (orden_imagen_id) REFERENCES ordenes_imagenes(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_ordenes_imagenes_estado ON ordenes_imagenes(estado);
CREATE INDEX IF NOT EXISTS idx_turnos_imagenes_orden ON turnos_imagenes(orden_imagen_id);
