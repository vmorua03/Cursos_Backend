const crypto = require('crypto');
const enrollmentModel = require('../models/enrollment.model');

const handleOpenpayWebhook = async (req, res) => {
  const webhookSecret = process.env.OPENPAY_WEBHOOK_SECRET;
  const signatureHeader = req.get('openpay-signature') || '';

  const elements = signatureHeader.split(',').reduce((acc, part) => {
    const [key, value] = part.split('=');
    if (key && value) acc[key.trim()] = value.trim();
    return acc;
  }, {});

  const signature = elements.v1;
  const timestamp = elements.t;

  if (!signature || !timestamp) {
    return res.status(400).send('Invalid signature header.');
  }

  const signaturePayload = `${timestamp}.${req.body.toString()}`;
  const computedSignature = crypto.createHmac('sha256', webhookSecret).update(signaturePayload).digest('hex');

  if (computedSignature !== signature) {
    console.error('Firma de Webhook inválida. Posible intento de fraude.');
    return res.status(400).send('Invalid signature.');
  }

  try {
    const event = JSON.parse(req.body);

    if (event.type === 'charge.succeeded') {
      const charge = event.transaction;
      const orderId = charge.order_id; 

      if (orderId && orderId.startsWith('enrollment-')) {
        const enrollmentId = orderId.split('-')[1];
        await enrollmentModel.updateEnrollmentStatus(enrollmentId, 'pagado');
        console.log(`✅ Inscripción ${enrollmentId} actualizada a 'pagado' por webhook.`);
      }
    }

    res.status(200).send();
  } catch (error) {
    console.error('Error al procesar el webhook de Openpay:', error);
    res.status(400).send('Webhook Error');
  }
};

module.exports = { handleOpenpayWebhook };