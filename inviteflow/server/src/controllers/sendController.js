const prisma = require('../utils/prisma');
const { success, error } = require('../utils/apiResponse');
const { sendInviteViaWhatsApp } = require('../services/whatsappService');
const { sendInviteViaSMS } = require('../services/smsService');

async function sendInvitations(req, res) {
  const { eventId } = req.params;
  const { channel = 'AUTO', inviteeIds } = req.body;

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) return error(res, 'Event not found', 404);

  const where = { eventId, status: { in: ['PENDING', 'FAILED'] } };
  if (inviteeIds?.length) where.id = { in: inviteeIds };

  const invitees = await prisma.invitee.findMany({ where });
  if (!invitees.length) return success(res, { sent: 0 }, 'No invitees to send');

  const results = { sent: 0, failed: 0, errors: [] };

  for (const invitee of invitees) {
    try {
      const useWhatsApp =
        channel === 'WHATSAPP' ||
        (channel === 'AUTO' && invitee.whatsappEnabled);

      if (useWhatsApp) {
        await sendInviteViaWhatsApp(invitee, event, invitee.cardImageUrl);
      } else {
        await sendInviteViaSMS(invitee, event);
      }

      await prisma.invitee.update({ where: { id: invitee.id }, data: { status: 'SENT' } });
      results.sent++;
    } catch (e) {
      results.failed++;
      results.errors.push({ inviteeId: invitee.id, name: invitee.name, reason: e.message });
      await prisma.invitee.update({ where: { id: invitee.id }, data: { status: 'FAILED' } });
    }
  }

  return success(res, results, `Sent ${results.sent}, failed ${results.failed}`);
}

async function resend(req, res) {
  const invitee = await prisma.invitee.findUnique({ where: { id: req.params.id }, include: { event: true } });
  if (!invitee) return error(res, 'Invitee not found', 404);

  try {
    if (invitee.whatsappEnabled) {
      await sendInviteViaWhatsApp(invitee, invitee.event, invitee.cardImageUrl);
    } else {
      await sendInviteViaSMS(invitee, invitee.event);
    }
    await prisma.invitee.update({ where: { id: invitee.id }, data: { status: 'SENT' } });
    return success(res, null, 'Invitation resent');
  } catch (e) {
    await prisma.invitee.update({ where: { id: invitee.id }, data: { status: 'FAILED' } });
    return error(res, e.message, 500);
  }
}

module.exports = { sendInvitations, resend };
