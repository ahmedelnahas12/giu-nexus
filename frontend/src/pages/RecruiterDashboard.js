import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from '../services/api';
import { useAuth } from "../context/AuthContext";
import SkillChip from "../components/SkillChip";
import CategoryBadge from "../components/CategoryBadge";

function ApplicantPanel({ jobId }) {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/jobs/${jobId}/applicants`)
      .then(({ data }) => setApplicants(data.applicants || []))
      .finally(() => setLoading(false));
  }, [jobId]);

  const updateStatus = async (appId, status) => {
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      setApplicants((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status } : a))
      );
    } catch (err) {
      console.error("Failed to update application status:", err);
    }
  };

  if (loading)
    return (
      <div
        className="spinner"
        style={{ width: 22, height: 22, margin: "16px 0", borderWidth: 2 }}
      />
    );

  if (applicants.length === 0)
    return (
      <p style={{ fontSize: 14, color: "#64748b", padding: "16px 0" }}>
        No applicants yet.
      </p>
    );

  return (
    <div style={{ marginTop: 16, borderTop: "1px solid #f1f5f9", paddingTop: 4 }}>
      {applicants.map((app) => (
        <div key={app._id} className="applicant-row">
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 600, fontSize: 14 }}>{app.user?.name}</p>
            <p style={{ fontSize: 13, color: "#64748b" }}>{app.user?.email}</p>
            {app.user?.skills?.length > 0 && (
              <div style={{ marginTop: 6 }}>
                {app.user.skills.slice(0, 6).map((s) => (
                  <SkillChip key={s} skill={s} />
                ))}
              </div>
            )}
            {app.coverLetter && (
              <details style={{ marginTop: 8 }}>
                <summary
                  style={{ fontSize: 12, color: "#2563eb", cursor: "pointer" }}
                >
                  Cover letter
                </summary>
                <p
                  style={{
                    fontSize: 12,
                    color: "#475569",
                    marginTop: 6,
                    lineHeight: 1.6,
                    borderLeft: "3px solid #dbeafe",
                    paddingLeft: 10,
                  }}
                >
                  {app.coverLetter}
                </p>
              </details>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <span className={`badge badge-${app.status}`}>{app.status}</span>
            <select
              className="form-input"
              style={{ width: "auto", padding: "4px 8px", fontSize: 13 }}
              value={app.status}
              onChange={(e) => updateStatus(app._id, e.target.value)}
            >
              <option value="pending">Pending</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/jobs/my-jobs")
      .then(({ data }) => setJobs(data.jobs || []))
      .finally(() => setLoading(false));
  }, []);

  const toggleClose = async (id) => {
    await api.patch(`/jobs/${id}`, { status: "closed" });
    setJobs((prev) =>
      prev.map((j) => (j._id === id ? { ...j, status: "closed" } : j))
    );
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job listing?")) return;
    await api.delete(`/jobs/${id}`);
    setJobs((prev) => prev.filter((j) => j._id !== id));
  };

  if (user?.status !== "approved") {
    return (
      <div className="page">
        <div className="card">
          <div className="alert alert-warning">
            Your recruiter account is <strong>pending admin approval</strong>. You will be
            able to post and manage jobs once an admin approves your account.
          </div>
        </div>
      </div>
    );
  }

  if (loading) return <div className="page"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Recruiter Dashboard</h1>
        <Link to="/recruiter/jobs/create" className="btn btn-primary">
          + Post New Job
        </Link>
      </div>

      {jobs.length === 0 ? (
        <div className="card" style={{ color: "#64748b" }}>
          You have not posted any jobs yet.{" "}
          <Link to="/recruiter/jobs/create" className="link">
            Post your first job →
          </Link>
        </div>
      ) : (
        jobs.map((job) => (
          <div key={job._id} className="card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <h3 style={{ fontSize: 16, fontWeight: 600 }}>{job.title}</h3>
                  <span className={`badge badge-${job.status}`}>{job.status}</span>
                  <CategoryBadge category={job.category} />
                </div>
                <p style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
                  {job.company} &middot; {job.location} &middot; {job.type}
                </p>
                <p style={{ fontSize: 13, color: "#475569", marginTop: 6 }}>
                  <strong>{job.applicantCount}</strong> applicant
                  {job.applicantCount !== 1 ? "s" : ""} &middot;{" "}
                  <strong>{job.totalSlots}</strong> slot{job.totalSlots !== 1 ? "s" : ""}
                </p>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", flexShrink: 0 }}>
                <Link
                  to={`/recruiter/jobs/${job._id}/edit`}
                  className="btn btn-secondary btn-sm"
                >
                  Edit
                </Link>
                {job.status === "open" && (
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => toggleClose(job._id)}
                  >
                    Close
                  </button>
                )}
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(job._id)}
                >
                  Delete
                </button>
                <Link
                  to={`/recruiter/applicants/${job._id}`}
                  className="btn btn-primary btn-sm"
                >
                  Applicants
                </Link>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    setExpanded(expanded === job._id ? null : job._id)
                  }
                >
                  {expanded === job._id ? "Hide" : "Quick view"}
                </button>
              </div>
            </div>
            {expanded === job._id && <ApplicantPanel jobId={job._id} />}
          </div>
        ))
      )}
    </div>
  );
}