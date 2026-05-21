import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api'; // Using our newly configured services/api instance
import CategoryBadge from './CategoryBadge';

const JobCard = ({ job, isInitiallySaved }) => {
  const navigate = useNavigate();
  
  // Track if this job seeker has bookmarked this job post locally
  const [isSaved, setIsSaved] = useState(isInitiallySaved || false);
  const [loadingSave, setLoadingSave] = useState(false);

  const isJobOpen = job?.status?.toLowerCase() === 'open';

  // Bookmark Toggle Function Handler
  const handleSaveToggle = async (e) => {
    // Prevent clicking the bookmark button from mistakenly triggering the outer card's onClick navigation link
    e.stopPropagation(); 

    if (!isJobOpen) return; // Guard: Do not run if job post status is anything other than open

    setLoadingSave(true);
    try {
      // Hits the single toggle endpoint defined in your Milestone 2 backend
      const response = await api.post(`/api/v1/jobs/${job._id}/save`);
      
      // Read the backend's saved boolean indicator to update state optimistically
      if (response.data && typeof response.data.saved !== 'undefined') {
        setIsSaved(response.data.saved);
      } else {
        // Fallback toggle state if response object doesn't explicitly return a 'saved' flag
        setIsSaved(!isSaved);
      }
    } catch (error) {
      console.error("Error updating saved status:", error);
      alert("Could not update bookmark. Please try again.");
    } finally {
      setLoadingSave(false);
    }
  };

  return (
    <div 
      onClick={() => navigate(`/jobs/${job._id}`)}
      style={{
        border: '1px solid #E0E0E0',
        borderRadius: '8px',
        padding: '1.5rem',
        backgroundColor: '#FFFFFF',
        cursor: 'pointer',
        position: 'relative',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        transition: 'transform 0.2s',
      }}
      className="job-card"
    >
      <div style={{ marginBottom: '1rem' }}>
        <CategoryBadge category={job?.category} />
      </div>

      {/* Main Card Content Layout */}
      <h3 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>{job?.title}</h3>
      <p style={{ margin: '0 0 0.25rem 0', fontWeight: '500', color: '#666' }}>{job?.company}</p>
      
      <div style={{ display: 'flex', gap: '1rem', margin: '0.75rem 0', fontSize: '0.85rem', color: '#888' }}>
        <span>📍 {job?.location}</span>
        <span>💼 {job?.type}</span>
      </div>

      {/* Save / Unsave Bookmark Toggle Feature */}
      <button
        onClick={handleSaveToggle}
        disabled={!isJobOpen || loadingSave}
        style={{
          position: 'absolute',
          top: '1.5rem',
          right: '1.5rem',
          background: 'none',
          border: 'none',
          fontSize: '1.35rem',
          cursor: isJobOpen ? 'pointer' : 'not-allowed',
          opacity: isJobOpen ? 1 : 0.4,
          color: isSaved ? '#FFD700' : '#CCCCCC' // Gold color if saved, grey outline if unsaved
        }}
        title={!isJobOpen ? "This job posting is closed" : isSaved ? "Unsave Job" : "Save Job"}
      >
        {isSaved ? '★' : '☆'}
      </button>
    </div>
  );
};

export default JobCard;