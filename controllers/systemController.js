
const pool = require('../config/db');
const { branchFilter } = require('../utils/scope');

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { logActivity, writeLog } = require('../utils/logActivity');

// ==================================================
// ACTIVITY LOGS
// ==================================================

function getModule(action, details) {
  const value = `${action || ''} ${details || ''}`.toUpperCase();

  if (value.includes('PAYMENT')) return 'Payments';
  if (value.includes('VENDOR')) return 'Vendors';
  if (value.includes('EQUIPMENT') || value.includes('ALLOCATION')) return 'Equipment';
  if (value.includes('BACKUP')) return 'Backup';
  if (value.includes('STAFF')) return 'Staff';
  if (value.includes('EXPENSE')) return 'Expenses';
  if (value.includes('LOGIN') || value.includes('AUTH')) return 'Login';
  if (value.includes('BOOKING')) return 'Bookings';
  if (value.includes('CUSTOMER')) return 'Customers';
  if (value.includes('VENUE')) return 'Venues';
  if (value.includes('USER')) return 'Users';

  return 'General';
}

exports.listActivityLogs = async (req, res) => {
  const branchId = branchFilter(req);

  let sql = `
    SELECT
      id,
      user_id AS userId,
      user_name AS user,
      branch_id AS branchId,
      action,
      details,
      ip_address AS ipAddress,
      created_at AS time
    FROM activity_logs
  `;

  const values = [];

  if (branchId !== null && branchId !== undefined) {
    sql += ' WHERE branch_id = ?';
    values.push(branchId);
  }

  sql += ' ORDER BY created_at DESC LIMIT 500';

  const [rows] = await pool.query(sql, values);

  let results = rows.map((log) => ({
    ...log,
    module: getModule(log.action, log.details),
  }));

  const selectedModule = req.query.module;
  const search = String(req.query.q || '').trim().toLowerCase();

  if (selectedModule && selectedModule !== 'All') {
    results = results.filter(
      (log) => log.module === selectedModule
    );
  }

  if (search) {
    results = results.filter((log) =>
      `${log.user || ''} ${log.action || ''} ${log.details || ''} ${log.ipAddress || ''}`
        .toLowerCase()
        .includes(search)
    );
  }

  res.status(200).json(results);
};

// ==================================================
// BACKUP CONFIGURATION
// ==================================================

const BACKUP_DIR = path.resolve(
  process.env.BACKUP_DIR || path.join(process.cwd(), 'backups')
);

const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT || 3306),
};

const MYSQLDUMP_PATH = process.env.MYSQLDUMP_PATH || 'mysqldump';
const MYSQL_PATH = process.env.MYSQL_PATH || 'mysql';

if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

const checkDatabaseConfig = () => {
  if (!DB_CONFIG.user || !DB_CONFIG.database) {
    throw new Error(
      'Database configuration is incomplete. Check DB_USER and DB_NAME in your .env file.'
    );
  }
};

const checkExecutable = (command) => {
  if (
    path.isAbsolute(command) &&
    !fs.existsSync(command)
  ) {
    throw new Error(
      `MySQL executable not found: ${command}. Check its path in your .env file.`
    );
  }
};

const safeFilename = (filename) => {
  if (
    typeof filename !== 'string' ||
    !/^[a-zA-Z0-9_-]+\.sql$/.test(filename)
  ) {
    throw new Error('Invalid backup filename.');
  }

  return path.join(BACKUP_DIR, filename);
};

const databaseArgs = () => [
  `--host=${DB_CONFIG.host}`,
  `--port=${DB_CONFIG.port}`,
  `--user=${DB_CONFIG.user}`,
  '--default-character-set=utf8mb4',
];

// ==================================================
// RUN MYSQL RESTORE COMMAND
// ==================================================

const runDatabaseCommand = (command, args, inputFile = null) => {
  return new Promise((resolve, reject) => {
    let settled = false;

    const finish = (error) => {
      if (settled) return;
      settled = true;

      if (error) reject(error);
      else resolve();
    };

    try {
      checkExecutable(command);

      const child = spawn(command, args, {
        env: {
          ...process.env,
          MYSQL_PWD: DB_CONFIG.password,
        },
        windowsHide: true,
        stdio: ['pipe', 'ignore', 'pipe'],
      });

      let errorOutput = '';

      child.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      child.on('error', (error) => {
        finish(
          new Error(
            `Could not run MySQL command. Check your MySQL executable path. ${error.message}`
          )
        );
      });

      child.on('close', (code) => {
        if (code === 0) {
          finish();
        } else {
          finish(
            new Error(
              errorOutput.trim() ||
              `MySQL command failed with exit code ${code}.`
            )
          );
        }
      });

      if (inputFile) {
        const stream = fs.createReadStream(inputFile);

        stream.on('error', (error) => {
          child.stdin.destroy();
          child.kill();
          finish(error);
        });

        stream.pipe(child.stdin);
      } else {
        child.stdin.end();
      }
    } catch (error) {
      finish(error);
    }
  });
};

// ==================================================
// CREATE BACKUP FILE
// ==================================================

