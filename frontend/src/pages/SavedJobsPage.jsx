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

function LoadingGrid() {
  return (
    <div style={GRID_STYLE} aria-busy="true" aria-label="Loading saved jobs">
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

export default function SavedJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSaved = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/jobs/saved");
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
            "Could not load saved jobs. Please sign in as a job seeker and try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSaved();
  }, []);

  return (
    <div className="page saved-jobs-page">
      <div className="page-header">
        <div>
          <h1>Saved Jobs</h1>
          <p style={{ color: "#64748b", marginTop: 4, fontSize: 14 }}>
            Jobs you have bookmarked — use the star on a card to unsave
          </p>
        </div>
        <Link to="/jobs" className="btn btn-secondary btn-sm">
          Browse all jobs
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && (
        <>
          <Spinner label="Loading your saved jobs…" />
          <LoadingGrid />
        </>
      )}

      {!loading && !error && jobs.length === 0 && (
        <div className="card" style={{ textAlign: "center", color: "#64748b" }}>
          <p style={{ marginBottom: 12 }}>
            You have not saved any jobs yet. Browse listings and bookmark roles you
            want to revisit.
          </p>
          <Link to="/jobs" className="btn btn-primary btn-sm">
            Browse jobs
          </Link>
        </div>
      )}

      {!loading && !error && jobs.length > 0 && (
        <div style={GRID_STYLE}>
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} isInitiallySaved={true} />
          ))}
        </div>
      )}
    </div>
  );
}
