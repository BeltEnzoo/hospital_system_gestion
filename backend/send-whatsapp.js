require('dotenv').config();
const client = require('./src/config/twilio');

if (!client) {
  console.error('Configurá TWILIO_ACCOUNT_SID y TWILIO_AUTH_TOKEN en backend/.env');
  process.exit(1);
}

client.messages
  .create({
     from: process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886',
     to: process.env.TWILIO_TEST_TO || 'whatsapp:+5492281598338',
     body: '¡Hola! Este es un mensaje de prueba desde el sistema hospitalario.'
   })
  .then(message => console.log('Mensaje enviado, SID:', message.sid))
  .catch(err => console.error('Error:', err));
