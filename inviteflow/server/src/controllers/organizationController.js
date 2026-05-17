const prisma = require('../utils/prisma');
const { success, error, paginated } = require('../utils/apiResponse');

async function getAll(req, res) {
  const { page = 1, limit = 20 } = req.query;
  const skip = (page - 1) * limit;

  const [orgs, total] = await Promise.all([
    prisma.organization.findMany({
      skip: Number(skip),
      take: Number(limit),
      include: { _count: { select: { users: true, events: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.organization.count(),
  ]);

  return paginated(res, orgs, total, Number(page), Number(limit));
}

async function getOne(req, res) {
  const org = await prisma.organization.findUnique({
    where: { id: req.params.id },
    include: { users: { select: { id: true, name: true, email: true, role: true } }, _count: { select: { events: true } } },
  });
  if (!org) return error(res, 'Organization not found', 404);
  return success(res, org);
}

async function create(req, res) {
  const { name, logo, phone, email, plan } = req.body;
  if (!name) return error(res, 'Organization name is required', 400);

  const org = await prisma.organization.create({ data: { name, logo, phone, email, plan } });
  return success(res, org, 'Organization created', 201);
}

async function update(req, res) {
  const { name, logo, phone, email, plan } = req.body;
  const org = await prisma.organization.update({
    where: { id: req.params.id },
    data: { name, logo, phone, email, plan },
  });
  return success(res, org, 'Organization updated');
}

async function remove(req, res) {
  await prisma.organization.delete({ where: { id: req.params.id } });
  return success(res, null, 'Organization deleted');
}

module.exports = { getAll, getOne, create, update, remove };
