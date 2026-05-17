const bcrypt = require('bcryptjs');
const prisma = require('../utils/prisma');
const { success, error } = require('../utils/apiResponse');

async function getAll(req, res) {
  const where = req.user.role === 'SUPER_ADMIN' ? {} : { organizationId: req.user.organizationId };
  const users = await prisma.user.findMany({
    where,
    select: { id: true, name: true, email: true, role: true, organizationId: true, eventId: true, createdAt: true, organization: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return success(res, users);
}

async function create(req, res) {
  const { name, email, password, role, organizationId, eventId } = req.body;
  if (!name || !email || !password) return error(res, 'Name, email and password are required', 400);

  if (role === 'SUPER_ADMIN' && req.user.role !== 'SUPER_ADMIN') {
    return error(res, 'Only Super Admin can create Super Admin accounts', 403);
  }

  const orgId = req.user.role === 'SUPER_ADMIN' ? organizationId : req.user.organizationId;
  const hashed = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { name, email: email.toLowerCase(), password: hashed, role: role || 'ADMIN', organizationId: orgId, eventId },
    select: { id: true, name: true, email: true, role: true, organizationId: true, eventId: true, createdAt: true },
  });
  return success(res, user, 'User created', 201);
}

async function update(req, res) {
  const { name, email, password, role, eventId } = req.body;
  const data = {};
  if (name) data.name = name;
  if (email) data.email = email.toLowerCase();
  if (password) data.password = await bcrypt.hash(password, 10);
  if (role && req.user.role === 'SUPER_ADMIN') data.role = role;
  if (eventId !== undefined) data.eventId = eventId;

  const user = await prisma.user.update({
    where: { id: req.params.id },
    data,
    select: { id: true, name: true, email: true, role: true, organizationId: true, eventId: true },
  });
  return success(res, user, 'User updated');
}

async function remove(req, res) {
  if (req.params.id === req.user.id) return error(res, 'Cannot delete yourself', 400);
  await prisma.user.delete({ where: { id: req.params.id } });
  return success(res, null, 'User deleted');
}

async function getDashboardStats(req, res) {
  const orgId = req.user.organizationId;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const where = req.user.role === 'SUPER_ADMIN' ? {} : { organizationId: orgId };

  const [totalEvents, activeEvents, totalInvitees, checkedInToday, recentEvents] = await Promise.all([
    prisma.event.count({ where }),
    prisma.event.count({ where: { ...where, status: 'ACTIVE' } }),
    prisma.invitee.count({ where: { event: { ...where } } }),
    prisma.invitee.count({ where: { event: { ...where }, checkedIn: true, checkedInAt: { gte: today } } }),
    prisma.event.findMany({
      where,
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { invitees: true } } },
    }),
  ]);

  return success(res, { totalEvents, activeEvents, totalInvitees, checkedInToday, recentEvents });
}

module.exports = { getAll, create, update, remove, getDashboardStats };
