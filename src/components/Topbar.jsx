// import { useAuth } from '../context/AuthContext';

// export default function Topbar({ title, subtitle }) {
//   const { user } = useAuth();

//   return (
//     <div className="topbar">
//       <div>
//         <h2>{title}</h2>
//         <p>{subtitle}</p>
//       </div>
//       <div className="user-chip">
//         <div className="avatar">{user.name.charAt(0)}</div>
//         <div>
//           {user.name}
//           <small>{user.role.replace('_', ' ')}</small>
//         </div>
//       </div>
//     </div>
//   );
// }



import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Topbar({ title, subtitle }) {
  const { user } = useAuth();

  return (
    <div className="topbar">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>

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
  );
}
