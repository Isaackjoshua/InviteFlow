const { customAlphabet } = require('nanoid');
const prisma = require('../utils/prisma');

const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const generate = customAlphabet(alphabet, 8);

async function generateUniqueCode() {
  let code;
  let exists = true;
  while (exists) {
    code = generate();
    const record = await prisma.invitee.findUnique({ where: { uniqueCode: code } });
    exists = !!record;
  }
  return code;
}

module.exports = { generateUniqueCode };
