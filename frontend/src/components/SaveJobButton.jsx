import React, { useState } from "react";
import api from "../services/api";

/**
 * SaveJobButton — bookmark toggle for a single job post.
 *
 * Props:
 *   jobId          {string}   — the job's _id
 *   isOpen         {boolean}  — whether the job is still open (backend returns
 *                               400 if you try to save a closed job)
 *   initialSaved   {boolean}  — whether the current user has already saved it
 *   size           {string}   — "sm" | "md" (default "md")
 */
export default function SaveJobButton({
  jobId,
  isOpen = true,
  initialSaved = false,
  size = "md",
}) {
  const [isSaved, setIsSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);

  const fontSize = size === "sm" ? "1.1rem" : "1.35rem";

  const handleToggle = async (e) => {
    e.stopPropagation();
    if (!isOpen || loading) return;

    setLoading(true);
    try {
      const { data } = await api.post(`/jobs/${jobId}/save`);
      if (typeof data.saved === "boolean") {
        setIsSaved(data.saved);
      } else {
        setIsSaved((prev) => !prev);
      }
    } catch (err) {
      console.error("Save toggle error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={!isOpen || loading}
      title={
        !isOpen
          ? "Closed jobs cannot be saved"
          : isSaved
          ? "Unsave job"
          : "Save job"
      }
      aria-label={isSaved ? "Unsave job" : "Save job"}
      style={{
        background: "none",
        border: "none",
        fontSize,
        cursor: isOpen ? "pointer" : "not-allowed",
        opacity: isOpen ? 1 : 0.4,
        color: isSaved ? "#FFD700" : "#CCCCCC",
        padding: 0,
        lineHeight: 1,
      }}
    >
      {isSaved ? "★" : "☆"}
    </button>
  );
}
