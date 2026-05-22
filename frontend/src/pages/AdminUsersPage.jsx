import { useState, useEffect } from "react";
import api from "../services/api";

const ROLE_OPTIONS = ["", "jobSeeker", "recruiter", "admin"];
const STATUS_OPTIONS = ["", "approved", "pending", "rejected"];

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [actionMsg, setActionMsg] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (roleFilter) params.role = roleFilter;
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get("/users", { params });
      setUsers(data.users || data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleFilter, statusFilter]);

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/users/${id}/status`, { status });
      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, status } : u))
      );
      setActionMsg(`User status updated to "${status}".`);
      setTimeout(() => setActionMsg(""), 3000);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Permanently delete this user?")) return;
    try {
      await api.delete(`/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      setActionMsg("User deleted.");
      setTimeout(() => setActionMsg(""), 3000);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete user.");
    }
  };

  const roleBadgeColor = (role) => {
    const map = {
      admin: "#7c3aed",
      recruiter: "#2563eb",
      jobSeeker: "#16a34a",
      student: "#0891b2",
    };
    return map[role] || "#64748b";
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>User Management</h1>
      </div>

      {/* Filters */}
      <div
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 20,
        }}
      >
        <select
          className="form-input"
          style={{ width: 160 }}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">All Roles</option>
          {ROLE_OPTIONS.filter(Boolean).map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          className="form-input"
          style={{ width: 160 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.filter(Boolean).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {actionMsg && (
        <div className="alert alert-success" style={{ marginBottom: 16 }}>
          {actionMsg}
        </div>
      )}

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      {loading && <div className="spinner" />}

      {!loading && users.length === 0 && (
        <div className="card" style={{ color: "#64748b" }}>
          No users found for the selected filters.
        </div>
      )}

      {!loading &&
        users.map((u) => (
          <div key={u._id} className="card" style={{ marginBottom: 12 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              {/* Info */}
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <p style={{ fontWeight: 600, fontSize: 15, margin: 0 }}>
                    {u.name}
                  </p>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: "#fff",
                      backgroundColor: roleBadgeColor(u.role),
                      padding: "2px 8px",
                      borderRadius: 99,
                      textTransform: "capitalize",
                    }}
                  >
                    {u.role}
                  </span>
                  {u.status && (
                    <span
                      className={`badge badge-${u.status}`}
                      style={{ fontSize: 11 }}
                    >
                      {u.status}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: 13, color: "#64748b", margin: "4px 0 0" }}>
                  {u.email}
                </p>
                <p style={{ fontSize: 12, color: "#94a3b8", margin: "2px 0 0" }}>
                  Joined {new Date(u.createdAt).toLocaleDateString()}
                </p>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {u.status === "pending" && (
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => handleStatusChange(u._id, "approved")}
                  >
                    Approve
                  </button>
                )}
                {u.status === "approved" && (
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleStatusChange(u._id, "rejected")}
                  >
                    Suspend
                  </button>
                )}
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(u._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
    </div>
  );
}