const createBackupFile = async (prefix = 'backup') => {
  checkDatabaseConfig();
  checkExecutable(MYSQLDUMP_PATH);

  const now = new Date();

  const stamp = now
    .toISOString()
    .slice(0, 19)
    .replace(/[:T]/g, '-');

  // const filename = `backup_${stamp}.sql`;
  const filename = `${prefix}_${stamp}.sql`;
  const filepath = safeFilename(filename);

  const args = [
    ...databaseArgs(),
    '--single-transaction',
    '--routines',
    '--triggers',
    '--events',
    DB_CONFIG.database,
  ];

  const output = fs.createWriteStream(filepath);
console.log('A. Starting mysqldump');
  return new Promise((resolve, reject) => {
    let settled = false;
    let errorOutput = '';

    const cleanup = () => {
      output.destroy();

      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
      }
    };

    const finish = (error) => {
      if (settled) return;
      settled = true;

      if (error) {
        cleanup();
        reject(error);
      } else {
        resolve(filename);
      }
    };

    output.on('error', finish);

    let child;

    try {
      child = spawn(MYSQLDUMP_PATH, args, {
        env: {
          ...process.env,
          MYSQL_PWD: DB_CONFIG.password,
        },
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (error) {
      finish(error);
      return;
    }

    child.stdout.pipe(output);
console.log('B. Mysqldump process started');
    child.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    child.on('error', (error) => {
      finish(
        new Error(
          `Could not run mysqldump. Check MYSQLDUMP_PATH in your .env file. ${error.message}`
        )
      );
    });

   child.on('close', (code) => {
  console.log('C. Mysqldump process closed with code:', code);

  if (code !== 0) {
    finish(
      new Error(
        errorOutput.trim() || 'Database backup failed.'
      )
    );
    return;
  }

  if (output.writableFinished) {
    console.log('D. Backup file stream already finished');
    finish();
    return;
  }

  output.once('finish', () => {
    console.log('D. Backup file stream finished');
    finish();
  });
});
  });
};

// ==================================================
// BACKUP DETAILS
// ==================================================

const getBackupDetails = (filename) => {
  const filepath = safeFilename(filename);
  const stats = fs.statSync(filepath);

  return {
    id: filename,
    file: filename,
    createdAt: (
      stats.birthtimeMs ? stats.birthtime : stats.mtime
    ).toISOString(),
    size: `${(stats.size / (1024 * 1024)).toFixed(2)} MB`,
    type: filename.startsWith('backup_') ? 'Manual' : 'Scheduled',
    status: 'Completed',
  };
};

// ==================================================
// LIST BACKUPS
// ==================================================

exports.listBackups = async (req, res) => {
  const files = fs
    .readdirSync(BACKUP_DIR)
    .filter((name) => /^[a-zA-Z0-9_-]+\.sql$/.test(name))
    .map((name) => getBackupDetails(name))
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );

  res.json(files);
};

// ==================================================
// CREATE BACKUP
// ==================================================

// exports.createBackup = async (req, res) => {
//   const filename = await createBackupFile();

//   // await logActivity(
//   //   req,
//   //   'BACKUP_CREATED',
//   //   `Database backup created: ${filename}`
//   // );

//   res.status(201).json({
//     message: 'Database backup created successfully.',
//     backup: getBackupDetails(filename),
//   });
// };


exports.createBackup = async (req, res) => {
  try {
    const filename = await createBackupFile();

    await logActivity(
      req,
      'BACKUP_CREATED',
      `Database backup created: ${filename}`
    );

    return res.status(201).json({
      message: 'Database backup created successfully.',
      backup: getBackupDetails(filename),
    });

  } catch (error) {
    console.error('BACKUP ERROR:', error);

    return res.status(500).json({
      message: error.message || 'Backup failed.',
    });
  }
};

// ==================================================
// AUTOMATIC DAILY BACKUP
// ==================================================

exports.createScheduledBackup = async () => {
  const filename = await createBackupFile('scheduled_backup');

  await writeLog({
    userId: null,
    userName: 'System',
    branchId: null,
    action: 'BACKUP_CREATED',
    details: `Automatic daily database backup created: ${filename}`,
    ip: 'SYSTEM',
  });

  return filename;
};


// ==================================================
// DOWNLOAD BACKUP
// ==================================================

exports.downloadBackup = async (req, res) => {
  const filepath = safeFilename(req.params.filename);

  if (!fs.existsSync(filepath)) {
    return res.status(404).json({
      message: 'Backup file not found.',
    });
  }

  res.download(filepath, path.basename(filepath));
};

// ==================================================
// RESTORE EXISTING BACKUP
// ==================================================

exports.restoreBackup = async (req, res) => {
  checkDatabaseConfig();
  checkExecutable(MYSQL_PATH);

  const { file } = req.body;
  const filepath = safeFilename(file);

  if (!fs.existsSync(filepath)) {
    return res.status(404).json({
      message: 'Backup file not found.',
    });
  }

  await runDatabaseCommand(
    MYSQL_PATH,
    [
      ...databaseArgs(),
      DB_CONFIG.database,
    ],
    filepath
  );
   await logActivity(
    req,
    'BACKUP_RESTORED',
    `Database restored from backup: ${file}`
  );

  res.json({
    message: 'Database restored successfully.',
  });
};

// ==================================================
// RESTORE UPLOADED SQL FILE
// ==================================================

exports.uploadRestore = async (req, res) => {
  let uploadedFile = null;

  try {
    checkDatabaseConfig();
    checkExecutable(MYSQL_PATH);

    if (!req.file) {
      return res.status(400).json({
        message: 'Please select a SQL backup file.',
      });
    }

    uploadedFile = req.file.path;

    await runDatabaseCommand(
      MYSQL_PATH,
      [
        ...databaseArgs(),
        DB_CONFIG.database,
      ],
      uploadedFile
    );
      await logActivity(
      req,
      'BACKUP_RESTORED',
      `Database restored from uploaded backup: ${path.basename(uploadedFile)}`
    );


    res.json({
      message: 'Database restored successfully from uploaded file.',
    });
  } finally {
    if (uploadedFile && fs.existsSync(uploadedFile)) {
      fs.unlinkSync(uploadedFile);
    }
  }
};
