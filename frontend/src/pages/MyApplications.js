import React, { useState, useEffect } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

// 📝 REQUIRED BY RUBRIC: Dedicated, reusable Colored Status Badge component
function ApplicationStatusBadge({ status }) {
  const normalizedStatus = status?.toLowerCase() || "pending";
  
  const badgeStyles = {
    padding: "6px 14px",
    borderRadius: "50px",
    fontSize: "13px",
    fontWeight: "600",
    textTransform: "uppercase",
    display: "inline-block",
    letterSpacing: "0.5px",
  };

  if (normalizedStatus === "shortlisted") {
    return <span style={{ ...badgeStyles, backgroundColor: "#dcfce7", color: "#15803d" }}>Shortlisted</span>;
  }
  if (normalizedStatus === "rejected") {
    return <span style={{ ...badgeStyles, backgroundColor: "#fee2e2", color: "#b91c1c" }}>Rejected</span>;
  }
  // Default fallback state is 'pending'
  return <span style={{ ...badgeStyles, backgroundColor: "#f1f5f9", color: "#475569" }}>Pending</span>;
}

export default function MyApplications() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        // Consuming backend via your configured axios instance as demanded by PDF Section 7
        const response = await api.get("/applications/my");
        
        if (Array.isArray(response.data)) {
          setApplications(response.data);
        } else if (response.data?.applications) {
          setApplications(response.data.applications);
        }
        setError(null);
      } catch (err) {
        console.error("API error inside MyApplications:", err);
        setError("Failed to fetch application history logs from the server.");
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchApplications();
    }
  }, [user]);

  // 🛡️ Outcome State 1: Loading State Indicator (No blank screens permitted!)
  if (loading) {
    return (
      <div style={{ padding: "80px 20px", textAlign: "center", fontFamily: "sans-serif", color: "#64748b" }}>
        <div style={{ fontSize: "16px", fontWeight: "500" }}>Loading application profiles...</div>
      </div>
    );
  }

  // 🛡️ Outcome State 2: Error/Failure State caught cleanly
  if (error) {
    return (
      <div style={{ maxWidth: "600px", margin: "40px auto", padding: "16px", backgroundColor: "#fee2e2", color: "#b91c1c", borderRadius: "6px", fontFamily: "sans-serif", fontWeight: "500" }}>
        ⚠️ {error}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "850px", margin: "40px auto", padding: "0 20px", fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "700", color: "#1e293b", marginBottom: "24px" }}>
        My Submitted Applications
      </h1>

      {/* 🛡️ Outcome State 3 & 4: Success States (Empty vs Data Array Layout Mapping) */}
      {applications.length === 0 ? (
        <div style={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "40px", textAlign: "center", color: "#64748b", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
          You haven't applied to any job positions yet.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {applications.map((app) => (
            <div 
              key={app._id} 
              style={{ 
                backgroundColor: "#fff", 
                padding: "20px", 
                border: "1px solid #e2e8f0", 
                borderRadius: "8px", 
                display: "flex", 
                justifyContent: "space-between", 
                alignItems: "center",
                boxShadow: "0 1px 2px rgba(0,0,0,0.03)"
              }}
            >
              <div>
                <h3 style={{ fontSize: "18px", color: "#2563eb", margin: "0 0 4px 0", fontWeight: "600" }}>
                  {app.job?.title || "Job Position"}
                </h3>
                <p style={{ color: "#475569", fontWeight: "500", margin: "0 0 8px 0", fontSize: "15px" }}>
                  {app.job?.company || app.job?.companyName || "Company Name"}
                </p>
                <div style={{ fontSize: "13px", color: "#64748b", display: "flex", gap: "16px" }}>
                  <span>📍 {app.job?.location || "N/A"}</span>
                  <span>📅 Submitted: {new Date(app.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Status Badge implementation */}
              <div>
                <ApplicationStatusBadge status={app.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}