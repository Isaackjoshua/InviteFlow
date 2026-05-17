const logger = require('../utils/logger');
const config = require('../config');

let twilioClient = null;

function getClient() {
  if (!config.twilio.accountSid || !config.twilio.authToken) {
    logger.warn('[WhatsApp] Twilio credentials not configured — running in mock mode');
    return null;
  }
  if (!twilioClient) {
    const twilio = require('twilio');
    twilioClient = twilio(config.twilio.accountSid, config.twilio.authToken);
  }
  return twilioClient;
}

async function sendWhatsAppMessage(to, message, mediaUrl = null) {
  const client = getClient();
  const formattedTo = `whatsapp:${to.startsWith('+') ? to : '+' + to}`;

  if (!client) {
    logger.info(`[WhatsApp MOCK] To: ${formattedTo} | Message: ${message.substring(0, 60)}...`);
    return { sid: `MOCK_${Date.now()}`, status: 'queued' };
  }

  const params = {
    from: config.twilio.whatsappNumber,
    to: formattedTo,
    body: message,
  };
  if (mediaUrl) params.mediaUrl = [mediaUrl];

  const result = await client.messages.create(params);
  logger.info(`[WhatsApp] Sent to ${formattedTo}, SID: ${result.sid}`);
  return result;
}

async function sendInviteViaWhatsApp(invitee, event, cardImageUrl = null) {
  const message = `Hello ${invitee.name}! 🎉\n\nYou are cordially invited to *${event.name}*.\n\n📅 Date: ${new Date(event.date).toLocaleDateString()}\n⏰ Time: ${event.time}\n📍 Venue: ${event.venue}\n\n🎫 Your entry code: *${invitee.uniqueCode}*\n\nPlease show this message or your QR code at the entrance.\n\nWe look forward to seeing you!`;

  const absoluteMediaUrl = cardImageUrl && config.frontendUrl
    ? `${config.frontendUrl.replace('localhost', '').replace('5173', '5000')}${cardImageUrl}`
    : null;

  return sendWhatsAppMessage(invitee.phone, message, absoluteMediaUrl);
}

module.exports = { sendWhatsAppMessage, sendInviteViaWhatsApp };
