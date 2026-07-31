require('dotenv').config();
const http = require('http');
const app = require('./app');
const { sequelize } = require('./models');
const { initSocket } = require('./sockets');
const { startReminderJob } = require('./jobs/reminder.job');

const PORT = process.env.PORT || 5000;

async function start() {
  await sequelize.authenticate();
  console.log('[db] connection established');

  const httpServer = http.createServer(app);
  initSocket(httpServer);
  startReminderJob();

  httpServer.listen(PORT, () => {
    console.log(`[server] listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[server] failed to start:', err);
  process.exit(1);
});
