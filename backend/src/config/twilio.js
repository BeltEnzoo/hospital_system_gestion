require('dotenv').config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;

let client = null;
if (accountSid && authToken) {
  client = require('twilio')(accountSid, authToken);
} else {
  console.warn('Twilio no configurado: faltan TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN en .env');
}

module.exports = client;
