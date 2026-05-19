import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';// Context management for auth state [cite: 141]
import api from '../services/api'; // Global configured axios network layer [cite: 160]
import JobCard from '../components/JobCard'; // Reusable compact card view [cite: 152, 207]

const HomePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  // Core component local data states
  const [trendingJobs, setTrendingJobs] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  
  // Managing the 3 required fetch lifecycle outcomes [cite: 212, 213]
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [errorTrending, setErrorTrending] = useState(null);
  const [errorRecs, setErrorRecs] = useState(null);

  // Check if user has an empty skills array to trigger the explicit empty state [cite: 205]
  const hasNoSkills = isAuthenticated && user?.role === 'jobSeeker' && (!user.skills || user.skills.length === 0);

  useEffect(() => {
    // Outcome 1: Fetch public trending jobs from standard endpoint [cite: 187]
    const fetchTrending = async () => {
      setLoadingTrending(true);
      setErrorTrending(null);
      try {
        const response = await api.get('/jobs');
        // Standardizing response array mapping defensively
        if (Array.isArray(response.data)) setTrendingJobs(response.data);
        else if (response.data?.jobs) setTrendingJobs(response.data.jobs);
      } catch (err) {
        setErrorTrending("Could not load trending positions at this time.");
      } finally {
        setLoadingTrending(false);
      }
    };

    // Outcome 2: Fetch personalized AI vector recommendations based on cosine similarity [cite: 187, 202, 203]
    const fetchRecommendations = async () => {
      if (!isAuthenticated || user?.role !== 'jobSeeker' || hasNoSkills) return;
      
      setLoadingRecs(true);
      setErrorRecs(null);
      try {
        const response = await api.get('/jobs/recommendations');
        if (Array.isArray(response.data)) setRecommendedJobs(response.data);
        else if (response.data?.jobs) setRecommendedJobs(response.data.jobs);
      } catch (err) {
        setErrorRecs("Could not process your AI match configurations.");
      } finally {
        setLoadingRecs(false);
      }
    };

    fetchTrending();
    fetchRecommendations();
  }, [isAuthenticated, user, hasNoSkills]);

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }} className="home-page">
      {/* Landing Header View */}
      <header style={{ textAlign: 'center', padding: '3rem 1rem', backgroundColor: '#007BFF', color: '#FFF', borderRadius: '12px', marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.5rem', margin: '0 0 1rem 0' }}>Welcome to GIU Nexus</h1>
        <p style={{ fontSize: '1.2rem', margin: '0 0 1.5rem 0', opacity: 0.9 }}>AI-Powered Hub for Career Opportunities and Talent Placements [cite: 138]</p>
        <button 
          onClick={() => navigate('/jobs')} 
          style={{ padding: '0.75rem 2rem', fontSize: '1rem', fontWeight: 'bold', border: 'none', borderRadius: '6px', backgroundColor: '#FFF', color: '#007BFF', cursor: 'pointer' }}
        >
          Explore All Jobs
        </button>
      </header>

      {/* SECTION 1: AI GATED RECOMMENDATIONS (Only visible to logged-in job seekers) [cite: 187, 202] */}
      {isAuthenticated && user?.role === 'jobSeeker' && (
        <section style={{ marginBottom: '3rem' }} className="ai-recommendations-section">
          <h2 style={{ color: '#2C3E50', borderBottom: '2px solid #EAECEF', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>
            🤖 Personalized Matches For You
          </h2>

          {/* Condition A: No skills extracted yet error boundary [cite: 205] */}
          {hasNoSkills && (
            <div style={{ padding: '2rem', backgroundColor: '#EBF5FB', border: '1px dashed #2980B9', borderRadius: '8px', textAlign: 'center' }}>
              <p style={{ fontSize: '1.1rem', color: '#2471A3', margin: '0 0 1rem 0' }}>
                Your AI recommendation profile is uncalculated because you haven't extracted your skills yet! [cite: 205]
              </p>
              <Link to="/profile" style={{ display: 'inline-block', padding: '0.5rem 1.5rem', backgroundColor: '#2980B9', color: '#FFF', borderRadius: '4px', textDecoration: 'none', fontWeight: 'bold' }}>
                Go to Profile to Parse Skills [cite: 205]
              </Link>
            </div>
          )}

          {/* Condition B: Active network loading spinner [cite: 204, 213] */}
          {loadingRecs && !hasNoSkills && (
            <div style={{ textAlign: 'center', padding: '1.5rem', color: '#666' }}>
              🔄 Running cosine vector alignment matrices... [cite: 204]
            </div>
          )}

          {/* Condition C: Error message inline render [cite: 213] */}
          {errorRecs && <div style={{ color: '#C0392B', padding: '1rem' }}>⚠️ {errorRecs}</div>}

          {/* Condition D: Successful grid generation [cite: 213] */}
          {!loadingRecs && !errorRecs && !hasNoSkills && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {recommendedJobs.slice(0, 3).map((job) => (
                <div key={job._id} style={{ position: 'relative' }}>
                  <JobCard job={job} isInitiallySaved={false} />
                  {/* Optional indicator surfacing similarity ranking matching scores [cite: 203] */}
                  {job.score && (
                    <span style={{ position: 'absolute', bottom: '12px', right: '12px', fontSize: '0.75rem', backgroundColor: '#E8F8F5', color: '#117A65', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                      Match: {Math.round(job.score * 100)}%
                    </span>
                  )}
                </div>
              ))}
              {recommendedJobs.length === 0 && <p style={{ color: '#7f8c8d' }}>No matching opportunities found for your skill vectors.</p>}
            </div>
          )}
        </section>
      )}

      {/* SECTION 2: TRENDING LISTINGS (Public Feed) [cite: 187] */}
      <section className="trending-section">
        <h2 style={{ color: '#2C3E50', borderBottom: '2px solid #EAECEF', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>
          🔥 Trending Job Opportunities
        </h2>

        {loadingTrending && (
          <div style={{ textAlign: 'center', padding: '1.5rem', color: '#666' }}>🔄 Fetching platform indices... [cite: 204]</div>
        )}

        {errorTrending && <div style={{ color: '#C0392B', padding: '1rem' }}>⚠️ {errorTrending}</div>}

        {!loadingTrending && !errorTrending && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {trendingJobs.slice(0, 6).map((job) => (
              <JobCard key={job._id} job={job} isInitiallySaved={false} />
            ))}
            {trendingJobs.length === 0 && <p style={{ color: '#7f8c8d' }}>No open listings found on the network.</p>}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;