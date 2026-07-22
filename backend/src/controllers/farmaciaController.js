const pool = require('../config/db');

// GET /api/farmacia/estadisticas - Obtener estadísticas del dashboard
async function getEstadisticas(req, res) {
  try {
    // Simular estadísticas (luego se conectarán con la base de datos)
    const estadisticas = {
      totalMedicamentos: 1247,
      stockBajo: 23,
      recetasPendientes: 8,
      dispensacionesHoy: 45
    };

    res.json(estadisticas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// GET /api/farmacia/medicamentos - Obtener lista de medicamentos
async function getMedicamentos(req, res) {
  try {
    const query = `
      SELECT 
        id,
        nombre,
        laboratorio,
        concentracion,
        forma_farmaceutica,
        stock,
        stock_minimo,
        precio,
        requiere_receta,
        descripcion,
        fecha_creacion,
        fecha_actualizacion
      FROM medicamentos
      ORDER BY nombre
    `;
    
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// POST /api/farmacia/medicamentos - Crear nuevo medicamento
async function crearMedicamento(req, res) {
  try {
    const {
      nombre,
      laboratorio,
      concentracion,
      forma_farmaceutica,
      stock,
      stock_minimo,
      precio,
      requiere_receta,
      descripcion
    } = req.body;

    // Validación básica
    if (!nombre || !laboratorio || stock === undefined || stock_minimo === undefined || precio === undefined) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }

    const query = `
      INSERT INTO medicamentos 
      (nombre, laboratorio, concentracion, forma_farmaceutica, stock, stock_minimo, precio, requiere_receta, descripcion)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const values = [
      nombre,
      laboratorio,
      concentracion || '',
      forma_farmaceutica || '',
      parseInt(stock),
      parseInt(stock_minimo),
      parseFloat(precio),
      requiere_receta || false,
      descripcion || ''
    ];

    const result = await pool.query(query, values);

    res.status(201).json({
      mensaje: 'Medicamento creado correctamente',
      medicamento: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// PUT /api/farmacia/medicamentos/:id - Actualizar medicamento
async function actualizarMedicamento(req, res) {
  try {
    const { id } = req.params;
    const {
      nombre,
      laboratorio,
      concentracion,
      forma_farmaceutica,
      stock,
      stock_minimo,
      precio,
      requiere_receta,
      descripcion
    } = req.body;

    // Validación básica
    if (!nombre || !laboratorio || stock === undefined || stock_minimo === undefined || precio === undefined) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }

    const query = `
      UPDATE medicamentos 
      SET nombre = $1, laboratorio = $2, concentracion = $3, forma_farmaceutica = $4, 
          stock = $5, stock_minimo = $6, precio = $7, requiere_receta = $8, 
          descripcion = $9, fecha_actualizacion = CURRENT_TIMESTAMP
      WHERE id = $10
      RETURNING *
    `;

    const values = [
      nombre,
      laboratorio,
      concentracion || '',
      forma_farmaceutica || '',
      parseInt(stock),
      parseInt(stock_minimo),
      parseFloat(precio),
      requiere_receta || false,
      descripcion || '',
      parseInt(id)
    ];

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Medicamento no encontrado' });
    }

    res.json({
      mensaje: 'Medicamento actualizado correctamente',
      medicamento: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// DELETE /api/farmacia/medicamentos/:id - Eliminar medicamento
async function eliminarMedicamento(req, res) {
  try {
    const { id } = req.params;

    // Verificar si el medicamento existe
    const medicamentoResult = await pool.query('SELECT * FROM medicamentos WHERE id = $1', [id]);
    if (medicamentoResult.rows.length === 0) {
      return res.status(404).json({ error: 'Medicamento no encontrado' });
    }

    // Eliminar el medicamento
    await pool.query('DELETE FROM medicamentos WHERE id = $1', [id]);

    res.json({
      mensaje: 'Medicamento eliminado correctamente'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// GET /api/farmacia/recetas-pendientes - Obtener recetas pendientes
async function getRecetasPendientes(req, res) {
  try {
    // Simular recetas pendientes (luego se conectarán con la base de datos)
    const recetas = [
      {
        id: 1,
        paciente: 'Juan Pérez',
        dni: '12345678',
        medico: 'Dr. García',
        fecha: '2024-01-15',
        medicamentos: ['Paracetamol 500mg', 'Ibuprofeno 400mg'],
        estado: 'pendiente'
      }
    ];

    res.json(recetas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// GET /api/farmacia/stock - Obtener control de stock
async function getStock(req, res) {
  try {
    const query = `
      SELECT 
        m.id,
        m.nombre,
        m.laboratorio,
        m.concentracion,
        m.stock,
        m.stock_minimo,
        m.precio,
        m.requiere_receta,
        COALESCE(MAX(mm.created_at), m.fecha_creacion) as ultimo_movimiento
      FROM medicamentos m
      LEFT JOIN movimientos_medicamentos mm ON m.id = mm.medicamento_id
      GROUP BY m.id, m.nombre, m.laboratorio, m.concentracion, m.stock, m.stock_minimo, m.precio, m.requiere_receta, m.fecha_creacion
      ORDER BY m.nombre
    `;
    
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener stock:', error);
    res.status(500).json({ error: error.message });
  }
}

// GET /api/farmacia/movimientos - Obtener movimientos de stock
async function getMovimientos(req, res) {
  try {
    const { search, tipo, motivo, fecha_desde, fecha_hasta } = req.query;
    
    let query = `
      SELECT 
        mm.id,
        mm.tipo_movimiento,
        mm.cantidad,
        mm.motivo,
        mm.created_at as fecha_movimiento,
        mm.observaciones,
        m.nombre as nombre_medicamento,
        u.nombre_completo as nombre_usuario
      FROM movimientos_medicamentos mm
      JOIN medicamentos m ON mm.medicamento_id = m.id
      LEFT JOIN usuarios u ON mm.usuario_id = u.id
      WHERE 1=1
    `;
    
    const params = [];
    let paramIndex = 1;
    
    // Filtro de búsqueda
    if (search) {
      query += ` AND (
        m.nombre ILIKE $${paramIndex} OR 
        mm.motivo ILIKE $${paramIndex} OR 
        mm.observaciones ILIKE $${paramIndex}
      )`;
      params.push(`%${search}%`);
      paramIndex++;
    }
    
    // Filtro por tipo de movimiento
    if (tipo) {
      query += ` AND mm.tipo_movimiento = $${paramIndex}`;
      params.push(tipo);
      paramIndex++;
    }
    
    // Filtro por motivo
    if (motivo) {
      query += ` AND mm.motivo = $${paramIndex}`;
      params.push(motivo);
      paramIndex++;
    }
    
    // Filtro por fecha desde
    if (fecha_desde) {
      query += ` AND DATE(mm.created_at) >= $${paramIndex}`;
      params.push(fecha_desde);
      paramIndex++;
    }
    
    // Filtro por fecha hasta
    if (fecha_hasta) {
      query += ` AND DATE(mm.created_at) <= $${paramIndex}`;
      params.push(fecha_hasta);
      paramIndex++;
    }
    
    query += ` ORDER BY mm.created_at DESC`;
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener movimientos:', error);
    res.status(500).json({ error: error.message });
  }
}

// POST /api/farmacia/movimientos - Registrar movimiento de stock
async function registrarMovimiento(req, res) {
  try {
    const {
      medicamento_id,
      tipo_movimiento,
      cantidad,
      motivo,
      observaciones
    } = req.body;

    const userId = req.user.id;

    // Validación básica
    if (!medicamento_id || !tipo_movimiento || !cantidad || !motivo) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }

    // Verificar que el medicamento existe
    const medicamentoResult = await pool.query('SELECT * FROM medicamentos WHERE id = $1', [medicamento_id]);
    if (medicamentoResult.rows.length === 0) {
      return res.status(404).json({ error: 'Medicamento no encontrado' });
    }

    const medicamento = medicamentoResult.rows[0];

    // Verificar stock disponible para salidas
    if (tipo_movimiento === 'salida' && medicamento.stock < cantidad) {
      return res.status(400).json({ error: 'Stock insuficiente para esta salida' });
    }

    // Registrar el movimiento
    const movimientoQuery = `
      INSERT INTO movimientos_medicamentos 
      (medicamento_id, tipo_movimiento, cantidad, motivo, usuario_id, observaciones)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const movimientoResult = await pool.query(movimientoQuery, [
      medicamento_id,
      tipo_movimiento,
      cantidad,
      motivo,
      userId,
      observaciones || ''
    ]);

    // Actualizar stock del medicamento
    const nuevoStock = tipo_movimiento === 'entrada' 
      ? medicamento.stock + cantidad 
      : medicamento.stock - cantidad;

    await pool.query(
      'UPDATE medicamentos SET stock = $1, fecha_actualizacion = CURRENT_TIMESTAMP WHERE id = $2',
      [nuevoStock, medicamento_id]
    );

    res.status(201).json({
      mensaje: 'Movimiento registrado correctamente',
      movimiento: movimientoResult.rows[0],
      nuevoStock
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  getEstadisticas,
  getMedicamentos,
  crearMedicamento,
  actualizarMedicamento,
  eliminarMedicamento,
  getRecetasPendientes,
  getStock,
  getMovimientos,
  registrarMovimiento
}; 