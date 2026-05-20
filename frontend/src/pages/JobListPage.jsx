import React, { useState, useEffect } from 'react';
import api from '../services/api'; // Our central configured network layer
import JobCard from '../components/JobCard'; // Reusing your beautiful JobCard component

const JobListPage = () => {
  // 1. Core State Management for Data Fetching Lifecycle
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. Filter UI State Form Fields mapped directly to backend query parameters
  const [filters, setFilters] = useState({
    keyword: '',
    location: '',
    type: '',
    status: 'open' // Defaults to open posts as preferred for job seekers
  });

  // Fetch handler targeting the backend query controller
  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      // Build query string dynamically using standard URLSearchParams
      const queryParams = new URLSearchParams();
      if (filters.keyword) queryParams.append('keyword', filters.keyword);
      if (filters.location) queryParams.append('location', filters.location);
      if (filters.type) queryParams.append('type', filters.type);
      if (filters.status) queryParams.append('status', filters.status);

      const response = await api.get(`/api/v1/jobs?${queryParams.toString()}`);
      
      // Handle potential variations in backend return envelopes safely
      if (Array.isArray(response.data)) {
        setJobs(response.data);
      } else if (response.data && Array.isArray(response.data.jobs)) {
        setJobs(response.data.jobs);
      } else {
        setJobs([]);
      }
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setError(err.response?.data?.message || "Failed to fetch jobs. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // Automatically trigger fetch when component mounts or filters change
  useEffect(() => {
    fetchJobs();
  }, [filters.status]); // Instantly filters when switching status toggles

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs(); // Trigger API query manually on form submission
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }} className="job-list-page">
      <h2 style={{ marginBottom: '1.5rem', color: '#333' }}>Browse Available Opportunities</h2>

      {/* Filter UI Form Container */}
      <form 
        onSubmit={handleSearchSubmit} 
        style={{ 
          display: 'flex', 
          gap: '1rem', 
          flexWrap: 'wrap', 
          marginBottom: '2rem',
          padding: '1rem',
          backgroundColor: '#F8F9FA',
          borderRadius: '6px',
          border: '1px solid #E9ECEF'
        }}
      >
        <input
          type="text"
          name="keyword"
          placeholder="Search keywords (e.g. React)..."
          value={filters.keyword}
          onChange={handleInputChange}
          style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #CCC', flex: '1', minWidth: '200px' }}
        />
        <input
          type="text"
          name="location"
          placeholder="Location (e.g. Cairo)..."
          value={filters.location}
          onChange={handleInputChange}
          style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #CCC', flex: '1', minWidth: '150px' }}
        />
        <select
          name="type"
          value={filters.type}
          onChange={handleInputChange}
          style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #CCC', minWidth: '130px' }}
        >
          <option value="">All Job Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Internship">Internship</option>
          <option value="Remote">Remote</option>
        </select>
        <select
          name="status"
          value={filters.status}
          onChange={handleInputChange}
          style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #CCC', minWidth: '110px' }}
        >
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </select>
        <button 
          type="submit" 
          style={{ 
            padding: '0.5rem 1.5rem', 
            borderRadius: '4px', 
            backgroundColor: '#007BFF', 
            color: '#FFF', 
            border: 'none', 
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          Apply Filters
        </button>
      </form>

      {/* --- Handling the 3 Mandated Fetch Outcomes --- */}
      
      {/* Outcome 1: Loading Barrier State */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem' }} className="loading-state">
          <div className="spinner" style={{ fontSize: '1.2rem', fontWeight: '500', color: '#666' }}>
            🔄 Loading jobs from platform network...
          </div>
        </div>
      )}

      {/* Outcome 2: Failure/Error Inline State */}
      {error && !loading && (
        <div style={{ padding: '1rem', backgroundColor: '#F8D7DA', color: '#721C24', borderRadius: '4px', border: '1px solid #F5C6CB' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Outcome 3: Success State - Mapping Grid Array */}
      {!loading && !error && (
        <>
          {jobs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#777' }}>
              No job posts found matching your search parameters.
            </div>
          ) : (
            <div 
              style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
                gap: '1.5rem' 
              }} 
              className="jobs-grid"
            >
              {jobs.map((singleJob) => (
                <JobCard 
                  key={singleJob._id} 
                  job={singleJob} 
                  isInitiallySaved={false} // Default state for full listing queries
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default JobListPage;