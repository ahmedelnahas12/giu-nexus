import React, { useState } from 'react';
import api from '../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => setEmail(e.target.value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setMessage(data.message || "Check your email for the reset link.");
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
      setMessage('');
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
        <h1 style={{ textAlign: 'center' }}>Forgot Password</h1>
        <p style={{ textAlign: 'center', marginBottom: '20px' }}>
          Enter your email to receive a password reset link.
        </p>
        
        {message && <div style={{ color: 'green', marginBottom: '10px' }}>{message}</div>}
        {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              className="form-input"
              type="email"
              value={email}
              onChange={handleChange}
              required
              placeholder="you@example.com"
              style={{ width: '100%', padding: '10px', marginTop: '5px' }}
            />
          </div>
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '20px', padding: '10px' }}
          >
            Send Reset Link
          </button>
        </form>
      </div>
    </div>
  );
}