const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true, // dates come back as plain text like 2026-12-05
  allowPublicKeyRetrieval: true, // safe on localhost (MySQL 8 login fix)
});

module.exports = pool;