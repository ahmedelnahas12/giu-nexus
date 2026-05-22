import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from '../services/api';
import SkillChip from "../components/SkillChip";

export default function ApplicantsPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jobRes, applicantsRes] = await Promise.all([
          api.get(`/jobs/${jobId}`),
          api.get(`/jobs/${jobId}/applicants`),
        ]);
        const jobData = jobRes.data.job || jobRes.data;
        setJob(jobData);
        setApplicants(applicantsRes.data.applicants || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load applicants.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [jobId]);

  const updateStatus = async (appId, status) => {
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      setApplicants((prev) => prev.map((app) => (app._id === appId ? { ...app, status } : app)));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update status.");
    }
  };

  if (loading)
    return (
      <div className="page">
        <div className="spinner" />
      </div>
    );

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Applicants</h1>
          {job && (
            <p style={{ color: "#64748b", marginTop: 4 }}>
              {job.title} • {job.company} • {job.location}
            </p>
          )}
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>
            Back
          </button>
          <Link to="/recruiter" className="btn btn-primary">
            Recruiter Dashboard
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {applicants.length === 0 ? (
        <div className="card" style={{ color: "#64748b" }}>
          No applicants have applied to this job yet.
        </div>
      ) : (
        <div className="card">
          {applicants.map((app) => (
            <div key={app._id} className="applicant-row" style={{ marginBottom: 16 }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, fontSize: 14 }}>{app.user?.name || "Unknown"}</p>
                <p style={{ fontSize: 13, color: "#64748b" }}>{app.user?.email || "No email provided"}</p>
                {app.user?.skills?.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    {app.user.skills.slice(0, 6).map((skill) => (
                      <SkillChip key={skill} skill={skill} />
                    ))}
                  </div>
                )}
                {app.coverLetter && (
                  <details style={{ marginTop: 10 }}>
                    <summary style={{ fontSize: 12, color: "#2563eb", cursor: "pointer" }}>
                      Cover letter
                    </summary>
                    <p style={{ marginTop: 6, fontSize: 13, color: "#475569", lineHeight: 1.6, borderLeft: "3px solid #dbeafe", paddingLeft: 10 }}>
                      {app.coverLetter}
                    </p>
                  </details>
                )}
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexShrink: 0 }}>
                <span className={`badge badge-${app.status}`}>{app.status}</span>
                <select
                  className="form-input"
                  style={{ width: 150, padding: "6px 10px" }}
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
      )}
    </div>
  );
}
