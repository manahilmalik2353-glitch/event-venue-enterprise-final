USE event_venue_db;

CREATE TABLE IF NOT EXISTS vendors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  branch_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  contact_person VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(100),
  address VARCHAR(255),
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  INDEX idx_vendor_branch (branch_id)
);

CREATE TABLE IF NOT EXISTS vendor_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  branch_id INT NOT NULL,
  vendor_id INT NOT NULL,
  booking_id INT NOT NULL,
  service VARCHAR(200) NOT NULL,
  agreed_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  status ENUM('pending','confirmed','completed','cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  FOREIGN KEY (vendor_id) REFERENCES vendors(id),
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  INDEX idx_va_booking (booking_id),
  INDEX idx_va_vendor (vendor_id)
);

CREATE TABLE IF NOT EXISTS staff (
  id INT AUTO_INCREMENT PRIMARY KEY,
  branch_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  position VARCHAR(50) NOT NULL,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  INDEX idx_staff_branch (branch_id)
);

CREATE TABLE IF NOT EXISTS staff_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  branch_id INT NOT NULL,
  staff_id INT NOT NULL,
  booking_id INT NOT NULL,
  role VARCHAR(100) NOT NULL,
  assignment_date DATE NOT NULL,
  shift ENUM('morning','evening','full_day') NOT NULL DEFAULT 'full_day',
  status ENUM('pending','confirmed','completed','cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  FOREIGN KEY (staff_id) REFERENCES staff(id),
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  INDEX idx_sa_booking (booking_id),
  INDEX idx_sa_staff_date (staff_id, assignment_date)
);

CREATE TABLE IF NOT EXISTS budgets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  branch_id INT NOT NULL,
  booking_id INT NOT NULL,
  category VARCHAR(50) NOT NULL,
  estimated_amount DECIMAL(12,2) NOT NULL,
  notes VARCHAR(500),
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id),
  INDEX idx_budget_booking (booking_id)
);

-- type = 'customer' (money received) or 'vendor' (money paid out, vendor_id required)
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  branch_id INT NOT NULL,
  booking_id INT NOT NULL,
  type ENUM('customer','vendor') NOT NULL DEFAULT 'customer',
  vendor_id INT NULL,
  amount DECIMAL(12,2) NOT NULL,
  method ENUM('cash','bank_transfer','card','cheque') NOT NULL,
  payment_date DATE NOT NULL,
  status ENUM('paid','partial','pending','overdue') NOT NULL DEFAULT 'paid',
  reference VARCHAR(100),
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  FOREIGN KEY (vendor_id) REFERENCES vendors(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  INDEX idx_payment_booking (booking_id),
  INDEX idx_payment_branch_date (branch_id, payment_date)
);

CREATE TABLE IF NOT EXISTS expenses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  branch_id INT NOT NULL,
  booking_id INT NOT NULL,
  category VARCHAR(50) NOT NULL,
  description VARCHAR(255) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  expense_date DATE NOT NULL,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id),
  INDEX idx_expense_booking (booking_id),
  INDEX idx_expense_branch_date (branch_id, expense_date)
);

CREATE TABLE IF NOT EXISTS equipment (
  id INT AUTO_INCREMENT PRIMARY KEY,
  branch_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  total_quantity INT NOT NULL,
  condition_status ENUM('good','needs_repair','out_of_service') NOT NULL DEFAULT 'good',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  INDEX idx_equipment_branch (branch_id)
);

CREATE TABLE IF NOT EXISTS equipment_allocations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  branch_id INT NOT NULL,
  equipment_id INT NOT NULL,
  booking_id INT NOT NULL,
  quantity INT NOT NULL,
  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  status ENUM('allocated','returned') NOT NULL DEFAULT 'allocated',
  returned_at DATETIME NULL,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  FOREIGN KEY (equipment_id) REFERENCES equipment(id),
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id),
  INDEX idx_alloc_equipment_dates (equipment_id, from_date, to_date),
  INDEX idx_alloc_booking (booking_id)
);

CREATE TABLE IF NOT EXISTS backup_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  file_name VARCHAR(150) NOT NULL,
  size_bytes BIGINT NOT NULL DEFAULT 0,
  type ENUM('manual','scheduled') NOT NULL DEFAULT 'manual',
  status ENUM('completed','failed') NOT NULL DEFAULT 'completed',
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);