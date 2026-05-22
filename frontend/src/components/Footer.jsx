import React from "react";

export default function Footer() {
  return (
    <footer
      style={{
        backgroundColor: "#1e293b",
        color: "#94a3b8",
        padding: "2rem 1.5rem",
        marginTop: "auto",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <p
          style={{
            fontSize: 18,
            fontWeight: 700,
            color: "#f1f5f9",
            marginBottom: 6,
          }}
        >
          GIU Nexus
        </p>
        <p style={{ fontSize: 13, marginBottom: 12 }}>
          AI-Powered Career &amp; Talent Platform — German International University
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "8px 24px",
            fontSize: 13,
            marginBottom: 16,
          }}
        >
          
          <span>Ahmed Mohamed</span>
          <span>Aya Mohamed</span>
          <span>Aya Eldabea</span>
          <span>Omar Abdelhadi</span>
          <span>Ahmed Salah</span>
          <span>Mohammed Khaled</span>
        </div>

        <p style={{ fontSize: 12, color: "#64748b" }}>
          Software Engineering — Spring 2026 &nbsp;|&nbsp; Dr. John Zaki
        </p>
      </div>
    </footer>
  );
}
