import { useState, useEffect } from "react";
import api from "../services/api";
import Spinner from "../components/Spinner";

export default function AdminRecruitersPage() {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/users", { params: { role: "recruiter", status: "pending" } })
      .then(({ data }) => setRecruiters(data.users))
      .catch(() => setError("Failed to load recruiters"))
      .finally(() => setLoading(false));
  }, []);

  const handleStatus = async (id, status) => {
    try {
      await api.patch(`/users/${id}/status`, { status });
      setRecruiters((prev) => prev.filter((r) => r._id !== id));
    } catch {
      alert("Failed to update status");
    }
  };

  if (loading) return <Spinner />;
  if (error) return <p style={{ color: "red", padding: 20 }}>{error}</p>;

  return (
    <div style={{ padding: 24 }}>
      <h1>Pending Recruiters</h1>
      <p style={{ color: "#64748b" }}>{recruiters.length} awaiting approval</p>

      {recruiters.length === 0 ? (
        <p style={{ marginTop: 20 }}>No pending recruiters at this time.</p>
      ) : (
        recruiters.map((r) => (
          <div key={r._id} style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <div>
                <p style={{ fontWeight: 600, fontSize: 15 }}>{r.name}</p>
                <p style={{ color: "#64748b", fontSize: 13 }}>{r.email}</p>
                <p style={{ fontSize: 12, color: "#94a3b8" }}>
                  Registered {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => handleStatus(r._id, "approved")} style={approveBtnStyle}>
                  Approve
                </button>
                <button onClick={() => handleStatus(r._id, "rejected")} style={rejectBtnStyle}>
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

const cardStyle = {
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: 8,
  padding: 16,
  marginTop: 12,
};

const approveBtnStyle = {
  background: "#22c55e",
  color: "white",
  border: "none",
  borderRadius: 6,
  padding: "6px 14px",
  cursor: "pointer",
};

const rejectBtnStyle = {
  background: "#ef4444",
  color: "white",
  border: "none",
  borderRadius: 6,
  padding: "6px 14px",
  cursor: "pointer",
};