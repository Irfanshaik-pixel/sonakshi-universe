import type { ChronicleSectionMotif } from '../../data/royalChronicle';

interface SectionIllustrationProps {
  motif: ChronicleSectionMotif;
  accentHex?: string;
  variant?: 'medallion' | 'plate';
  className?: string;
}

/**
 * Hand-crafted antique Indian manuscript engravings giving each of the eight
 * Chapter 1 sections its own unmistakable decorative identity while preserving
 * the unified burgundy, sepia-ink, and champagne-gold royal chronicle aesthetic.
 */
export function ChronicleSectionIllustration({
  motif,
  accentHex = '#9A743B',
  variant = 'plate',
  className = '',
}: SectionIllustrationProps) {
  if (variant === 'medallion') {
    return (
      <svg
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className={className || 'w-8 h-8'}
      >
        <circle
          cx="24"
          cy="24"
          r="21.5"
          stroke={accentHex}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <circle
          cx="24"
          cy="24"
          r="18"
          stroke={accentHex}
          strokeOpacity="0.22"
          strokeWidth="0.7"
          strokeDasharray="2 2.5"
        />
        {renderMotifGlyph(motif, accentHex)}
      </svg>
    );
  }

  return (
    <div
      className={`relative mx-auto w-full max-w-[260px] flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 260 124" fill="none" className="w-full h-auto">
        {/* Subtle antique Indian cusped arch framing each section engraving */}
        <path
          d="M20 112 V54 C20 34 34 26 52 24 C74 22 96 14 130 6 C164 14 186 22 208 24 C226 26 240 34 240 54 V112"
          stroke={accentHex}
          strokeOpacity="0.48"
          strokeWidth="1.15"
        />
        <path
          d="M27 112 V56 C27 39 39 32 56 30 C77 28 98 20 130 13 C162 20 183 28 204 30 C221 32 233 39 233 56 V112"
          stroke="#9A743B"
          strokeOpacity="0.28"
          strokeWidth="0.8"
          strokeDasharray="3 3"
        />
        <line
          x1="14"
          y1="112"
          x2="246"
          y2="112"
          stroke={accentHex}
          strokeOpacity="0.42"
          strokeWidth="1"
        />
        {/* Crown finial */}
        <path
          d="M130 2 L134 7 L130 12 L126 7 Z"
          fill={accentHex}
          fillOpacity="0.65"
        />
        {/* Side rosette dots */}
        <circle cx="38" cy="112" r="2" fill={accentHex} fillOpacity="0.55" />
        <circle cx="222" cy="112" r="2" fill={accentHex} fillOpacity="0.55" />

        {/* Centered bespoke plate artwork */}
        <g transform="translate(86, 20) scale(1.85)">
          {renderMotifGlyph(motif, accentHex)}
        </g>

        {/* Left & right delicate botanical scroll flourishes */}
        <path
          d="M42 74 C48 64, 58 62, 66 68 C58 72, 52 79, 42 74 Z"
          stroke="#9A743B"
          strokeOpacity="0.45"
          strokeWidth="0.9"
          fill={accentHex}
          fillOpacity="0.1"
        />
        <path
          d="M218 74 C212 64, 202 62, 194 68 C202 72, 208 79, 218 74 Z"
          stroke="#9A743B"
          strokeOpacity="0.45"
          strokeWidth="0.9"
          fill={accentHex}
          fillOpacity="0.1"
        />
      </svg>
    </div>
  );
}

function renderMotifGlyph(motif: ChronicleSectionMotif, accent: string) {
  switch (motif) {
    // I. CR Elections — Delicate golden star & first-glance radiance
    case 'first-glance':
      return (
        <g>
          {/* Radiant golden compass star */}
          <path
            d="M24 7 L26.9 19.2 L39 24 L26.9 28.8 L24 41 L21.1 28.8 L9 24 L21.1 19.2 Z"
            fill={accent}
            fillOpacity="0.18"
            stroke={accent}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M24 13 L25.6 21.4 L34 24 L25.6 26.6 L24 35 L22.4 26.6 L14 24 L22.4 21.4 Z"
            stroke="#6E2133"
            strokeOpacity="0.55"
            strokeWidth="0.85"
          />
          {/* Diagonal fine twinkle rays */}
          <path
            d="M15 15 L19 19 M33 15 L29 19 M15 33 L19 29 M33 33 L29 29"
            stroke={accent}
            strokeOpacity="0.65"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          <circle cx="24" cy="24" r="2.2" fill={accent} />
          <circle cx="34.5" cy="13.5" r="1.2" fill={accent} fillOpacity="0.7" />
          <circle cx="13.5" cy="34.5" r="1.2" fill={accent} fillOpacity="0.7" />
        </g>
      );

    // II. First Conversation — Antique handwritten letter and feather quill
    case 'first-conversation':
      return (
        <g>
          {/* Antique parchment envelope */}
          <rect
            x="9.5"
            y="18.5"
            width="23"
            height="16"
            rx="1.8"
            fill="#F9EFE0"
            fillOpacity="0.6"
            stroke={accent}
            strokeWidth="1.2"
          />
          <path
            d="M10 19.5 L21 27.5 L32 19.5"
            stroke={accent}
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
          {/* Tiny burgundy wax seal on envelope */}
          <circle cx="21" cy="27.2" r="2.6" fill={accent} fillOpacity="0.82" />
          <circle cx="21" cy="27.2" r="1.2" fill="#F2DCBA" fillOpacity="0.8" />
          {/* Ornate calligraphy quill */}
          <path
            d="M26.5 29 C28.5 20.5, 33 12.5, 39.5 9.5 C38 16.5, 34 22.5, 27.5 26.5"
            fill={accent}
            fillOpacity="0.18"
            stroke="#8A673B"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24.2 33.5 L38 11"
            stroke="#5D3D2E"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
          <path
            d="M32 17 L35.5 16.5 M29.5 21.5 L33 21"
            stroke="#8A673B"
            strokeOpacity="0.6"
            strokeWidth="0.8"
          />
        </g>
      );

    // III. The Bunny Gift — Delicate illustrated bunny and silk ribbon
    case 'bunny-gift':
      return (
        <g>
          {/* Long gentle bunny ears */}
          <path
            d="M20.5 20 C18.5 13, 19.2 8.5, 21.4 8.8 C23.2 9, 23.3 14.5, 22.6 19.6"
            fill={accent}
            fillOpacity="0.14"
            stroke={accent}
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            d="M25.5 19.6 C25.6 13.5, 27.2 8.5, 29.4 9.2 C31.2 9.8, 29.8 15.2, 27.5 20.2"
            fill={accent}
            fillOpacity="0.14"
            stroke={accent}
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          {/* Bunny head & seated silhouette */}
          <ellipse
            cx="24"
            cy="23.5"
            rx="6"
            ry="5.2"
            fill="#FBF3E8"
            fillOpacity="0.55"
            stroke={accent}
            strokeWidth="1.2"
          />
          <path
            d="M18.2 27.2 C15.2 29.6, 15 35, 19.2 36.2 H28.8 C33 35, 32.8 29.6, 29.8 27.2"
            fill={accent}
            fillOpacity="0.1"
            stroke={accent}
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          {/* Soft bunny eye & nose */}
          <circle cx="22.1" cy="23.2" r="0.9" fill="#4A252D" />
          <circle cx="25.9" cy="23.2" r="0.9" fill="#4A252D" />
          <path d="M23.2 25.1 L24 25.8 L24.8 25.1" stroke={accent} strokeWidth="0.9" strokeLinecap="round" />
          {/* Tied silk ribbon bow at neck */}
          <path
            d="M24 29.4 C21.2 27.6, 18.8 29, 19.8 31 C20.7 32.4, 22.8 30.8, 24 29.8 C25.2 30.8, 27.3 32.4, 28.2 31 C29.2 29, 26.8 27.6, 24 29.4 Z"
            fill="#9A743B"
            fillOpacity="0.32"
            stroke="#8A673B"
            strokeWidth="0.95"
          />
          <path
            d="M23.2 30.6 L21.4 34.8 M24.8 30.6 L26.6 34.8"
            stroke="#8A673B"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </g>
      );

    // IV. IKEA Industrial Visit — Vintage camera and gilded photograph frame
    case 'ikea-frame':
      return (
        <g>
          {/* Tilted gilded photograph frame behind */}
          <rect
            x="21.5"
            y="10.5"
            width="15.5"
            height="19.5"
            rx="1.5"
            transform="rotate(9 29 20)"
            fill="#F9EFE0"
            fillOpacity="0.55"
            stroke="#9A743B"
            strokeWidth="1.1"
          />
          <rect
            x="23.8"
            y="12.8"
            width="10.8"
            height="12.2"
            transform="rotate(9 29 20)"
            stroke="#9A743B"
            strokeOpacity="0.5"
            strokeWidth="0.8"
          />
          {/* Classic vintage rangefinder camera */}
          <rect
            x="9.5"
            y="20.5"
            width="22"
            height="14.5"
            rx="2.4"
            fill={accent}
            fillOpacity="0.16"
            stroke={accent}
            strokeWidth="1.25"
          />
          <path
            d="M15 20.5 L16.8 17.2 H24.2 L26 20.5"
            stroke={accent}
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <circle cx="20.5" cy="27.8" r="4.6" fill="#FBF4E8" fillOpacity="0.7" stroke={accent} strokeWidth="1.2" />
          <circle cx="20.5" cy="27.8" r="2.2" stroke="#6E2133" strokeOpacity="0.7" strokeWidth="0.95" />
          <circle cx="27.8" cy="23.8" r="1.1" fill="#9A743B" />
        </g>
      );

    // V. Freshers Day — Celebratory floral garland and university crest arch
    case 'freshers-day':
      return (
        <g>
          {/* University ceremonial crest shield */}
          <path
            d="M14 14.5 H34 V24.5 C34 31.2 29.2 35.6 24 38 C18.8 35.6 14 31.2 14 24.5 Z"
            fill={accent}
            fillOpacity="0.12"
            stroke={accent}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Inner open scroll / book emblem */}
          <path
            d="M18.5 22.5 C20.8 21.4, 22.6 21.8, 24 23.2 C25.4 21.8, 27.2 21.4, 29.5 22.5 V29.5 C27.2 28.5, 25.4 28.9, 24 30.2 C22.6 28.9, 20.8 28.5, 18.5 29.5 Z"
            fill="#FAF2E4"
            fillOpacity="0.65"
            stroke="#8A673B"
            strokeWidth="1"
          />
          <line x1="24" y1="23.2" x2="24" y2="30.2" stroke="#8A673B" strokeWidth="0.85" />
          {/* Celebratory peony & laurel crown */}
          <circle cx="24" cy="12" r="2.8" fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="1" />
          <path
            d="M14 14.5 C11.5 13.5, 10.5 11.2, 12.2 10.2 C13.5 11.2, 14.5 12.5, 16 14"
            stroke="#9A743B"
            strokeWidth="0.95"
            strokeLinecap="round"
          />
          <path
            d="M34 14.5 C36.5 13.5, 37.5 11.2, 35.8 10.2 C34.5 11.2, 33.5 12.5, 32 14"
            stroke="#9A743B"
            strokeWidth="0.95"
            strokeLinecap="round"
          />
        </g>
      );

    // VI. ISKCON Temple Visit — Delicate blooming lotus & devotional arch
    case 'iskcon-peace':
      return (
        <g>
          {/* Central sacred lotus petal */}
          <path
            d="M24 11.5 C27.5 16.5, 28.5 23.5, 24 30.5 C19.5 23.5, 20.5 16.5, 24 11.5 Z"
            fill={accent}
            fillOpacity="0.22"
            stroke={accent}
            strokeWidth="1.2"
          />
          {/* Inner side petals */}
          <path
            d="M24 30.5 C17.8 27.6, 15.2 21.8, 16.8 15.8 C20.4 18.4, 22.8 23.8, 24 30.5 Z"
            fill={accent}
            fillOpacity="0.14"
            stroke={accent}
            strokeWidth="1.05"
          />
          <path
            d="M24 30.5 C30.2 27.6, 32.8 21.8, 31.2 15.8 C27.6 18.4, 25.2 23.8, 24 30.5 Z"
            fill={accent}
            fillOpacity="0.14"
            stroke={accent}
            strokeWidth="1.05"
          />
          {/* Outer open lotus petals */}
          <path
            d="M23.5 31 C16.2 31.5, 11.5 28.4, 10.2 23.5 C14.8 23.8, 19.2 26.8, 23.5 31 Z"
            fill="#6E2133"
            fillOpacity="0.1"
            stroke="#8A673B"
            strokeWidth="1"
          />
          <path
            d="M24.5 31 C31.8 31.5, 36.5 28.4, 37.8 23.5 C33.2 23.8, 28.8 26.8, 24.5 31 Z"
            fill="#6E2133"
            fillOpacity="0.1"
            stroke="#8A673B"
            strokeWidth="1"
          />
          {/* Calm water ripples beneath lotus */}
          <path
            d="M12.5 34.5 Q24 36.5 35.5 34.5 M16.5 37.5 Q24 39 31.5 37.5"
            stroke={accent}
            strokeOpacity="0.65"
            strokeWidth="0.95"
            strokeLinecap="round"
          />
        </g>
      );

    // VII. Paradise Movie & Mall of Asia — Vintage cinema ticket and film reel strip
    case 'movie-mall':
      return (
        <g>
          {/* Curved celluloid film strip behind */}
          <path
            d="M10 17.5 C16 12, 30 12, 38 17.5"
            stroke="#9A743B"
            strokeOpacity="0.65"
            strokeWidth="1.15"
            strokeDasharray="3 2"
          />
          {/* Perforated vintage cinema ticket */}
          <path
            d="M10 18.5 H38 V22.5 A2.5 2.5 0 0 0 38 27.5 V31.5 H10 V27.5 A2.5 2.5 0 0 0 10 22.5 Z"
            fill={accent}
            fillOpacity="0.15"
            stroke={accent}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Inner filigree rectangle & stub perforation */}
          <rect
            x="13.5"
            y="21"
            width="21"
            height="8"
            stroke={accent}
            strokeOpacity="0.45"
            strokeWidth="0.8"
          />
          <line
            x1="28.5"
            y1="19.5"
            x2="28.5"
            y2="30.5"
            stroke={accent}
            strokeOpacity="0.65"
            strokeWidth="0.9"
            strokeDasharray="1.5 1.8"
          />
          {/* Tiny star & cinema reel dot */}
          <path
            d="M21 22.6 L21.8 24.4 L23.7 24.6 L22.2 25.8 L22.7 27.6 L21 26.6 L19.3 27.6 L19.8 25.8 L18.3 24.6 L20.2 24.4 Z"
            fill="#9A743B"
            fillOpacity="0.8"
          />
          <path
            d="M13 35.5 H35"
            stroke="#9A743B"
            strokeOpacity="0.5"
            strokeWidth="0.9"
            strokeDasharray="2 3"
          />
        </g>
      );

    // VIII. Dandiya Night Celebrations — Tasteful Indian festive mandala & crossed dandiya sticks
    case 'dandiya-night':
      return (
        <g>
          {/* Delicate festive lotus-mandala halo */}
          <circle
            cx="24"
            cy="24"
            r="12"
            fill={accent}
            fillOpacity="0.09"
            stroke="#9A743B"
            strokeOpacity="0.6"
            strokeWidth="0.95"
            strokeDasharray="2 2"
          />
          <circle
            cx="24"
            cy="24"
            r="6.5"
            stroke={accent}
            strokeOpacity="0.45"
            strokeWidth="0.85"
          />
          {/* Four ornamental mandala petal points */}
          <path
            d="M24 8.5 L25.8 12.2 L24 14 L22.2 12.2 Z M24 39.5 L25.8 35.8 L24 34 L22.2 35.8 Z M8.5 24 L12.2 25.8 L14 24 L12.2 22.2 Z M39.5 24 L35.8 25.8 L34 24 L35.8 22.2 Z"
            fill="#9A743B"
            fillOpacity="0.58"
          />
          {/* Crossed ceremonial dandiya sticks with bandhni wrap accents */}
          <line
            x1="12.5"
            y1="12.5"
            x2="35.5"
            y2="35.5"
            stroke={accent}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <line
            x1="35.5"
            y1="12.5"
            x2="12.5"
            y2="35.5"
            stroke="#8A673B"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Fine festive ribbon tassels at lower tips */}
          <path
            d="M35.5 35.5 L34.2 39 M35.5 35.5 L38.2 38 M12.5 35.5 L13.8 39 M12.5 35.5 L9.8 38"
            stroke={accent}
            strokeOpacity="0.72"
            strokeWidth="0.95"
            strokeLinecap="round"
          />
          <circle cx="24" cy="24" r="2.2" fill="#FAF2E4" stroke={accent} strokeWidth="1" />
        </g>
      );
  }
}
