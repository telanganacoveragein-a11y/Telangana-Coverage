export function CharminarSilhouette({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 180 140"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {/* Left Minaret */}
      <rect x="26" y="34" width="12" height="96" rx="1" />
      <rect x="23" y="30" width="18" height="5" rx="1" />
      <rect x="24" y="64" width="16" height="4" rx="1" />
      <path d="M26 30 C26 20, 38 20, 38 30 Z" />
      <rect x="31" y="13" width="2" height="9" />
      {/* Right Minaret */}
      <rect x="142" y="34" width="12" height="96" rx="1" />
      <rect x="139" y="30" width="18" height="5" rx="1" />
      <rect x="140" y="64" width="16" height="4" rx="1" />
      <path d="M142 30 C142 20, 154 20, 154 30 Z" />
      <rect x="147" y="13" width="2" height="9" />
      {/* Center Inner Minarets */}
      <rect x="58" y="46" width="8" height="84" />
      <path d="M58 46 C58 39, 66 39, 66 46 Z" />
      <rect x="114" y="46" width="8" height="84" />
      <path d="M114 46 C114 39, 122 39, 122 46 Z" />
      {/* Upper Gallery & Balustrade */}
      <rect x="38" y="54" width="104" height="12" />
      <rect x="40" y="68" width="100" height="8" />
      {/* Main Base & Central Arch */}
      <path d="M38 78 H142 V130 H112 V102 C112 88, 68 88, 68 102 V130 H38 Z" />
      {/* Plinth */}
      <rect x="16" y="130" width="148" height="8" rx="1" />
    </svg>
  );
}

export function TelanganaRedBadgeMap({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 110"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Telangana map silhouette in News Red */}
      <path
        d="M48 10 L64 8 L76 14 L88 12 L96 22 L102 34 L112 44 L114 58 L106 72 L96 78 L92 92 L78 98 L66 104 L52 96 L38 98 L28 88 L22 74 L14 62 L18 48 L26 38 L30 24 L40 16 Z"
        fill="#D71920"
        fillOpacity="0.14"
        stroke="#D71920"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* TC Microphone Badge */}
      <circle cx="58" cy="56" r="24" fill="#D71920" />
      <circle
        cx="58"
        cy="56"
        r="21"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeOpacity="0.85"
      />
      {/* Microphone capsule */}
      <rect x="53" y="42" width="10" height="15" rx="5" fill="#FFFFFF" />
      {/* Mic stand arc */}
      <path
        d="M49 54 C49 60, 67 60, 67 54"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="58"
        y1="59"
        x2="58"
        y2="65"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="52"
        y1="65"
        x2="64"
        y2="65"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* TC micro label */}
      <text
        x="58"
        y="74"
        textAnchor="middle"
        fill="#FACC15"
        fontSize="7"
        fontWeight="800"
        fontFamily="system-ui, sans-serif"
      >
        TC
      </text>
    </svg>
  );
}

export function TelanganaMapOutline({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 220 200"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M84 18 L112 16 L132 24 L152 22 L168 38 L178 58 L194 74 L198 96 L186 118 L172 130 L166 152 L144 164 L124 178 L102 184 L82 172 L62 176 L46 162 L38 142 L24 122 L28 96 L42 78 L46 56 L62 40 L74 26 Z"
        fill="#1D4ED8"
        fillOpacity="0.16"
        stroke="#0B2545"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M84 18 L112 16 L132 24 L152 22 L168 38 L178 58 L194 74 L198 96 L186 118 L172 130 L166 152 L144 164 L124 178 L102 184 L82 172 L62 176 L46 162 L38 142 L24 122 L28 96 L42 78 L46 56 L62 40 L74 26 Z"
        stroke="#2563EB"
        strokeWidth="1.25"
        strokeDasharray="4 3"
        strokeLinejoin="round"
      />
      <circle cx="96" cy="112" r="6" fill="#D71920" />
      <circle
        cx="96"
        cy="112"
        r="11"
        stroke="#D71920"
        strokeOpacity="0.4"
        strokeWidth="2"
      />
    </svg>
  );
}

export function FooterSkylineSilhouette({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1200 120"
      preserveAspectRatio="none"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {/* Subtle cityscape + Charminar + Kakatiya Arch silhouettes */}
      <path d="M0 120 V85 H45 V65 H75 V85 H110 V52 H135 V40 H150 V52 H172 V85 H220 V70 H255 V85 H300 V60 H335 V85 H390 V74 H430 V85 H480 V45 H495 V30 H503 V45 H525 V62 H555 V45 H563 V30 H571 V45 H590 V85 H645 V68 H690 V85 H740 V58 H780 V85 H830 V66 H875 V85 H920 V48 H945 V28 H954 V48 H985 V85 H1035 V64 H1080 V85 H1130 V56 H1168 V85 H1200 V120 Z" />
    </svg>
  );
}
