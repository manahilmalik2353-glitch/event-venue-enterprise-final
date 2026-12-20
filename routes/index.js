const router = require('express').Router();
const wrap = require('../utils/asyncHandler');
const { authenticate, authorize } = require('../middleware/auth');

const auth = require('../controllers/authController');
const branch = require('../controllers/branchController');
const admin = require('../controllers/adminController');
const venue = require('../controllers/venueController');
const customer = require('../controllers/customerController');
const booking = require('../controllers/bookingController');
const dashboard = require('../controllers/dashboardController');
const staff = require('../controllers/staffController');
const vendor = require('../controllers/vendorController');
const equipment = require('../controllers/equipmentController');
const finance = require('../controllers/financeController');
const report = require('../controllers/reportController');
const system = require('../controllers/systemController');

const multer = require('multer');
const path = require('path');
const fs = require('fs');

const SUPER = authorize('super_admin');
const ADMINS = authorize('super_admin', 'branch_admin');

/* Public route (no token needed) */
router.post('/auth/login', wrap(auth.login));

/* Everything below needs login */
router.use(authenticate);

router.get('/dashboard/stats', wrap(dashboard.getStats));

/* Branches: only Super Admin can change them */
router.get('/branches', wrap(branch.getBranches));
router.get('/branches/:id', wrap(branch.getBranch));
router.post('/branches', SUPER, wrap(branch.createBranch));
router.put('/branches/:id', SUPER, wrap(branch.updateBranch));
router.delete('/branches/:id', SUPER, wrap(branch.deleteBranch));

/* Branch Admins: only Super Admin */
router.get('/branch-admins', SUPER, wrap(admin.getBranchAdmins));
router.post('/branch-admins', SUPER, wrap(admin.createBranchAdmin));
router.put('/branch-admins/:id', SUPER, wrap(admin.updateBranchAdmin));

/* Branch Users: Branch Admin (own branch) and Super Admin */
router.get('/users', ADMINS, wrap(admin.getUsers));
router.post('/users', ADMINS, wrap(admin.createUser));
router.put('/users/:id', ADMINS, wrap(admin.updateUser));

/* Venues: everyone can view, admins can change */
router.get('/venues', wrap(venue.getVenues));
router.get('/venues/:id', wrap(venue.getVenue));
router.post('/venues', ADMINS, wrap(venue.createVenue));
router.put('/venues/:id', ADMINS, wrap(venue.updateVenue));
router.delete('/venues/:id', ADMINS, wrap(venue.deleteVenue));

/* Customers */
router.get('/customers', wrap(customer.getCustomers));
router.post('/customers', wrap(customer.createCustomer));
router.put('/customers/:id', wrap(customer.updateCustomer));
router.delete('/customers/:id', ADMINS, wrap(customer.deleteCustomer));

/* Availability (put before /bookings/:id) */
router.get('/availability', wrap(booking.getAvailability));
router.get('/availability/check', wrap(booking.checkAvailability));

/* Bookings */
router.get('/bookings', wrap(booking.getBookings));
router.get('/bookings/:id', wrap(booking.getBooking));
router.post('/bookings', wrap(booking.createBooking));
router.put('/bookings/:id', wrap(booking.updateBooking));
router.patch('/bookings/:id/status', wrap(booking.updateStatus));


/* Staff Management */
router.get('/staff', wrap(staff.getStaff));
router.get('/staff/:id', wrap(staff.getStaffById));
router.post('/staff', ADMINS, wrap(staff.createStaff));
router.put('/staff/:id', ADMINS, wrap(staff.updateStaff));
router.delete('/staff/:id', ADMINS, wrap(staff.deleteStaff));

/* Staff Assignments */
router.get('/staff-assignments', wrap(staff.getStaffAssignments));
router.get('/staff-assignments/:id', wrap(staff.getStaffAssignmentById));
router.post('/staff-assignments', ADMINS, wrap(staff.createStaffAssignment));
router.put('/staff-assignments/:id', ADMINS, wrap(staff.updateStaffAssignment));
router.delete('/staff-assignments/:id', ADMINS, wrap(staff.deleteStaffAssignment));


/* Vendors */
router.get('/vendors', wrap(vendor.getVendors));
router.get('/vendors/:id', wrap(vendor.getVendorById));
router.post('/vendors', ADMINS, wrap(vendor.createVendor));
router.put('/vendors/:id', ADMINS, wrap(vendor.updateVendor));
router.delete('/vendors/:id', ADMINS, wrap(vendor.deleteVendor));

