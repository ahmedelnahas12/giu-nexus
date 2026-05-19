import React from 'react';

// Define the unique color mapping configurations for the three backend statuses
const STATUS_STYLES = {
  'pending': {
    backgroundColor: '#FFF3CD', // Soft yellow background
    color: '#856404',           // Dark amber text
    borderColor: '#FFEEBA'
  },
  'shortlisted': {
    backgroundColor: '#D4EDDA', // Soft green background
    color: '#155724',           // Dark green text
    borderColor: '#C3E6CB'
  },
  'rejected': {
    backgroundColor: '#F8D7DA', // Soft red background
    color: '#721C24',           // Dark red text
    borderColor: '#F5C6CB'
  }
};

const ApplicationStatusBadge = ({ status }) => {
  // Normalize the casing string just in case the database varies
  const currentStatus = status?.toLowerCase() || 'pending';
  
  // Use our color configuration setup, fallback to pending if unknown
  const appliedStyle = STATUS_STYLES[currentStatus] || STATUS_STYLES['pending'];

  return (
    <span
      style={{
        display: 'inline-block',
        padding: '0.25rem 0.75rem',
        fontSize: '0.85rem',
        fontWeight: '600',
        borderRadius: '50px', // Creates the rounded capsule chip shape
        border: `1px solid ${appliedStyle.borderColor}`,
        backgroundColor: appliedStyle.backgroundColor,
        color: appliedStyle.color,
        textTransform: 'capitalize', // Capitalizes the first letter cleanly
        textAlign: 'center'
      }}
      className={`status-badge badge-${currentStatus}`}
    >
      {currentStatus}
    </span>
  );
};

export default ApplicationStatusBadge;