import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import JobCard from "../components/JobCard";
import Spinner from "../components/Spinner";
import Skeleton from "../components/Skeleton";

const GRID_STYLE = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
  gap: "1.5rem",
};

function formatMatchScore(score) {
  if (typeof score !== "number" || Number.isNaN(score)) return null;
  const percent = score <= 1 ? Math.round(score * 100) : Math.round(score);
  return `${percent}%`;
}

function RecommendedJobCard({ job }) {
  const matchLabel = formatMatchScore(job.score);

  return (
    <div style={{ position: "relative" }}>
      <JobCard job={job} isInitiallySaved={false} />
      {matchLabel && (
        <span
          style={{
            position: "absolute",
            bottom: "12px",
            right: "12px",
            fontSize: "0.75rem",
            backgroundColor: "#E8F8F5",
            color: "#117A65",
            padding: "2px 8px",
            borderRadius: "4px",
            fontWeight: "bold",
            pointerEvents: "none",
          }}
        >
          Match: {matchLabel}
        </span>
      )}
    </div>
  );
}

function LoadingGrid() {
  return (
    <div style={GRID_STYLE} aria-busy="true" aria-label="Loading recommendations">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="card" style={{ marginBottom: 0 }}>
          <Skeleton variant="line" width="35%" height={12} />
          <Skeleton variant="line" width="80%" height={20} style={{ marginTop: 12 }} />
          <Skeleton variant="line" width="50%" height={14} style={{ marginTop: 8 }} />
          <Skeleton variant="block" height={48} style={{ marginTop: 16 }} />
        </div>
      ))}
    </div>
  );
}

export default function RecommendedJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRecommended = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/jobs/recommended");
        if (Array.isArray(data)) {
          setJobs(data);
        } else if (Array.isArray(data?.jobs)) {
          setJobs(data.jobs);
        } else {
          setJobs([]);
        }
      } catch (err) {
        setJobs([]);
        setError(
          err.response?.data?.message ||
            "Could not load recommended jobs. Please sign in as a job seeker and try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRecommended();
  }, []);

  return (
    <div className="page recommended-jobs-page">
      <div className="page-header">
        <div>
          <h1>Recommended for You</h1>
          <p style={{ color: "#64748b", marginTop: 4, fontSize: 14 }}>
            Jobs ranked by AI similarity to your profile skills
          </p>
        </div>
        <Link to="/profile" className="btn btn-secondary btn-sm">
          Update profile skills
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && (
        <>
          <Spinner label="Loading personalized recommendations…" />
          <LoadingGrid />
        </>
      )}

      {!loading && !error && jobs.length === 0 && (
        <div className="card" style={{ textAlign: "center", color: "#64748b" }}>
          <p style={{ marginBottom: 12 }}>
            No recommended jobs yet. Add skills to your bio on your profile so the AI
            can match you to openings.
          </p>
          <Link to="/profile" className="btn btn-primary btn-sm">
            Go to profile
          </Link>
        </div>
      )}

      {!loading && !error && jobs.length > 0 && (
        <div style={GRID_STYLE}>
          {jobs.map((job) => (
            <RecommendedJobCard key={job._id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
