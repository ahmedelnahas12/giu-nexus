import React from 'react';

/**
 * Renders one skill as a rounded tag.
 * Styling comes from the global `.chip` class in index.css
 * (same pattern as Profile and applicant skill lists).
 */
export default function SkillChip({ skill, className = '' }) {
  if (!skill) return null;

  const classes = ['chip', className].filter(Boolean).join(' ');

  return <span className={classes}>{skill}</span>;
}
