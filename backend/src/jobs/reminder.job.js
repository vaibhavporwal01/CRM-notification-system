const cron = require('node-cron');
const { Op } = require('sequelize');
const { Assignment, Company, Contact } = require('../models');
const notificationService = require('../services/notification.service');

// Demo-friendly threshold: assignments older than this with no reminder yet
// get followed up on. In a real system this would be days, not minutes -
// kept short here so the flow is visible without waiting.
const STALE_AFTER_MS = 2 * 60 * 1000; // 2 minutes
const remindedAssignmentIds = new Set(); // avoids spamming the same assignment every tick

async function runReminderSweep() {
  const cutoff = new Date(Date.now() - STALE_AFTER_MS);

  const staleAssignments = await Assignment.findAll({
    where: { createdAt: { [Op.lte]: cutoff } },
    include: [Company, Contact],
  });

  for (const assignment of staleAssignments) {
    if (remindedAssignmentIds.has(assignment.id)) continue;

    const target = assignment.targetType === 'COMPANY' ? assignment.Company : assignment.Contact;
    if (!target) continue;

    await notificationService.createAndDeliver({
      userId: assignment.userId,
      type: 'REMINDER',
      message: `Reminder: follow up on ${target.name} (assigned ${Math.round(STALE_AFTER_MS / 60000)}+ min ago).`,
      metadata: { assignmentId: assignment.id, targetType: assignment.targetType, targetId: assignment.targetId },
    });

    remindedAssignmentIds.add(assignment.id);
  }

  if (staleAssignments.length) {
    console.log(`[reminder-job] swept ${staleAssignments.length} assignment(s), sent ${remindedAssignmentIds.size} total reminder(s) so far`);
  }
}

function startReminderJob() {
  // Runs every minute. Schedule expression is the only thing to change for a
  // real deployment (e.g. '0 9 * * *' for a daily 9am sweep).
  cron.schedule('* * * * *', () => {
    runReminderSweep().catch((err) => console.error('[reminder-job] failed:', err.message));
  });
  console.log('[reminder-job] scheduled to run every minute');
}

module.exports = { startReminderJob, runReminderSweep };
