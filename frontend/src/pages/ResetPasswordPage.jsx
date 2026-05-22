import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from '../services/api';

export default function ResetPasswordPage() {
  const { token } = useParams(); // Gets the token from the URL
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      alert("Password reset successful!");
      navigate("/login");
    } catch (err) {
      alert("Reset failed. The link might be expired.");
    }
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
        <h1 style={{ textAlign: 'center' }}>Set New Password</h1>
        <p style={{ textAlign: 'center', marginBottom: '20px' }}>
          Enter your new password below.
        </p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: '15px' }}>
            <label>New Password</label>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter new password"
              style={{ width: '100%', padding: '10px', marginTop: '5px' }}
            />
          </div>
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '20px', padding: '10px' }}
          >
            Reset Password
          </button>
        </form>
      </div>
    </div>
  );
}