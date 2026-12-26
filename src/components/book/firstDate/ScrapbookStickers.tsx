import type { DateStickerKind } from '../../../data/firstDateJourney';

/**
 * Hand-drawn vintage scrapbook destination stickers & ornamental illustrations
 * matching the website's burgundy, dusty rose, blush, warm parchment, and muted brown palette.
 */
export function DestinationStickerSvg({
  kind,
  className = 'w-9 h-9',
}: {
  kind: DateStickerKind;
  className?: string;
}) {
  switch (kind) {
    case 'peony-heart':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <g stroke="#5D1E2E" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            {/* Soft peony petals */}
            <path d="M22 14 C16 11, 11 17, 15 23 C11 27, 15 34, 22 32 C28 35, 34 30, 32 24 C35 18, 30 12, 24 14 Z" fill="#E8A9B4" />
            <path d="M22 17 C18 16, 16 21, 19 24 C17 27, 21 30, 24 28 C28 29, 30 25, 28 22 C30 18, 26 15, 22 17 Z" fill="#D57D8F" />
            <circle cx="23" cy="23" r="3" fill="#F2D29B" />
            {/* Leaves */}
            <path d="M13 30 C9 31, 7 35, 9 38 C13 37, 16 34, 16 31" fill="#7D916D" />
            <path d="M31 29 C35 30, 38 33, 37 36 C33 36, 30 34, 29 31" fill="#7D916D" />
            {/* Tiny floating heart */}
            <path d="M36 13 C36 10.5, 39.5 10.2, 40 12.8 C40.5 10.2, 44 10.5, 44 13 C44 16, 40 18.6, 40 18.6 C40 18.6, 36 16, 36 13 Z" fill="#8C233A" />
          </g>
        </svg>
      );

    case 'key-ticket':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Vintage escape ticket */}
          <path
            d="M8 14 H34 V19 A3 3 0 0 0 34 25 V30 H8 V25 A3 3 0 0 0 8 19 Z"
            fill="#EFE0C2"
            stroke="#6E4427"
            strokeWidth="1.5"
          />
          <line x1="25" y1="15" x2="25" y2="29" stroke="#8C5D3C" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="12" y1="20" x2="21" y2="20" stroke="#7A2337" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="12" y1="24" x2="19" y2="24" stroke="#8C5D3C" strokeWidth="1.2" strokeLinecap="round" />
          {/* Antique brass key */}
          <g transform="translate(20 22) rotate(-24)" stroke="#5A3318" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="7" cy="10" r="4.5" fill="#DFB26A" />
            <circle cx="7" cy="10" r="1.7" fill="#FAF0DE" />
            <path d="M11.5 10 H23 M18.5 10 V14 M22 10 V13" stroke="#C89348" strokeWidth="2.2" />
            <path d="M11.5 10 H23 M18.5 10 V14 M22 10 V13" stroke="#5A3318" strokeWidth="1.2" />
          </g>
        </svg>
      );

    case 'pasta-bowl':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Warm steam curls */}
          <path d="M18 15 C17 12, 19.5 10, 18.5 7.5" stroke="#A66D52" strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
          <path d="M24 13.5 C23 10.5, 25.5 8.5, 24.5 6" stroke="#A66D52" strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
          <path d="M30 15 C29 12, 31.5 10, 30.5 7.5" stroke="#A66D52" strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
          {/* Creamy pasta swirls */}
          <ellipse cx="24" cy="23" rx="13" ry="6" fill="#E8B978" stroke="#6E3B1E" strokeWidth="1.4" />
          <path d="M15 23 C18 19, 22 25, 25 21 C28 18, 31 24, 33 22" stroke="#8C3A2B" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M17 25 C20 22, 24 26, 28 23 C30 22, 31 24, 32 24" stroke="#B65B3A" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          {/* Basil herb leaf */}
          <path d="M22 20 C24 17, 27 18, 26 21 C24 22, 22 21.5, 22 20 Z" fill="#6F8F56" stroke="#3D532D" strokeWidth="1" />
          {/* Ceramic bowl */}
          <path d="M10 23 H38 C37 33, 31 38, 24 38 C17 38, 11 33, 10 23 Z" fill="#FAF0DE" stroke="#6E293B" strokeWidth="1.6" />
          <path d="M13 28 H35" stroke="#B8536B" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="3 2.5" />
          <ellipse cx="24" cy="39" rx="7" ry="1.8" fill="#D4B794" />
        </svg>
      );

    case 'leather-needle':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Handbound leather diary */}
          <rect x="10" y="10" width="22" height="28" rx="3" fill="#7D3B26" stroke="#421B11" strokeWidth="1.5" />
          <rect x="13" y="10" width="3" height="28" fill="#5D2718" />
          <path d="M10 13 H32 M10 35 H32" stroke="#D4A66A" strokeWidth="1" strokeDasharray="2 2" opacity="0.7" />
          {/* Leather wrap strap */}
          <rect x="24" y="21" width="11" height="5.5" rx="2" fill="#9E5238" stroke="#421B11" strokeWidth="1.3" />
          <circle cx="32.5" cy="23.8" r="1.2" fill="#E6C282" />
          {/* Needle & curved linen thread */}
          <path d="M35 11 L42 29" stroke="#6E6560" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="35.6" cy="12.6" r="0.9" fill="#FAF0DE" />
          <path d="M35 11 C31 7, 25 9, 27 14 C29 18, 39 18, 41 25 C43 32, 35 38, 29 39" stroke="#D8A762" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'fish-bubbles':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Soft aqua ripples */}
          <path d="M9 36 Q15 33 21 36 T33 36 T41 36" stroke="#6B93A3" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.75" />
          {/* Little clownfish / reef fish */}
          <path d="M16 25 C19 18, 30 18, 34 25 C30 32, 19 32, 16 25 Z" fill="#DE8352" stroke="#5A2A1B" strokeWidth="1.4" />
          <path d="M16 25 L10 20 V30 Z" fill="#DE8352" stroke="#5A2A1B" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M23 19.8 C22 23, 22 27, 23 30.2" stroke="#FAF0DE" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M28 20.5 C27.2 23.5, 27.2 26.5, 28 29.5" stroke="#FAF0DE" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="30.5" cy="24" r="1.2" fill="#2B1618" />
          {/* Tiny floating bubbles */}
          <circle cx="36" cy="16" r="2.6" fill="#DCECF2" stroke="#5A8598" strokeWidth="1.1" />
          <circle cx="39.5" cy="11" r="1.7" fill="#DCECF2" stroke="#5A8598" strokeWidth="1.1" />
          <circle cx="33.5" cy="12" r="1.2" fill="#DCECF2" stroke="#5A8598" strokeWidth="1" />
        </svg>
      );

    case 'heart-moon':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Warm golden crescent moon */}
          <path
            d="M27 10 C18.5 11.5, 13.5 19.5, 16 28 C18.2 35, 25.5 38.5, 33 36 C26.5 35.5, 22 30.5, 22 23.5 C22 17.5, 24.2 13, 27 10 Z"
            fill="#E8C27B"
            stroke="#6E4420"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Tiny burgundy heart */}
          <path
            d="M27 22.5 C27 19.5, 31 19, 32 22 C33 19, 37 19.5, 37 22.5 C37 26.5, 32 29.5, 32 29.5 C32 29.5, 27 26.5, 27 22.5 Z"
            fill="#8D223B"
            stroke="#4E1020"
            strokeWidth="1.2"
          />
          {/* Tiny hand-drawn stars */}
          <path d="M35 12 L36 14.5 L38.5 15.5 L36 16.5 L35 19 L34 16.5 L31.5 15.5 L34 14.5 Z" fill="#C9924A" />
          <circle cx="13" cy="15" r="1.4" fill="#C9924A" />
        </svg>
      );
  }
}

