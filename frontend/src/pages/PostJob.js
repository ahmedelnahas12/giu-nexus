import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from '../services/api';

const JOB_TYPES = ["internship", "part-time", "full-time"];

export default function PostJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    company: "",
    description: "",
    requirements: "",
    location: "",
    type: "internship",
    salary: "",
    totalSlots: 1,
  });
  const [createdJob, setCreatedJob] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = {
        ...form,
        requirements: form.requirements
          .split(",")
          .map((r) => r.trim())
          .filter(Boolean),
        salary: form.salary ? Number(form.salary) : null,
        totalSlots: Number(form.totalSlots),
      };
      const { data } = await api.post("/jobs", payload);
      setCreatedJob(data.job || data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post job. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Post a New Job</h1>
      </div>
      <div className="card" style={{ maxWidth: 720 }}>
        <p style={{ fontSize: 14, color: "#64748b", marginBottom: 20 }}>
          The AI will automatically classify your job into the correct technical category
          based on the title, description, and requirements you provide.
        </p>
        {error && <div className="alert alert-error">{error}</div>}
        {createdJob ? (
          <div>
            <div className="alert alert-success">
              Job posted successfully! The AI assigned the category below.
            </div>
            <div className="form-group">
              <label>Category</label>
              <input
                className="form-input"
                value={createdJob.category || "Unassigned"}
                readOnly
              />
            </div>
            <div className="form-group">
              <label>Job Title</label>
              <input className="form-input" value={createdJob.title} readOnly />
            </div>
            <div className="form-group">
              <label>Company</label>
              <input className="form-input" value={createdJob.company} readOnly />
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
              <button
                className="btn btn-primary"
                type="button"
                onClick={() => navigate("/recruiter/dashboard")}
              >
                Back to Dashboard
              </button>
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => {
                  setCreatedJob(null);
                  setForm({
                    title: "",
                    company: "",
                    description: "",
                    requirements: "",
                    location: "",
                    type: "internship",
                    salary: "",
                    totalSlots: 1,
                  });
                }}
              >
                Post another job
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label>Job Title *</label>
              <input
                className="form-input"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="e.g. Backend Intern"
              />
            </div>
            <div className="form-group">
              <label>Company Name *</label>
              <input
                className="form-input"
                name="company"
                value={form.company}
                onChange={handleChange}
                required
                placeholder="Your company name"
              />
            </div>
          </div>
          <div className="form-group">
            <label>Job Description *</label>
            <textarea
              className="form-input"
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={6}
              placeholder="Describe the role, responsibilities, day-to-day tasks, and team…"
            />
          </div>
          <div className="form-group">
            <label>Requirements (comma-separated) *</label>
            <input
              className="form-input"
              name="requirements"
              value={form.requirements}
              onChange={handleChange}
              required
              placeholder="React, Node.js, MongoDB, REST APIs, Git"
            />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label>Location *</label>
              <input
                className="form-input"
                name="location"
                value={form.location}
                onChange={handleChange}
                required
                placeholder="Cairo, Egypt"
              />
            </div>
            <div className="form-group">
              <label>Job Type *</label>
              <select
                className="form-input"
                name="type"
                value={form.type}
                onChange={handleChange}
              >
                {JOB_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label>Monthly Salary in EGP (optional)</label>
              <input
                className="form-input"
                name="salary"
                type="number"
                value={form.salary}
                onChange={handleChange}
                placeholder="e.g. 5000"
                min={0}
              />
            </div>
            <div className="form-group">
              <label>Total Open Slots *</label>
              <input
                className="form-input"
                name="totalSlots"
                type="number"
                value={form.totalSlots}
                onChange={handleChange}
                required
                min={1}
              />
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <button className="btn btn-primary" disabled={loading}>
              {loading ? "Posting & classifying with AI…" : "Post Job"}
            </button>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => navigate("/recruiter/dashboard")}
            >
              Cancel
            </button>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}