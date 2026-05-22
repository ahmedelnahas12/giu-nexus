import React from 'react';

/**
 * Color map for AI-assigned job categories (Milestone 3).
 * Keys are lowercase labels; unknown values fall back to "other".
 */
export const CATEGORY_COLORS = {
  frontend: { bg: '#E2F0D9', text: '#385723' },
  backend: { bg: '#DDEBF7', text: '#1F4E78' },
  'ai/ml': { bg: '#E1D5E7', text: '#6C5B7B' },
  devops: { bg: '#E6F4F1', text: '#008080' },
  'data engineering': { bg: '#FCE4D6', text: '#C65911' },
  other: { bg: '#F2F2F2', text: '#595959' },
};

function normalizeCategoryKey(category) {
  const key = (category || 'other').toLowerCase().trim();
  return Object.prototype.hasOwnProperty.call(CATEGORY_COLORS, key) ? key : 'other';
}

/**
 * Coloured badge for a job's AI category.
 * Matches the inline badge styling used in JobCard today.
 */
export default function CategoryBadge({ category, className = '' }) {
  const categoryKey = normalizeCategoryKey(category);
  const { bg, text } = CATEGORY_COLORS[categoryKey];
  const label = category || 'Other';

  return (
    <span
      className={className}
      style={{
        display: 'inline-block',
        padding: '0.2rem 0.6rem',
        fontSize: '0.75rem',
        fontWeight: 'bold',
        borderRadius: '4px',
        backgroundColor: bg,
        color: text,
        textTransform: 'uppercase',
      }}
    >
      {label}
    </span>
  );
}
