const prisma = require('../utils/prisma');
const { success, error } = require('../utils/apiResponse');

async function getAll(req, res) {
  const templates = await prisma.template.findMany({ orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] });
  return success(res, templates);
}

async function getOne(req, res) {
  const template = await prisma.template.findUnique({ where: { id: req.params.id } });
  if (!template) return error(res, 'Template not found', 404);
  return success(res, template);
}

async function create(req, res) {
  const { name, htmlContent, category, previewImage } = req.body;
  if (!name || !htmlContent) return error(res, 'Name and htmlContent are required', 400);
  const template = await prisma.template.create({ data: { name, htmlContent, category: category || 'GENERAL', previewImage } });
  return success(res, template, 'Template created', 201);
}

async function update(req, res) {
  const { name, htmlContent, category, previewImage } = req.body;
  const template = await prisma.template.update({
    where: { id: req.params.id },
    data: { name, htmlContent, category, previewImage },
  });
  return success(res, template, 'Template updated');
}

async function remove(req, res) {
  const template = await prisma.template.findUnique({ where: { id: req.params.id } });
  if (!template) return error(res, 'Template not found', 404);
  if (template.isDefault) return error(res, 'Cannot delete a default template', 400);
  await prisma.template.delete({ where: { id: req.params.id } });
  return success(res, null, 'Template deleted');
}

module.exports = { getAll, getOne, create, update, remove };
