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
  const [displayPercent, setDisplayPercent] = React.useState(0);

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setDisplayPercent(clamped);
    });
    return () => cancelAnimationFrame(frame);
  }, [clamped]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (displayPercent / 100) * circumference;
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
        className="transition-all duration-700 ease-out"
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

/**
 * Large artistic Japanese sumi-e (ink-wash) bamboo composition for the Dashboard right-side backdrop.
 * Uses layered organic ink gradients, traditional bamboo culm segments (fushi), slender branches,
 * and expressive lanceolate leaf clusters with subtle independent breeze sway.
 */
export const SumiEBambooBackdrop: React.FC<IconProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 560 760"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`overflow-visible ${className}`}
    aria-hidden="true"
  >
    <defs>
      {/* Primary sumi-e vertical ink-wash gradient for main bamboo culm */}
      <linearGradient id="sumie-culm-main" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2D7A4E" stopOpacity="0.92" />
        <stop offset="55%" stopColor="#3E6E50" stopOpacity="0.72" />
        <stop offset="100%" stopColor="#3E6E50" stopOpacity="0.18" />
      </linearGradient>

      {/* Secondary distant misty ink-wash gradient */}
      <linearGradient id="sumie-culm-mist" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3E6E50" stopOpacity="0.58" />
        <stop offset="65%" stopColor="#2D7A4E" stopOpacity="0.34" />
        <stop offset="100%" stopColor="#3E6E50" stopOpacity="0.06" />
      </linearGradient>

      {/* Watercolor leaf gradient: rich calligraphic base fading to delicate tip */}
      <linearGradient id="sumie-leaf-deep" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2D7A4E" stopOpacity="0.96" />
        <stop offset="65%" stopColor="#3E6E50" stopOpacity="0.78" />
        <stop offset="100%" stopColor="#3E6E50" stopOpacity="0.35" />
      </linearGradient>

      <linearGradient id="sumie-leaf-wash" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#3E6E50" stopOpacity="0.65" />
        <stop offset="70%" stopColor="#2D7A4E" stopOpacity="0.42" />
        <stop offset="100%" stopColor="#2D7A4E" stopOpacity="0.14" />
      </linearGradient>
    </defs>

    {/* === LAYER 1: Distant misty bamboo stalk & pale watercolor leaves === */}
    <g
      className="animate-gentle-sway-alt"
      style={{ transformOrigin: 'bottom right' }}
      opacity="0.58"
    >
      {/* Distant culm segments */}
      <path
        d="M498 -10 C494 64 491 124 489 178 C496 179 501 178 505 177 C507 122 510 62 514 -10 Z"
        fill="url(#sumie-culm-mist)"
      />
      <path
        d="M489 186 C485 268 480 342 477 412 C484 413 489 412 493 411 C496 340 500 266 504 185 Z"
        fill="url(#sumie-culm-mist)"
      />
      <path
        d="M477 420 C473 508 469 595 466 690 C472 691 477 690 481 689 C484 594 488 506 492 419 Z"
        fill="url(#sumie-culm-mist)"
      />
      {/* Distant nodes */}
      <path
        d="M484 181 Q496 184 509 180"
        stroke="#3E6E50"
        strokeWidth="3.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M472 415 Q484 418 497 414"
        stroke="#3E6E50"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* Distant fine branch & ink-wash leaf cluster */}
      <path
        d="M488 182 Q442 152 388 134"
        stroke="#3E6E50"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M440 154 C408 134 366 132 328 148 C362 156 404 162 440 154 Z"
        fill="url(#sumie-leaf-wash)"
      />
      <path
        d="M416 144 C382 114 342 104 304 114 C338 130 376 144 416 144 Z"
        fill="url(#sumie-leaf-wash)"
      />
      <path
        d="M476 416 Q424 388 378 378"
        stroke="#3E6E50"
        strokeWidth="1.9"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M426 392 C386 382 346 392 316 416 C352 415 394 408 426 392 Z"
        fill="url(#sumie-leaf-wash)"
      />
      <path
        d="M402 384 C368 358 326 356 292 372 C328 382 366 390 402 384 Z"
        fill="url(#sumie-leaf-wash)"
      />
    </g>

    {/* === LAYER 2: Secondary mid-ground arching culm === */}
    <g
      className="animate-gentle-sway"
      style={{ transformOrigin: 'bottom right', animationDelay: '-1.3s' }}
      opacity="0.82"
    >
      {/* Internode segments with subtle natural taper */}
      <path
        d="M424 -8 C421 56 419 108 418 152 C425 153 431 152 435 150 C436 106 439 54 442 -8 Z"
        fill="url(#sumie-culm-main)"
      />
      <path
        d="M417 162 C414 234 412 296 412 356 C419 357 425 356 429 354 C429 294 431 232 434 160 Z"
        fill="url(#sumie-culm-main)"
      />
      <path
        d="M412 366 C411 444 412 522 415 616 C421 617 427 616 431 614 C428 520 427 442 428 364 Z"
        fill="url(#sumie-culm-main)"
      />
      <path
        d="M415 626 C417 678 419 720 422 762 C427 762 432 762 436 762 C433 718 431 676 430 624 Z"
        fill="url(#sumie-culm-mist)"
      />

      {/* Calligraphic bamboo nodes (fushi) */}
      <path d="M412 155 Q426 159 441 153" stroke="#2D7A4E" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M414 160 Q426 163 439 158" stroke="#3E6E50" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      <path d="M406 359 Q420 363 435 357" stroke="#2D7A4E" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M408 364 Q420 367 433 362" stroke="#3E6E50" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
      <path d="M410 619 Q423 623 437 617" stroke="#3E6E50" strokeWidth="3.4" strokeLinecap="round" opacity="0.65" />

      {/* Mid-ground upper-left sweeping twig & sumi-e leaf spray */}
      <path
        d="M417 155 Q358 118 282 96"
        stroke="#2D7A4E"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M352 120 Q314 134 268 154"
        stroke="#3E6E50"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.8"
      />
      {/* Leaf spray (5 classic brush leaves) */}
      <path
        d="M350 120 C306 94 252 88 202 104 C248 118 302 128 350 120 Z"
        fill="url(#sumie-leaf-deep)"
      />
      <path
        d="M332 128 C286 126 238 144 198 176 C246 168 294 152 332 128 Z"
        fill="url(#sumie-leaf-deep)"
      />
      <path
        d="M312 105 C278 72 232 54 186 58 C222 82 266 102 312 105 Z"
        fill="url(#sumie-leaf-wash)"
      />
      <path
        d="M286 144 C244 156 208 184 184 220 C224 202 262 176 286 144 Z"
        fill="url(#sumie-leaf-wash)"
      />
      <path
        d="M376 132 C348 156 322 190 308 228 C340 202 364 168 376 132 Z"
        fill="url(#sumie-leaf-deep)"
        opacity="0.82"
      />

      {/* Mid-ground lower-left delicate spray (frames beside Roadmap) */}
      <path
        d="M412 360 Q356 326 302 308"
        stroke="#2D7A4E"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path
        d="M356 329 C316 314 270 318 232 340 C272 346 318 344 356 329 Z"
        fill="url(#sumie-leaf-deep)"
        opacity="0.85"
      />
      <path
        d="M344 338 C306 346 272 372 248 406 C288 392 322 368 344 338 Z"
        fill="url(#sumie-leaf-wash)"
      />
      <path
        d="M318 314 C284 288 242 278 204 288 C238 304 278 316 318 314 Z"
        fill="url(#sumie-leaf-wash)"
      />
    </g>

    {/* === LAYER 3: Primary foreground sumi-e arching branch & bold calligraphic leaves === */}
    <g
      className="animate-gentle-sway"
      style={{ transformOrigin: 'bottom right' }}
    >
      {/* Foreground bold diagonal bamboo stalk sweeping from top-right */}
      <path
        d="M546 18 C514 82 486 142 462 206 C470 209 477 209 483 207 C507 144 535 84 566 22 Z"
        fill="url(#sumie-culm-main)"
      />
      <path
        d="M458 218 C438 286 424 358 416 438 C424 440 431 439 437 437 C445 358 459 288 479 220 Z"
        fill="url(#sumie-culm-main)"
        opacity="0.82"
      />
      {/* Crisp sumi-e joint */}
      <path
        d="M454 209 Q470 216 488 213"
        stroke="#2D7A4E"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M456 216 Q470 222 486 219"
        stroke="#3E6E50"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.65"
      />

      {/* Graceful upper canopy branch arching left across the top-right sky */}
      <path
        d="M472 208 Q390 156 290 112"
        stroke="#2D7A4E"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M402 166 Q326 186 244 218"
        stroke="#2D7A4E"
        strokeWidth="2.3"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M518 76 Q430 42 332 34"
        stroke="#2D7A4E"
        strokeWidth="2.6"
        strokeLinecap="round"
      />

      {/* Top canopy brushstrokes */}
      <path
        d="M452 54 C404 20 342 8 282 22 C336 42 394 58 452 54 Z"
        fill="url(#sumie-leaf-deep)"
      />
      <path
        d="M414 48 C358 34 298 42 246 70 C302 74 362 68 414 48 Z"
        fill="url(#sumie-leaf-deep)"
      />
      <path
        d="M484 68 C448 82 414 112 392 150 C434 130 468 102 484 68 Z"
        fill="url(#sumie-leaf-deep)"
        opacity="0.88"
      />
      <path
        d="M362 38 C312 10 252 6 196 28 C250 42 308 48 362 38 Z"
        fill="url(#sumie-leaf-wash)"
      />

      {/* Main expressive mid-upper leaf cluster */}
      <path
        d="M406 166 C356 156 298 168 248 200 C302 202 358 190 406 166 Z"
        fill="url(#sumie-leaf-deep)"
      />
      <path
        d="M386 178 C338 194 294 230 264 278 C314 252 358 218 386 178 Z"
        fill="url(#sumie-leaf-deep)"
        opacity="0.9"
      />
      <path
        d="M342 184 C290 190 236 216 194 258 C248 244 302 218 342 184 Z"
        fill="url(#sumie-leaf-wash)"
      />
      <path
        d="M446 194 C412 228 386 274 374 324 C408 286 436 242 446 194 Z"
        fill="url(#sumie-leaf-deep)"
        opacity="0.78"
      />

      {/* Right-edge accent leaves extending off canvas */}
      <path
        d="M482 214 C510 184 538 166 568 158 C548 188 518 208 482 214 Z"
        fill="url(#sumie-leaf-deep)"
      />
      <path
        d="M474 226 C508 220 542 228 570 246 C536 248 502 242 474 226 Z"
        fill="url(#sumie-leaf-wash)"
      />

      {/* Delicate lower-right wispy spray */}
      <path
        d="M432 436 Q476 404 528 388"
        stroke="#3E6E50"
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity="0.65"
      />
      <path
        d="M466 414 C500 390 538 384 570 394 C538 410 502 420 466 414 Z"
        fill="url(#sumie-leaf-wash)"
      />
      <path
        d="M448 430 C482 432 518 446 544 472 C508 466 472 452 448 430 Z"
        fill="url(#sumie-leaf-wash)"
      />
    </g>
  </svg>
);

