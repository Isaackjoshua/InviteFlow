const logger = require('../utils/logger');
const config = require('../config');

let twilioClient = null;

function getClient() {
  if (!config.twilio.accountSid || !config.twilio.authToken) {
    logger.warn('[SMS] Twilio credentials not configured — running in mock mode');
    return null;
  }
  if (!twilioClient) {
    const twilio = require('twilio');
    twilioClient = twilio(config.twilio.accountSid, config.twilio.authToken);
  }
  return twilioClient;
}

async function sendSMS(to, message) {
  const client = getClient();
  const formattedTo = to.startsWith('+') ? to : '+' + to;

  if (!client) {
    logger.info(`[SMS MOCK] To: ${formattedTo} | Message: ${message.substring(0, 60)}...`);
    return { sid: `MOCK_${Date.now()}`, status: 'queued' };
  }

  const result = await client.messages.create({
    from: config.twilio.smsNumber,
    to: formattedTo,
    body: message,
  });
  logger.info(`[SMS] Sent to ${formattedTo}, SID: ${result.sid}`);
  return result;
}

async function sendInviteViaSMS(invitee, event) {
  const message = `Dear ${invitee.name}, You are cordially invited to ${event.name}. Date: ${new Date(event.date).toLocaleDateString()}, Venue: ${event.venue}. Your entry code: ${invitee.uniqueCode}. Show this code at the entrance.`;
  return sendSMS(invitee.phone, message);
}

module.exports = { sendSMS, sendInviteViaSMS };
