import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function EditProfilePage() {
  const [formData, setFormData] = useState({ name: "", bio: "", profilePicture: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.patch("/profile", formData);
      navigate("/profile"); 
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile.");
    }
  };

  // REPLACE EVERYTHING BELOW THIS LINE WITH THE NEW RETURN BLOCK
  return (
    <div className="page">
      <div className="card" style={{ maxWidth: "600px", margin: "0 auto" }}>
        <h1>Edit Profile</h1>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input 
              className="form-input" 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})} 
            />
          </div>
          <div className="form-group">
            <label>Bio</label>
            <textarea 
              className="form-input" 
              rows={6}
              value={formData.bio} 
              onChange={(e) => setFormData({...formData, bio: e.target.value})} 
            />
          </div>
          <button type="submit" className="btn btn-primary">Save Changes</button>
        </form>
      </div>
    </div>
  );
}