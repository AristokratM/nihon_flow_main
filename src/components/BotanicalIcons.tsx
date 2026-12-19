import React from 'react';

interface IconProps {
  className?: string;
}

/**
 * Minimalist bamboo culm with delicate leaves (Kyoto Matcha accent)
 */
export const BambooSprigIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Segmented bamboo stem */}
    <path
      d="M11 20.5V14.2M11 12.2V6.8M11 5V3.5"
      stroke="#2D7A4E"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    {/* Bamboo nodes */}
    <path
      d="M9.4 13.2H12.6M9.6 5.9H12.4"
      stroke="#2D7A4E"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* Upper right leaf */}
    <path
      d="M12.2 6.8C14.8 4.4 18.2 4.3 20.2 5.4C18.6 7.8 15.6 9 12.2 7.8"
      fill="#5A8F5E"
      fillOpacity="0.22"
      stroke="#5A8F5E"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Mid-lower left leaf */}
    <path
      d="M9.8 12.6C7.3 10.6 4.7 10.7 3.2 11.9C4.7 14 7.2 14.9 9.8 13.6"
      fill="#5A8F5E"
      fillOpacity="0.22"
      stroke="#5A8F5E"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Lower right small sprout */}
    <path
      d="M12.1 15.2C14.3 13.8 16.8 14 18.2 15C16.8 16.6 14.5 17.2 12.1 16.1"
      fill="#2D7A4E"
      fillOpacity="0.18"
      stroke="#2D7A4E"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Minimalist Japanese fude calligraphy brush in warm wood & sumi graphite tones
 */
export const CalligraphyBrushIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Warm wooden handle */}
    <path
      d="M19.6 4.4L11.4 12.6"
      stroke="#8C6D46"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    {/* Subtle bamboo ferrule band */}
    <path
      d="M10.4 11.6L12.4 13.6"
      stroke="#5C6B63"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Sumi-ink tapered brush tip */}
    <path
      d="M10.8 13.2C8.9 13.4 7.4 14.8 6.8 16.6C6.4 17.8 5.6 18.8 4.4 19.6C6.6 19.5 8.8 18.6 10.1 17.1C11.1 16 11.4 14.6 10.8 13.2Z"
      fill="#1F2924"
      fillOpacity="0.88"
      stroke="#1F2924"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Delicate circular SVG progress ring for Daily Goal
 */
export const DailyGoalRing: React.FC<{
  percent: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}> = ({ percent, size = 38, strokeWidth = 3, className = '' }) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;
  const center = size / 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Background track */}
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke="#E2E8E4"
        strokeWidth={strokeWidth}
      />
      {/* Animated Matcha progress arc */}
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke="#2D7A4E"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        transform={`rotate(-90 ${center} ${center})`}
        className="transition-all duration-300 ease-out"
      />
      {/* Crisp center percentage label */}
      <text
        x={center}
        y={center + 3.2}
        textAnchor="middle"
        fontSize="9"
        fontWeight="600"
        fill={clamped >= 100 ? '#2D7A4E' : '#5C6B63'}
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        {clamped}%
      </text>
    </svg>
  );
};

/**
 * Whisper-quiet botanical bamboo leaf silhouette for card corner decoration
 */
export const BambooCornerSilhouette: React.FC<IconProps> = ({
  className = 'w-28 h-24',
}) => (
  <svg
    viewBox="0 0 140 110"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Slender diagonal bamboo stem */}
    <path
      d="M118 -6L94 112"
      stroke="#2D7A4E"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <path
      d="M107 34L115 36M99 72L107 74"
      stroke="#2D7A4E"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Secondary slim stem */}
    <path
      d="M132 14L116 112"
      stroke="#5A8F5E"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    {/* Bamboo leaves */}
    <path
      d="M109 35C92 26 70 28 54 38C72 44 92 44 109 35Z"
      fill="#2D7A4E"
    />
    <path
      d="M104 42C86 44 68 54 58 67C76 64 93 56 104 42Z"
      fill="#5A8F5E"
    />
    <path
      d="M102 72C86 68 70 72 58 82C74 86 90 83 102 72Z"
      fill="#2D7A4E"
    />
    <path
      d="M114 28C123 16 132 10 142 7C137 19 128 26 114 28Z"
      fill="#5A8F5E"
    />
  </svg>
);
