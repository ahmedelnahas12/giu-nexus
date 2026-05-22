import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import JobCard from '../components/JobCard';
import Spinner from '../components/Spinner';

const HomePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [trendingJobs, setTrendingJobs] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);

  const [loadingTrending, setLoadingTrending] = useState(true);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [errorTrending, setErrorTrending] = useState(null);
  const [errorRecs, setErrorRecs] = useState(null);

  const hasNoSkills =
    isAuthenticated &&
    user?.role === 'jobSeeker' &&
    (!user.skills || user.skills.length === 0);

  useEffect(() => {
    const fetchTrending = async () => {
      setLoadingTrending(true);
      setErrorTrending(null);
      try {
        const response = await api.get('/jobs');
        if (Array.isArray(response.data)) setTrendingJobs(response.data);
        else if (response.data?.jobs) setTrendingJobs(response.data.jobs);
      } catch (err) {
        setErrorTrending('Could not load trending positions at this time.');
      } finally {
        setLoadingTrending(false);
      }
    };

    const fetchRecommendations = async () => {
      if (!isAuthenticated || user?.role !== 'jobSeeker' || hasNoSkills) return;

      setLoadingRecs(true);
      setErrorRecs(null);
      try {
        const response = await api.get('/jobs/recommended');
        if (Array.isArray(response.data)) setRecommendedJobs(response.data);
        else if (response.data?.jobs) setRecommendedJobs(response.data.jobs);
      } catch (err) {
        setErrorRecs(
          err.response?.data?.message ||
            'Could not load personalized recommendations.'
        );
      } finally {
        setLoadingRecs(false);
      }
    };

    fetchTrending();
    fetchRecommendations();
  }, [isAuthenticated, user, hasNoSkills]);

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }} className="home-page">
      <header style={{ textAlign: 'center', padding: '3rem 1rem', backgroundColor: '#007BFF', color: '#FFF', borderRadius: '12px', marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.5rem', margin: '0 0 1rem 0' }}>Welcome to GIU Nexus</h1>
        <p style={{ fontSize: '1.2rem', margin: '0 0 1.5rem 0', opacity: 0.9 }}>
          AI-Powered Hub for Career Opportunities and Talent Placements
        </p>
        <button
          onClick={() => navigate('/jobs')}
          style={{ padding: '0.75rem 2rem', fontSize: '1rem', fontWeight: 'bold', border: 'none', borderRadius: '6px', backgroundColor: '#FFF', color: '#007BFF', cursor: 'pointer' }}
        >
          Explore All Jobs
        </button>
      </header>

      {isAuthenticated && user?.role === 'jobSeeker' && (
        <section style={{ marginBottom: '3rem' }} className="ai-recommendations-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: '1.5rem' }}>
            <h2 style={{ color: '#2C3E50', borderBottom: '2px solid #EAECEF', paddingBottom: '0.5rem', margin: 0 }}>
              Recommended for You
            </h2>
            <Link to="/jobs/recommended" className="link" style={{ fontSize: 14 }}>
              View all →
            </Link>
          </div>

          {hasNoSkills && (
            <div style={{ padding: '2rem', backgroundColor: '#EBF5FB', border: '1px dashed #2980B9', borderRadius: '8px', textAlign: 'center' }}>
              <p style={{ fontSize: '1.1rem', color: '#2471A3', margin: '0 0 1rem 0' }}>
                Add skills to your profile so we can recommend jobs matched to you.
              </p>
              <Link
                to="/profile#profile-bio"
                style={{ display: 'inline-block', padding: '0.5rem 1.5rem', backgroundColor: '#2980B9', color: '#FFF', borderRadius: '4px', textDecoration: 'none', fontWeight: 'bold' }}
              >
                Extract skills on your profile
              </Link>
            </div>
          )}

          {loadingRecs && !hasNoSkills && (
            <Spinner label="Loading personalized recommendations…" />
          )}

          {errorRecs && !loadingRecs && (
            <div className="alert alert-error">{errorRecs}</div>
          )}

          {!loadingRecs && !errorRecs && !hasNoSkills && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {recommendedJobs.slice(0, 3).map((job) => (
                <div key={job._id} style={{ position: 'relative' }}>
                  <JobCard job={job} isInitiallySaved={false} />
                  {typeof job.score === 'number' && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '12px',
                        right: '12px',
                        fontSize: '0.75rem',
                        backgroundColor: '#E8F8F5',
                        color: '#117A65',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                      }}
                    >
                      Match: {Math.round(job.score <= 1 ? job.score * 100 : job.score)}%
                    </span>
                  )}
                </div>
              ))}
              {recommendedJobs.length === 0 && (
                <p style={{ color: '#7f8c8d' }}>No matching opportunities found yet.</p>
              )}
            </div>
          )}
        </section>
      )}

      <section className="trending-section">
        <h2 style={{ color: '#2C3E50', borderBottom: '2px solid #EAECEF', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>
          Trending Job Opportunities
        </h2>

        {loadingTrending && (
          <Spinner label="Loading trending jobs…" />
        )}

        {errorTrending && <div className="alert alert-error">{errorTrending}</div>}

        {!loadingTrending && !errorTrending && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {trendingJobs.slice(0, 6).map((job) => (
              <JobCard key={job._id} job={job} isInitiallySaved={false} />
            ))}
            {trendingJobs.length === 0 && (
              <p style={{ color: '#7f8c8d' }}>No open listings found on the network.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
