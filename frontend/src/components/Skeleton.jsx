import React from 'react';

const PLACEHOLDER_BG = '#e2e8f0';

const VARIANT_STYLES = {
  line: { height: 14, borderRadius: 4 },
  block: { height: 120, borderRadius: 8 },
  card: { height: 180, borderRadius: 12 },
  circle: { width: 48, height: 48, borderRadius: '50%' },
};

/**
 * Placeholder block for loading states (e.g. job cards, profile lines).
 * variant: "line" | "block" | "card" | "circle"
 * width/height override preset dimensions where applicable.
 */
export default function Skeleton({
  variant = 'line',
  width = '100%',
  height,
  className = '',
  style,
}) {
  const preset = VARIANT_STYLES[variant] ?? VARIANT_STYLES.line;

  return (
    <span
      className={className}
      aria-hidden="true"
      style={{
        display: 'block',
        width: preset.width ?? width,
        height: height ?? preset.height,
        borderRadius: preset.borderRadius,
        backgroundColor: PLACEHOLDER_BG,
        ...style,
      }}
    />
  );
}
