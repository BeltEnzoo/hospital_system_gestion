const { enviarRecordatorios } = require('./src/controllers/laboratorioController');

// Función para ejecutar los recordatorios
async function ejecutarRecordatorios() {
  console.log('🔬 Iniciando envío de recordatorios de laboratorio...');
  console.log('📅 Fecha:', new Date().toLocaleString('es-AR'));
  
  try {
    await enviarRecordatorios();
    console.log('✅ Recordatorios de laboratorio enviados correctamente');
  } catch (error) {
    console.error('❌ Error al enviar recordatorios de laboratorio:', error);
  }
  
  console.log('🏁 Proceso de recordatorios finalizado');
}

// Ejecutar si se llama directamente
if (require.main === module) {
  ejecutarRecordatorios()
    .then(() => {
      console.log('Script completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Error en el script:', error);
      process.exit(1);
    });
}

module.exports = { ejecutarRecordatorios }; 