const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');
const config = require('../config');

const qrDir = path.join(config.uploadDir, 'qrcodes');
if (!fs.existsSync(qrDir)) fs.mkdirSync(qrDir, { recursive: true });

async function generateQRCode(inviteeId, eventId, uniqueCode) {
  const payload = JSON.stringify({ inviteeId, eventId, uniqueCode });
  const filename = `qr-${uniqueCode}.png`;
  const filePath = path.join(qrDir, filename);

  await QRCode.toFile(filePath, payload, {
    width: 300,
    margin: 2,
    color: { dark: '#000000', light: '#FFFFFF' },
  });

  return `/uploads/qrcodes/${filename}`;
}

async function generateQRCodeDataURL(inviteeId, eventId, uniqueCode) {
  const payload = JSON.stringify({ inviteeId, eventId, uniqueCode });
  return QRCode.toDataURL(payload, { width: 300, margin: 2 });
}

module.exports = { generateQRCode, generateQRCodeDataURL };
