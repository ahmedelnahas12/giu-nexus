import React from 'react';

const SIZE_STYLES = {
  default: undefined,
  sm: { width: 22, height: 22, margin: '16px 0', borderWidth: 2 },
  inline: { margin: 0 },
};

/**
 * Loading spinner using the global `.spinner` class from index.css.
 * size: "default" (32px, centered margin), "sm" (applicant panel), "inline" (no auto margin).
 */
export default function Spinner({ size = 'default', className = '', label }) {
  const spinner = (
    <div
      className={['spinner', className].filter(Boolean).join(' ')}
      style={SIZE_STYLES[size] ?? SIZE_STYLES.default}
      role="status"
      aria-busy="true"
      aria-label={label || 'Loading'}
    />
  );

  if (!label) return spinner;

  return (
    <div style={{ textAlign: 'center', padding: '1.5rem', color: '#64748b' }}>
      {spinner}
      <p style={{ marginTop: 12, fontSize: 14, fontWeight: 500 }}>{label}</p>
    </div>
  );
}
