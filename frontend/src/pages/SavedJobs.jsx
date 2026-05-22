import { useEffect, useState } from "react";
import api from "../services/api";
import JobCard from "../components/JobCard";

export default function SavedJobs() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);

      const { data } = await api.get("/jobs/saved");

      setSavedJobs(data);
    } catch (err) {
      console.log(err);

      setError(
        err.response?.data?.message ||
        "Failed to load saved jobs"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="alert alert-error">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Saved Jobs</h1>

        <p style={{ color: "#64748b" }}>
          Jobs you bookmarked for later
        </p>
      </div>

      {savedJobs.length === 0 ? (
        <div className="card">
          <h3>No saved jobs yet</h3>

          <p style={{ color: "#64748b" }}>
            Save jobs from the jobs page to
            view them here later.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "20px",
          }}
        >
          {savedJobs.map((job) => (
            <JobCard
              key={job._id}
              job={job}
              isInitiallySaved={true}
            />
          ))}
        </div>
      )}
    </div>
  );
}