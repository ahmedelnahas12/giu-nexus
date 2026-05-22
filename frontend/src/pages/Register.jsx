import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "jobSeeker",
  });
  const [error, setError] = useState("");
  const [pendingNotice, setPendingNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setPendingNotice("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", form);
      const user = data.user;

      if (user?.role === "recruiter" && user?.status === "pending") {
        setPendingNotice(
          data.message ||
            "Account created! Your recruiter account is pending admin approval. You can sign in once approved."
        );
        return;
      }

      if (!data.token || !user) {
        setError("Registration succeeded but login data was missing. Please sign in.");
        return;
      }

      login(data.token, user);
      if (user.role === "recruiter") navigate("/recruiter");
      else navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="auth-wrapper"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "#f4f4f9",
      }}
    >
      <div
        className="auth-card"
        style={{
          padding: "40px",
          background: "white",
          borderRadius: "8px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          width: "400px",
        }}
      >
        <h1 style={{ textAlign: "center" }}>GIU Nexus</h1>
        <p style={{ textAlign: "center" }}>Create your account</p>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: "10px" }}>
            {error}
          </div>
        )}
        {pendingNotice && (
          <div className="alert alert-success" style={{ marginBottom: "10px" }}>
            {pendingNotice}
          </div>
        )}

        {!pendingNotice && (
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: "15px" }}>
              <label>Full Name</label>
              <input
                className="form-input"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Your full name"
                style={{ width: "100%", padding: "10px", marginTop: "5px" }}
              />
            </div>
            <div className="form-group" style={{ marginBottom: "15px" }}>
              <label>Email Address</label>
              <input
                className="form-input"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
                style={{ width: "100%", padding: "10px", marginTop: "5px" }}
              />
            </div>
            <div className="form-group" style={{ marginBottom: "15px" }}>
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
                style={{ width: "100%", padding: "10px", marginTop: "5px" }}
              />
            </div>
            <div className="form-group" style={{ marginBottom: "15px" }}>
              <label>I am registering as a…</label>
              <select
                className="form-input"
                name="role"
                value={form.role}
                onChange={handleChange}
                style={{ width: "100%", padding: "10px", marginTop: "5px" }}
              >
                <option value="jobSeeker">Job Seeker (Student)</option>
                <option value="recruiter">Recruiter (Company)</option>
              </select>
            </div>

            {form.role === "recruiter" && (
              <div
                className="alert alert-warning"
                style={{
                  fontSize: 13,
                  color: "#856404",
                  backgroundColor: "#fff3cd",
                  padding: "10px",
                  marginBottom: "10px",
                }}
              >
                Recruiter accounts require admin approval before you can post jobs.
              </div>
            )}

            <button
              className="btn btn-primary"
              style={{ width: "100%", padding: "10px", marginTop: "10px" }}
              disabled={loading}
            >
              {loading ? "Creating account…" : "Create Account"}
            </button>
          </form>
        )}

        <p
          className="text-center mt-16"
          style={{ fontSize: 14, textAlign: "center", marginTop: "20px" }}
        >
          Already have an account?{" "}
          <Link to="/login" className="link" style={{ color: "#007bff" }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
