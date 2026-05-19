import { useState, useEffect } from "react";
import api from '../services/api';
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: "", bio: "", profilePicture: "" });
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });

  useEffect(() => {
    api
      .get("/users/me")
      .then(({ data }) => {
        setProfile(data);
        setForm({
          name: data.name || "",
          bio: data.bio || "",
          profilePicture: data.profilePicture || "",
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ text: "", type: "" });
    try {
      const { data } = await api.put("/users/me", form);
      setProfile(data);
      updateUser({ name: data.name });
      setMsg({ text: "Profile saved! AI has updated your extracted skills.", type: "success" });
    } catch (err) {
      setMsg({ text: err.response?.data?.message || "Failed to save profile", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Profile</h1>
      </div>

      <div className="grid-2" style={{ alignItems: "start" }}>
        <div>
          <div className="card">
            <h2>Edit Profile</h2>
            {msg.text && (
              <div className={`alert alert-${msg.type === "error" ? "error" : "success"}`}>
                {msg.text}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Profile Picture URL (optional)</label>
                <input
                  className="form-input"
                  value={form.profilePicture}
                  onChange={(e) => setForm({ ...form, profilePicture: e.target.value })}
                  placeholder="https://example.com/photo.jpg"
                />
              </div>
              {user?.role === "jobSeeker" && (
                <div className="form-group">
                  <label>Bio — describe your background and skills</label>
                  <textarea
                    className="form-input"
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    rows={6}
                    placeholder="e.g. I am a Computer Science student at GIU with experience in React, Node.js, Python, and machine learning. I have built projects using MongoDB, REST APIs, and Docker…"
                  />
                  <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
                    The AI will automatically extract your skills from this text.
                  </p>
                </div>
              )}
              <button className="btn btn-primary" disabled={saving}>
                {saving ? "Saving & extracting skills…" : "Save Profile"}
              </button>
            </form>
          </div>
        </div>

        <div>
          <div className="card">
            <h2>Account Info</h2>
            {profile?.profilePicture && (
              <img
                src={profile.profilePicture}
                alt="Profile"
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: "50%",
                  objectFit: "cover",
                  marginBottom: 16,
                  border: "3px solid #dbeafe",
                }}
              />
            )}
            <p style={{ fontSize: 13, color: "#64748b", marginBottom: 2 }}>Email</p>
            <p style={{ fontWeight: 600, marginBottom: 14 }}>{profile?.email}</p>
            <p style={{ fontSize: 13, color: "#64748b", marginBottom: 2 }}>Role</p>
            <p style={{ fontWeight: 600, textTransform: "capitalize", marginBottom: 14 }}>
              {profile?.role}
            </p>
            {profile?.role === "recruiter" && (
              <>
                <p style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>Account Status</p>
                <span className={`badge badge-${profile.status}`}>{profile.status}</span>
                {profile.status === "pending" && (
                  <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 8 }}>
                    Awaiting admin approval. You will be able to post jobs once approved.
                  </p>
                )}
              </>
            )}
          </div>

          {profile?.extractedSkills?.length > 0 && (
            <div className="card">
              <h2>AI-Extracted Skills</h2>
              <p style={{ fontSize: 13, color: "#64748b", marginBottom: 12 }}>
                Automatically detected from your bio:
              </p>
              <div>
                {profile.extractedSkills.map((skill) => (
                  <span key={skill} className="chip">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}