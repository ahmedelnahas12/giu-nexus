import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import SkillChip from "../components/SkillChip";

function profileUserFromResponse(data) {
  return data?.user ?? data;
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: "", bio: "", profilePicture: "" });
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState("");
  const [msg, setMsg] = useState({ text: "", type: "" });

  const applyProfileToState = (profileData) => {
    setProfile(profileData);
    setForm({
      name: profileData.name || "",
      bio: profileData.bio || "",
      profilePicture: profileData.profilePicture || "",
    });
    updateUser({
      name: profileData.name,
      skills: profileData.skills || [],
    });
  };

  useEffect(() => {
    api
      .get("/profile")
      .then(({ data }) => {
        applyProfileToState(profileUserFromResponse(data));
      })
      .catch((err) => {
        setMsg({
          text: err.response?.data?.message || "Failed to load profile",
          type: "error",
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ text: "", type: "" });
    try {
      const { data } = await api.patch("/profile", form);
      const updated = profileUserFromResponse(data);
      applyProfileToState(updated);
      setMsg({ text: "Profile saved successfully.", type: "success" });
    } catch (err) {
      setMsg({
        text: err.response?.data?.message || "Failed to save profile",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleExtractSkills = async () => {
    setExtracting(true);
    setExtractError("");
    try {
      const { data } = await api.post("/profile/extract-skills");
      const skills = data.skills || data.extracted || [];
      setProfile((prev) => (prev ? { ...prev, skills } : prev));
      updateUser({ skills });
    } catch (err) {
      setExtractError(
        err.response?.data?.message ||
          "Could not extract skills. Please try again."
      );
    } finally {
      setExtracting(false);
    }
  };

  const skills = profile?.skills || [];
  const isJobSeeker = user?.role === "jobSeeker";

  if (loading) {
    return (
      <div className="page">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Profile</h1>
        <Link to="/profile/edit" className="btn btn-secondary">Edit Profile</Link>
        <Link to="/profile/change-password" className="btn btn-secondary btn-sm">
          Change password
        </Link>
      </div>

      <div className="grid-2" style={{ alignItems: "start" }}>
        <div>
          <div className="card">
            <h2>Edit Profile</h2>
            {msg.text && (
              <div
                className={`alert alert-${msg.type === "error" ? "error" : "success"}`}
              >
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
                  onChange={(e) =>
                    setForm({ ...form, profilePicture: e.target.value })
                  }
                  placeholder="https://example.com/photo.jpg"
                />
              </div>
              {isJobSeeker && (
                <div className="form-group" id="profile-bio">
                  <label>Bio — describe your background and skills</label>
                  <textarea
                    className="form-input"
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    rows={6}
                    placeholder="e.g. I am a Computer Science student at GIU with experience in React, Node.js, Python, and machine learning…"
                  />
                  <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
                    Save your bio, then use Extract Skills to update your skill chips.
                  </p>
                </div>
              )}
              <button className="btn btn-primary" disabled={saving}>
                {saving ? "Saving…" : "Save Profile"}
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
            <p
              style={{
                fontWeight: 600,
                textTransform: "capitalize",
                marginBottom: 14,
              }}
            >
              {profile?.role}
            </p>
            {profile?.role === "recruiter" && (
              <>
                <p style={{ fontSize: 13, color: "#64748b", marginBottom: 4 }}>
                  Account Status
                </p>
                <span className={`badge badge-${profile.status}`}>
                  {profile.status}
                </span>
                {profile.status === "pending" && (
                  <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 8 }}>
                    Awaiting admin approval. You will be able to post jobs once
                    approved.
                  </p>
                )}
              </>
            )}
          </div>

          {isJobSeeker && (
            <div className="card">
              <h2>Skill Chips</h2>
              <p style={{ fontSize: 13, color: "#64748b", marginBottom: 12 }}>
                Skills extracted from your bio power AI job recommendations.
              </p>
              {skills.length > 0 ? (
                <div style={{ marginBottom: 16 }}>
                  {skills.map((skill) => (
                    <SkillChip key={skill} skill={skill} />
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 12 }}>
                  No skills yet. Add a bio and extract skills to get personalized
                  matches.
                </p>
              )}
              {extractError && (
                <div className="alert alert-error" style={{ marginBottom: 12 }}>
                  {extractError}{" "}
                  {extractError.toLowerCase().includes("bio") && (
                    <Link to="/profile#profile-bio" className="link">
                      Update your bio
                    </Link>
                  )}
                </div>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleExtractSkills}
                disabled={extracting}
              >
                {extracting ? "Extracting skills…" : "Extract Skills from Bio"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