/* Vendor Assignments */
router.get('/vendor-assignments', wrap(vendor.getVendorAssignments));
router.get('/vendor-assignments/:id', wrap(vendor.getVendorAssignmentById));
router.post('/vendor-assignments', ADMINS, wrap(vendor.createVendorAssignment));
router.put('/vendor-assignments/:id', ADMINS, wrap(vendor.updateVendorAssignment));
router.delete('/vendor-assignments/:id', ADMINS, wrap(vendor.deleteVendorAssignment));

/* Equipment */
router.get('/equipment', wrap(equipment.getEquipment));
router.get('/equipment/availability', wrap(equipment.getAvailability));
router.post('/equipment', ADMINS, wrap(equipment.createEquipment));
router.put('/equipment/:id', ADMINS, wrap(equipment.updateEquipment));
router.delete('/equipment/:id', ADMINS, wrap(equipment.deleteEquipment));

/* Equipment Allocations */
router.get('/equipment-allocations', wrap(equipment.getAllocations));
router.post('/equipment-allocations', ADMINS, wrap(equipment.createAllocation));
router.post('/equipment-allocations/:id/return', ADMINS, wrap(equipment.returnAllocation));
router.put('/equipment-allocations/:id', ADMINS, wrap(equipment.updateAllocation));
router.delete('/equipment-allocations/:id', ADMINS, wrap(equipment.deleteAllocation));

// BUDGETS
router.get('/budgets', wrap(finance.listBudgets));
router.post('/budgets', ADMINS, wrap(finance.createBudget));
router.put('/budgets/:id', ADMINS, wrap(finance.updateBudget));
router.delete('/budgets/:id', ADMINS, wrap(finance.deleteBudget));

// PAYMENTS
router.get('/payments/history', wrap(finance.paymentHistory));
router.get('/payments', wrap(finance.listPayments));
router.get('/payments/:id', wrap(finance.getPayment));
router.post('/payments', ADMINS, wrap(finance.createPayment));
router.put('/payments/:id', ADMINS, wrap(finance.updatePayment));
router.delete('/payments/:id', ADMINS, wrap(finance.deletePayment));

// EXPENSES
router.get('/expenses', wrap(finance.listExpenses));
router.get('/expenses/:id', wrap(finance.getExpense));
router.post('/expenses', ADMINS, wrap(finance.createExpense));
router.put('/expenses/:id', ADMINS, wrap(finance.updateExpense));
router.delete('/expenses/:id', ADMINS, wrap(finance.deleteExpense));

// COMPANY REPORTS
router.get('/company-reports',SUPER, wrap(report.getCompanyReport));

// BRANCH REPORTS
router.get('/reports/branches',SUPER, wrap(report.getReportBranches));
router.get('/reports/branch/:id',SUPER, wrap(report.getBranchReport));

// ==================================================
// ACTIVITY LOGS
// ==================================================

router.get('/activity-logs',SUPER,wrap(system.listActivityLogs));

// ==================================================
// BACKUP UPLOAD CONFIGURATION
// ==================================================

const BACKUP_DIR = path.resolve(
  process.env.BACKUP_DIR || path.join(process.cwd(), 'backups')
);

const uploadDir = path.join(BACKUP_DIR, 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const backupStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    cb(null, `restore_${Date.now()}.sql`);
  },
});

const backupUpload = multer({
  storage: backupStorage,

  limits: {
    fileSize: 100 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (extension !== '.sql') {
      return cb(new Error('Only .sql backup files are allowed.'));
    }

    cb(null, true);
  },
});

// ==================================================
// BACKUP & RESTORE
// ==================================================

router.get('/backups', SUPER ,wrap(system.listBackups));

router.post('/backups', SUPER ,wrap(system.createBackup));

// Keep specific routes before filename routes.
router.post('/backups/restore', SUPER, wrap(system.restoreBackup));

router.post('/backups/upload-restore', SUPER, backupUpload.single('file'),wrap(system.uploadRestore));

router.get('/backups/:filename/download', SUPER, wrap(system.downloadBackup));


// ==================================================
// MY PROFILE
// ==================================================

router.get('/me', wrap(auth.getMe));
router.put('/me', wrap(auth.updateMe));
router.put('/me/password', wrap(auth.changePassword));

module.exports = router;