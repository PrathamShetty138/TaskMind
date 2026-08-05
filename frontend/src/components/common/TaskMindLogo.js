import React from 'react';

/**
 * TaskMind SVG Logo
 * Rounded square with a stylised checkmark + spark motif
 */
const TaskMindLogo = ({ size = 38 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ display: 'block', flexShrink: 0 }}
  >
    {/* ── Background ── */}
    <rect width="40" height="40" rx="11" fill="url(#tm-bg)" />

    {/* ── Subtle top shine ── */}
    <rect x="4" y="2" width="32" height="14" rx="7" fill="white" fillOpacity="0.08" />

    {/* ── Checkmark path ── */}
    <path
      d="M10 21 L17 28 L30 13"
      stroke="white"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* ── Small spark top-right ── */}
    <circle cx="31" cy="10" r="3" fill="#93c5fd" opacity="0.9" />
    <circle cx="31" cy="10" r="1.4" fill="white" />

    {/* ── Tiny dot bottom-left accent ── */}
    <circle cx="10" cy="31" r="1.8" fill="#60a5fa" opacity="0.6" />

    {/* ── Gradient definition ── */}
    <defs>
      <linearGradient id="tm-bg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%"   stopColor="#4f8ef7" />
        <stop offset="100%" stopColor="#1a4fd6" />
      </linearGradient>
    </defs>
  </svg>
);

export default TaskMindLogo;
