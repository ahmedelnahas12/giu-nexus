import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from '../services/api';
import { useAuth } from "../context/AuthContext";
import CategoryBadge from "../components/CategoryBadge";

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [applied, setApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });

  useEffect(() => {
    api
      .get(`/jobs/${id}`)
      .then(({ data }) => setJob(data))
      .finally(() => setLoading(false));

    if (user?.role === "jobSeeker") {
      if (user?.role === "jobSeeker") {
        api.get("/applications/my").then(({ data }) => {
          // Only run .some() if data is an array
          setApplied(Array.isArray(data) && data.some((a) => a.job?._id === id));
        });
      }
    }
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    setMsg({ text: "", type: "" });
    try {
      await api.post(`/applications/jobs/${id}/apply`, { coverLetter });
      setApplied(true);
      setMsg({ text: "Application submitted successfully!", type: "success" });
    } catch (err) {
      setMsg({
        text: err.response?.data?.message || "Failed to submit application",
        type: "error",
      });
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="page"><div className="spinner" /></div>;
  if (!job)
    return (
      <div className="page">
        <div className="alert alert-error">Job not found.</div>
      </div>
    );

  return (
    <div className="page">
      <button
        className="btn btn-secondary btn-sm"
        onClick={() => navigate(-1)}
        style={{ marginBottom: 20 }}
      >
        ← Back to Jobs
      </button>

      <div className="grid-2" style={{ alignItems: "start" }}>
        <div>
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
              <h1 style={{ fontSize: 22, fontWeight: 700 }}>{job.title}</h1>
              <span className={`badge badge-${job.status}`}>{job.status}</span>
            </div>
            <p style={{ fontSize: 16, color: "#2563eb", fontWeight: 600, marginTop: 6 }}>
              {job.company}
            </p>
            <div className="job-meta" style={{ marginTop: 14 }}>
              <span>📍 {job.location}</span>
              <span>💼 {job.type}</span>
              <CategoryBadge category={job.category} />
              {job.salary && <span>💰 EGP {job.salary.toLocaleString()} / mo</span>}
              <span>👥 {job.totalSlots} open slot{job.totalSlots !== 1 ? "s" : ""}</span>
            </div>
            <hr className="divider" />
            <h3 style={{ marginBottom: 10 }}>Description</h3>
            <p style={{ fontSize: 14, lineHeight: 1.8, color: "#475569", whiteSpace: "pre-wrap" }}>
              {job.description}
            </p>
            {job.requirements?.length > 0 && (
              <>
                <h3 style={{ marginTop: 20, marginBottom: 10 }}>Requirements</h3>
                <ul style={{ paddingLeft: 20 }}>
                  {job.requirements.map((r, i) => (
                    <li
                      key={i}
                      style={{ fontSize: 14, color: "#475569", marginBottom: 6, lineHeight: 1.5 }}
                    >
                      {r}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p style={{ marginTop: 20, fontSize: 12, color: "#94a3b8" }}>
              Posted by {job.createdBy?.name} &middot;{" "}
              {new Date(job.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {user?.role === "jobSeeker" && (
          <div>
            <div className="card">
              <h2>Apply for this Position</h2>
              {msg.text && (
                <div className={`alert alert-${msg.type === "error" ? "error" : "success"}`}>
                  {msg.text}
                </div>
              )}
              {applied ? (
                <div className="alert alert-success">
                  You have already applied to this job. Check{" "}
                  <strong>My Applications</strong> to track your status.
                </div>
              ) : job.status === "closed" ? (
                <div className="alert alert-warning">
                  This job is no longer accepting applications.
                </div>
              ) : (
                <>
                  <div className="form-group">
                    <label>Cover Letter (optional)</label>
                    <textarea
                      className="form-input"
                      rows={7}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      placeholder="Introduce yourself and explain why you are a great fit for this role…"
                    />
                  </div>
                  <button
                    className="btn btn-primary"
                    style={{ width: "100%" }}
                    onClick={handleApply}
                    disabled={applying}
                  >
                    {applying ? "Submitting…" : "Submit Application"}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}