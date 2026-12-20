// // import { NavLink, useNavigate } from 'react-router-dom';
// // import {
// //   LayoutDashboard, Building2, UserCog, UserPlus, MapPin,
// //   CalendarCheck, CalendarDays, Users, LogOut,
// // } from 'lucide-react';
// // import { useAuth } from '../context/AuthContext';

// // const ALL = ['super_admin', 'branch_admin', 'branch_user'];
// // const ADMINS = ['super_admin', 'branch_admin'];

// // const links = [
// //   { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ALL },
// //   { to: '/branches', label: 'Branches', icon: Building2, roles: ['super_admin'] },
// //   { to: '/branch-admins', label: 'Branch Admins', icon: UserCog, roles: ['super_admin'] },
// //   { to: '/users', label: 'Branch Users', icon: UserPlus, roles: ADMINS },
// //   { to: '/venues', label: 'Venues', icon: MapPin, roles: ALL },
// //   { to: '/bookings', label: 'Bookings', icon: CalendarCheck, roles: ALL },
// //   { to: '/availability', label: 'Availability', icon: CalendarDays, roles: ALL },
// //   { to: '/customers', label: 'Customers', icon: Users, roles: ALL },
// // ];

// // export default function Sidebar() {
// //   const { user, logout } = useAuth();
// //   const navigate = useNavigate();

// //   const handleLogout = () => {
// //     logout();
// //     navigate('/login');
// //   };

// //   return (
// //     <aside className="sidebar">
// //       <div className="logo">Grand<span>Venues</span></div>
// //       <div className="logo-tag">celebrate beautifully</div>

// //       <nav className="nav">
// //         {links
// //           .filter((l) => l.roles.includes(user.role))
// //           .map((l) => (
// //             <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')}>
// //               <l.icon size={19} /> {l.label}
// //             </NavLink>
// //           ))}
// //       </nav>

// //       <button className="logout" onClick={handleLogout}>
// //         <LogOut size={19} /> Logout
// //       </button>
// //     </aside>
// //   );
// // }


// import { NavLink, useNavigate } from 'react-router-dom';
// import {
//   LayoutDashboard, Building2, UserCog, UserPlus, MapPin,
//   CalendarCheck, CalendarDays, Users, Store, Handshake,
//   ClipboardList, Boxes, Package, PackageCheck, Wallet,
//   CreditCard, Receipt, BarChart3, Landmark, Activity,
//   DatabaseBackup, UserCircle, LogOut,
// } from 'lucide-react';

// import { useAuth } from '../context/AuthContext';

// // const ALL = ['super_admin', 'branch_admin', 'branch_user'];
// // const ADMINS = ['super_admin', 'branch_admin'];

// // const navGroups = [
// //   {
// //     label: null,
// //     items: [
// //       { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ALL },
// //     ],
// //   },
// //   {
// //     label: 'Management',
// //     items: [
// //       { to: '/branches', label: 'Branches', icon: Building2, roles: ['super_admin'] },
// //       { to: '/branch-admins', label: 'Branch Admins', icon: UserCog, roles: ['super_admin'] },
// //       { to: '/users', label: 'Branch Users', icon: UserPlus, roles: ADMINS },
// //     ],
// //   },
// //   {
// //     label: 'Events',
// //     items: [
// //       { to: '/venues', label: 'Venues', icon: MapPin, roles: ALL },
// //       { to: '/bookings', label: 'Bookings', icon: CalendarCheck, roles: ALL },
// //       { to: '/availability', label: 'Availability', icon: CalendarDays, roles: ALL },
// //       { to: '/customers', label: 'Customers', icon: Users, roles: ALL },
// //     ],
// //   },
// //   {
// //     label: 'Vendors',
// //     items: [
// //       { to: '/vendors', label: 'Vendors', icon: Store, roles: ALL },
// //       { to: '/vendor-assignments', label: 'Vendor Assignments', icon: Handshake, roles: ALL },
// //     ],
// //   },
// //   {
// //     label: 'Staff',
// //     items: [
// //       { to: '/staff', label: 'Staff', icon: UserCog, roles: ALL },
// //       { to: '/staff-assignments', label: 'Staff Assignments', icon: ClipboardList, roles: ALL },
// //     ],
// //   },
// //   {
// //     label: 'Resources',
// //     items: [
// //       { to: '/equipment', label: 'Equipment', icon: Boxes, roles: ALL },
// //       { to: '/equipment-allocation', label: 'Allocation', icon: Package, roles: ALL },
// //       { to: '/equipment-availability', label: 'Availability', icon: PackageCheck, roles: ALL },
// //     ],
// //   },
// //   {
// //     label: 'Finance',
// //     items: [
// //       { to: '/budgets', label: 'Budgets', icon: Wallet, roles: ALL },
// //       { to: '/payments', label: 'Payments', icon: CreditCard, roles: ALL },
// //       { to: '/expenses', label: 'Expenses', icon: Receipt, roles: ALL },
// //       { to: '/finance-reports', label: 'Finance Reports', icon: BarChart3, roles: ALL },
// //     ],
// //   },
// //   {
// //     label: 'Reports',
// //     items: [
// //       { to: '/branch-reports', label: 'Branch Reports', icon: BarChart3, roles: ALL },
// //       { to: '/company-reports', label: 'Company Reports', icon: Landmark, roles: ALL },
// //     ],
// //   },
// //   {
// //     label: 'System',
// //     items: [
// //       { to: '/activity-logs', label: 'Activity Logs', icon: Activity, roles: ADMINS },
// //       { to: '/backup', label: 'Backup & Restore', icon: DatabaseBackup, roles: ADMINS },
// //       { to: '/profile', label: 'My Profile', icon: UserCircle, roles: ALL },
// //     ],
// //   },
// // ];