export function VintagePeonyCornerSvg({ className = 'w-16 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
      {/* Leaves */}
      <path d="M22 62 C10 66, 6 78, 12 86 C22 83, 30 74, 30 64" fill="#7D8E6B" stroke="#445238" strokeWidth="1.4" />
      <path d="M56 26 C64 14, 78 12, 86 18 C80 28, 70 34, 58 34" fill="#7D8E6B" stroke="#445238" strokeWidth="1.4" />
      <path d="M62 56 C74 58, 84 68, 84 78 C72 78, 62 72, 58 62" fill="#6F825D" stroke="#445238" strokeWidth="1.3" />
      {/* Outer peony petals */}
      <path d="M44 20 C30 16, 18 28, 22 42 C14 52, 22 68, 36 68 C46 76, 64 70, 66 56 C76 46, 70 28, 56 26 C54 20, 48 18, 44 20 Z" fill="#E8A9B3" stroke="#6E283A" strokeWidth="1.5" />
      {/* Inner ruffled petals */}
      <path d="M44 29 C34 27, 27 36, 31 45 C27 53, 34 61, 43 59 C51 64, 60 57, 58 48 C63 40, 56 30, 48 31 Z" fill="#D57B8E" stroke="#6E283A" strokeWidth="1.3" />
      <path d="M44 36 C39 36, 36 42, 39 47 C38 51, 43 54, 48 52 C53 52, 55 46, 52 42 C53 38, 48 35, 44 36 Z" fill="#BF5E75" stroke="#5B1B2B" strokeWidth="1.2" />
      {/* Golden stamens */}
      <circle cx="45" cy="45" r="4.2" fill="#EED091" stroke="#8C5D2A" strokeWidth="1.1" />
      <circle cx="43.5" cy="44" r="1" fill="#8C5D2A" />
      <circle cx="46.8" cy="45.6" r="1" fill="#8C5D2A" />
    </svg>
  );
}

