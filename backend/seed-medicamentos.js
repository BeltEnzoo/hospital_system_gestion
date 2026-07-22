const fs = require('fs');
const path = require('path');
const pool = require('./src/config/db');

async function seedMedicamentos() {
  try {
    console.log('🌱 Iniciando inserción de datos de prueba...');
    
    // Leer el archivo SQL
    const sqlFile = path.join(__dirname, 'test_data_recetas.sql');
    const sqlContent = fs.readFileSync(sqlFile, 'utf8');
    
    // Dividir el contenido en comandos individuales
    const commands = sqlContent.split(';').filter(cmd => cmd.trim());
    
    // Ejecutar cada comando
    for (const command of commands) {
      if (command.trim()) {
        try {
          await pool.query(command);
          console.log('✅ Comando ejecutado:', command.substring(0, 50) + '...');
        } catch (error) {
          if (error.code === '23505') { // Error de duplicado
            console.log('⚠️  Datos ya existen, saltando...');
          } else {
            console.log('❌ Error en comando:', error.message);
          }
        }
      }
    }
    
    console.log('🎉 Datos de prueba insertados correctamente!');
    
    // Verificar que los medicamentos se insertaron
    const result = await pool.query('SELECT COUNT(*) as total FROM medicamentos');
    console.log(`📊 Total de medicamentos en la base de datos: ${result.rows[0].total}`);
    
  } catch (error) {
    console.error('❌ Error al insertar datos:', error);
  } finally {
    await pool.end();
  }
}

seedMedicamentos(); 