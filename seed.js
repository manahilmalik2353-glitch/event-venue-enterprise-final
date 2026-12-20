require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
    allowPublicKeyRetrieval: true, // safe on localhost (MySQL 8 login fix)
  });

  // 1. Create database and tables
  await conn.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  await conn.query('USE event_venue_db');

  // 2. Clear old data (only Member 1 tables)
  await conn.query('SET FOREIGN_KEY_CHECKS = 0');
  for (const t of ['booking_details', 'bookings', 'customers', 'venues', 'users', 'branches', 'roles', 'activity_logs']) {
    await conn.query(`TRUNCATE TABLE ${t}`);
  }
  await conn.query('SET FOREIGN_KEY_CHECKS = 1');

  // 3. Roles
  await conn.query("INSERT INTO roles (name) VALUES ('super_admin'), ('branch_admin'), ('branch_user')");

  // 4. Three branches
  await conn.query(
    `INSERT INTO branches (name, city, address, phone, email) VALUES
     ('Islamabad Branch', 'Islamabad', 'F-7 Markaz, Islamabad', '051-1111111', 'isb@grandvenues.com'),
     ('Lahore Branch', 'Lahore', 'Gulberg III, Lahore', '042-2222222', 'lhr@grandvenues.com'),
     ('Karachi Branch', 'Karachi', 'Clifton Block 5, Karachi', '021-3333333', 'khi@grandvenues.com')`
  );

  // 5. Users (password for all: admin123, saved as hash)
  const hash = await bcrypt.hash('admin123', 10);
  await conn.query('INSERT INTO users (name, email, password_hash, role_id, branch_id) VALUES ?', [[
    ['Manahil Malik', 'super@venue.com', hash, 1, null],
    ['Ayesha Khan', 'branch@venue.com', hash, 2, 1],
    ['Hamza Tariq', 'lahore@venue.com', hash, 2, 2],
    ['Zara Sheikh', 'karachi@venue.com', hash, 2, 3],
    ['Bilal Ahmed', 'staff@venue.com', hash, 3, 1],
  ]]);

  // 6. Venues
  await conn.query('INSERT INTO venues (branch_id, name, type, capacity, price_per_event, description) VALUES ?', [[
    [1, 'Royal Wedding Hall', 'wedding_hall', 500, 250000, 'Grand hall with stage and chandeliers'],
    [1, 'Pearl Conference Hall', 'conference_hall', 150, 80000, 'Modern hall with projector and sound'],
    [2, 'Lotus Banquet', 'banquet_hall', 300, 150000, 'Elegant banquet for dinners and parties'],
    [2, 'Garden Lawn', 'outdoor', 400, 180000, 'Open lawn with fairy lights'],
    [3, 'Sea Breeze Hall', 'wedding_hall', 600, 300000, 'Large hall with sea view'],
    [3, 'Skyline Conference Center', 'conference_hall', 200, 100000, 'Business center with meeting rooms'],
  ]]);

  // 7. Customers (dummy data only)
  await conn.query('INSERT INTO customers (branch_id, name, phone, email, address) VALUES ?', [[
    [1, 'Sana Ahmed', '0300-1111111', 'sana@example.com', 'G-10, Islamabad'],
    [1, 'Usman Ali', '0301-2222222', 'usman@example.com', 'F-8, Islamabad'],
    [2, 'Hira Noor', '0302-3333333', 'hira@example.com', 'DHA, Lahore'],
    [2, 'Bilal Khan', '0303-4444444', 'bilal@example.com', 'Model Town, Lahore'],
    [3, 'Maryam Raza', '0304-5555555', 'maryam@example.com', 'Gulshan, Karachi'],
    [3, 'Farhan Siddiqui', '0305-6666666', 'farhan@example.com', 'Defence, Karachi'],
  ]]);

  // 8. Bookings (dates are relative to today, so the dashboard always looks alive)
  await conn.query(`
    INSERT INTO bookings (branch_id, venue_id, customer_id, event_date, start_time, end_time, status, total_amount, created_by) VALUES
    (1, 1, 1, DATE_SUB(CURDATE(), INTERVAL 150 DAY), '18:00', '23:00', 'confirmed', 250000, 2),
    (1, 2, 2, DATE_SUB(CURDATE(), INTERVAL 120 DAY), '10:00', '16:00', 'confirmed', 80000, 2),
    (2, 3, 3, DATE_SUB(CURDATE(), INTERVAL 90 DAY), '19:00', '23:00', 'confirmed', 150000, 3),
    (3, 5, 5, DATE_SUB(CURDATE(), INTERVAL 60 DAY), '18:00', '23:00', 'confirmed', 300000, 4),
    (2, 4, 4, DATE_SUB(CURDATE(), INTERVAL 30 DAY), '16:00', '22:00', 'confirmed', 180000, 3),
    (1, 1, 2, DATE_SUB(CURDATE(), INTERVAL 10 DAY), '18:00', '23:00', 'confirmed', 250000, 2),
    (1, 1, 1, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '18:00', '23:00', 'confirmed', 250000, 2),
    (1, 2, 2, DATE_ADD(CURDATE(), INTERVAL 8 DAY), '10:00', '15:00', 'pending', 80000, 2),
    (2, 4, 3, DATE_ADD(CURDATE(), INTERVAL 10 DAY), '17:00', '22:00', 'confirmed', 180000, 3),
    (3, 6, 6, DATE_ADD(CURDATE(), INTERVAL 12 DAY), '09:00', '14:00', 'cancelled', 100000, 4),
    (3, 5, 5, DATE_ADD(CURDATE(), INTERVAL 15 DAY), '18:00', '23:00', 'confirmed', 300000, 4)
  `);

  await conn.query('INSERT INTO booking_details (booking_id, event_type, guest_count, special_requests) VALUES ?', [[
    [1, 'Wedding', 420, 'Stage decoration'],
    [2, 'Conference', 120, 'Projector and mics'],
    [3, 'Birthday Party', 200, 'Cake table'],
    [4, 'Wedding', 500, 'Flower entrance'],
    [5, 'Reception', 300, 'Fairy lights'],
    [6, 'Engagement', 350, 'Live music'],
    [7, 'Wedding', 400, 'Stage decoration'],
    [8, 'Seminar', 100, 'Lunch arrangement'],
    [9, 'Mehndi', 280, 'Dholki setup'],
    [10, 'Corporate Meeting', 90, null],
    [11, 'Wedding', 550, 'Red carpet'],
  ]]);

  console.log('Database ready. Login password for all users: admin123');
  console.log('super@venue.com | branch@venue.com | lahore@venue.com | karachi@venue.com | staff@venue.com');
  await conn.end();
})().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});