import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from '../services/api';

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/applications/my")
      .then(({ data }) => setApplications(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Applications</h1>
        <span style={{ fontSize: 14, color: "#64748b" }}>
          {applications.length} application{applications.length !== 1 ? "s" : ""}
        </span>
      </div>

      {applications.length === 0 ? (
        <div className="card" style={{ color: "#64748b" }}>
          You haven't applied to any jobs yet.{" "}
          <Link to="/" className="link">
            Browse open positions →
          </Link>
        </div>
      ) : (
        applications.map((app) => (
          <div key={app._id} className="card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>{app.job?.title}</h3>
                <p style={{ color: "#64748b", fontSize: 14, marginTop: 4 }}>
                  {app.job?.company} &middot; {app.job?.location}
                </p>
                <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                  <span className="badge badge-category">{app.job?.category}</span>
                  <span className="badge badge-open">{app.job?.type}</span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  alignItems: "flex-end",
                }}
              >
                <span className={`badge badge-${app.status}`}>{app.status}</span>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>
                  Applied {new Date(app.appliedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            {app.coverLetter && (
              <details style={{ marginTop: 14 }}>
                <summary
                  style={{ fontSize: 13, color: "#2563eb", cursor: "pointer", userSelect: "none" }}
                >
                  View my cover letter
                </summary>
                <p
                  style={{
                    fontSize: 13,
                    color: "#475569",
                    marginTop: 10,
                    lineHeight: 1.7,
                    borderLeft: "3px solid #dbeafe",
                    paddingLeft: 12,
                  }}
                >
                  {app.coverLetter}
                </p>
              </details>
            )}
            <div style={{ marginTop: 14 }}>
              <Link to={`/jobs/${app.job?._id}`} className="btn btn-secondary btn-sm">
                View Job
              </Link>
            </div>
          </div>
        ))
      )}
    </div>
  );
}