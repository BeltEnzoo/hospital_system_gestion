const pool = require('../config/db');

// GET /api/internaciones - Listar todas las internaciones (con filtros opcionales)
const getAllInternaciones = async (req, res) => {
    const { estado, paciente_id } = req.query; 

    let query = `SELECT i.*, u.nombre_completo as paciente_nombre, u.dni as paciente_dni, ui.nombre_completo as medico_nombre
                 FROM internaciones i
                 JOIN usuarios u ON i.paciente_id = u.id
                 LEFT JOIN usuarios_internos ui ON i.medico_responsable_id = ui.id`;
    
    const conditions = [];
    const values = [];

    if (estado) {
        const estados = estado.split(',');
        conditions.push(`i.estado = ANY($${conditions.length + 1})`);
        values.push(estados);
    }
    if (paciente_id) {
        conditions.push(`i.paciente_id = $${conditions.length + 1}`);
        values.push(paciente_id);
    }

    if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY i.fecha_ingreso DESC';

    try {
        const result = await pool.query(query, values);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST /api/internaciones - Crear una nueva internación
const createInternacion = async (req, res) => {
    const { paciente_id, habitacion, cama, motivo_ingreso, diagnostico_ingreso, medico_responsable_id } = req.body;
    if (!paciente_id || !motivo_ingreso) {
        return res.status(400).json({ message: 'Faltan datos obligatorios: paciente_id y motivo_ingreso son requeridos.' });
    }
    try {
        const result = await pool.query(
            `INSERT INTO internaciones (paciente_id, habitacion, cama, motivo_ingreso, diagnostico_ingreso, medico_responsable_id, estado)
             VALUES ($1, $2, $3, $4, $5, $6, 'Activa') RETURNING *`,
            [paciente_id, habitacion, cama, motivo_ingreso, diagnostico_ingreso, medico_responsable_id]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/internaciones/:id - Obtener una internación por ID
const getInternacionById = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query(
            `SELECT i.*, u.nombre_completo as paciente_nombre, u.dni as paciente_dni, ui.nombre_completo as medico_nombre
             FROM internaciones i
             JOIN usuarios u ON i.paciente_id = u.id
             LEFT JOIN usuarios_internos ui ON i.medico_responsable_id = ui.id
             WHERE i.id = $1`,
            [id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Internación no encontrada.' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT /api/internaciones/:id - Actualizar una internación (ej. dar de alta)
const updateInternacion = async (req, res) => {
    const { id } = req.params;
    const { fecha_egreso, estado, habitacion, cama, diagnostico_ingreso, medico_responsable_id, diagnostico_egreso } = req.body;

    const fields = [];
    const values = [];
    let query = 'UPDATE internaciones SET ';
    let i = 1;

    if (fecha_egreso !== undefined) { fields.push(`fecha_egreso = $${i++}`); values.push(fecha_egreso); }
    if (estado) { fields.push(`estado = $${i++}`); values.push(estado); }
    if (habitacion) { fields.push(`habitacion = $${i++}`); values.push(habitacion); }
    if (cama) { fields.push(`cama = $${i++}`); values.push(cama); }
    if (diagnostico_ingreso) { fields.push(`diagnostico_ingreso = $${i++}`); values.push(diagnostico_ingreso); }
    if (medico_responsable_id) { fields.push(`medico_responsable_id = $${i++}`); values.push(medico_responsable_id); }
    if (diagnostico_egreso) { fields.push(`diagnostico_egreso = $${i++}`); values.push(diagnostico_egreso); }

    if (fields.length === 0) {
        return res.status(400).json({ message: 'No se enviaron campos para actualizar.' });
    }

    query += fields.join(', ') + ` WHERE id = $${i} RETURNING *`;
    values.push(id);

    try {
        const result = await pool.query(query, values);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Internación no encontrada.' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/internaciones/:id/evoluciones - Listar evoluciones de una internación
const getEvoluciones = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query(
            `SELECT e.*, ui.nombre_completo as usuario_nombre
             FROM evoluciones_internacion e
             JOIN usuarios_internos ui ON e.usuario_interno_id = ui.id
             WHERE e.internacion_id = $1
             ORDER BY e.fecha_evolucion DESC`,
            [id]
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST /api/internaciones/:id/evoluciones - Agregar una evolución
const addEvolucion = async (req, res) => {
    const { id: internacion_id } = req.params;
    const { nota_evolucion, usuario_interno_id } = req.body;
    if (!nota_evolucion || !usuario_interno_id) {
        return res.status(400).json({ message: 'Faltan datos obligatorios: nota_evolucion y usuario_interno_id son requeridos.' });
    }
    try {
        const result = await pool.query(
            `INSERT INTO evoluciones_internacion (internacion_id, nota_evolucion, usuario_interno_id)
             VALUES ($1, $2, $3) RETURNING *`,
            [internacion_id, nota_evolucion, usuario_interno_id]
        );
        
        const newEvolucion = result.rows[0];
        const user = await pool.query('SELECT nombre_completo FROM usuarios_internos WHERE id = $1', [newEvolucion.usuario_interno_id]);
        if (user.rows.length > 0) {
            newEvolucion.usuario_nombre = user.rows[0].nombre_completo;
        }
        
        res.status(201).json(newEvolucion);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAllInternaciones,
    getInternacionById,
    createInternacion,
    updateInternacion,
    getEvoluciones,
    addEvolucion
}; 