const db = require('../config/db');

// Obtener todos los médicos UTI
const getMedicosUti = async (req, res) => {
    try {
        const query = 'SELECT * FROM medicos_uti ORDER BY nombre';
        const result = await db.query(query);
        
        res.json({
            success: true,
            medicos: result.rows
        });
    } catch (error) {
        console.error('Error al obtener médicos UTI:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener médicos UTI'
        });
    }
};

// Crear nuevo médico UTI
const crearMedicoUti = async (req, res) => {
    try {
        const { nombre, especialidad, matricula, fecha_guardia } = req.body;
        
        const query = `
            INSERT INTO medicos_uti (nombre, especialidad, matricula, fecha_guardia)
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `;
        
        const result = await db.query(query, [nombre, especialidad, matricula, fecha_guardia]);
        
        res.json({
            success: true,
            message: 'Médico UTI creado exitosamente',
            medico: result.rows[0]
        });
    } catch (error) {
        console.error('Error al crear médico UTI:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear médico UTI'
        });
    }
};

// Actualizar médico UTI
const actualizarMedicoUti = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, especialidad, matricula, fecha_guardia } = req.body;
        
        const query = `
            UPDATE medicos_uti 
            SET nombre = $1, especialidad = $2, matricula = $3, fecha_guardia = $4
            WHERE id = $5
            RETURNING *
        `;
        
        const result = await db.query(query, [nombre, especialidad, matricula, fecha_guardia, id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Médico UTI no encontrado'
            });
        }
        
        res.json({
            success: true,
            message: 'Médico UTI actualizado exitosamente',
            medico: result.rows[0]
        });
    } catch (error) {
        console.error('Error al actualizar médico UTI:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar médico UTI'
        });
    }
};

// Eliminar médico UTI
const eliminarMedicoUti = async (req, res) => {
    try {
        const { id } = req.params;
        
        const query = 'DELETE FROM medicos_uti WHERE id = $1 RETURNING *';
        const result = await db.query(query, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Médico UTI no encontrado'
            });
        }
        
        res.json({
            success: true,
            message: 'Médico UTI eliminado exitosamente'
        });
    } catch (error) {
        console.error('Error al eliminar médico UTI:', error);
        res.status(500).json({
            success: false,
            message: 'Error al eliminar médico UTI'
        });
    }
};

module.exports = {
    getMedicosUti,
    crearMedicoUti,
    actualizarMedicoUti,
    eliminarMedicoUti
};

