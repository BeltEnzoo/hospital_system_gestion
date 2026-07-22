require('dotenv').config();
const pool = require('./src/config/db');
const client = require('./src/config/twilio');

async function testWhatsAppLaboratorio() {
  console.log('🧪 Iniciando prueba de WhatsApp para Laboratorio...');
  
  try {
    // 1. Verificar pacientes con teléfono
    console.log('\n1. Verificando pacientes con teléfono...');
    const pacientesResult = await pool.query(
      'SELECT id, nombre_completo, telefono FROM usuarios WHERE telefono IS NOT NULL LIMIT 5'
    );
    
    if (pacientesResult.rows.length === 0) {
      console.log('❌ No hay pacientes con teléfono registrado');
      return;
    }
    
    console.log(`✅ Encontrados ${pacientesResult.rows.length} pacientes con teléfono:`);
    pacientesResult.rows.forEach(p => {
      console.log(`   - ${p.nombre_completo}: ${p.telefono}`);
    });
    
    // 2. Verificar turnos de laboratorio
    console.log('\n2. Verificando turnos de laboratorio...');
    const turnosResult = await pool.query(`
      SELECT tl.*, u.nombre_completo, u.telefono
      FROM turnos_laboratorio tl
      JOIN usuarios u ON tl.paciente_id = u.id
      WHERE u.telefono IS NOT NULL
      LIMIT 3
    `);
    
    console.log(`✅ Encontrados ${turnosResult.rows.length} turnos con pacientes que tienen teléfono:`);
    turnosResult.rows.forEach(t => {
      console.log(`   - ${t.nombre_completo}: ${t.fecha_turno} ${t.hora_turno} (${t.estado})`);
    });
    
    // 3. Probar envío de WhatsApp
    if (pacientesResult.rows.length > 0) {
      console.log('\n3. Probando envío de WhatsApp...');
      const paciente = pacientesResult.rows[0];
      
      const mensaje = `🧪 Prueba - Sistema de Laboratorio

¡Hola ${paciente.nombre_completo}! 

Esta es una prueba del sistema de WhatsApp para laboratorio.
📅 Fecha: ${new Date().toLocaleDateString('es-AR')}
🕐 Hora: ${new Date().toLocaleTimeString('es-AR')}

🏥 Hospital Eva Perón
🔬 Sistema de Laboratorio

*Este es un mensaje de prueba*`;

      console.log(`📱 Enviando mensaje de prueba a: +549${paciente.telefono}`);
      console.log('📝 Mensaje:', mensaje);
      
      try {
        const message = await client.messages.create({
          from: 'whatsapp:+14155238886',
          to: `whatsapp:+549${paciente.telefono}`,
          body: mensaje
        });
        
        console.log('✅ Mensaje enviado correctamente!');
        console.log('📋 SID del mensaje:', message.sid);
      } catch (whatsappError) {
        console.error('❌ Error al enviar WhatsApp:', whatsappError.message);
        console.error('🔍 Detalles:', whatsappError);
      }
    }
    
  } catch (error) {
    console.error('❌ Error en la prueba:', error);
  } finally {
    await pool.end();
    console.log('\n🏁 Prueba finalizada');
  }
}

// Ejecutar la prueba
testWhatsAppLaboratorio(); 