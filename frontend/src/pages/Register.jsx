import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from '../services/api';
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "jobSeeker",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      // 1. Make the API call once
      const { data } = await api.post("/auth/register", form);
      
      // 2. Check the response status
      if (data.role === "recruiter" && data.status === "pending") {
        setError("Account created! Please wait for admin approval.");
      } else {
        // 3. If not pending, log them in and redirect
        login(data);
        if (data.role === "recruiter") navigate("/recruiter");
        else navigate("/");
      }
    } catch (err) {
      // 4. Handle errors
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1>GIU Nexus</h1>
        <p>Create your account</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              className="form-input"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="Your full name"
            />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input
              className="form-input"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="you@example.com"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              className="form-input"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              minLength={6}
              placeholder="At least 6 characters"
            />
          </div>
          <div className="form-group">
            <label>I am registering as a…</label>
            <select
              className="form-input"
              name="role"
              value={form.role}
              onChange={handleChange}
            >
              <option value="jobSeeker">Job Seeker (Student)</option>
              <option value="recruiter">Recruiter (Company)</option>
            </select>
          </div>
          {form.role === "recruiter" && (
            <div className="alert alert-warning" style={{ fontSize: 13 }}>
              Recruiter accounts require admin approval before you can post jobs.
            </div>
          )}
          <button
            className="btn btn-primary"
            style={{ width: "100%" }}
            disabled={loading}
          >
            {loading ? "Creating account…" : "Create Account"}
          </button>
        </form>
        <p className="text-center mt-16" style={{ fontSize: 14 }}>
          Already have an account?{" "}
          <Link to="/login" className="link">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}