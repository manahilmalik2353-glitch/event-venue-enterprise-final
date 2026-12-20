require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const startBackupScheduler = require('./utils/backupScheduler');


const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'GrandVenues API is running' }));
app.use('/api', require('./routes'));

// Unknown URL
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Any unexpected error (we hide details from the user)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);

  startBackupScheduler();
});