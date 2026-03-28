import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, CheckSquare, LayoutDashboard, Shield, User, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
    { to: '/tasks', label: 'My Tasks', icon: <CheckSquare size={16} /> },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin', icon: <Shield size={16} /> }] : []),
    { to: '/profile', label: 'Profile', icon: <User size={16} /> },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/dashboard">
          <span className="brand-icon">✓</span>
          <span className="brand-name">TaskManager</span>
        </Link>
      </div>

      {/* Desktop Nav */}
      <ul className="nav-links desktop-nav">
        {navLinks.map((link) => (
          <li key={link.to}>
            <Link
              to={link.to}
              className={`nav-link ${location.pathname === link.to ? 'active' : ''}`}
            >
              {link.icon}
              {link.label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="navbar-right desktop-nav">
        <span className="user-badge">
          {user?.name?.charAt(0).toUpperCase()}
        </span>
        <span className="user-name">{user?.name}</span>
        {isAdmin && <span className="role-badge">Admin</span>}
        <button onClick={handleLogout} className="btn btn-ghost btn-sm">
          <LogOut size={16} /> Logout
        </button>
      </div>

      {/* Mobile Menu Toggle */}
      <button className="mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Nav */}
      {menuOpen && (
        <div className="mobile-nav">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`mobile-nav-link ${location.pathname === link.to ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {link.icon} {link.label}
            </Link>
          ))}
          <button onClick={handleLogout} className="mobile-nav-link logout-btn">
            <LogOut size={16} /> Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
