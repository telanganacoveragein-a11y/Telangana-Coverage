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
        fill="#002B5B"
        fillOpacity="0.08"
        stroke="#002B5B"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M84 18 L112 16 L132 24 L152 22 L168 38 L178 58 L194 74 L198 96 L186 118 L172 130 L166 152 L144 164 L124 178 L102 184 L82 172 L62 176 L46 162 L38 142 L24 122 L28 96 L42 78 L46 56 L62 40 L74 26 Z"
        stroke="#D71920"
        strokeWidth="1.25"
        strokeDasharray="4 3"
        strokeLinejoin="round"
      />
      {/* Hyderabad central pin */}
      <circle cx="96" cy="112" r="6" fill="#D71920" />
      <circle cx="96" cy="112" r="11" stroke="#D71920" strokeOpacity="0.35" strokeWidth="2" />
    </svg>
  );
}
