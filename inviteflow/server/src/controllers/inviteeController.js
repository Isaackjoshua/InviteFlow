const fs = require('fs');
const path = require('path');
const Papa = require('papaparse');
const XLSX = require('xlsx');
const prisma = require('../utils/prisma');
const { success, error, paginated } = require('../utils/apiResponse');
const { generateUniqueCode } = require('../services/codeService');
const { generateQRCode } = require('../services/qrService');
const { generateCardImage } = require('../services/cardService');

async function getAll(req, res) {
  const { eventId } = req.params;
  const { page = 1, limit = 50, status, inviteType, checkedIn, search } = req.query;
  const skip = (page - 1) * limit;

  const where = {
    eventId,
    ...(status && { status }),
    ...(inviteType && { inviteType }),
    ...(checkedIn !== undefined && { checkedIn: checkedIn === 'true' }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
        { uniqueCode: { contains: search, mode: 'insensitive' } },
      ],
    }),
  };

  const [invitees, total] = await Promise.all([
    prisma.invitee.findMany({ where, skip: Number(skip), take: Number(limit), orderBy: { createdAt: 'asc' } }),
    prisma.invitee.count({ where }),
  ]);

  return paginated(res, invitees, total, Number(page), Number(limit));
}

async function create(req, res) {
  const { eventId } = req.params;
  const { name, phone, email, whatsappEnabled, inviteType, guestName } = req.body;
  if (!name || !phone) return error(res, 'Name and phone are required', 400);

  const uniqueCode = await generateUniqueCode();
  const invitee = await prisma.invitee.create({
    data: { name, phone, email, whatsappEnabled: whatsappEnabled !== false, inviteType: inviteType || 'SINGLE', guestName, uniqueCode, eventId },
  });
  return success(res, invitee, 'Invitee created', 201);
}

async function bulkImport(req, res) {
  const { eventId } = req.params;
  if (!req.file) return error(res, 'CSV file required', 400);

  const fileContent = fs.readFileSync(req.file.path, 'utf8');
  fs.unlinkSync(req.file.path);

  const { data, errors } = Papa.parse(fileContent, { header: true, skipEmptyLines: true });
  if (errors.length) return error(res, 'CSV parse error', 400, errors);

  const created = [];
  const failed = [];

  for (const row of data) {
    try {
      const uniqueCode = await generateUniqueCode();
      const invitee = await prisma.invitee.create({
        data: {
          name: row.name || row.Name,
          phone: String(row.phone || row.Phone || ''),
          email: row.email || row.Email || null,
          whatsappEnabled: String(row.whatsappEnabled || row.whatsapp_enabled || 'true').toLowerCase() !== 'false',
          inviteType: (row.inviteType || row.invite_type || 'SINGLE').toUpperCase(),
          guestName: row.guestName || row.guest_name || null,
          uniqueCode,
          eventId,
        },
      });
      created.push(invitee);
    } catch (e) {
      failed.push({ row, reason: e.message });
    }
  }

  return success(res, { created: created.length, failed }, `Imported ${created.length} invitees`);
}

async function update(req, res) {
  const { name, phone, email, whatsappEnabled, inviteType, guestName, status } = req.body;
  const invitee = await prisma.invitee.update({
    where: { id: req.params.id },
    data: { name, phone, email, whatsappEnabled, inviteType, guestName, status },
  });
  return success(res, invitee, 'Invitee updated');
}

async function remove(req, res) {
  await prisma.invitee.delete({ where: { id: req.params.id } });
  return success(res, null, 'Invitee deleted');
}

async function generateCodes(req, res) {
  const { eventId } = req.params;
  const invitees = await prisma.invitee.findMany({ where: { eventId, qrCodeUrl: null } });

  let count = 0;
  for (const inv of invitees) {
    const qrUrl = await generateQRCode(inv.id, eventId, inv.uniqueCode);
    await prisma.invitee.update({ where: { id: inv.id }, data: { qrCodeUrl: qrUrl } });
    count++;
  }

  return success(res, { generated: count }, `Generated QR codes for ${count} invitees`);
}

async function generateCards(req, res) {
  const { eventId } = req.params;
  const event = await prisma.event.findUnique({ where: { id: eventId }, include: { template: true } });
  if (!event?.template) return error(res, 'Event has no template selected', 400);

  const invitees = await prisma.invitee.findMany({ where: { eventId } });
  let count = 0;
  const errors = [];

  for (const inv of invitees) {
    try {
      const cardUrl = await generateCardImage(inv, event, event.template);
      await prisma.invitee.update({ where: { id: inv.id }, data: { cardImageUrl: cardUrl } });
      count++;
    } catch (e) {
      errors.push({ inviteeId: inv.id, name: inv.name, reason: e.message });
    }
  }

  return success(res, { generated: count, errors }, `Generated cards for ${count} invitees`);
}

async function exportInvitees(req, res) {
  const { eventId } = req.params;
  const { format = 'csv' } = req.query;

  const invitees = await prisma.invitee.findMany({ where: { eventId }, orderBy: { name: 'asc' } });

  const rows = invitees.map((inv) => ({
    Name: inv.name,
    Phone: inv.phone,
    Email: inv.email || '',
    Type: inv.inviteType,
    WhatsApp: inv.whatsappEnabled ? 'Yes' : 'No',
    Status: inv.status,
    UniqueCode: inv.uniqueCode,
    CheckedIn: inv.checkedIn ? 'Yes' : 'No',
    CheckedInAt: inv.checkedInAt ? new Date(inv.checkedInAt).toLocaleString() : '',
  }));

  if (format === 'xlsx') {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'Invitees');
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=invitees-${eventId}.xlsx`);
    return res.send(buffer);
  }

  const csv = Papa.unparse(rows);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=invitees-${eventId}.csv`);
  return res.send(csv);
}

module.exports = { getAll, create, bulkImport, update, remove, generateCodes, generateCards, exportInvitees };
