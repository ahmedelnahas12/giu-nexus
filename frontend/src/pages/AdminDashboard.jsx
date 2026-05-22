import { useState, useEffect } from "react";
import api from "../services/api";
import Spinner from "../components/Spinner";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/stats")
      .then(({ data }) => setStats(data.stats))
      .catch(() => setError("Failed to load stats"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (error) return <p style={{ color: "red", padding: 20 }}>{error}</p>;

  return (
    <div style={{ padding: 24 }}>
      <h1>Admin Dashboard</h1>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginTop: 24 }}>
        <div style={cardStyle}>
          <h3>Job Seekers</h3>
          <p style={numStyle}>{stats.usersByRole?.jobSeeker || 0}</p>
        </div>
        <div style={cardStyle}>
          <h3>Recruiters</h3>
          <p style={numStyle}>{stats.usersByRole?.recruiter || 0}</p>
        </div>
        <div style={cardStyle}>
          <h3>Open Jobs</h3>
          <p style={numStyle}>{stats.jobsByStatus?.open || 0}</p>
        </div>
        <div style={cardStyle}>
          <h3>Closed Jobs</h3>
          <p style={numStyle}>{stats.jobsByStatus?.closed || 0}</p>
        </div>
        <div style={cardStyle}>
          <h3>Pending Applications</h3>
          <p style={numStyle}>{stats.appsByStatus?.pending || 0}</p>
        </div>
        <div style={cardStyle}>
          <h3>Shortlisted</h3>
          <p style={numStyle}>{stats.appsByStatus?.shortlisted || 0}</p>
        </div>
      </div>

      <h2 style={{ marginTop: 32 }}>Top Jobs by Applications</h2>
      {stats.topJobs?.map((job) => (
        <div key={job._id} style={{ ...cardStyle, marginTop: 8 }}>
          <p style={{ fontWeight: 600 }}>{job.title} — {job.company}</p>
          <p style={{ color: "#64748b" }}>{job.applicationCount} applications</p>
        </div>
      ))}
    </div>
  );
}

const cardStyle = {
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: 8,
  padding: 16,
};

const numStyle = {
  fontSize: 32,
  fontWeight: 700,
  color: "#6366f1",
  margin: 0,
};