import React from "react";

/**
 * Modal — reusable confirmation / content dialog.
 *
 * Props:
 *   isOpen     {boolean}   — controls visibility
 *   onClose    {function}  — called when backdrop or Cancel is clicked
 *   title      {string}    — dialog heading
 *   children   {node}      — body content
 *   footer     {node}      — optional custom footer; if omitted a default
 *                            Cancel button is rendered
 */
export default function Modal({ isOpen, onClose, title, children, footer }) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        zIndex: 1000,
      }}
    >
      <div
        className="card"
        style={{ maxWidth: 520, width: "100%", position: "relative" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <h2 id="modal-title" style={{ margin: 0, fontSize: 18 }}>
            {title}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            style={{
              background: "none",
              border: "none",
              fontSize: 20,
              cursor: "pointer",
              color: "#64748b",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div>{children}</div>

        {/* Footer */}
        {footer !== undefined ? (
          <div style={{ marginTop: 16 }}>{footer}</div>
        ) : (
          <div style={{ marginTop: 16 }}>
            <button className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
