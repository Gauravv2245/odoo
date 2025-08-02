import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand">
          <div style={{ 
            width: '32px', 
            height: '32px', 
            backgroundColor: 'var(--primary-600)', 
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '8px'
          }}>
            <svg style={{ width: '20px', height: '20px', color: 'white' }} fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V8zm0 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2z" clipRule="evenodd" />
            </svg>
          </div>
          QuickDesk
        </Link>

        <ul className="navbar-nav">
          <li className="nav-item">
            <Link
              to="/dashboard"
              className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
            >
              Dashboard
            </Link>
          </li>
          
          <li className="nav-item">
            <Link
              to="/new-ticket"
              className={`nav-link ${isActive('/new-ticket') ? 'active' : ''}`}
            >
              New Ticket
            </Link>
          </li>

          {(user.role === 'agent' || user.role === 'admin') && (
            <li className="nav-item">
              <Link
                to="/tickets"
                className={`nav-link ${isActive('/tickets') ? 'active' : ''}`}
              >
                All Tickets
              </Link>
            </li>
          )}

          {user.role === 'admin' && (
            <li className="nav-item">
              <Link
                to="/admin"
                className={`nav-link ${isActive('/admin') ? 'active' : ''}`}
              >
                Admin Panel
              </Link>
            </li>
          )}
          
          <li className="nav-item">
            <span className="nav-link">
              Welcome, {user.name}
              <span className="status-badge status-open" style={{ marginLeft: '10px', fontSize: '0.7rem' }}>
                {user.role}
              </span>
            </span>
          </li>
          
          <li className="nav-item">
            <button
              onClick={handleLogout}
              className="nav-link"
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
            >
              Logout
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar; 