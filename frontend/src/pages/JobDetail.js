import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import CategoryBadge from "../components/CategoryBadge";
import ApplicationStatusBadge from "../components/ApplicationStatusBadge";

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [application, setApplication] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [savingBookmark, setSavingBookmark] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });

  // ── AI Cover Letter state ──────────────────────────────────────────────────
  const [generatingCoverLetter, setGeneratingCoverLetter] = useState(false);
  const [coverLetterError, setCoverLetterError] = useState("");

  // ── Load job ───────────────────────────────────────────────────────────────
  useEffect(() => {
    const loadJob = async () => {
      try {
        const { data } = await api.get(`/jobs/${id}`);
        setJob(data.job || data);
      } catch {
        setJob(null);
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [id]);

  // ── Load seeker context (application + saved state) ───────────────────────
  useEffect(() => {
    if (user?.role !== "jobSeeker") return;

    const loadSeekerData = async () => {
      try {
        const [appsRes, savedRes] = await Promise.all([
          api.get("/applications/my"),
          api.get("/jobs/saved"),
        ]);

        const apps = appsRes.data.applications || appsRes.data || [];
        const list = Array.isArray(apps) ? apps : [];
        const match = list.find(
          (a) => String(a.job?._id || a.job) === String(id)
        );
        setApplication(match || null);

        const savedJobs = savedRes.data.jobs || savedRes.data || [];
        const savedList = Array.isArray(savedJobs) ? savedJobs : [];
        setIsSaved(savedList.some((j) => String(j._id) === String(id)));
      } catch {
        /* non-fatal */
      }
    };

    loadSeekerData();
  }, [id, user]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleSaveToggle = async () => {
    if (!job || job.status !== "open") return;
    setSavingBookmark(true);
    try {
      const { data } = await api.post(`/jobs/${id}/save`);
      if (typeof data.saved === "boolean") {
        setIsSaved(data.saved);
      } else {
        setIsSaved(!isSaved);
      }
    } catch (err) {
      setMsg({
        text: err.response?.data?.message || "Could not update saved status.",
        type: "error",
      });
    } finally {
      setSavingBookmark(false);
    }
  };

  const handleApply = async () => {
    setApplying(true);
    setMsg({ text: "", type: "" });
    try {
      const { data } = await api.post(`/jobs/${id}/apply`, { coverLetter });
      setApplication(
        data.application || { status: "pending", job: { _id: id } }
      );
      setShowApplyModal(false);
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

  // ── BONUS: AI Cover Letter ─────────────────────────────────────────────────
  const handleGenerateCoverLetter = async () => {
    setGeneratingCoverLetter(true);
    setCoverLetterError("");
    try {
      const { data } = await api.post(`/jobs/${id}/cover-letter-suggestion`);
      const suggestion =
        data.coverLetter || data.suggestion || data.text || "";
      setCoverLetter(suggestion);
    } catch (err) {
      setCoverLetterError(
        err.response?.data?.message ||
          "Could not generate a suggestion. Please try again."
      );
    } finally {
      setGeneratingCoverLetter(false);
    }
  };

  // ── Render guards ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="page">
        <div className="spinner" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="page">
        <div className="alert alert-error">Job not found.</div>
      </div>
    );
  }

  const hasApplied = !!application;
  const isJobOpen = job.status === "open";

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
        {/* ── Left: job details ── */}
        <div>
          <div className="card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <h1 style={{ fontSize: 22, fontWeight: 700 }}>{job.title}</h1>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className={`badge badge-${job.status}`}>{job.status}</span>
                {user?.role === "jobSeeker" && (
                  <button
                    type="button"
                    onClick={handleSaveToggle}
                    disabled={!isJobOpen || savingBookmark}
                    title={
                      !isJobOpen
                        ? "Closed jobs cannot be saved"
                        : isSaved
                        ? "Unsave"
                        : "Save"
                    }
                    style={{
                      background: "none",
                      border: "none",
                      fontSize: "1.35rem",
                      cursor: isJobOpen ? "pointer" : "not-allowed",
                      opacity: isJobOpen ? 1 : 0.4,
                      color: isSaved ? "#FFD700" : "#CCCCCC",
                    }}
                  >
                    {isSaved ? "★" : "☆"}
                  </button>
                )}
              </div>
            </div>

            <p style={{ fontSize: 16, color: "#2563eb", fontWeight: 600, marginTop: 6 }}>
              {job.company}
            </p>

            <div className="job-meta" style={{ marginTop: 14 }}>
              <span>📍 {job.location}</span>
              <span>💼 {job.type}</span>
              <CategoryBadge category={job.category} />
              {job.salary && (
                <span>💰 EGP {job.salary.toLocaleString()} / mo</span>
              )}
              <span>
                👥 {job.totalSlots} open slot{job.totalSlots !== 1 ? "s" : ""}
              </span>
            </div>

            <hr className="divider" />
            <h3 style={{ marginBottom: 10 }}>Description</h3>
            <p
              style={{
                fontSize: 14,
                lineHeight: 1.8,
                color: "#475569",
                whiteSpace: "pre-wrap",
              }}
            >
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

        {/* ── Right: apply panel ── */}
        {user?.role === "jobSeeker" && (
          <div>
            <div className="card">
              <h2>Apply for this Position</h2>
              {msg.text && (
                <div
                  className={`alert alert-${
                    msg.type === "error" ? "error" : "success"
                  }`}
                >
                  {msg.text}
                </div>
              )}

              {hasApplied ? (
                <div>
                  <p style={{ marginBottom: 12, color: "#64748b", fontSize: 14 }}>
                    Your application status:
                  </p>
                  <ApplicationStatusBadge status={application.status} />
                  <p style={{ marginTop: 12, fontSize: 13, color: "#64748b" }}>
                    Track updates in <strong>My Applications</strong>.
                  </p>
                </div>
              ) : !isJobOpen ? (
                <div className="alert alert-warning">
                  This job is no longer accepting applications.
                </div>
              ) : (
                <button
                  className="btn btn-primary"
                  style={{ width: "100%" }}
                  onClick={() => setShowApplyModal(true)}
                >
                  Apply Now
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Apply Modal ── */}
      {showApplyModal && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
            zIndex: 1000,
          }}
          onClick={() => !applying && setShowApplyModal(false)}
        >
          <div
            className="card"
            style={{ maxWidth: 540, width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginBottom: 8 }}>Submit Application</h2>
            <p style={{ fontSize: 14, color: "#64748b", marginBottom: 16 }}>
              {job.title} at {job.company}
            </p>

            {/* ── BONUS: Generate Cover Letter button ── */}
            <div style={{ marginBottom: 12 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 8,
                  marginBottom: 6,
                }}
              >
                <label style={{ fontWeight: 600, fontSize: 14 }}>
                  Cover Letter{" "}
                  <span style={{ fontWeight: 400, color: "#94a3b8" }}>
                    (optional)
                  </span>
                </label>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleGenerateCoverLetter}
                  disabled={generatingCoverLetter}
                  title="Generate an AI cover letter draft based on your profile and this job"
                  style={{ fontSize: 12 }}
                >
                  {generatingCoverLetter
                    ? "✨ Generating…"
                    : "✨ Generate Cover Letter Suggestion"}
                </button>
              </div>

              {coverLetterError && (
                <p style={{ fontSize: 13, color: "#ef4444", marginBottom: 6 }}>
                  {coverLetterError}
                </p>
              )}

              <textarea
                className="form-input"
                rows={8}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Introduce yourself and explain why you are a great fit… or click the button above to generate a draft with AI."
              />
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button
                className="btn btn-primary"
                onClick={handleApply}
                disabled={applying}
              >
                {applying ? "Submitting…" : "Submit Application"}
              </button>
              <button
                className="btn btn-secondary"
                type="button"
                disabled={applying}
                onClick={() => setShowApplyModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
