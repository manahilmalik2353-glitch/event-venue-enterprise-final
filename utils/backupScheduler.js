
const cron = require('node-cron');
const systemController = require('../controllers/systemController');

function startBackupScheduler() {
  cron.schedule(
    '0 2 * * *',
    async () => {
      console.log('Starting automatic daily database backup...');

      try {
        const filename = await systemController.createScheduledBackup();

        console.log('Automatic backup completed:', filename);
      } catch (error) {
        console.error('Automatic backup failed:', error.message);
      }
    },
    {
      timezone: 'Asia/Karachi',
    }
  );

  console.log('Daily automatic backup scheduled for 2:00 AM Pakistan time.');
}

module.exports = startBackupScheduler;