// const ALL = ['super_admin', 'branch_admin', 'branch_user'];
// const SUPER = ['super_admin'];
// const ADMINS = ['super_admin', 'branch_admin'];

// const navGroups = [
//   {
//     label: 'Management',
//     items: [
//       { to: '/branches', label: 'Branches', icon: Building2, roles: SUPER },
//       { to: '/branch-admins', label: 'Branch Admins', icon: UserCog, roles: SUPER },
//       { to: '/users', label: 'Branch Users', icon: UserPlus, roles: ADMINS },
//     ],
//   },
//   {
//     label: 'Events',
//     items: [
//       { to: '/venues', label: 'Venues', icon: MapPin, roles: ALL },
//       { to: '/bookings', label: 'Bookings', icon: CalendarCheck, roles: ALL },
//       { to: '/availability', label: 'Availability', icon: CalendarDays, roles: ALL },
//       { to: '/customers', label: 'Customers', icon: Users, roles: ALL },
//     ],
//   },
//   {
//     label: 'Vendors',
//     items: [
//       { to: '/vendors', label: 'Vendors', icon: Store, roles: ADMINS },
//       { to: '/vendor-assignments', label: 'Vendor Assignments', icon: Handshake, roles: ADMINS },
//     ],
//   },
//   {
//     label: 'Staff',
//     items: [
//       { to: '/staff', label: 'Staff', icon: UserCog, roles: ADMINS },
//       { to: '/staff-assignments', label: 'Staff Assignments', icon: ClipboardList, roles: ADMINS },
//     ],
//   },
//   {
//     label: 'Resources',
//     items: [
//       { to: '/equipment', label: 'Equipment', icon: Boxes, roles: ADMINS },
//       { to: '/equipment-allocation', label: 'Allocation', icon: Package, roles: ADMINS },
//       { to: '/equipment-availability', label: 'Availability', icon: PackageCheck, roles: ADMINS },
//     ],
//   },
//   {
//     label: 'Finance',
//     items: [
//       { to: '/budgets', label: 'Budgets', icon: Wallet, roles: ADMINS },
//       { to: '/payments', label: 'Payments', icon: CreditCard, roles: ADMINS },
//       { to: '/expenses', label: 'Expenses', icon: Receipt, roles: ADMINS },
//       { to: '/finance-reports', label: 'Finance Reports', icon: BarChart3, roles: ADMINS },
//     ],
//   },
//   {
//     label: 'Reports',
//     items: [
//       { to: '/branch-reports', label: 'Branch Reports', icon: BarChart3, roles: SUPER },
//       { to: '/company-reports', label: 'Company Reports', icon: Landmark, roles: SUPER },
//     ],
//   },
//   {
//     label: 'System',
//     items: [
//       { to: '/activity-logs', label: 'Activity Logs', icon: Activity, roles: SUPER },
//       { to: '/backup', label: 'Backup & Restore', icon: DatabaseBackup, roles: SUPER },
//       // { to: '/profile', label: 'My Profile', icon: UserCircle, roles: ALL },
//     ],
//   },
// ];


// export default function Sidebar() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();

//   const handleLogout = () => {
//     logout();
//     navigate('/login');
//   };

//   return (
//     <aside className="sidebar">
//       <div className="logo">Grand<span>Venues</span></div>
//       <div className="logo-tag">celebrate beautifully</div>

