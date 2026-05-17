const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const weddingTemplate = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: 800px; height: 1100px; background: #fdf8f0; font-family: 'Georgia', serif; overflow: hidden; }
  .border-outer { position: absolute; inset: 10px; border: 3px solid #c9a96e; }
  .border-inner { position: absolute; inset: 20px; border: 1px solid #c9a96e; }
  .container { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 60px 50px; text-align: center; }
  .ornament { font-size: 40px; color: #c9a96e; letter-spacing: 10px; margin-bottom: 20px; }
  .label { font-size: 13px; letter-spacing: 4px; text-transform: uppercase; color: #8b6a3e; margin-bottom: 10px; }
  .guest-name { font-size: 42px; color: #2c1810; margin: 10px 0 30px; font-style: italic; }
  .divider { width: 200px; height: 1px; background: #c9a96e; margin: 0 auto 30px; }
  .event-name { font-size: 28px; color: #2c1810; margin-bottom: 30px; letter-spacing: 2px; }
  .details { background: rgba(201,169,110,0.1); border: 1px solid #c9a96e; padding: 25px 40px; border-radius: 4px; width: 100%; margin-bottom: 30px; }
  .detail-row { display: flex; justify-content: space-between; align-items: center; margin: 8px 0; }
  .detail-icon { color: #c9a96e; font-size: 14px; }
  .detail-text { font-size: 16px; color: #2c1810; }
  .code-section { margin-top: 20px; }
  .code-label { font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #8b6a3e; margin-bottom: 8px; }
  .code { font-family: monospace; font-size: 22px; letter-spacing: 6px; color: #2c1810; font-weight: bold; }
  .qr { margin: 20px auto 0; }
  .footer { margin-top: 30px; font-size: 13px; color: #8b6a3e; font-style: italic; }
</style>
</head>
<body>
  <div class="border-outer"></div>
  <div class="border-inner"></div>
  <div class="container">
    <div class="ornament">✦ ✦ ✦</div>
    <div class="label">You are cordially invited</div>
    <div class="guest-name">{{ GUEST_NAME }}</div>
    <div class="divider"></div>
    <div class="event-name">{{ EVENT_NAME }}</div>
    <div class="details">
      <div class="detail-row"><span class="detail-icon">📅</span><span class="detail-text">{{ EVENT_DATE }}</span></div>
      <div class="detail-row"><span class="detail-icon">⏰</span><span class="detail-text">{{ EVENT_TIME }}</span></div>
      <div class="detail-row"><span class="detail-icon">📍</span><span class="detail-text">{{ VENUE }}</span></div>
    </div>
    <div class="qr">{{ QR_CODE }}</div>
    <div class="code-section">
      <div class="code-label">Entry Code</div>
      <div class="code">{{ UNIQUE_CODE }}</div>
    </div>
    <div class="footer">Please present this invitation at the entrance</div>
  </div>
</body>
</html>`;

const partyTemplate = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: 800px; height: 1100px; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%); font-family: 'Arial', sans-serif; overflow: hidden; }
  .stars { position: absolute; inset: 0; background-image: radial-gradient(2px 2px at 20px 30px, white, transparent), radial-gradient(2px 2px at 40px 70px, white, transparent), radial-gradient(1px 1px at 90px 40px, white, transparent), radial-gradient(1px 1px at 130px 80px, white, transparent), radial-gradient(2px 2px at 160px 30px, white, transparent); background-repeat: repeat; background-size: 200px 100px; opacity: 0.3; }
  .container { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 50px 40px; text-align: center; }
  .badge { background: linear-gradient(135deg, #e94560, #c0392b); color: white; font-size: 12px; letter-spacing: 4px; text-transform: uppercase; padding: 8px 24px; border-radius: 20px; margin-bottom: 30px; }
  .guest-name { font-size: 46px; color: #ffffff; margin: 15px 0; font-weight: 900; text-transform: uppercase; letter-spacing: 3px; text-shadow: 0 0 30px rgba(233,69,96,0.8); }
  .invited-text { font-size: 16px; color: rgba(255,255,255,0.6); letter-spacing: 3px; margin-bottom: 30px; }
  .event-card { background: rgba(255,255,255,0.05); border: 1px solid rgba(233,69,96,0.4); border-radius: 16px; padding: 30px; width: 100%; margin-bottom: 30px; backdrop-filter: blur(10px); }
  .event-name { font-size: 32px; color: #e94560; font-weight: bold; margin-bottom: 20px; }
  .detail { display: flex; align-items: center; gap: 12px; margin: 12px 0; color: rgba(255,255,255,0.85); font-size: 16px; }
  .dot { width: 8px; height: 8px; background: #e94560; border-radius: 50%; flex-shrink: 0; }
  .code-box { background: rgba(233,69,96,0.15); border: 1px solid #e94560; border-radius: 12px; padding: 20px 30px; margin: 10px 0; }
  .code-label { font-size: 11px; letter-spacing: 3px; color: rgba(255,255,255,0.5); text-transform: uppercase; margin-bottom: 8px; }
  .code { font-family: monospace; font-size: 28px; color: #e94560; font-weight: bold; letter-spacing: 8px; }
  .qr { margin: 15px auto; background: white; display: inline-block; padding: 10px; border-radius: 8px; }
</style>
</head>
<body>
  <div class="stars"></div>
  <div class="container">
    <div class="badge">🎉 Party Invitation</div>
    <div class="guest-name">{{ GUEST_NAME }}</div>
    <div class="invited-text">you're invited to celebrate</div>
    <div class="event-card">
      <div class="event-name">{{ EVENT_NAME }}</div>
      <div class="detail"><div class="dot"></div>{{ EVENT_DATE }}</div>
      <div class="detail"><div class="dot"></div>{{ EVENT_TIME }}</div>
      <div class="detail"><div class="dot"></div>{{ VENUE }}</div>
    </div>
    <div class="qr">{{ QR_CODE }}</div>
    <div class="code-box">
      <div class="code-label">Your Entry Code</div>
      <div class="code">{{ UNIQUE_CODE }}</div>
    </div>
  </div>
</body>
</html>`;

const seminarTemplate = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: 800px; height: 1100px; background: #ffffff; font-family: 'Arial', sans-serif; overflow: hidden; }
  .header { background: linear-gradient(90deg, #1e3a5f, #2980b9); padding: 50px 50px 40px; color: white; }
  .logo-area { display: flex; align-items: center; gap: 15px; margin-bottom: 30px; }
  .logo-box { width: 50px; height: 50px; background: rgba(255,255,255,0.2); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 24px; }
  .org-name { font-size: 18px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; }
  .invitation-type { font-size: 12px; letter-spacing: 4px; text-transform: uppercase; opacity: 0.7; }
  .event-name { font-size: 36px; font-weight: 900; line-height: 1.2; }
  .body { padding: 40px 50px; }
  .greeting { font-size: 15px; color: #666; margin-bottom: 8px; }
  .guest-name { font-size: 36px; color: #1e3a5f; font-weight: bold; margin-bottom: 30px; }
  .accent-line { width: 60px; height: 4px; background: #2980b9; margin-bottom: 30px; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
  .info-card { background: #f8f9fa; border-left: 4px solid #2980b9; padding: 16px 20px; border-radius: 0 8px 8px 0; }
  .info-card-label { font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #999; margin-bottom: 4px; }
  .info-card-value { font-size: 16px; color: #1e3a5f; font-weight: 600; }
  .venue-card { background: #f8f9fa; border-left: 4px solid #2980b9; padding: 16px 20px; border-radius: 0 8px 8px 0; margin-bottom: 30px; }
  .code-section { display: flex; align-items: center; gap: 30px; background: #1e3a5f; color: white; padding: 25px 30px; border-radius: 12px; margin-bottom: 20px; }
  .code-info { flex: 1; }
  .code-label { font-size: 11px; letter-spacing: 3px; opacity: 0.6; text-transform: uppercase; margin-bottom: 8px; }
  .code-value { font-family: monospace; font-size: 30px; font-weight: bold; letter-spacing: 6px; color: #5dade2; }
  .footer { font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
</style>
</head>
<body>
  <div class="header">
    <div class="logo-area">
      <div class="logo-box">📋</div>
      <div>
        <div class="org-name">InviteFlow</div>
        <div class="invitation-type">Official Invitation</div>
      </div>
    </div>
    <div class="event-name">{{ EVENT_NAME }}</div>
  </div>
  <div class="body">
    <div class="greeting">Dear,</div>
    <div class="guest-name">{{ GUEST_NAME }}</div>
    <div class="accent-line"></div>
    <div class="info-grid">
      <div class="info-card">
        <div class="info-card-label">Date</div>
        <div class="info-card-value">{{ EVENT_DATE }}</div>
      </div>
      <div class="info-card">
        <div class="info-card-label">Time</div>
        <div class="info-card-value">{{ EVENT_TIME }}</div>
      </div>
    </div>
    <div class="venue-card">
      <div class="info-card-label">Venue</div>
      <div class="info-card-value">{{ VENUE }}</div>
    </div>
    <div class="code-section">
      <div class="code-info">
        <div class="code-label">Entry Code</div>
        <div class="code-value">{{ UNIQUE_CODE }}</div>
      </div>
      <div>{{ QR_CODE }}</div>
    </div>
    <div class="footer">Please present this invitation at the registration desk. This is a personal invitation and non-transferable.</div>
  </div>
</body>
</html>`;

async function main() {
  console.log('Seeding database...');

  // Create default templates
  const templates = await Promise.all([
    prisma.template.upsert({
      where: { id: 'tpl-wedding-001' },
      update: {},
      create: { id: 'tpl-wedding-001', name: 'Elegant Wedding', category: 'WEDDING', isDefault: true, htmlContent: weddingTemplate },
    }),
    prisma.template.upsert({
      where: { id: 'tpl-party-001' },
      update: {},
      create: { id: 'tpl-party-001', name: 'Modern Party', category: 'PARTY', isDefault: true, htmlContent: partyTemplate },
    }),
    prisma.template.upsert({
      where: { id: 'tpl-seminar-001' },
      update: {},
      create: { id: 'tpl-seminar-001', name: 'Corporate Seminar', category: 'SEMINAR', isDefault: true, htmlContent: seminarTemplate },
    }),
  ]);

  console.log(`Created ${templates.length} templates`);

  // Create demo organization
  const org = await prisma.organization.upsert({
    where: { id: 'org-demo-001' },
    update: {},
    create: { id: 'org-demo-001', name: 'Demo Organization', email: 'demo@inviteflow.com', phone: '+1234567890', plan: 'PRO' },
  });

  // Create super admin
  const hashedPw = await bcrypt.hash('admin123', 10);
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@inviteflow.com' },
    update: {},
    create: { name: 'Super Admin', email: 'admin@inviteflow.com', password: hashedPw, role: 'SUPER_ADMIN', organizationId: org.id },
  });

  // Create demo admin
  const adminPw = await bcrypt.hash('demo123', 10);
  await prisma.user.upsert({
    where: { email: 'demo@inviteflow.com' },
    update: {},
    create: { name: 'Demo Admin', email: 'demo@inviteflow.com', password: adminPw, role: 'ADMIN', organizationId: org.id },
  });

  // Create a sample event
  const event = await prisma.event.upsert({
    where: { id: 'evt-demo-001' },
    update: {},
    create: {
      id: 'evt-demo-001',
      name: 'Annual Gala 2024',
      type: 'PARTY',
      date: new Date('2024-12-15'),
      time: '7:00 PM',
      venue: 'Grand Ballroom, Hilton Hotel, Nairobi',
      description: 'Join us for an evening of celebration',
      organizationId: org.id,
      templateId: 'tpl-party-001',
      status: 'ACTIVE',
    },
  });

  console.log('Seed complete!');
  console.log('  Super Admin: admin@inviteflow.com / admin123');
  console.log('  Demo Admin:  demo@inviteflow.com / demo123');
}

main().catch(console.error).finally(() => prisma.$disconnect());
