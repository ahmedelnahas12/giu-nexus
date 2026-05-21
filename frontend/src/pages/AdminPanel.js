import { useState, useEffect } from "react";
import api from '../services/api';
import CategoryBadge from "../components/CategoryBadge";

export default function AdminPanel() {
  const [tab, setTab] = useState("recruiters");
  const [recruiters, setRecruiters] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTab();
  }, [tab]);

  const loadTab = async () => {
    setLoading(true);
    try {
      if (tab === "recruiters") {
        const { data } = await api.get("/admin/recruiters/pending");
        setRecruiters(data);
      } else if (tab === "jobs") {
        const { data } = await api.get("/admin/jobs");
        setJobs(data);
      } else {
        const { data } = await api.get("/admin/stats");
        setStats(data);
      }
    } catch {}
    setLoading(false);
  };

  const handleRecruiterAction = async (id, status) => {
    await api.put(`/admin/recruiters/${id}/status`, { status });
    setRecruiters((prev) => prev.filter((r) => r._id !== id));
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm("Delete this job listing permanently?")) return;
    await api.delete(`/admin/jobs/${id}`);
    setJobs((prev) => prev.filter((j) => j._id !== id));
  };

  const TABS = [
    ["recruiters", "Pending Recruiters"],
    ["jobs", "All Jobs"],
    ["stats", "Platform Statistics"],
  ];

  return (
    <div className="page">
      <div className="page-header">
        <h1>Admin Panel</h1>
      </div>

      <div className="tab-bar">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            className={`tab-btn ${tab === key ? "active" : ""}`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && <div className="spinner" />}

      {!loading && tab === "recruiters" && (
        <>
          {recruiters.length === 0 ? (
            <div className="card" style={{ color: "#64748b" }}>
              No pending recruiter approvals at this time.
            </div>
          ) : (
            recruiters.map((r) => (
              <div key={r._id} className="card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 12,
                  }}
                >
                  <div>
                    <p style={{ fontWeight: 600, fontSize: 15 }}>{r.name}</p>
                    <p style={{ fontSize: 13, color: "#64748b" }}>{r.email}</p>
                    <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
                      Registered {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => handleRecruiterAction(r._id, "approved")}
                    >
                      Approve
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleRecruiterAction(r._id, "rejected")}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </>
      )}

      {!loading && tab === "jobs" && (
        <>
          {jobs.length === 0 ? (
            <div className="card" style={{ color: "#64748b" }}>No job listings found.</div>
          ) : (
            jobs.map((job) => (
              <div key={job._id} className="card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 8,
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <p style={{ fontWeight: 600 }}>{job.title}</p>
                      <span className={`badge badge-${job.status}`}>{job.status}</span>
                      <CategoryBadge category={job.category} />
                    </div>
                    <p style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>
                      {job.company} &middot; {job.location}
                    </p>
                    <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
                      By {job.createdBy?.name} ({job.createdBy?.email}) &middot;{" "}
                      {new Date(job.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDeleteJob(job._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </>
      )}

      {!loading && tab === "stats" && stats && (
        <div className="grid-3">
          {[
            ["Job Seekers", stats.jobSeekers],
            ["Approved Recruiters", stats.recruiters],
            ["Pending Recruiters", stats.pendingRecruiters],
            ["Total Jobs", stats.totalJobs],
            ["Open Jobs", stats.openJobs],
            ["Total Applications", stats.applications],
          ].map(([label, num]) => (
            <div key={label} className="stat-card">
              <div className="stat-num">{num}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}