// import { Outlet, useLocation } from 'react-router-dom';
// import Sidebar from './Sidebar';

// export default function Layout() {
//   const { pathname } = useLocation();

//   return (
//     <div className="app">
//       <Sidebar />
//       <main className="main">
//         {/* key changes on every page, so the fade animation plays again */}
//         <div key={pathname} className="page-fade">
//           <Outlet />
//         </div>
//       </main>
//     </div>
//   );
// }
// export function PageHeader({ title, subtitle, actions }) {
//   return (
//     <div className="page-header">
//       <div>
//         <h1>{title}</h1>
//         {subtitle && <p>{subtitle}</p>}
//       </div>

//       {actions && (
//         <div className="page-header-actions">
//           {actions}
//         </div>
//       )}
//     </div>
//   );
// }


import { Outlet, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';

export default function Layout() {
  const { pathname } = useLocation();

  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        <div key={pathname} className="page-fade">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  const { user } = useAuth();

  return (
    <div className="topbar">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>

      <div className="page-header-actions">
        {actions}

        <Link
          to="/profile"
          className="user-chip"
          style={{ textDecoration: 'none', color: 'inherit' }}
          title="Go to My Profile"
        >
          <div className="avatar">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>

          <div>
            {user?.name}
            <small>{user?.role?.replace('_', ' ')}</small>
          </div>
        </Link>
      </div>
    </div>
  );
}
