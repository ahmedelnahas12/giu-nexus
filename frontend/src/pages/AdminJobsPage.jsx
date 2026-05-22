import { useState, useEffect } from "react";
import api from "../services/api";
import Spinner from "../components/Spinner";

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/jobs")
      .then(({ data }) => setJobs(data.jobs))
      .catch(() => setError("Failed to load jobs"))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this job permanently?")) return;
    try {
      await api.delete(`/jobs/${id}`);
      setJobs((prev) => prev.filter((j) => j._id !== id));
    } catch {
      alert("Failed to delete job");
    }
  };

  if (loading) return <Spinner />;
  if (error) return <p style={{ color: "red", padding: 20 }}>{error}</p>;

  return (
    <div style={{ padding: 24 }}>
      <h1>All Jobs</h1>
      <p style={{ color: "#64748b" }}>{jobs.length} total listings</p>

      {jobs.length === 0 ? (
        <p>No jobs found.</p>
      ) : (
        jobs.map((job) => (
          <div key={job._id} style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <div>
                <p style={{ fontWeight: 600, fontSize: 15 }}>{job.title}</p>
                <p style={{ color: "#64748b", fontSize: 13 }}>{job.company} · {job.location}</p>
                <p style={{ fontSize: 12, color: "#94a3b8" }}>
                  {job.type} · {job.category} ·
                  <span style={{ color: job.status === "open" ? "green" : "red", marginLeft: 4 }}>
                    {job.status}
                  </span>
                </p>
              </div>
              <button
                onClick={() => handleDelete(job._id)}
                style={deleteBtnStyle}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

const cardStyle = {
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: 8,
  padding: 16,
  marginTop: 12,
};

const deleteBtnStyle = {
  background: "#ef4444",
  color: "white",
  border: "none",
  borderRadius: 6,
  padding: "6px 14px",
  cursor: "pointer",
};