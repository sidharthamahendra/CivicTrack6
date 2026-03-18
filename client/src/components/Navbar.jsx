import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <h1>Civic<span>Track</span></h1>
        <div className="nav-links">
          {user ? (
            <>
              <Link to="/">My Issues</Link>
              {user.role === 'admin' && <Link to="/admin">Admin</Link>}
              <span style={{ color: '#94a3b8' }}>{user.name}</span>
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
