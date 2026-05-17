const prisma = require('../utils/prisma');
const { success, error } = require('../utils/apiResponse');

async function scan(req, res) {
  const { code, qrData, eventId } = req.body;

  let uniqueCode = code;

  if (qrData) {
    try {
      const parsed = typeof qrData === 'string' ? JSON.parse(qrData) : qrData;
      uniqueCode = parsed.uniqueCode;
    } catch {
      return error(res, 'Invalid QR code data', 400);
    }
  }

  if (!uniqueCode) return error(res, 'Code or QR data required', 400);

  const invitee = await prisma.invitee.findUnique({
    where: { uniqueCode: uniqueCode.toUpperCase() },
    include: { event: { select: { id: true, name: true, date: true, venue: true } } },
  });

  if (!invitee) return error(res, 'Invalid code — guest not found', 404);
  if (eventId && invitee.eventId !== eventId) return error(res, 'Code does not belong to this event', 400);

  if (invitee.checkedIn) {
    return res.status(200).json({
      success: false,
      alreadyCheckedIn: true,
      message: 'Guest already checked in',
      data: {
        name: invitee.name,
        inviteType: invitee.inviteType,
        guestName: invitee.guestName,
        checkedInAt: invitee.checkedInAt,
        eventName: invitee.event.name,
      },
    });
  }

  const updated = await prisma.invitee.update({
    where: { id: invitee.id },
    data: { checkedIn: true, checkedInAt: new Date(), checkedInBy: req.user.id },
  });

  await prisma.scanLog.create({
    data: {
      inviteeId: invitee.id,
      scannedBy: req.user.id,
      method: qrData ? 'QR' : 'CODE',
    },
  });

  return success(res, {
    name: invitee.name,
    inviteType: invitee.inviteType,
    guestName: invitee.guestName,
    eventName: invitee.event.name,
    checkedInAt: updated.checkedInAt,
  }, 'Check-in successful');
}

async function getCheckIns(req, res) {
  const { eventId } = req.params;
  const { page = 1, limit = 50 } = req.query;
  const skip = (page - 1) * limit;

  const [invitees, total] = await Promise.all([
    prisma.invitee.findMany({
      where: { eventId, checkedIn: true },
      skip: Number(skip),
      take: Number(limit),
      orderBy: { checkedInAt: 'desc' },
    }),
    prisma.invitee.count({ where: { eventId, checkedIn: true } }),
  ]);

  return res.status(200).json({ success: true, data: invitees, total });
}

module.exports = { scan, getCheckIns };
