import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Branches from './pages/Branches';
import BranchAdmins from './pages/BranchAdmins';
import BranchUsers from './pages/BranchUsers';
import Venues from './pages/Venues';
import Customers from './pages/Customers';
import Bookings from './pages/Bookings';
import Availability from './pages/Availability';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import StaffManagement from "./pages/StaffManagement";
import VendorManagement from "./pages/VendorManagement";
import VendorDetails from "./pages/VendorDetails";
import VendorAssignments from "./pages/VendorAssignments";
import StaffAssignments from "./pages/StaffAssignments";
import BudgetManagement from "./pages/BudgetManagement";
import PaymentManagement from "./pages/PaymentManagement";
import ExpenseManagement from "./pages/ExpenseManagement";
import EquipmentManagement from "./pages/EquipmentManagement";
import EquipmentAllocation from "./pages/EquipmentAllocation";
import EquipmentAvailability from "./pages/EquipmentAvailability";
import BranchReports from "./pages/BranchReports";
import CompanyReports from "./pages/CompanyReports";
import ActivityLogs from "./pages/ActivityLogs";
import BackupRestore from "./pages/BackupRestore";
import MyProfile from "./pages/MyProfile";
import FinanceReports from "./pages/FinanceReports";



const SUPER = ['super_admin'];
const ADMINS = ['super_admin', 'branch_admin'];
const ALL = ['super_admin', 'branch_admin', 'branch_user'];


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
       
       {/* Everyone */}
        {/* <Route path="/dashboard" element={<Dashboard />} /> */}
  <Route path="/dashboard" element={
          <ProtectedRoute roles={ALL}><Dashboard /></ProtectedRoute>
        } />


        {/* Super Admin only */}
        <Route path="/branches" element={<ProtectedRoute roles={SUPER}><Branches /></ProtectedRoute>} />
        <Route path="/branch-admins" element={<ProtectedRoute roles={SUPER}><BranchAdmins /></ProtectedRoute>} />

        {/* Super Admin and Branch Admin */}
        <Route path="/users" element={<ProtectedRoute roles={ADMINS}><BranchUsers /></ProtectedRoute>} />

        {/* Everyone who is logged in */}
        <Route path="/venues" element={<ProtectedRoute roles={ALL}><Venues /></ProtectedRoute>} />
        <Route path="/customers" element={<ProtectedRoute roles={ALL}><Customers /></ProtectedRoute>} />
        <Route path="/bookings" element={<ProtectedRoute roles={ALL}><Bookings /></ProtectedRoute>} />
        <Route path="/availability" element={<ProtectedRoute roles={ALL}><Availability /></ProtectedRoute>} />
        {/* Member 2: vendors */}
        <Route path="/vendors" element={
          <ProtectedRoute roles={ADMINS}><VendorManagement /></ProtectedRoute>
        } />
        <Route path="/vendors/:id" element={
          <ProtectedRoute roles={ADMINS}><VendorDetails /></ProtectedRoute>
        } />
        <Route path="/vendor-assignments" element={
          <ProtectedRoute roles={ADMINS}><VendorAssignments /></ProtectedRoute>
        } />

        {/* Member 2: staff */}
        <Route path="/staff" element={
          <ProtectedRoute roles={ADMINS}><StaffManagement /></ProtectedRoute>
        } />
        <Route path="/staff-assignments" element={
          <ProtectedRoute roles={ADMINS}><StaffAssignments /></ProtectedRoute>
        } />

        {/* Member 2: resources */}
        <Route path="/equipment" element={
          <ProtectedRoute roles={ADMINS}><EquipmentManagement /></ProtectedRoute>
        } />
        <Route path="/equipment-allocation" element={
          <ProtectedRoute roles={ADMINS}><EquipmentAllocation /></ProtectedRoute>
        } />
        <Route path="/equipment-availability" element={
          <ProtectedRoute roles={ADMINS}><EquipmentAvailability /></ProtectedRoute>
        } />

        {/* Member 2: finance */}
        <Route path="/budgets" element={
          <ProtectedRoute roles={ADMINS}><BudgetManagement /></ProtectedRoute>
        } />
        <Route path="/payments" element={
          <ProtectedRoute roles={ADMINS}><PaymentManagement /></ProtectedRoute>
        } />
        <Route path="/expenses" element={
          <ProtectedRoute roles={ADMINS}><ExpenseManagement /></ProtectedRoute>
        } />
        <Route path="/finance-reports" element={
          <ProtectedRoute roles={ADMINS}><FinanceReports /></ProtectedRoute>
        } />

        {/* Member 2: reports and system */}
        <Route path="/branch-reports" element={
          <ProtectedRoute roles={SUPER}><BranchReports /></ProtectedRoute>
        } />
        <Route path="/company-reports" element={
          <ProtectedRoute roles={SUPER}><CompanyReports /></ProtectedRoute>
        } />
        <Route path="/activity-logs" element={
          <ProtectedRoute roles={SUPER}><ActivityLogs /></ProtectedRoute>
        } />
        <Route path="/backup" element={
          <ProtectedRoute roles={SUPER}><BackupRestore /></ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute roles={ALL}><MyProfile /></ProtectedRoute>
        } />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}