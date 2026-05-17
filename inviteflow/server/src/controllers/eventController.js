const prisma = require('../utils/prisma');
const { success, error, paginated } = require('../utils/apiResponse');

function orgFilter(user) {
  if (user.role === 'SUPER_ADMIN') return {};
  if (user.role === 'SCANNER') return { id: user.eventId || 'none' };
  return { organizationId: user.organizationId };
}

async function getAll(req, res) {
  const { page = 1, limit = 20, status, type, search } = req.query;
  const skip = (page - 1) * limit;
  const filter = orgFilter(req.user);

  const where = {
    ...filter,
    ...(status && { status }),
    ...(type && { type }),
    ...(search && { name: { contains: search, mode: 'insensitive' } }),
  };

  const [events, total] = await Promise.all([
    prisma.event.findMany({
      where,
      skip: Number(skip),
      take: Number(limit),
      include: {
        organization: { select: { name: true } },
        template: { select: { name: true, previewImage: true } },
        _count: { select: { invitees: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.event.count({ where }),
  ]);

  return paginated(res, events, total, Number(page), Number(limit));
}

async function getOne(req, res) {
  const event = await prisma.event.findUnique({
    where: { id: req.params.id },
    include: {
      organization: { select: { name: true, logo: true } },
      template: true,
      _count: { select: { invitees: true } },
    },
  });
  if (!event) return error(res, 'Event not found', 404);
  return success(res, event);
}

async function getStats(req, res) {
  const eventId = req.params.id;
  const [total, checkedIn, byType] = await Promise.all([
    prisma.invitee.count({ where: { eventId } }),
    prisma.invitee.count({ where: { eventId, checkedIn: true } }),
    prisma.invitee.groupBy({ by: ['inviteType'], where: { eventId }, _count: true }),
  ]);

  const singles = byType.find((g) => g.inviteType === 'SINGLE')?._count || 0;
  const doubles = byType.find((g) => g.inviteType === 'DOUBLE')?._count || 0;
  const checkedInSingles = await prisma.invitee.count({ where: { eventId, checkedIn: true, inviteType: 'SINGLE' } });
  const checkedInDoubles = await prisma.invitee.count({ where: { eventId, checkedIn: true, inviteType: 'DOUBLE' } });

  return success(res, {
    total,
    checkedIn,
    pending: total - checkedIn,
    singles,
    doubles,
    totalPeople: singles + doubles * 2,
    checkedInPeople: checkedInSingles + checkedInDoubles * 2,
    byStatus: await prisma.invitee.groupBy({ by: ['status'], where: { eventId }, _count: true }),
  });
}

async function create(req, res) {
  const { name, type, date, time, venue, description, templateId } = req.body;
  if (!name || !date || !time || !venue) return error(res, 'Name, date, time, and venue are required', 400);

  const orgId = req.user.role === 'SUPER_ADMIN' ? req.body.organizationId : req.user.organizationId;
  if (!orgId) return error(res, 'Organization ID required', 400);

  const event = await prisma.event.create({
    data: { name, type: type || 'OTHER', date: new Date(date), time, venue, description, organizationId: orgId, templateId },
    include: { organization: { select: { name: true } } },
  });
  return success(res, event, 'Event created', 201);
}

async function update(req, res) {
  const { name, type, date, time, venue, description, templateId, status } = req.body;
  const event = await prisma.event.update({
    where: { id: req.params.id },
    data: {
      ...(name && { name }),
      ...(type && { type }),
      ...(date && { date: new Date(date) }),
      ...(time && { time }),
      ...(venue && { venue }),
      ...(description !== undefined && { description }),
      ...(templateId !== undefined && { templateId }),
      ...(status && { status }),
    },
    include: { organization: { select: { name: true } } },
  });
  return success(res, event, 'Event updated');
}

async function remove(req, res) {
  await prisma.event.delete({ where: { id: req.params.id } });
  return success(res, null, 'Event deleted');
}

module.exports = { getAll, getOne, getStats, create, update, remove };
