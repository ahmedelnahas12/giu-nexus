import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Spinner from "../components/Spinner";

const GENERIC_SUCCESS_MESSAGE =
  "If an account exists for that email, you will receive password reset instructions shortly.";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);

    try {
      await api.post("/auth/forgot-password", { email });
      setSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1>GIU Nexus</h1>
        <p>Reset your password</p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && (
          <div className="alert alert-success">{GENERIC_SUCCESS_MESSAGE}</div>
        )}

        {loading ? (
          <Spinner label="Sending reset instructions…" />
        ) : success ? null : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                className="form-input"
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <button
              className="btn btn-primary"
              style={{ width: "100%" }}
              type="submit"
            >
              Send Reset Link
            </button>
          </form>
        )}

        <p className="text-center mt-16" style={{ fontSize: 14 }}>
          Remember your password?{" "}
          <Link to="/login" className="link">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
