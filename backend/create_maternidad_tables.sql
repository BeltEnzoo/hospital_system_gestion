-- =====================================================
-- MÓDULO DE MATERNIDAD/NURSERY
-- Creación de tablas para gestión de partos, recién nacidos y altas
-- =====================================================

-- =====================================================
-- 1. TABLA: camas_maternidad
-- Gestiona las camas disponibles en el área de maternidad
-- =====================================================
CREATE TABLE IF NOT EXISTS camas_maternidad (
    id SERIAL PRIMARY KEY,
    numero_cama VARCHAR(20) NOT NULL UNIQUE,
    nombre_cama VARCHAR(100),
    activa BOOLEAN DEFAULT true,
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices para camas_maternidad
CREATE INDEX IF NOT EXISTS idx_camas_maternidad_activa ON camas_maternidad(activa);
CREATE INDEX IF NOT EXISTS idx_camas_maternidad_numero ON camas_maternidad(numero_cama);

-- =====================================================
-- 2. TABLA: partos
-- Registra los partos de las madres
-- =====================================================
CREATE TABLE IF NOT EXISTS partos (
    id SERIAL PRIMARY KEY,
    madre_id INTEGER NOT NULL,
    cama_id INTEGER,
    fecha_hora_parto TIMESTAMP NOT NULL,
    tipo_parto VARCHAR(50) CHECK (tipo_parto IN ('vaginal', 'cesarea', 'instrumentado')),
    medico_id INTEGER,
    complicaciones TEXT,
    observaciones TEXT,
    estado VARCHAR(20) DEFAULT 'activo' CHECK (estado IN ('activo', 'finalizado')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    FOREIGN KEY (madre_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (cama_id) REFERENCES camas_maternidad(id) ON DELETE SET NULL,
    FOREIGN KEY (medico_id) REFERENCES usuarios_internos(id) ON DELETE SET NULL
);

-- Índices para partos
CREATE INDEX IF NOT EXISTS idx_partos_madre ON partos(madre_id);
CREATE INDEX IF NOT EXISTS idx_partos_cama ON partos(cama_id);
CREATE INDEX IF NOT EXISTS idx_partos_medico ON partos(medico_id);
CREATE INDEX IF NOT EXISTS idx_partos_estado ON partos(estado);
CREATE INDEX IF NOT EXISTS idx_partos_fecha ON partos(fecha_hora_parto);

-- =====================================================
-- 3. TABLA: recien_nacidos
-- Registra los recién nacidos vinculados a un parto y a la madre
-- =====================================================
CREATE TABLE IF NOT EXISTS recien_nacidos (
    id SERIAL PRIMARY KEY,
    parto_id INTEGER NOT NULL,
    madre_id INTEGER NOT NULL,
    nombre VARCHAR(255),
    sexo VARCHAR(10) CHECK (sexo IN ('masculino', 'femenino', 'indeterminado')),
    fecha_hora_nacimiento TIMESTAMP NOT NULL,
    peso_nacimiento DECIMAL(5,2) NOT NULL, -- En kg
    talla_nacimiento INTEGER, -- En cm
    pc_nacimiento DECIMAL(4,1), -- Perímetro cefálico en cm
    apgar_1min INTEGER CHECK (apgar_1min BETWEEN 0 AND 10),
    apgar_5min INTEGER CHECK (apgar_5min BETWEEN 0 AND 10),
    cama_id INTEGER, -- Si tiene cuna separada de la madre
    observaciones TEXT,
    estado VARCHAR(20) DEFAULT 'activo' CHECK (estado IN ('activo', 'alta', 'fallecido', 'transferido')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    FOREIGN KEY (parto_id) REFERENCES partos(id) ON DELETE CASCADE,
    FOREIGN KEY (madre_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (cama_id) REFERENCES camas_maternidad(id) ON DELETE SET NULL
);

-- Índices para recien_nacidos
CREATE INDEX IF NOT EXISTS idx_rn_parto ON recien_nacidos(parto_id);
CREATE INDEX IF NOT EXISTS idx_rn_madre ON recien_nacidos(madre_id);
CREATE INDEX IF NOT EXISTS idx_rn_cama ON recien_nacidos(cama_id);
CREATE INDEX IF NOT EXISTS idx_rn_estado ON recien_nacidos(estado);
CREATE INDEX IF NOT EXISTS idx_rn_fecha ON recien_nacidos(fecha_hora_nacimiento);

-- =====================================================
-- 4. TABLA: altas_maternidad
-- Registra las altas de madre y/o recién nacidos
-- =====================================================
CREATE TABLE IF NOT EXISTS altas_maternidad (
    id SERIAL PRIMARY KEY,
    parto_id INTEGER NOT NULL,
    madre_id INTEGER NOT NULL,
    recien_nacido_id INTEGER, -- NULL si solo es alta de madre
    fecha_hora_alta TIMESTAMP NOT NULL,
    tipo_alta VARCHAR(50) CHECK (tipo_alta IN ('conjunta', 'madre', 'bebe', 'separada')),
    condiciones_alta TEXT, -- Condiciones médicas al momento del alta
    instrucciones_seguimiento TEXT,
    proxima_consulta DATE,
    medico_id INTEGER,
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    
    FOREIGN KEY (parto_id) REFERENCES partos(id) ON DELETE CASCADE,
    FOREIGN KEY (madre_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (recien_nacido_id) REFERENCES recien_nacidos(id) ON DELETE CASCADE,
    FOREIGN KEY (medico_id) REFERENCES usuarios_internos(id) ON DELETE SET NULL
);

-- Índices para altas_maternidad
CREATE INDEX IF NOT EXISTS idx_altas_parto ON altas_maternidad(parto_id);
CREATE INDEX IF NOT EXISTS idx_altas_madre ON altas_maternidad(madre_id);
CREATE INDEX IF NOT EXISTS idx_altas_rn ON altas_maternidad(recien_nacido_id);
CREATE INDEX IF NOT EXISTS idx_altas_fecha ON altas_maternidad(fecha_hora_alta);

-- =====================================================
-- COMENTARIOS EN COLUMNAS (Documentación)
-- =====================================================

-- Comentarios en camas_maternidad
COMMENT ON TABLE camas_maternidad IS 'Camas disponibles en el área de maternidad (madres postparto y pacientes pediátricos)';
COMMENT ON COLUMN camas_maternidad.numero_cama IS 'Número identificador de la cama';
COMMENT ON COLUMN camas_maternidad.nombre_cama IS 'Nombre descriptivo de la cama (opcional)';
COMMENT ON COLUMN camas_maternidad.activa IS 'Indica si la cama está activa y disponible para uso';

-- Comentarios en partos
COMMENT ON TABLE partos IS 'Registro de partos de las madres';
COMMENT ON COLUMN partos.madre_id IS 'ID del usuario (madre) que tuvo el parto';
COMMENT ON COLUMN partos.cama_id IS 'Cama asignada a la madre durante el parto/postparto';
COMMENT ON COLUMN partos.tipo_parto IS 'Tipo de parto: vaginal, cesarea o instrumentado';
COMMENT ON COLUMN partos.estado IS 'Estado del parto: activo (madre/bebé internados) o finalizado (alta)';

-- Comentarios en recien_nacidos
COMMENT ON TABLE recien_nacidos IS 'Registro de recién nacidos vinculados a un parto y a la madre';
COMMENT ON COLUMN recien_nacidos.parto_id IS 'ID del parto al que pertenece el recién nacido';
COMMENT ON COLUMN recien_nacidos.madre_id IS 'ID del usuario (madre) - redundante pero útil para consultas';
COMMENT ON COLUMN recien_nacidos.nombre IS 'Nombre del recién nacido (opcional, puede asignarse después)';
COMMENT ON COLUMN recien_nacidos.peso_nacimiento IS 'Peso al nacer en kilogramos';
COMMENT ON COLUMN recien_nacidos.talla_nacimiento IS 'Talla al nacer en centímetros';
COMMENT ON COLUMN recien_nacidos.pc_nacimiento IS 'Perímetro cefálico al nacer en centímetros';
COMMENT ON COLUMN recien_nacidos.cama_id IS 'Cama/cuna asignada al recién nacido (si es separada de la madre)';
COMMENT ON COLUMN recien_nacidos.estado IS 'Estado: activo, alta, fallecido o transferido';

-- Comentarios en altas_maternidad
COMMENT ON TABLE altas_maternidad IS 'Registro de altas de madre y/o recién nacidos';
COMMENT ON COLUMN altas_maternidad.tipo_alta IS 'Tipo de alta: conjunta (madre y bebé juntos), madre, bebe o separada';
COMMENT ON COLUMN altas_maternidad.condiciones_alta IS 'Condiciones médicas al momento del alta';
COMMENT ON COLUMN altas_maternidad.instrucciones_seguimiento IS 'Instrucciones de seguimiento post-alta';

-- =====================================================
-- DATOS INICIALES (Opcional - camas de ejemplo)
-- =====================================================

-- Insertar algunas camas de ejemplo (puedes ajustar según tu hospital)
-- INSERT INTO camas_maternidad (numero_cama, nombre_cama, activa) VALUES
-- ('M-01', 'Cama Maternidad 1', true),
-- ('M-02', 'Cama Maternidad 2', true),
-- ('M-03', 'Cama Maternidad 3', true),
-- ('M-04', 'Cama Maternidad 4', true),
-- ('M-05', 'Cama Maternidad 5', true);

-- =====================================================
-- VERIFICACIÓN
-- =====================================================

-- Verificar que las tablas se crearon correctamente
SELECT 
    'camas_maternidad' as tabla,
    COUNT(*) as registros
FROM camas_maternidad
UNION ALL
SELECT 
    'partos' as tabla,
    COUNT(*) as registros
FROM partos
UNION ALL
SELECT 
    'recien_nacidos' as tabla,
    COUNT(*) as registros
FROM recien_nacidos
UNION ALL
SELECT 
    'altas_maternidad' as tabla,
    COUNT(*) as registros
FROM altas_maternidad;

