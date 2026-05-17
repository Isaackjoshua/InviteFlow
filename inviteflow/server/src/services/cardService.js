const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const config = require('../config');
const { generateQRCodeDataURL } = require('./qrService');

const cardsDir = path.join(config.uploadDir, 'cards');
if (!fs.existsSync(cardsDir)) fs.mkdirSync(cardsDir, { recursive: true });

function renderTemplate(htmlContent, variables) {
  let rendered = htmlContent;
  for (const [key, value] of Object.entries(variables)) {
    rendered = rendered.replace(new RegExp(`{{\\s*${key}\\s*}}`, 'g'), value || '');
  }
  return rendered;
}

async function generateCardImage(invitee, event, template) {
  const qrDataUrl = await generateQRCodeDataURL(invitee.id, event.id, invitee.uniqueCode);

  const guestDisplay = invitee.inviteType === 'DOUBLE'
    ? invitee.guestName ? `${invitee.name} & ${invitee.guestName}` : `${invitee.name} & Guest`
    : invitee.name;

  const variables = {
    GUEST_NAME: guestDisplay,
    EVENT_NAME: event.name,
    EVENT_DATE: new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    EVENT_TIME: event.time,
    VENUE: event.venue,
    QR_CODE: `<img src="${qrDataUrl}" style="width:120px;height:120px" />`,
    UNIQUE_CODE: invitee.uniqueCode,
  };

  const html = renderTemplate(template.htmlContent, variables);

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    ...(process.env.PUPPETEER_EXECUTABLE_PATH && { executablePath: process.env.PUPPETEER_EXECUTABLE_PATH }),
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    const isDouble = invitee.inviteType === 'DOUBLE';
    await page.setViewport({ width: isDouble ? 1200 : 800, height: isDouble ? 600 : 1100 });

    const filename = `card-${invitee.uniqueCode}.png`;
    const filePath = path.join(cardsDir, filename);

    await page.screenshot({ path: filePath, fullPage: false, type: 'png' });
    return `/uploads/cards/${filename}`;
  } finally {
    await browser.close();
  }
}

module.exports = { generateCardImage, renderTemplate };
