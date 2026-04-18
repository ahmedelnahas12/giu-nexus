import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["All", "Frontend", "Backend", "AI/ML", "DevOps", "Data Engineering", "Other"];
const TYPES = ["All", "full-time", "part-time", "internship"];

function JobCard({ job }) {
  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: 17, fontWeight: 600 }}>{job.title}</h3>
          <p style={{ color: "#64748b", fontSize: 14, marginTop: 2 }}>
            {job.company} &middot; {job.location}
          </p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end", flexShrink: 0 }}>
          <span className="badge badge-category">{job.category}</span>
          <span className="badge badge-open">{job.type}</span>
        </div>
      </div>
      <p style={{ fontSize: 13, color: "#475569", margin: "12px 0", lineHeight: 1.6 }}>
        {job.description.length > 150
          ? job.description.substring(0, 150) + "…"
          : job.description}
      </p>
      {job.requirements?.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          {job.requirements.slice(0, 4).map((r, i) => (
            <span key={i} className="chip">{r}</span>
          ))}
        </div>
      )}
      {job.salary && (
        <p style={{ fontSize: 13, color: "#16a34a", fontWeight: 600, marginBottom: 12 }}>
          EGP {job.salary.toLocaleString()} / month
        </p>
      )}
      <Link to={`/jobs/${job._id}`} className="btn btn-primary btn-sm">
        View &amp; Apply
      </Link>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [category, setCategory] = useState("All");
  const [type, setType] = useState("All");
  const [loading, setLoading] = useState(true);
  const [recLoading, setRecLoading] = useState(false);

  useEffect(() => {
    if (user?.role === "jobSeeker") {
      setRecLoading(true);
      api
        .get("/jobs/recommended")
        .then(({ data }) => setRecommended(data))
        .catch(() => {})
        .finally(() => setRecLoading(false));
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (category !== "All") params.category = category;
    if (type !== "All") params.type = type;
    api
      .get("/jobs", { params })
      .then(({ data }) => setJobs(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category, type]);

  return (
    <div className="page">
      {user?.role === "jobSeeker" && (
        <div style={{ marginBottom: 36 }}>
          <h2 style={{ marginBottom: 16, fontSize: 20, fontWeight: 700 }}>
            ⭐ Recommended for You
          </h2>
          {recLoading ? (
            <div className="spinner" />
          ) : recommended.length === 0 ? (
            <div className="card" style={{ color: "#64748b", fontSize: 14 }}>
              Update your profile bio with your skills to get AI-powered personalized job
              recommendations.
            </div>
          ) : (
            recommended.map((j) => <JobCard key={j._id} job={j} />)
          )}
        </div>
      )}

      <div className="page-header">
        <h1>All Open Jobs</h1>
        <div style={{ display: "flex", gap: 8 }}>
          <select
            className="form-input"
            style={{ width: "auto" }}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select
            className="form-input"
            style={{ width: "auto" }}
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : jobs.length === 0 ? (
        <div className="card" style={{ color: "#64748b" }}>
          No open jobs found matching your filters.
        </div>
      ) : (
        jobs.map((j) => <JobCard key={j._id} job={j} />)
      )}
    </div>
  );
}