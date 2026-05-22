import { useState } from "react";
import api from '../services/api';

export default function ChangePasswordPage() {
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });

  const handleChange = (e) => 
    setPasswords({ ...passwords, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Add your API call logic here
    console.log("Updating password:", passwords);
  };

  return (
    <div className="auth-wrapper" style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      backgroundColor: '#f4f4f9'
    }}>
      <div className="auth-card" style={{
        padding: '40px',
        background: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        width: '400px'
      }}>
        <h1 style={{ textAlign: 'center' }}>Change Password</h1>
        <p style={{ textAlign: 'center', marginBottom: '20px' }}>
          Update your account security.
        </p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: '15px' }}>
            <label>Current Password</label>
            <input
              className="form-input"
              type="password"
              name="currentPassword"
              onChange={handleChange}
              required
              style={{ width: '100%', padding: '10px', marginTop: '5px' }}
            />
          </div>
          <div className="form-group" style={{ marginBottom: '15px' }}>
            <label>New Password</label>
            <input
              className="form-input"
              type="password"
              name="newPassword"
              onChange={handleChange}
              required
              style={{ width: '100%', padding: '10px', marginTop: '5px' }}
            />
          </div>
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '20px', padding: '10px' }}
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}