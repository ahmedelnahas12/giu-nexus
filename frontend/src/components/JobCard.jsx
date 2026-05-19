import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api'; // Using our newly configured services/api instance

// 1. Strict AI Category Color Mapping defined in the project description guidelines
const CATEGORY_COLORS = {
  'frontend': { bg: '#E2F0D9', text: '#385723' },         // Green
  'backend': { bg: '#DDEBF7', text: '#1F4E78' },          // Blue
  'ai/ml': { bg: '#E1D5E7', text: '#6C5B7B' },            // Purple
  'devops': { bg: '#E6F4F1', text: '#008080' },           // Teal
  'data engineering': { bg: '#FCE4D6', text: '#C65911' }, // Orange
  'other': { bg: '#F2F2F2', text: '#595959' }             // Grey
};

const JobCard = ({ job, isInitiallySaved }) => {
  const navigate = useNavigate();
  
  // Track if this job seeker has bookmarked this job post locally
  const [isSaved, setIsSaved] = useState(isInitiallySaved || false);
  const [loadingSave, setLoadingSave] = useState(false);

  // Safely parse background tags
  const categoryKey = job?.category?.toLowerCase() || 'other';
  const categoryStyle = CATEGORY_COLORS[categoryKey] || CATEGORY_COLORS['other'];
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
      {/* AI Category Badge Requirement with matching color map values */}
      <span
        style={{
          display: 'inline-block',
          padding: '0.2rem 0.6rem',
          fontSize: '0.75rem',
          fontWeight: 'bold',
          borderRadius: '4px',
          backgroundColor: categoryStyle.bg,
          color: categoryStyle.text,
          marginBottom: '1rem',
          textTransform: 'uppercase'
        }}
      >
        {job?.category || 'Other'}
      </span>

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