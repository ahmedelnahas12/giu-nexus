import React from 'react';
// 1. Ensure 'Link' is imported from react-router-dom at the top
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '12px 24px',
      backgroundColor: '#1e293b',
      color: '#fff',
      fontFamily: 'sans-serif'
    }}>
      <div style={{ fontWeight: 'bold', fontSize: '18px' }}>
        <Link to="/" style={{ color: '#fff', textDecoration: 'none' }}>JobPortal</Link>
      </div>

      <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
        <Link to="/" style={{ color: '#cbd5e1', textDecoration: 'none' }}>Home</Link>

        {user ? (
          <>
            {/* 🚀 THE FIX: If the logged-in user is a jobSeeker, show the dynamic Link dashboard button */}
            {user.role === 'jobSeeker' && (
              <Link 
               to="/my-applications" 
                style={{ 
                  color: '#3b82f6', 
                  fontWeight: '600', 
                  textDecoration: 'none',
                  backgroundColor: '#eff6ff',
                  padding: '6px 12px',
                  borderRadius: '6px'
                }}
              >
                💼 My Applications
              </Link>
            )}

            {user.role === 'recruiter' && (
              <Link to="/recruiter" style={{ color: '#cbd5e1', textDecoration: 'none' }}>Recruiter Dashboard</Link>
            )}

            <Link to="/profile" style={{ color: '#cbd5e1', textDecoration: 'none' }}>Profile</Link>
            
            <button 
              onClick={handleLogout} 
              style={{
                backgroundColor: '#ef4444',
                color: '#fff',
                border: 'none',
                padding: '6px 12px',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color: '#cbd5e1', textDecoration: 'none' }}>Login</Link>
            <Link to="/register" style={{ color: '#cbd5e1', textDecoration: 'none' }}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;