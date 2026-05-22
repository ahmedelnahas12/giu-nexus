import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import Spinner from "../components/Spinner";

const SUCCESS_MESSAGE =
  "Your password has been reset. You can sign in with your new password.";

export default function ResetPasswordPage() {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!token) {
      setError("Reset link is invalid or missing. Please request a new one.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      await api.patch(`/auth/reset-password/${token}`, { password });
      setSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reset password. The link may be invalid or expired."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1>GIU Nexus</h1>
        <p>Choose a new password</p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && (
          <div className="alert alert-success">{SUCCESS_MESSAGE}</div>
        )}

        {!token && !success && (
          <div className="alert alert-error">
            Reset link is invalid or missing. Please request a new reset email.
          </div>
        )}

        {loading ? (
          <Spinner label="Updating your password…" />
        ) : success ? null : token ? (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>New Password</label>
              <input
                className="form-input"
                type="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="At least 6 characters"
                autoComplete="new-password"
              />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                className="form-input"
                type="password"
                name="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Re-enter your password"
                autoComplete="new-password"
              />
            </div>
            <button
              className="btn btn-primary"
              style={{ width: "100%" }}
              type="submit"
            >
              Reset Password
            </button>
          </form>
        ) : null}

        <p className="text-center mt-16" style={{ fontSize: 14 }}>
          <Link to="/login" className="link">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
