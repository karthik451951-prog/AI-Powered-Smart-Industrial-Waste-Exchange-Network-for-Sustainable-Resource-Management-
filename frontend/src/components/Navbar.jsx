import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" style={{ textDecoration: 'none' }}>
        <h2 style={{ color: 'var(--primary-color)' }}>WasteExchange</h2>
      </Link>
      <div className="nav-links">
        <Link to="/sustainability">Sustainability</Link>
        {user ? (
          <>
            {user.role === 'generator' ? (
              <Link to="/generator/dashboard">Dashboard</Link>
            ) : (
              <Link to="/buyer/dashboard">Dashboard</Link>
            )}
            <Link to="/transactions">Transactions</Link>
            <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '6px 12px' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn" style={{ background: 'rgba(255,255,255,0.1)' }}>Login</Link>
            <Link to="/register" className="btn btn-primary">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