export function VintageCameraDoodleSvg({ className = 'w-10 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 44" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="13" width="44" height="26" rx="4.5" fill="#F2E4CA" stroke="#5A282D" strokeWidth="1.6" />
      <path d="M18 13 L21 7 H35 L38 13" fill="#7A2337" stroke="#4D1422" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="6" y="19" width="44" height="14" fill="#6F2335" opacity="0.88" />
      <circle cx="28" cy="26" r="8.5" fill="#EFE0C2" stroke="#4D1422" strokeWidth="1.6" />
      <circle cx="28" cy="26" r="5.2" fill="#2F181E" stroke="#C89B54" strokeWidth="1.2" />
      <circle cx="26.2" cy="24.2" r="1.4" fill="#FAF0DE" opacity="0.85" />
      <rect x="11" y="16" width="5" height="2.2" rx="1" fill="#E2B978" />
    </svg>
  );
}

export function VintagePostageStampSvg({
  dateText = '26 OCT',
  subtitle = 'BLR',
  className = 'w-14 h-16',
}: {
  dateText?: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 64 76" fill="none" className={className} aria-hidden="true">
      <rect
        x="4"
        y="4"
        width="56"
        height="68"
        rx="2"
        fill="#FAF0DC"
        stroke="#8E384B"
        strokeWidth="1.4"
        strokeDasharray="3.5 2.5"
      />
      <rect x="9" y="9" width="46" height="58" fill="#F4E3C5" stroke="#8E384B" strokeWidth="1" />
      <path
        d="M32 23 C32 19.5, 36.5 19, 37.5 22 C38.5 19, 43 19.5, 43 23 C43 27.5, 37.5 31, 37.5 31 C37.5 31, 32 27.5, 32 23 Z"
        transform="translate(-5.5 0)"
        fill="#8A243B"
      />
      <text
        x="32"
        y="46"
        textAnchor="middle"
        fill="#541524"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="1.2"
        fontFamily="serif"
      >
        {dateText}
      </text>
      <line x1="16" y1="51" x2="48" y2="51" stroke="#9A743B" strokeWidth="0.8" />
      <text
        x="32"
        y="61"
        textAnchor="middle"
        fill="#7A5238"
        fontSize="7.5"
        letterSpacing="1.6"
        fontFamily="serif"
      >
        {subtitle}
      </text>
    </svg>
  );
}

export function VintageWaxSealSvg({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M24 4 C31 3.5, 38 7, 42 13 C45 19, 45 28, 41 34 C37 40, 29 44, 22 43.5 C14 43, 7 38, 5 30 C3.5 22, 6 13, 12 8 C15.5 5, 19.5 4.2, 24 4 Z"
        fill="#7E1E34"
        stroke="#4B0E1D"
        strokeWidth="1.4"
      />
      <circle cx="24" cy="24" r="14" fill="#8E243C" stroke="#C99862" strokeWidth="1" strokeOpacity="0.55" />
      <path
        d="M24 19.5 C24 17, 27.2 16.6, 28 18.8 C28.8 16.6, 32 17, 32 19.5 C32 23, 28 26.2, 28 26.2 C28 26.2, 24 23, 24 19.5 Z"
        transform="translate(-4 2)"
        fill="#E9C78F"
        opacity="0.92"
      />
    </svg>
  );
}

export function DelicateButterflySvg({ className = 'w-7 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 28" fill="none" className={className} aria-hidden="true">
      <path d="M18 14 C13 6, 4 6, 5 13 C6 17, 13 17, 18 15 Z" fill="#DDA0AD" stroke="#6E283A" strokeWidth="1.2" />
      <path d="M18 14 C23 6, 32 6, 31 13 C30 17, 23 17, 18 15 Z" fill="#DDA0AD" stroke="#6E283A" strokeWidth="1.2" />
      <path d="M18 15 C13 17, 8 22, 11 24 C14 25, 17 21, 18 17 Z" fill="#C7798D" stroke="#6E283A" strokeWidth="1.1" />
      <path d="M18 15 C23 17, 28 22, 25 24 C22 25, 19 21, 18 17 Z" fill="#C7798D" stroke="#6E283A" strokeWidth="1.1" />
      <line x1="18" y1="10" x2="18" y2="21" stroke="#4D1B26" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M18 10 C17 7, 15.5 6.5, 14.5 6.5 M18 10 C19 7, 20.5 6.5, 21.5 6.5" stroke="#4D1B26" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}
