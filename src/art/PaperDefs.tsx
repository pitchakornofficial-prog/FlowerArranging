export interface PaperDefsProps {
  exportSafe?: boolean;
}

export function PaperDefs({ exportSafe = false }: PaperDefsProps) {
  return (
    <defs>
      {/* Cardstock drop-shadow filters (using feDropShadow for crisp screen & canvas export) */}
      <filter id="shadow-petal" x="-28%" y="-28%" width="156%" height="156%">
        <feDropShadow
          dx="0"
          dy="3"
          stdDeviation="2.4"
          floodColor="#3A332C"
          floodOpacity="0.14"
        />
      </filter>

      <filter id="shadow-stem" x="-35%" y="-15%" width="170%" height="130%">
        <feDropShadow
          dx="1"
          dy="2"
          stdDeviation="1.6"
          floodColor="#3A332C"
          floodOpacity="0.12"
        />
      </filter>

      <filter id="shadow-wrap" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow
          dx="0"
          dy="5"
          stdDeviation="4"
          floodColor="#3A332C"
          floodOpacity="0.15"
        />
      </filter>

      {/* Subtle tactile 250gsm paper grain (skipped during Canvas export to avoid renderer artifacts) */}
      {!exportSafe && (
        <filter id="paper-grain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.72"
            numOctaves="2"
            seed="11"
            result="noise"
          />
          <feColorMatrix
            type="matrix"
            in="noise"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.045 0"
            result="softNoise"
          />
          <feComposite
            operator="in"
            in="softNoise"
            in2="SourceAlpha"
            result="clippedNoise"
          />
          <feComposite
            operator="over"
            in="clippedNoise"
            in2="SourceGraphic"
          />
        </filter>
      )}

      {/* Deckled handmade Mulberry / Saa paper clipPath */}
      <clipPath id="saa-deckled-back">
        <path
          d="M 118,285 Q 130,272 146,278 T 178,274 T 212,268 T 248,271 T 282,264 T 318,266 T 354,272 T 390,268 T 426,275 T 458,280 T 484,296 L 478,340 Q 470,382 456,422 L 395,556 L 376,684 Q 354,694 330,689 T 292,693 T 254,688 T 226,684 L 204,558 L 138,412 Q 124,358 118,285 Z"
        />
      </clipPath>

      {/* Kraft paper speckles & cellulose flecks */}
      <pattern
        id="wrap-kraft-flecks"
        width="48"
        height="48"
        patternUnits="userSpaceOnUse"
      >
        <circle cx="8" cy="11" r="0.9" fill="#9E794E" fillOpacity="0.28" />
        <circle cx="22" cy="7" r="0.7" fill="#E6CCA9" fillOpacity="0.45" />
        <circle cx="38" cy="15" r="1.1" fill="#8C6840" fillOpacity="0.22" />
        <circle cx="14" cy="29" r="0.8" fill="#8C6840" fillOpacity="0.24" />
        <circle cx="31" cy="26" r="0.65" fill="#EAD5B7" fillOpacity="0.45" />
        <circle cx="43" cy="36" r="0.95" fill="#9E794E" fillOpacity="0.26" />
        <circle cx="6" cy="41" r="0.7" fill="#E6CCA9" fillOpacity="0.4" />
        <circle cx="25" cy="43" r="0.85" fill="#7D5C38" fillOpacity="0.2" />
        <path
          d="M 16,18 L 20,20 M 34,39 L 38,37 M 9,33 L 11,36"
          stroke="#8C6840"
          strokeWidth="0.7"
          strokeLinecap="round"
          strokeOpacity="0.22"
        />
      </pattern>

      {/* Saa paper fine silk fiber pattern */}
      <pattern
        id="wrap-saa-fibers"
        width="64"
        height="64"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M 6,14 Q 14,9 21,15 M 35,8 Q 43,16 52,12 M 12,38 Q 22,44 30,36 M 41,45 Q 50,39 58,48 M 20,56 Q 27,50 33,57"
          fill="none"
          stroke="#FFFDF9"
          strokeWidth="1.05"
          strokeLinecap="round"
          strokeOpacity="0.55"
        />
        <path
          d="M 26,22 Q 33,27 40,21 M 4,52 Q 11,47 16,53 M 47,26 Q 55,31 60,24"
          fill="none"
          stroke="#CFC4B2"
          strokeWidth="0.85"
          strokeLinecap="round"
          strokeOpacity="0.4"
        />
      </pattern>

      {/* Washi tape patterns */}
      <pattern
        id="washi-gingham_rose"
        width="16"
        height="16"
        patternUnits="userSpaceOnUse"
      >
        <rect width="16" height="16" fill="#F8EAE9" />
        <rect width="16" height="8" fill="#DF9B9C" fillOpacity="0.34" />
        <rect width="8" height="16" fill="#DF9B9C" fillOpacity="0.34" />
        <rect width="8" height="8" fill="#C97C7E" fillOpacity="0.2" />
      </pattern>

      <pattern
        id="washi-dots_sage"
        width="18"
        height="18"
        patternUnits="userSpaceOnUse"
      >
        <rect width="18" height="18" fill="#EEF4EC" />
        <circle cx="4.5" cy="4.5" r="2.2" fill="#8DAF8E" fillOpacity="0.72" />
        <circle cx="13.5" cy="13.5" r="2.2" fill="#8DAF8E" fillOpacity="0.72" />
        <circle cx="13.5" cy="4.5" r="1.1" fill="#B5CEB5" fillOpacity="0.65" />
        <circle cx="4.5" cy="13.5" r="1.1" fill="#B5CEB5" fillOpacity="0.65" />
      </pattern>

      <pattern
        id="washi-stripe_butter"
        width="14"
        height="14"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(28)"
      >
        <rect width="14" height="14" fill="#FAF2D7" />
        <rect width="5.5" height="14" fill="#E2BA65" fillOpacity="0.62" />
        <rect x="8.5" width="1.8" height="14" fill="#EDD18C" fillOpacity="0.75" />
      </pattern>

      <pattern
        id="washi-kraft_plain"
        width="24"
        height="24"
        patternUnits="userSpaceOnUse"
      >
        <rect width="24" height="24" fill="#D8B991" />
        <circle cx="5" cy="6" r="0.8" fill="#9E794E" fillOpacity="0.3" />
        <circle cx="18" cy="10" r="0.65" fill="#EFE0C9" fillOpacity="0.45" />
        <circle cx="11" cy="19" r="0.9" fill="#8C6840" fillOpacity="0.24" />
        <path
          d="M 3,15 L 8,16 M 15,20 L 20,18"
          stroke="#B38D60"
          strokeWidth="0.75"
          strokeLinecap="round"
          strokeOpacity="0.35"
        />
      </pattern>

      <pattern
        id="washi-lavender_grid"
        width="14"
        height="14"
        patternUnits="userSpaceOnUse"
      >
        <rect width="14" height="14" fill="#F2EEF8" />
        <path
          d="M 14,0 L 0,0 0,14"
          fill="none"
          stroke="#A996CB"
          strokeWidth="1.0"
          strokeOpacity="0.58"
        />
      </pattern>
    </defs>
  );
}
