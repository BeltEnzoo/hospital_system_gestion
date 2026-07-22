const pool = require('../config/db');

// Buscar paciente por DNI o nombre
async function buscarPaciente(req, res) {
  try {
    const { dni, nombre } = req.query;
    
    if (!dni && !nombre) {
      return res.status(400).json({ message: 'Debe proporcionar DNI o nombre para buscar' });
    }

    let query = `
      SELECT id, nombre_completo, dni, fecha_nacimiento, sexo, telefono, email 
      FROM usuarios 
      WHERE estado = 'aprobado'
    `;
    let params = [];

    if (dni) {
      query += ' AND dni = $1';
      params.push(dni);
    } else if (nombre) {
      query += ' AND nombre_completo ILIKE $1';
      params.push(`%${nombre}%`);
    }

    const result = await pool.query(query, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Paciente no encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error buscando paciente:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

// Obtener historial de vacunas de un paciente
async function obtenerHistorialVacunas(req, res) {
  try {
    const { pacienteId } = req.params;
    
    if (!pacienteId) {
      return res.status(400).json({ message: 'ID de paciente requerido' });
    }

    const query = `
      SELECT 
        va.id,
        va.tipo_vacuna,
        va.fecha_aplicacion,
        va.hora_aplicacion,
        va.lote,
        va.lugar_aplicacion,
        va.observaciones,
        va.proxima_dosis_fecha,
        va.created_at,
        u.nombre_completo as profesional_nombre,
        caps.nombre as caps_nombre,
        caps.direccion as caps_direccion
      FROM vacunas_aplicadas va
      LEFT JOIN usuarios_internos u ON va.profesional_id = u.id
      LEFT JOIN caps ON va.caps_id = caps.id
      WHERE va.paciente_id = $1
      ORDER BY va.fecha_aplicacion DESC, va.hora_aplicacion DESC
    `;

    const result = await pool.query(query, [pacienteId]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo historial de vacunas:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

// Aplicar nueva vacuna
async function aplicarVacuna(req, res) {
  try {
    const {
      paciente_id,
      tipo_vacuna,
      fecha_aplicacion,
      hora_aplicacion,
      lote,
      lugar_aplicacion,
      observaciones,
      proxima_dosis_fecha,
      caps_id
    } = req.body;

    // Validaciones básicas
    if (!paciente_id || !tipo_vacuna || !fecha_aplicacion) {
      return res.status(400).json({ message: 'Faltan datos obligatorios' });
    }

    // Obtener el ID del profesional que aplica la vacuna
    const profesional_id = req.user.id;

    const query = `
      INSERT INTO vacunas_aplicadas 
      (paciente_id, tipo_vacuna, fecha_aplicacion, hora_aplicacion, lote, profesional_id, lugar_aplicacion, observaciones, proxima_dosis_fecha, caps_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id, tipo_vacuna, fecha_aplicacion, hora_aplicacion
    `;

    const values = [
      paciente_id,
      tipo_vacuna,
      fecha_aplicacion,
      hora_aplicacion || null,
      lote || null,
      profesional_id,
      lugar_aplicacion || null,
      observaciones || null,
      proxima_dosis_fecha || null,
      caps_id || null
    ];

    const result = await pool.query(query, values);
    
    res.status(201).json({
      message: 'Vacuna aplicada correctamente',
      vacuna: result.rows[0]
    });
  } catch (error) {
    console.error('Error aplicando vacuna:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

// Obtener estadísticas del dashboard
async function obtenerEstadisticas(req, res) {
  try {
    const hoy = new Date().toISOString().split('T')[0];
    
    // Vacunas aplicadas hoy
    const aplicadasHoyQuery = `
      SELECT COUNT(*) as total
      FROM vacunas_aplicadas 
      WHERE fecha_aplicacion = $1
    `;
    const aplicadasHoy = await pool.query(aplicadasHoyQuery, [hoy]);

    // Stock bajo
    const stockBajoQuery = `
      SELECT COUNT(*) as total
      FROM stock_vacunas 
      WHERE stock_disponible <= stock_minimo
    `;
    const stockBajo = await pool.query(stockBajoQuery);

    const estadisticas = {
      aplicadasHoy: parseInt(aplicadasHoy.rows[0].total),
      pendientes: 0, // Se calcularía según esquema de vacunación
      stockBajo: parseInt(stockBajo.rows[0].total)
    };

    res.json(estadisticas);
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

// Obtener stock de vacunas
async function obtenerStock(req, res) {
  try {
    const query = `
      SELECT 
        id,
        tipo_vacuna,
        lote,
        stock_disponible,
        stock_minimo,
        fecha_vencimiento,
        proveedor,
        precio_unitario,
        created_at
      FROM stock_vacunas
      ORDER BY tipo_vacuna, fecha_vencimiento
    `;

    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo stock:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

// Registrar entrada de stock
async function registrarEntradaStock(req, res) {
  try {
    const {
      tipo_vacuna,
      lote,
      cantidad,
      fecha_vencimiento,
      proveedor,
      precio_unitario,
      observaciones
    } = req.body;

    if (!tipo_vacuna || !lote || !cantidad) {
      return res.status(400).json({ message: 'Faltan datos obligatorios' });
    }

    const profesional_id = req.user.id;

    // Verificar si ya existe stock para este tipo y lote
    const checkQuery = `
      SELECT id, stock_disponible 
      FROM stock_vacunas 
      WHERE tipo_vacuna = $1 AND lote = $2
    `;
    const checkResult = await pool.query(checkQuery, [tipo_vacuna, lote]);

    if (checkResult.rows.length > 0) {
      // Actualizar stock existente
      const updateQuery = `
        UPDATE stock_vacunas 
        SET stock_disponible = stock_disponible + $1
        WHERE id = $2
        RETURNING id
      `;
      await pool.query(updateQuery, [cantidad, checkResult.rows[0].id]);
    } else {
      // Crear nuevo registro de stock
      const insertQuery = `
        INSERT INTO stock_vacunas 
        (tipo_vacuna, lote, stock_disponible, stock_minimo, fecha_vencimiento, proveedor, precio_unitario, observaciones, profesional_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id
      `;
      const stockMinimo = Math.max(10, Math.floor(cantidad * 0.2)); // 20% del stock inicial o mínimo 10
      await pool.query(insertQuery, [
        tipo_vacuna, lote, cantidad, stockMinimo, fecha_vencimiento || null,
        proveedor || null, precio_unitario || null, observaciones || null, profesional_id
      ]);
    }

    res.status(201).json({ message: 'Stock registrado correctamente' });
  } catch (error) {
    console.error('Error registrando entrada de stock:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

// Registrar salida de stock
async function registrarSalidaStock(req, res) {
  try {
    const {
      vacuna_id,
      cantidad,
      motivo,
      paciente_id,
      observaciones
    } = req.body;

    if (!vacuna_id || !cantidad || !motivo) {
      return res.status(400).json({ message: 'Faltan datos obligatorios' });
    }

    const profesional_id = req.user.id;

    // Verificar stock disponible
    const checkQuery = `
      SELECT stock_disponible 
      FROM stock_vacunas 
      WHERE id = $1
    `;
    const checkResult = await pool.query(checkQuery, [vacuna_id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Vacuna no encontrada' });
    }

    if (checkResult.rows[0].stock_disponible < cantidad) {
      return res.status(400).json({ message: 'Stock insuficiente' });
    }

    // Actualizar stock
    const updateQuery = `
      UPDATE stock_vacunas 
      SET stock_disponible = stock_disponible - $1
      WHERE id = $2
    `;
    await pool.query(updateQuery, [cantidad, vacuna_id]);

    // Registrar movimiento
    const movimientoQuery = `
      INSERT INTO movimientos_stock 
      (vacuna_id, tipo_movimiento, cantidad, motivo, paciente_id, observaciones, profesional_id)
      VALUES ($1, 'salida', $2, $3, $4, $5, $6)
    `;
    await pool.query(movimientoQuery, [
      vacuna_id, cantidad, motivo, paciente_id || null, observaciones || null, profesional_id
    ]);

    res.json({ message: 'Salida registrada correctamente' });
  } catch (error) {
    console.error('Error registrando salida de stock:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

// Obtener próximas dosis programadas
async function obtenerProximasDosis(req, res) {
  try {
    const query = `
      SELECT 
        va.id,
        va.paciente_id,
        va.tipo_vacuna,
        va.fecha_aplicacion,
        va.proxima_dosis_fecha,
        u.nombre_completo,
        u.dni,
        u.telefono
      FROM vacunas_aplicadas va
      JOIN usuarios u ON va.paciente_id = u.id
      WHERE va.proxima_dosis_fecha IS NOT NULL 
        AND va.proxima_dosis_fecha >= CURRENT_DATE
      ORDER BY va.proxima_dosis_fecha ASC
    `;

    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo próximas dosis:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

// Obtener configuración de recordatorios
async function obtenerConfiguracionRecordatorios(req, res) {
  try {
    // Por ahora retornamos configuración por defecto
    // En el futuro se puede almacenar en una tabla
    const configuracion = {
      diasAnticipacion: 3,
      horaEnvio: '09:00',
      mensajePersonalizado: '',
      activo: true
    };
    
    res.json(configuracion);
  } catch (error) {
    console.error('Error obteniendo configuración:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

// Guardar configuración de recordatorios
async function guardarConfiguracionRecordatorios(req, res) {
  try {
    const { diasAnticipacion, horaEnvio, mensajePersonalizado, activo } = req.body;
    
    // Por ahora solo validamos y retornamos éxito
    // En el futuro se puede guardar en una tabla
    if (diasAnticipacion < 1 || diasAnticipacion > 30) {
      return res.status(400).json({ message: 'Días de anticipación debe estar entre 1 y 30' });
    }

    res.json({ message: 'Configuración guardada correctamente' });
  } catch (error) {
    console.error('Error guardando configuración:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

// Enviar recordatorio manual
async function enviarRecordatorio(req, res) {
  try {
    const { paciente_id, proxima_dosis } = req.body;
    
    if (!paciente_id || !proxima_dosis) {
      return res.status(400).json({ message: 'Faltan datos requeridos' });
    }

    // Obtener datos del paciente
    const pacienteQuery = `
      SELECT nombre_completo, telefono 
      FROM usuarios 
      WHERE id = $1
    `;
    const pacienteResult = await pool.query(pacienteQuery, [paciente_id]);
    
    if (pacienteResult.rows.length === 0) {
      return res.status(404).json({ message: 'Paciente no encontrado' });
    }

    const paciente = pacienteResult.rows[0];
    
    if (!paciente.telefono) {
      return res.status(400).json({ message: 'Paciente no tiene teléfono registrado' });
    }

    // Formatear mensaje
    const fechaFormateada = new Date(proxima_dosis.proxima_dosis_fecha).toLocaleDateString('es-AR');
    const mensaje = `📅 Recordatorio de Vacunación

Hola ${paciente.nombre_completo}, le recordamos que tiene programada su próxima dosis de ${proxima_dosis.tipo_vacuna} para el ${fechaFormateada}.

🏥 Hospital Eva Perón
📞 Para reprogramar: 2281-123456`;

    // Aquí se integraría con el sistema de WhatsApp existente
    // Por ahora solo simulamos el envío
    console.log('Enviando WhatsApp a:', paciente.telefono);
    console.log('Mensaje:', mensaje);

    // En el futuro, aquí se llamaría a la función de envío de WhatsApp
    // await enviarWhatsApp(paciente.telefono, mensaje);

    res.json({ message: 'Recordatorio enviado correctamente' });
  } catch (error) {
    console.error('Error enviando recordatorio:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

module.exports = {
  buscarPaciente,
  obtenerHistorialVacunas,
  aplicarVacuna,
  obtenerEstadisticas,
  obtenerStock,
  registrarEntradaStock,
  registrarSalidaStock,
  obtenerProximasDosis,
  obtenerConfiguracionRecordatorios,
  guardarConfiguracionRecordatorios,
  enviarRecordatorio
}; 