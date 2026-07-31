require('dotenv').config();
const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

// Ruta raíz para verificar desde el navegador que el servidor está en línea
app.get('/', (req, res) => {
  res.send('🤖 Bot de WhatsApp activo y ejecutándose en Render');
});

// 1. Verificación del Webhook requerida por Meta (Petición GET)
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) {
    console.log('✅ Webhook verificado correctamente por Meta');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// 2. Recepción de mensajes enviados por los usuarios (Petición POST)
app.post('/webhook', async (req, res) => {
  const body = req.body;

  if (body.object) {
    const entry = body.entry?.[0];
    const changes = entry?.changes?.[0];
    const message = changes?.value?.messages?.[0];

    // Detectamos si recibimos un mensaje de texto
    if (message && message.type === 'text') {
      const from = message.from; // Número de teléfono de quien escribe
      const text = message.text.body; // Texto que envió el usuario

      console.log(`📩 Mensaje recibido de ${from}: ${text}`);

      // Enviamos una respuesta automática
      await sendWhatsAppMessage(from, `🤖 ¡Hola! Recibí tu mensaje: "${text}"`);
    }

    res.sendStatus(200);
  } else {
    res.sendStatus(404);
  }
});

// Función para enviar mensajes usando la API oficial de WhatsApp
async function sendWhatsAppMessage(to, textBody) {
  try {
    await axios({
      method: 'POST',
      url: `https://graph.facebook.com/v20.0/${process.env.PHONE_NUMBER_ID}/messages`,
      headers: {
        'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json'
      },
      data: {
        messaging_product: 'whatsapp',
        to: to,
        text: { body: textBody }
      }
    });
    console.log('🚀 Mensaje de respuesta enviado con éxito');
  } catch (error) {
    console.error('❌ Error al enviar mensaje:', error.response?.data || error.message);
  }
}

// Escuchar en el puerto asignado por Render o el puerto 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor listo escuchando en el puerto ${PORT}`);
});
