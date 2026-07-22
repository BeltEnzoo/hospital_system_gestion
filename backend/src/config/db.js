const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Crear tabla vacunas_aplicadas si no existe
const createVacunasTable = async () => {
  try {
    const query = `
      CREATE TABLE IF NOT EXISTS vacunas_aplicadas (
        id SERIAL PRIMARY KEY,
        paciente_id INTEGER NOT NULL,
        tipo_vacuna VARCHAR(100) NOT NULL,
        fecha_aplicacion DATE NOT NULL,
        hora_aplicacion TIME,
        lote VARCHAR(50),
        profesional_id INTEGER,
        lugar_aplicacion VARCHAR(100),
        observaciones TEXT,
        proxima_dosis_fecha DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (paciente_id) REFERENCES usuarios(id) ON DELETE CASCADE
      );
    `;
    await pool.query(query);
    console.log('Tabla vacunas_aplicadas creada o ya existe');
  } catch (error) {
    console.error('Error creando tabla vacunas_aplicadas:', error);
  }
};

// Llamar a la función de creación
createVacunasTable();

// Crear tabla turnos_laboratorio si no existe
const createTurnosLaboratorioTable = async () => {
  try {
    const query = `
      CREATE TABLE IF NOT EXISTS turnos_laboratorio (
        id SERIAL PRIMARY KEY,
        paciente_id INTEGER NOT NULL,
        fecha_turno DATE NOT NULL,
        hora_turno TIME NOT NULL,
        tipo_analisis VARCHAR(100) NOT NULL,
        estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmado', 'cancelado', 'completado')),
        observaciones TEXT,
        profesional_id INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (paciente_id) REFERENCES usuarios(id) ON DELETE CASCADE,
        FOREIGN KEY (profesional_id) REFERENCES profesionales(id) ON DELETE SET NULL
      );
    `;
    await pool.query(query);
    console.log('Tabla turnos_laboratorio creada o ya existe');
  } catch (error) {
    console.error('Error creando tabla turnos_laboratorio:', error);
  }
};

// Llamar a la función de creación (comentado porque se crea manualmente en pgAdmin)
// createTurnosLaboratorioTable();

module.exports = pool; 