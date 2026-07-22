const pool = require('./src/config/db');

const seedFarmacia = async () => {
  try {
    console.log('🌱 Iniciando seed de datos de farmacia...');

    // Insertar medicamentos de prueba
    const medicamentos = [
      {
        nombre: 'Paracetamol',
        laboratorio: 'Bayer',
        concentracion: '500mg',
        forma_farmaceutica: 'comprimido',
        stock: 150,
        stock_minimo: 20,
        precio: 2.50,
        requiere_receta: false,
        descripcion: 'Analgésico y antipirético'
      },
      {
        nombre: 'Ibuprofeno',
        laboratorio: 'Pfizer',
        concentracion: '400mg',
        forma_farmaceutica: 'comprimido',
        stock: 200,
        stock_minimo: 30,
        precio: 3.20,
        requiere_receta: false,
        descripcion: 'Antiinflamatorio no esteroideo'
      },
      {
        nombre: 'Amoxicilina',
        laboratorio: 'GSK',
        concentracion: '500mg',
        forma_farmaceutica: 'capsula',
        stock: 80,
        stock_minimo: 15,
        precio: 8.50,
        requiere_receta: true,
        descripcion: 'Antibiótico de amplio espectro'
      },
      {
        nombre: 'Omeprazol',
        laboratorio: 'AstraZeneca',
        concentracion: '20mg',
        forma_farmaceutica: 'capsula',
        stock: 120,
        stock_minimo: 25,
        precio: 12.80,
        requiere_receta: true,
        descripcion: 'Protector gástrico'
      },
      {
        nombre: 'Loratadina',
        laboratorio: 'Merck',
        concentracion: '10mg',
        forma_farmaceutica: 'comprimido',
        stock: 95,
        stock_minimo: 20,
        precio: 5.40,
        requiere_receta: false,
        descripcion: 'Antihistamínico'
      },
      {
        nombre: 'Metformina',
        laboratorio: 'Novartis',
        concentracion: '850mg',
        forma_farmaceutica: 'comprimido',
        stock: 60,
        stock_minimo: 10,
        precio: 15.20,
        requiere_receta: true,
        descripcion: 'Antidiabético oral'
      },
      {
        nombre: 'Atorvastatina',
        laboratorio: 'Pfizer',
        concentracion: '20mg',
        forma_farmaceutica: 'comprimido',
        stock: 45,
        stock_minimo: 8,
        precio: 18.90,
        requiere_receta: true,
        descripcion: 'Hipolipemiante'
      },
      {
        nombre: 'Salbutamol',
        laboratorio: 'GSK',
        concentracion: '100mcg',
        forma_farmaceutica: 'aerosol',
        stock: 75,
        stock_minimo: 15,
        precio: 22.50,
        requiere_receta: true,
        descripcion: 'Broncodilatador'
      }
    ];

    console.log('💊 Insertando medicamentos...');
    for (const medicamento of medicamentos) {
      const query = `
        INSERT INTO medicamentos (
          nombre, laboratorio, concentracion, forma_farmaceutica,
          stock, stock_minimo, precio, requiere_receta, descripcion
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (nombre, laboratorio) DO NOTHING
      `;
      
      const values = [
        medicamento.nombre,
        medicamento.laboratorio,
        medicamento.concentracion,
        medicamento.forma_farmaceutica,
        medicamento.stock,
        medicamento.stock_minimo,
        medicamento.precio,
        medicamento.requiere_receta,
        medicamento.descripcion
      ];
      
      await pool.query(query, values);
    }

    // Obtener algunos usuarios para crear recetas de prueba
    const pacientesResult = await pool.query(
      "SELECT id, nombre FROM usuarios WHERE rol = 'usuario' LIMIT 3"
    );
    
    const medicosResult = await pool.query(
      "SELECT id, nombre FROM usuarios WHERE rol = 'medico' LIMIT 2"
    );

    if (pacientesResult.rows.length > 0 && medicosResult.rows.length > 0) {
      console.log('📋 Insertando recetas de prueba...');
      
      // Crear recetas de prueba
      const recetas = [
        {
          paciente_id: pacientesResult.rows[0].id,
          medico_id: medicosResult.rows[0].id,
          estado: 'pendiente',
          observaciones: 'Receta de prueba para farmacia'
        },
        {
          paciente_id: pacientesResult.rows[1]?.id || pacientesResult.rows[0].id,
          medico_id: medicosResult.rows[1]?.id || medicosResult.rows[0].id,
          estado: 'procesada',
          observaciones: 'Receta procesada de prueba'
        }
      ];

      for (const receta of recetas) {
        const recetaQuery = `
          INSERT INTO recetas (paciente_id, medico_id, estado, observaciones)
          VALUES ($1, $2, $3, $4)
          RETURNING id
        `;
        
        const recetaResult = await pool.query(recetaQuery, [
          receta.paciente_id,
          receta.medico_id,
          receta.estado,
          receta.observaciones
        ]);

        if (recetaResult.rows.length > 0) {
          const recetaId = recetaResult.rows[0].id;
          
          // Obtener algunos medicamentos para agregar a la receta
          const medicamentosResult = await pool.query(
            'SELECT id FROM medicamentos LIMIT 2'
          );

          for (const medicamento of medicamentosResult.rows) {
            const recetaMedicamentoQuery = `
              INSERT INTO recetas_medicamentos (
                receta_id, medicamento_id, cantidad, dosis, instrucciones
              ) VALUES ($1, $2, $3, $4, $5)
            `;
            
            await pool.query(recetaMedicamentoQuery, [
              recetaId,
              medicamento.id,
              Math.floor(Math.random() * 3) + 1, // 1-3 unidades
              '1 comprimido cada 8 horas',
              'Tomar con agua, preferentemente con las comidas'
            ]);
          }
        }
      }
    }

    // Crear algunos movimientos de stock de prueba
    console.log('📦 Insertando movimientos de stock...');
    const medicamentosResult = await pool.query('SELECT id FROM medicamentos LIMIT 3');
    
    for (const medicamento of medicamentosResult.rows) {
      const movimientos = [
        {
          tipo_movimiento: 'entrada',
          cantidad: 50,
          motivo: 'Compra de stock',
          observaciones: 'Entrada inicial de stock'
        },
        {
          tipo_movimiento: 'salida',
          cantidad: 10,
          motivo: 'Venta al público',
          observaciones: 'Venta sin receta'
        }
      ];

      for (const movimiento of movimientos) {
        const movimientoQuery = `
          INSERT INTO movimientos_stock (
            medicamento_id, tipo_movimiento, cantidad, motivo, observaciones
          ) VALUES ($1, $2, $3, $4, $5)
        `;
        
        await pool.query(movimientoQuery, [
          medicamento.id,
          movimiento.tipo_movimiento,
          movimiento.cantidad,
          movimiento.motivo,
          movimiento.observaciones
        ]);
      }
    }

    console.log('✅ Seed de farmacia completado exitosamente!');
    console.log(`📊 Datos insertados:`);
    console.log(`   - ${medicamentos.length} medicamentos`);
    console.log(`   - 2 recetas de prueba`);
    console.log(`   - Varios movimientos de stock`);

  } catch (error) {
    console.error('❌ Error durante el seed de farmacia:', error);
  } finally {
    await pool.end();
  }
};

// Ejecutar el seed si se llama directamente
if (require.main === module) {
  seedFarmacia();
}

module.exports = seedFarmacia; 