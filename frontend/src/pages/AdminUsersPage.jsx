import { useState, useEffect } from "react";
import api from "../services/api";
import Spinner from "../components/Spinner";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, statusFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (roleFilter) params.role = roleFilter;
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get("/users", { params });
      setUsers(data.users);
    } catch {
      setError("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/users/${id}/status`, { status });
      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, status } : u))
      );
    } catch {
      alert("Failed to update status");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user permanently?")) return;
    try {
      await api.delete(`/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch {
      alert("Failed to delete user");
    }
  };

  if (error) return <p style={{ color: "red", padding: 20 }}>{error}</p>;

  return (
    <div style={{ padding: 24 }}>
      <h1>All Users</h1>

      <div style={{ display: "flex", gap: 12, marginTop: 16, marginBottom: 20, flexWrap: "wrap" }}>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} style={selectStyle}>
          <option value="">All Roles</option>
          <option value="jobSeeker">Job Seeker</option>
          <option value="recruiter">Recruiter</option>
          <option value="admin">Admin</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={selectStyle}>
          <option value="">All Statuses</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? <Spinner /> : users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        users.map((user) => (
          <div key={user._id} style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <div>
                <p style={{ fontWeight: 600, fontSize: 15 }}>{user.name}</p>
                <p style={{ color: "#64748b", fontSize: 13 }}>{user.email}</p>
                <p style={{ fontSize: 12, color: "#94a3b8" }}>
                  {user.role} ·
                  <span style={{ color: user.status === "approved" ? "green" : user.status === "pending" ? "orange" : "red", marginLeft: 4 }}>
                    {user.status}
                  </span>
                </p>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {user.role === "recruiter" && user.status === "pending" && (
                  <button onClick={() => handleStatusChange(user._id, "approved")} style={approveBtnStyle}>
                    Approve
                  </button>
                )}
                {user.status !== "rejected" && (
                  <button onClick={() => handleStatusChange(user._id, "rejected")} style={rejectBtnStyle}>
                    Reject
                  </button>
                )}
                <button onClick={() => handleDelete(user._id)} style={deleteBtnStyle}>
                  Delete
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

const selectStyle = {
  padding: "8px 12px",
  borderRadius: 6,
  border: "1px solid #e2e8f0",
  fontSize: 14,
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
  background: "#f59e0b",
  color: "white",
  border: "none",
  borderRadius: 6,
  padding: "6px 14px",
  cursor: "pointer",
};

const deleteBtnStyle = {
  background: "#ef4444",
  color: "white",
  border: "none",
  borderRadius: 6,
  padding: "6px 14px",
  cursor: "pointer",
};