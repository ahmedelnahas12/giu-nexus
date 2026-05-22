import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from '../services/api';

const JOB_TYPES = ["internship", "part-time", "full-time"];

export default function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/jobs/${id}`)
      .then(({ data }) => {
        const job = data.job || data;
        setForm({
          title: job.title,
          company: job.company,
          description: job.description,
          requirements: (job.requirements || []).join(", "),
          location: job.location,
          type: job.type,
          salary: job.salary || "",
          totalSlots: job.totalSlots,
          status: job.status,
        });
      })
      .catch(() => setError("Failed to load job details."))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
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
      await api.patch(`/jobs/${id}`, payload);
      navigate("/recruiter/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update job.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return <div className="page"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Edit Job</h1>
      </div>
      <div className="card" style={{ maxWidth: 720 }}>
        {error && <div className="alert alert-error">{error}</div>}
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
              <label>Salary (EGP, optional)</label>
              <input
                className="form-input"
                name="salary"
                type="number"
                value={form.salary}
                onChange={handleChange}
                min={0}
              />
            </div>
            <div className="form-group">
              <label>Total Slots *</label>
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
          <div className="form-group">
            <label>Status</label>
            <select
              className="form-input"
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <button className="btn btn-primary" disabled={saving}>
              {saving ? "Saving changes…" : "Save Changes"}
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
      </div>
    </div>
  );
}