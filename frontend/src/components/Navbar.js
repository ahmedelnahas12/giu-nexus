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
      <div style={{ display: "flex", alignItems: "center" }}>
        {!user && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
        {user?.role === "jobSeeker" && (
          <>
            <Link to="/">Browse Jobs</Link>
            <Link to="/saved-jobs">Saved Jobs</Link>
            <Link to="/my-applications">My Applications</Link>
            <Link to="/profile">Profile</Link>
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
          </>
        )}
        {user?.role === "admin" && (
          <Link to="/admin">Admin Panel</Link>
        )}
        {user && (
          <button onClick={handleLogout}>Logout</button>
        )}
      </div>
    </nav>
  );
}