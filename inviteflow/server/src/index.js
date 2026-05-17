require('dotenv').config();
require('express-async-errors');

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const { createServer } = require('http');
const { Server } = require('socket.io');

const config = require('./config');
const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const orgRoutes = require('./routes/organizations');
const eventRoutes = require('./routes/events');
const inviteeRoutes = require('./routes/invitees');
const inviteeActionRoutes = require('./routes/inviteeActions');
const { sendRouter, resendRouter } = require('./routes/send');
const templateRoutes = require('./routes/templates');
const verifyRoutes = require('./routes/verify');
const userRoutes = require('./routes/users');

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: config.frontendUrl, methods: ['GET', 'POST'] },
});

app.set('io', io);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: config.frontendUrl, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const uploadPath = path.resolve(config.uploadDir);
app.use('/uploads', express.static(uploadPath));

app.use('/api/auth', authRoutes);
app.use('/api/organizations', orgRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/events/:eventId/invitees', inviteeRoutes);
app.use('/api/events/:eventId/send', sendRouter);
app.use('/api/invitees', inviteeActionRoutes);
app.use('/api/invitees', resendRouter);
app.use('/api/templates', templateRoutes);
app.use('/api/verify', verifyRoutes);
app.use('/api/users', userRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

io.on('connection', (socket) => {
  logger.debug(`Socket connected: ${socket.id}`);

  socket.on('join-event', (eventId) => {
    socket.join(`event:${eventId}`);
    logger.debug(`Socket ${socket.id} joined event:${eventId}`);
  });

  socket.on('leave-event', (eventId) => {
    socket.leave(`event:${eventId}`);
  });

  socket.on('disconnect', () => {
    logger.debug(`Socket disconnected: ${socket.id}`);
  });
});

app.use(errorHandler);

httpServer.listen(config.port, () => {
  logger.info(`InviteFlow server running on port ${config.port} [${config.nodeEnv}]`);
});

module.exports = { app, io };
