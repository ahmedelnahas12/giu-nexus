import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        GIU Nexus
      </Link>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        {!user && (
          <>
            <Link to="/jobs">Jobs</Link>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
            <Link to="/forgot-password">Forgot password</Link>
          </>
        )}
        {user?.role === "jobSeeker" && (
          <>
<<<<<<< HEAD
            <Link to="/">Browse Jobs</Link>
            <Link to="/saved-jobs">Saved Jobs</Link>
=======
            <Link to="/jobs">Jobs</Link>
            <Link to="/jobs/recommended">Recommended</Link>
            <Link to="/jobs/saved">Saved</Link>
>>>>>>> 0331ad22c1bf53b057df4e74235c87e4f8f96cf8
            <Link to="/my-applications">My Applications</Link>
            <Link to="/profile">Profile</Link>
            <Link to="/profile/change-password">Change password</Link>
          </>
        )}
        {user?.role === "recruiter" && (
          <>
            {user.status === "approved" && (
              <>
                <Link to="/recruiter">Dashboard</Link>
                <Link to="/post-job">Post Job</Link>
              </>
            )}
            <Link to="/profile">Profile</Link>
            <Link to="/profile/change-password">Change password</Link>
          </>
        )}
        {user?.role === "admin" && (
          <>
            <Link to="/admin">Admin Panel</Link>
            <Link to="/profile/change-password">Change password</Link>
          </>
        )}
        {user && (
          <button onClick={handleLogout}>Logout</button>
        )}
      </div>
    </nav>
  );
}
