import { useState, useEffect } from "react";
import api from "../services/api";
import CategoryBadge from "../components/CategoryBadge";

export default function AdminPanel({ defaultTab = "recruiters" }) {
  const [tab, setTab] = useState(defaultTab);
  const [recruiters, setRecruiters] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  // Sync tab when the route changes (e.g. /admin/jobs vs /admin/recruiters)
  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    loadTab();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const loadTab = async () => {
    setLoading(true);
    try {
      if (tab === "recruiters") {
        const { data } = await api.get("/users", {
          params: { role: "recruiter", status: "pending" },
        });
        setRecruiters(data.users || []);
      } else if (tab === "jobs") {
        const { data } = await api.get("/jobs");
        setJobs(data.jobs || []);
      } else {
        const { data } = await api.get("/admin/stats");
        setStats(data.stats || data);
      }
    } catch {}
    setLoading(false);
  };

  const handleRecruiterAction = async (id, status) => {
    try {
      await api.patch(`/users/${id}/status`, { status });
      setRecruiters((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update recruiter status.");
    }
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm("Delete this job listing permanently?")) return;
    await api.delete(`/jobs/${id}`);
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
            <div className="card" style={{ color: "#64748b" }}>
              No job listings found.
            </div>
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
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        flexWrap: "wrap",
                      }}
                    >
                      <p style={{ fontWeight: 600 }}>{job.title}</p>
                      <span className={`badge badge-${job.status}`}>
                        {job.status}
                      </span>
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
        <>
          <div className="grid-3" style={{ marginBottom: 24 }}>
            {Object.entries(stats.usersByRole || {}).map(([role, count]) => (
              <div key={role} className="stat-card">
                <div className="stat-num">{count}</div>
                <div className="stat-label">{role} users</div>
              </div>
            ))}
            {Object.entries(stats.jobsByStatus || {}).map(([status, count]) => (
              <div key={status} className="stat-card">
                <div className="stat-num">{count}</div>
                <div className="stat-label">{status} jobs</div>
              </div>
            ))}
            {Object.entries(stats.appsByStatus || {}).map(([status, count]) => (
              <div key={status} className="stat-card">
                <div className="stat-num">{count}</div>
                <div className="stat-label">{status} applications</div>
              </div>
            ))}
          </div>
          {stats.topJobs?.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: 12 }}>Top jobs by applications</h3>
              {stats.topJobs.map((item) => (
                <p key={item._id} style={{ fontSize: 14, marginBottom: 8 }}>
                  {item.title} ({item.company}) — {item.applicationCount}{" "}
                  application{item.applicationCount !== 1 ? "s" : ""}
                </p>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
