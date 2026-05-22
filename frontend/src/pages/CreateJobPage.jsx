import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function CreateJobPage() {
  const [form, setForm] = useState({ 
    title: "", company: "", description: "", requirements: "", 
    location: "", type: "Full-time", salary: "", totalSlots: 1 
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/jobs", form);
      navigate("/recruiter"); // Redirect to recruiter dashboard
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post job.");
    }
  };

  return (
    <div className="page">
      <div className="card" style={{ maxWidth: "800px", margin: "0 auto" }}>
        <h1>Post a New Job</h1>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Job Title</label>
            <input className="form-input" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea className="form-input" rows={4} value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} required />
          </div>
          {/* Add other fields (Requirements, Location, etc.) here */}
          <button type="submit" className="btn btn-primary">Post Job</button>
        </form>
      </div>
    </div>
  );
}