/**
 * Whisper-quiet counter-balancing sumi-e bamboo sprout for the lower-left open margin on wide screens
 */
export const SumiEBambooLeftAccent: React.FC<IconProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 280 420"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`overflow-visible ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="sumie-left-stalk" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor="#3E6E50" stopOpacity="0.16" />
        <stop offset="50%" stopColor="#2D7A4E" stopOpacity="0.62" />
        <stop offset="100%" stopColor="#2D7A4E" stopOpacity="0.82" />
      </linearGradient>
      <linearGradient id="sumie-left-leaf" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#2D7A4E" stopOpacity="0.82" />
        <stop offset="100%" stopColor="#3E6E50" stopOpacity="0.28" />
      </linearGradient>
    </defs>

    <g
      className="animate-gentle-sway-alt"
      style={{ transformOrigin: 'bottom center' }}
    >
      {/* Slender rising left bamboo culm */}
      <path
        d="M28 424 C34 348 42 276 54 208 C60 209 65 208 69 206 C58 274 50 348 44 424 Z"
        fill="url(#sumie-left-stalk)"
      />
      <path
        d="M55 198 C66 138 78 82 94 28 C99 29 103 28 107 26 C92 80 80 136 70 196 Z"
        fill="url(#sumie-left-stalk)"
      />
      {/* Node */}
      <path
        d="M49 202 Q62 206 75 200"
        stroke="#2D7A4E"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Branches & delicate leaves */}
      <path
        d="M66 202 Q112 164 166 142"
        stroke="#2D7A4E"
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path
        d="M110 168 C148 140 194 132 238 144 C198 160 152 170 110 168 Z"
        fill="url(#sumie-left-leaf)"
      />
      <path
        d="M126 164 C166 162 206 176 238 204 C196 198 156 186 126 164 Z"
        fill="url(#sumie-left-leaf)"
        opacity="0.72"
      />
      <path
        d="M90 184 C118 144 152 114 192 98 C164 134 130 164 90 184 Z"
        fill="url(#sumie-left-leaf)"
        opacity="0.65"
      />
      <path
        d="M84 96 C116 64 156 46 198 44 C164 70 124 88 84 96 Z"
        fill="url(#sumie-left-leaf)"
        opacity="0.68"
      />
      <path
        d="M62 212 C34 194 10 188 -12 194 C14 210 38 218 62 212 Z"
        fill="url(#sumie-left-leaf)"
        opacity="0.6"
      />
    </g>
  </svg>
);

