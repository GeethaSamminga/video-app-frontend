import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="navbar-brand-dot" />
        VideoApp
      </Link>
      <div className="navbar-links">
        {user ? (
          <>
            <span className="navbar-user">{user.name} · {user.role}</span>
            {(user.role === 'editor' || user.role === 'admin') && (
              <Link to="/upload" className={pathname === '/upload' ? 'active' : ''}>Upload</Link>
            )}
            <Link to="/" className={pathname === '/' ? 'active' : ''}>Library</Link>
            {user.role === 'admin' && (
              <Link to="/admin" className={pathname === '/admin' ? 'active' : ''}>Admin</Link>
            )}
            <button
              className="btn btn-sm"
              style={{ background: '#ef4444', color: '#fff', marginLeft: 4 }}
              onClick={() => { logout(); navigate('/login'); }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className={pathname === '/login' ? 'active' : ''}>Login</Link>
            <Link to="/register">
              <button className="btn btn-sm" style={{ background: '#818cf8', color: '#fff' }}>Register</button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