//       <nav className="nav">
//         {navGroups.map((group) => (
//           <div key={group.label || 'main'}>
//             {group.label && (
//               <span className="nav-label">{group.label}</span>
//             )}

//             {group.items
//               .filter((item) => item.roles.includes(user.role))
//               .map(({ to, label, icon: Icon }) => (
//                 <NavLink
//                   key={to}
//                   to={to}
//                   className={({ isActive }) => (isActive ? 'active' : '')}
//                 >
//                   <Icon size={19} />
//                   {label}
//                 </NavLink>
//               ))}
//           </div>
//         ))}
//       </nav>

//       <button className="logout" onClick={handleLogout}>
//         <LogOut size={19} />
//         Logout
//       </button>
//     </aside>
//   );
// }




import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Building2, UserCog, UserPlus, MapPin,
  CalendarCheck, CalendarDays, Users, Store, Handshake,
  ClipboardList, Boxes, Package, PackageCheck, Wallet,
  CreditCard, Receipt, BarChart3, Landmark, Activity,
  DatabaseBackup, LogOut,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const ALL = ['super_admin', 'branch_admin', 'branch_user'];
const SUPER = ['super_admin'];
const ADMINS = ['super_admin', 'branch_admin'];

const navGroups = [
  {
    label: null,
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ALL },
    ],
  },
  {
    label: 'Management',
    items: [
      { to: '/branches', label: 'Branches', icon: Building2, roles: SUPER },
      { to: '/branch-admins', label: 'Branch Admins', icon: UserCog, roles: SUPER },
      { to: '/users', label: 'Branch Users', icon: UserPlus, roles: ADMINS },
    ],
  },
  {
    label: 'Events',
    items: [
      { to: '/venues', label: 'Venues', icon: MapPin, roles: ALL },
      { to: '/bookings', label: 'Bookings', icon: CalendarCheck, roles: ALL },
      { to: '/availability', label: 'Availability', icon: CalendarDays, roles: ALL },
      { to: '/customers', label: 'Customers', icon: Users, roles: ALL },
    ],
  },
  {
    label: 'Vendors',
    items: [
      { to: '/vendors', label: 'Vendors', icon: Store, roles: ADMINS },
      { to: '/vendor-assignments', label: 'Vendor Assignments', icon: Handshake, roles: ADMINS },
    ],
  },
  {
    label: 'Staff',
    items: [
      { to: '/staff', label: 'Staff', icon: UserCog, roles: ADMINS },
      { to: '/staff-assignments', label: 'Staff Assignments', icon: ClipboardList, roles: ADMINS },
    ],
  },
  {
    label: 'Resources',
    items: [
      { to: '/equipment', label: 'Equipment', icon: Boxes, roles: ADMINS },
      { to: '/equipment-allocation', label: 'Allocation', icon: Package, roles: ADMINS },
      { to: '/equipment-availability', label: 'Equipment Availability', icon: PackageCheck, roles: ADMINS },
    ],
  },
  {
    label: 'Finance',
    items: [
      { to: '/budgets', label: 'Budgets', icon: Wallet, roles: ADMINS },
      { to: '/payments', label: 'Payments', icon: CreditCard, roles: ADMINS },
      { to: '/expenses', label: 'Expenses', icon: Receipt, roles: ADMINS },
      { to: '/finance-reports', label: 'Finance Reports', icon: BarChart3, roles: ADMINS },
    ],
  },
  {
    label: 'Reports',
    items: [
      { to: '/branch-reports', label: 'Branch Reports', icon: BarChart3, roles: SUPER },
      { to: '/company-reports', label: 'Company Reports', icon: Landmark, roles: SUPER },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/activity-logs', label: 'Activity Logs', icon: Activity, roles: SUPER },
      { to: '/backup', label: 'Backup & Restore', icon: DatabaseBackup, roles: SUPER },
    ],
  },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="logo">Grand<span>Venues</span></div>
      <div className="logo-tag">celebrate beautifully</div>

      <nav className="nav">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter(
            (item) => item.roles.includes(user?.role)
          );

          if (visibleItems.length === 0) return null;

          return (
            <div key={group.label || 'main'}>
              {group.label && (
                <span className="nav-label">{group.label}</span>
              )}

              {visibleItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) => (isActive ? 'active' : '')}
                >
                  <Icon size={19} />
                  {label}
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>

      <button className="logout" onClick={handleLogout}>
        <LogOut size={19} />
        Logout
      </button>
    </aside>
  );
}
