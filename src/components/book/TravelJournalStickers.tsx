/**
 * Hand-drawn vintage travel-journal sticker illustrations for Chapter VI
 * ("The Night We Took the Long Way — REVA to Sarjapur").
 * Designed in restrained burgundy, muted gold, charcoal, and warm parchment
 * tones to sit strictly in margins and page corners without obstructing content.
 */

export function MotorcycleStickerSvg({ className = 'w-14 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 84 52" fill="none" aria-hidden="true" className={className}>
      {/* Subtle parchment sticker backing */}
      <rect
        x="2"
        y="4"
        width="80"
        height="44"
        rx="10"
        fill="#FBF3E2"
        stroke="#B38948"
        strokeWidth="1"
        strokeDasharray="2.5 2"
        strokeOpacity="0.65"
      />
      {/* Rear & front wheels */}
      <circle cx="22" cy="36" r="7.5" stroke="#2D2430" strokeWidth="1.7" fill="#EFE2CA" />
      <circle cx="22" cy="36" r="2.2" fill="#8E6732" />
      <circle cx="62" cy="36" r="7.5" stroke="#2D2430" strokeWidth="1.7" fill="#EFE2CA" />
      <circle cx="62" cy="36" r="2.2" fill="#8E6732" />
      {/* Chassis, exhaust & burgundy fuel tank */}
      <path
        d="M22 36 L34 28 L52 27 L62 36 M34 28 L42 36 L55 34"
        stroke="#2D2430"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M42 25 C46 22, 53 22, 55 26 L44 27 Z"
        fill="#6E1F32"
        stroke="#2D2430"
        strokeWidth="1.1"
      />
      {/* Handlebar & warm amber headlight */}
      <path d="M55 25 L59 19 L62 20" stroke="#2D2430" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="62.5" cy="24" r="2.3" fill="#D89B48" stroke="#2D2430" strokeWidth="0.9" />
      {/* Rider 1 (front) with helmet */}
      <circle cx="46" cy="14.5" r="4" fill="#6E1F32" stroke="#2D2430" strokeWidth="1.15" />
      <path d="M47.8 13.5 H50" stroke="#F8EBD4" strokeWidth="1.1" strokeLinecap="round" />
      <path
        d="M45 19 L49 23 L56 21 M45 19 L41 26 L46 31"
        stroke="#2D2430"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Rider 2 (pillion) with helmet */}
      <circle cx="34.5" cy="15.5" r="3.8" fill="#3B3142" stroke="#2D2430" strokeWidth="1.15" />
      <path d="M36.3 14.6 H38.3" stroke="#E4C488" strokeWidth="1.05" strokeLinecap="round" />
      <path
        d="M34 19.5 L38 23.5 L42 23 M34 19.5 L31 26.5 L36 31"
        stroke="#2D2430"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LocationPinStickerSvg({
  label,
  tone = 'gold',
  className = '',
}: {
  label: 'REVA' | 'SARJAPUR';
  tone?: 'gold' | 'burgundy';
  className?: string;
}) {
  const accent = tone === 'burgundy' ? '#6E1F32' : '#9B7034';
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center gap-1 text-[9px] tracking-[0.2em] uppercase font-medium ${className}`}
      style={{ color: accent }}
    >
      <svg width="13" height="15" viewBox="0 0 14 17" fill="none">
        <path
          d="M7 1.2 C3.8 1.2, 1.5 3.6, 1.5 6.7 C1.5 10.6, 7 15.6, 7 15.6 C7 15.6, 12.5 10.6, 12.5 6.7 C12.5 3.6, 10.2 1.2, 7 1.2 Z"
          fill={accent}
          fillOpacity="0.14"
          stroke={accent}
          strokeWidth="1.25"
        />
        <circle cx="7" cy="6.6" r="1.9" fill={accent} />
      </svg>
      <span>{label}</span>
    </span>
  );
}

export function RainCloudStickerSvg({ className = 'w-11 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 54 42" fill="none" aria-hidden="true" className={className}>
      <path
        d="M15 24 H39 C43.2 24, 46 21, 46 17.4 C46 14.1, 43.5 11.4, 40.2 11.1 C39.1 6.8, 35.1 4, 30.4 4 C25.4 4, 21.4 7.3, 20.5 11.8 C19.8 11.5, 19 11.4, 18.2 11.4 C13.7 11.4, 10 14.8, 10 18.8 C10 21.8, 12.2 24, 15 24 Z"
        fill="#3A3446"
        fillOpacity="0.12"
        stroke="#4A4154"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M18 28.5 L15.5 35.5 M26.5 29.5 L24 37.5 M35.5 28.5 L33 35.5"
        stroke="#8C6736"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeOpacity="0.78"
      />
      <circle cx="15" cy="37.8" r="1" fill="#8C6736" fillOpacity="0.7" />
      <circle cx="32.5" cy="37.8" r="1" fill="#8C6736" fillOpacity="0.7" />
    </svg>
  );
}

export function RainDropletsStickerSvg({ className = 'w-8 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 30" fill="none" aria-hidden="true" className={className}>
      <path
        d="M10 4 C10 4, 6.5 9.2, 6.5 11.5 C6.5 13.4, 8.1 15, 10 15 C11.9 15, 13.5 13.4, 13.5 11.5 C13.5 9.2, 10 4, 10 4 Z"
        fill="#4A4154"
        fillOpacity="0.14"
        stroke="#4A4154"
        strokeWidth="1.15"
      />
      <path
        d="M23 9 C23 9, 20.2 13.4, 20.2 15.2 C20.2 16.8, 21.5 18, 23 18 C24.5 18, 25.8 16.8, 25.8 15.2 C25.8 13.4, 23 9, 23 9 Z"
        fill="#9B7034"
        fillOpacity="0.18"
        stroke="#9B7034"
        strokeWidth="1.15"
      />
      <path
        d="M15 17.5 C15 17.5, 12.8 21, 12.8 22.4 C12.8 23.6, 13.8 24.6, 15 24.6 C16.2 24.6, 17.2 23.6, 17.2 22.4 C17.2 21, 15 17.5, 15 17.5 Z"
        fill="#6E1F32"
        fillOpacity="0.15"
        stroke="#6E1F32"
        strokeWidth="1.1"
      />
    </svg>
  );
}

export function HelmetStickerSvg({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
      <path
        d="M7 21 C7 13, 12.2 7.5, 19.2 7.5 C25.6 7.5, 29.8 12.2, 29.8 18.8 C29.8 22.6, 28.4 25.4, 25.8 26.8 L12.2 26.8 C9 26.8, 7 24.4, 7 21 Z"
        fill="#6E1F32"
        fillOpacity="0.12"
        stroke="#5E1D2D"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {/* Visor */}
      <path
        d="M18.5 14.2 H28.8 C29.3 15.8, 29.3 18.4, 28.2 20.1 H19.2 C17.8 20.1, 17.2 18.7, 17.4 17.1 L18.5 14.2 Z"
        fill="#2E2634"
        fillOpacity="0.72"
      />
      {/* Gold racing stripe */}
      <path
        d="M10.5 14 C13 10.5, 16.5 9.2, 20.5 9.2"
        stroke="#B38948"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WindingRoadStickerSvg({ className = 'w-20 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 110 34" fill="none" aria-hidden="true" className={className}>
      <path
        d="M6 26 C26 26, 30 9, 54 11 C76 13, 82 25, 104 16"
        stroke="#4B3E4D"
        strokeWidth="5.5"
        strokeOpacity="0.14"
        strokeLinecap="round"
      />
      <path
        d="M6 26 C26 26, 30 9, 54 11 C76 13, 82 25, 104 16"
        stroke="#9B7034"
        strokeWidth="1.35"
        strokeDasharray="3.5 3"
        strokeLinecap="round"
      />
      <circle cx="6" cy="26" r="2.4" fill="#9B7034" />
      <circle cx="104" cy="16" r="2.4" fill="#6E1F32" />
    </svg>
  );
}

export function GoldRouteArrowSvg({ className = 'w-14 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 22" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4 14 Q34 4 64 12"
        stroke="#A4793B"
        strokeWidth="1.25"
        strokeDasharray="3 2.5"
        strokeLinecap="round"
      />
      <path
        d="M59 8.2 L65.5 12.2 L59.4 16"
        stroke="#A4793B"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function JourneyCompletedStampSvg({
  className = 'w-24 h-24',
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-label="Journey Completed — REVA to Sarjapur — Approx 45 km"
      className={className}
    >
      {/* Outer scalloped/vintage ink stamp ring */}
      <circle
        cx="60"
        cy="60"
        r="54"
        stroke="#6E1F32"
        strokeWidth="1.8"
        strokeOpacity="0.72"
      />
      <circle
        cx="60"
        cy="60"
        r="48.5"
        stroke="#A3783A"
        strokeWidth="1"
        strokeDasharray="3 2.5"
        strokeOpacity="0.82"
      />
      <circle
        cx="60"
        cy="60"
        r="34"
        stroke="#6E1F32"
        strokeWidth="0.9"
        strokeOpacity="0.45"
      />
      {/* Top & bottom circular stamp captions */}
      <defs>
        <path id="stampTopArc" d="M 19,60 A 41,41 0 1,1 101,60" />
        <path id="stampBottomArc" d="M 101,62 A 41,41 0 1,1 19,62" />
      </defs>
      <text
        fill="#6E1F32"
        fillOpacity="0.88"
        fontSize={compact ? '8.5' : '8.2'}
        fontWeight="600"
        letterSpacing="2.3"
      >
        <textPath href="#stampTopArc" startOffset="50%" textAnchor="middle">
          JOURNEY COMPLETED
        </textPath>
      </text>
      <text
        fill="#8A612E"
        fillOpacity="0.92"
        fontSize="7.4"
        fontWeight="600"
        letterSpacing="1.8"
      >
        <textPath href="#stampBottomArc" startOffset="50%" textAnchor="middle">
          APPROX. 45 KM · RETURN
        </textPath>
      </text>

      {/* Center stamp emblem */}
      <text
        x="60"
        y="53"
        textAnchor="middle"
        fill="#4F1523"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="1.5"
      >
        REVA
      </text>
      <path
        d="M42 60 H78"
        stroke="#A3783A"
        strokeWidth="1.1"
        strokeDasharray="2 2"
      />
      <circle cx="60" cy="60" r="2.1" fill="#6E1F32" />
      <text
        x="60"
        y="71.5"
        textAnchor="middle"
        fill="#4F1523"
        fontSize="8"
        fontWeight="700"
        letterSpacing="1.3"
      >
        SARJAPUR
      </text>
    </svg>
  );
}
