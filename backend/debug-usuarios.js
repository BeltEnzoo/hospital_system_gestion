const pool = require('./src/config/db');

async function debugUsuarios() {
  try {
    console.log('🔍 Verificando usuarios en la base de datos...');
    
    // Verificar todos los usuarios
    const allUsers = await pool.query('SELECT id, nombre, apellido, dni, rol FROM usuarios ORDER BY rol, apellido');
    console.log('\n📊 Todos los usuarios:');
    console.table(allUsers.rows);
    
    // Verificar usuarios con rol 'paciente'
    const pacientes = await pool.query("SELECT id, nombre, apellido, dni, rol FROM usuarios WHERE rol ILIKE '%paciente%'");
    console.log('\n👥 Usuarios con rol que contenga "paciente":');
    console.table(pacientes.rows);
    
    // Verificar roles únicos
    const roles = await pool.query('SELECT DISTINCT rol FROM usuarios ORDER BY rol');
    console.log('\n🎭 Roles únicos en la base de datos:');
    console.table(roles.rows);
    
    // Verificar si hay usuarios sin rol
    const sinRol = await pool.query('SELECT id, nombre, apellido, dni, rol FROM usuarios WHERE rol IS NULL OR rol = \'\'');
    console.log('\n❓ Usuarios sin rol o con rol vacío:');
    console.table(sinRol.rows);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await pool.end();
  }
}

debugUsuarios(); 