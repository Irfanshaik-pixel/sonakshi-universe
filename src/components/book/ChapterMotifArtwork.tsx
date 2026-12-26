import type { BeginningsChapterId } from '../../data/beginningsBook';

/**
 * Original central gold-foil cover crest combining a blooming peony,
 * delicate symmetrical botanical vines, and a four-star constellation arc.
 */
export function CoverPeonyConstellationCrest({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 156"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="foilCrestGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8E7BF" />
          <stop offset="45%" stopColor="#D9B166" />
          <stop offset="80%" stopColor="#B8893D" />
          <stop offset="100%" stopColor="#F2DA9E" />
        </linearGradient>
      </defs>

      {/* Delicate celestial constellation arc above the peony */}
      <path
        d="M44 42 Q110 10 176 42"
        stroke="url(#foilCrestGold)"
        strokeWidth="0.9"
        strokeOpacity="0.65"
        strokeDasharray="2.5 4"
      />
      {/* Four tiny constellation stars linked along the upper arc */}
      {[
        { cx: 52, cy: 38, r: 2.3 },
        { cx: 88, cy: 23, r: 2.8 },
        { cx: 110, cy: 16, r: 4.5 },
        { cx: 132, cy: 23, r: 2.8 },
        { cx: 168, cy: 38, r: 2.3 },
      ].map((star, idx) =>
        idx === 2 ? (
          <path
            key={idx}
            d="M110 8 L112 14 L118 16 L112 18 L110 24 L108 18 L102 16 L108 14 Z"
            fill="url(#foilCrestGold)"
          />
        ) : (
          <circle key={idx} cx={star.cx} cy={star.cy} r={star.r} fill="url(#foilCrestGold)" />
        )
      )}

      {/* Symmetrical botanical vine scrolls flanking the medallion */}
      <path
        d="M96 92 C72 94, 54 114, 28 106 C18 103, 14 94, 22 86 C29 79, 41 84, 42 93"
        stroke="url(#foilCrestGold)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M124 92 C148 94, 166 114, 192 106 C202 103, 206 94, 198 86 C191 79, 179 84, 178 93"
        stroke="url(#foilCrestGold)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Delicate vine leaves left & right */}
      <path
        d="M66 101 C56 90, 44 89, 38 96 C48 102, 57 104, 66 101 Z"
        stroke="url(#foilCrestGold)"
        strokeWidth="1.1"
        fill="url(#foilCrestGold)"
        fillOpacity="0.16"
      />
      <path
        d="M154 101 C164 90, 176 89, 182 96 C172 102, 163 104, 154 101 Z"
        stroke="url(#foilCrestGold)"
        strokeWidth="1.1"
        fill="url(#foilCrestGold)"
        fillOpacity="0.16"
      />
      <path
        d="M78 108 C70 120, 56 124, 46 119 C56 111, 66 108, 78 108 Z"
        stroke="url(#foilCrestGold)"
        strokeWidth="1"
        fill="url(#foilCrestGold)"
        fillOpacity="0.14"
      />
      <path
        d="M142 108 C150 120, 164 124, 174 119 C164 111, 154 108, 142 108 Z"
        stroke="url(#foilCrestGold)"
        strokeWidth="1"
        fill="url(#foilCrestGold)"
        fillOpacity="0.14"
      />

      {/* Fine oval filigree medallion ring around central peony */}
      <circle
        cx="110"
        cy="86"
        r="38"
        stroke="url(#foilCrestGold)"
        strokeWidth="1.2"
        strokeOpacity="0.82"
      />
      <circle
        cx="110"
        cy="86"
        r="33.5"
        stroke="url(#foilCrestGold)"
        strokeWidth="0.65"
        strokeOpacity="0.55"
        strokeDasharray="2 3"
      />

      {/* Engraved Gold-Foil Blooming Peony at Center */}
      <g transform="translate(110 86)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <path
            key={`outer-${deg}`}
            d="M0 -4 C-9 -12, -11 -25, 0 -29 C11 -25, 9 -12, 0 -4 Z"
            transform={`rotate(${deg})`}
            stroke="url(#foilCrestGold)"
            strokeWidth="1.15"
            fill="url(#foilCrestGold)"
            fillOpacity="0.13"
          />
        ))}
        {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => (
          <path
            key={`inner-${deg}`}
            d="M0 -3 C-6 -9, -7 -18, 0 -21 C7 -18, 6 -9, 0 -3 Z"
            transform={`rotate(${deg})`}
            stroke="url(#foilCrestGold)"
            strokeWidth="1"
            fill="url(#foilCrestGold)"
            fillOpacity="0.22"
          />
        ))}
        <circle cx="0" cy="0" r="5.2" fill="url(#foilCrestGold)" fillOpacity="0.88" />
        <circle cx="0" cy="0" r="2.1" fill="#46131D" />
      </g>

      {/* Bottom finial pendant */}
      <path
        d="M110 124 L110 144 M102 134 L110 146 L118 134"
        stroke="url(#foilCrestGold)"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="110" cy="148" r="2.2" fill="url(#foilCrestGold)" />
    </svg>
  );
}

/**
 * Ornate yet restrained gold-foil botanical corner filigree for the leather hardcover.
 */
export function CoverCornerFiligree({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <path
        d="M5 59 V14 C5 9 9 5 14 5 H59"
        stroke="#DFBD78"
        strokeWidth="1.5"
        strokeOpacity="0.88"
      />
      <path
        d="M11 49 V17 C11 13.7 13.7 11 17 11 H49"
        stroke="#DFBD78"
        strokeWidth="0.9"
        strokeOpacity="0.58"
      />
      <path
        d="M15 28 C15 19, 19 15, 28 15 C24 22, 22 24, 15 28 Z"
        stroke="#DFBD78"
        strokeWidth="1"
        fill="#DFBD78"
        fillOpacity="0.2"
      />
      <circle cx="13" cy="13" r="2.1" fill="#F2DA9E" />
      <circle cx="34" cy="11" r="1.3" fill="#DFBD78" fillOpacity="0.75" />
      <circle cx="11" cy="34" r="1.3" fill="#DFBD78" fillOpacity="0.75" />
    </svg>
  );
}

/**
 * Delicate chapter-specific small ornamental icon for the Table of Contents
 * and chapter openers (exact 7 chronological chapters).
 */
export function ChapterOrnamentIcon({
  chapterId,
  color = '#8C6234',
  size = 24,
}: {
  chapterId: BeginningsChapterId;
  color?: string;
  size?: number;
}) {
  switch (chapterId) {
    case 'the-day-of-raised-hands':
      // Chapter I: Classroom, raised hands & small constellation
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          {/* Small constellation arc above raised hands */}
          <path
            d="M5.5 7.5 L11.5 5.2 L17.5 6.8 L22.5 4.8"
            stroke={color}
            strokeWidth="0.9"
            strokeDasharray="1.6 1.8"
            strokeOpacity="0.7"
          />
          <circle cx="5.5" cy="7.5" r="1.15" fill={color} />
          <path
            d="M11.5 3.1 L12 4.6 L13.5 5.1 L12 5.6 L11.5 7.1 L11 5.6 L9.5 5.1 L11 4.6 Z"
            fill={color}
          />
          <circle cx="17.5" cy="6.8" r="1" fill={color} />
          <circle cx="22.5" cy="4.8" r="1.2" fill={color} />
          {/* Raised hand in center */}
          <path
            d="M11 23 V15.2 C11 14.4, 11.7 13.9, 12.4 14.3 V11.4 C12.4 10.6, 13.7 10.6, 13.7 11.4 V10.5 C13.7 9.7, 15 9.7, 15 10.5 V11.6 C15 10.8, 16.3 10.8, 16.3 11.6 V13.2 C16.3 12.5, 17.5 12.5, 17.5 13.2 V18.2 C17.5 20.6, 16 22.4, 14.2 23"
            stroke={color}
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={color}
            fillOpacity="0.1"
          />
          {/* Flanking classmates' raised hands + classroom desk baseline */}
          <path
            d="M6.8 22.8 V15.4 M21.2 22.8 V15.8 M4.5 23.2 H23.5"
            stroke={color}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'the-first-hello':
      // Chapter II: Sunlit university corridor archway & greeting ornament
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M6.5 23.5 V11.5 C6.5 7.4, 9.9 4.5, 14 4.5 C18.1 4.5, 21.5 7.4, 21.5 11.5 V23.5"
            stroke={color}
            strokeWidth="1.4"
            fill={color}
            fillOpacity="0.09"
          />
          <path
            d="M10.5 23.5 V12.5 C10.5 10.6, 12.1 9, 14 9 C15.9 9, 17.5 10.6, 17.5 12.5 V23.5"
            stroke={color}
            strokeWidth="1.15"
            strokeOpacity="0.8"
          />
          {/* Sunbeams crossing corridor */}
          <path
            d="M18.2 7.2 L22.5 5.2 M19.6 10.2 L23.5 9.2"
            stroke={color}
            strokeWidth="0.95"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />
          <path d="M4.5 23.5 H23.5" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
          {/* Small greeting star ornament */}
          <path
            d="M14 14.5 L14.6 16 L16.1 16.6 L14.6 17.2 L14 18.7 L13.4 17.2 L11.9 16.6 L13.4 16 Z"
            fill={color}
          />
        </svg>
      );

    case 'the-game-that-changed-things':
      // Chapter III: Truth-or-dare cards, star & small peony rosette
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          {/* Back angled card */}
          <rect
            x="9.5"
            y="5.5"
            width="12"
            height="17"
            rx="2"
            transform="rotate(9 15.5 14)"
            stroke={color}
            strokeWidth="1.15"
            strokeOpacity="0.55"
          />
          {/* Front Truth/Dare card */}
          <rect
            x="5"
            y="5"
            width="13"
            height="18"
            rx="2.3"
            stroke={color}
            strokeWidth="1.4"
            fill="#F9EFE0"
          />
          <rect
            x="5"
            y="5"
            width="13"
            height="18"
            rx="2.3"
            fill={color}
            fillOpacity="0.09"
          />
          {/* Tiny peony flower inside card */}
          <circle cx="11.5" cy="14" r="2.7" stroke={color} strokeWidth="1.1" />
          <circle cx="11.5" cy="14" r="0.9" fill={color} />
          {/* Evening star glint */}
          <path
            d="M22.5 4.8 L23.2 6.8 L25.2 7.5 L23.2 8.2 L22.5 10.2 L21.8 8.2 L19.8 7.5 L21.8 6.8 Z"
            fill={color}
          />
        </svg>
      );

    case 'the-bunny-gift':
      // Chapter IV: A little bunny and a ribbon
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M11 13 C9.8 8.2, 10.2 4.5, 11.8 4.2 C13.2 4, 13.8 7.5, 13.5 12.2"
            stroke={color}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M17 13 C18.2 8.2, 17.8 4.5, 16.2 4.2 C14.8 4, 14.2 7.5, 14.5 12.2"
            stroke={color}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <ellipse
            cx="14"
            cy="17.5"
            rx="6"
            ry="5.2"
            stroke={color}
            strokeWidth="1.35"
            fill={color}
            fillOpacity="0.1"
          />
          <circle cx="12" cy="16.8" r="0.85" fill={color} />
          <circle cx="16" cy="16.8" r="0.85" fill={color} />
          <path d="M12 22.8 L14 21.8 L16 22.8 L15.4 24.2 L14 23.2 L12.6 24.2 Z" fill={color} />
        </svg>
      );

    case 'the-ikea-visit':
      // Chapter V: IKEA shopping bag and small travel-journal tag
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M10 10.5 V8.5 C10 6.3, 11.8 4.5, 14 4.5 C16.2 4.5, 18 6.3, 18 8.5 V10.5"
            stroke={color}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M6.5 10.5 H21.5 L20.4 22.8 C20.3 23.6, 19.6 24.2, 18.8 24.2 H9.2 C8.4 24.2, 7.7 23.6, 7.6 22.8 Z"
            stroke={color}
            strokeWidth="1.4"
            fill={color}
            fillOpacity="0.1"
          />
          <rect
            x="10.2"
            y="14.2"
            width="7.6"
            height="4.4"
            rx="1"
            stroke={color}
            strokeWidth="1.05"
            strokeOpacity="0.85"
          />
          <path d="M12 16.4 H16" stroke={color} strokeWidth="1" strokeLinecap="round" />
        </svg>
      );

    case 'our-first-date':
      // Chapter VI: Handmade leather diary, stitching and parchment
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <rect
            x="6"
            y="4.5"
            width="16"
            height="19"
            rx="2.5"
            stroke={color}
            strokeWidth="1.4"
            fill={color}
            fillOpacity="0.1"
          />
          <path d="M10 4.5 V23.5" stroke={color} strokeWidth="1.2" />
          {/* Hand-stitched spine dashes */}
          <path
            d="M8 8 V10 M8 13 V15 M8 18 V20"
            stroke={color}
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            d="M12.5 9.5 H19 M12.5 13 H19"
            stroke={color}
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M14 17.5 C14.9 16.5, 16.2 16.5, 16.8 17.4 C17.4 16.5, 18.7 16.5, 19.4 17.5 C20 18.6, 18.5 20.1, 16.8 21.1 C15.1 20.1, 13.4 18.6, 14 17.5 Z"
            fill={color}
            fillOpacity="0.72"
          />
        </svg>
      );

    case 'the-night-we-took-the-long-way':
      // Chapter VII: Late-night crescent moon, rain streaks & winding road from REVA to Sarjapur
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          {/* Crescent moon */}
          <path
            d="M19.8 6.2 C17.2 6.4, 15.6 8.6, 16 11.2 C16.4 13.4, 18.6 14.8, 20.8 14.3 C19.5 15.8, 17 16.2, 15.1 15 C13.1 13.7, 12.6 11, 13.9 9 C15.1 7.1, 17.6 5.9, 19.8 6.2 Z"
            stroke={color}
            strokeWidth="1.2"
            fill={color}
            fillOpacity="0.16"
            strokeLinejoin="round"
          />
          {/* Subtle slanted rain streaks */}
          <path
            d="M6.8 6.2 L5.4 9.5 M10.2 5.4 L8.8 8.7 M7.6 11.8 L6.3 14.8"
            stroke={color}
            strokeWidth="1.05"
            strokeLinecap="round"
            strokeOpacity="0.72"
          />
          {/* Winding late-night highway route */}
          <path
            d="M5.5 22.8 C9.8 22.4, 11.2 18.4, 15.2 18.8 C18.6 19.1, 20 16.5, 22.8 16.2"
            stroke={color}
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeDasharray="2.2 1.8"
          />
          {/* Origin & destination warm amber road markers */}
          <circle cx="5.5" cy="22.8" r="1.5" fill={color} />
          <circle cx="22.8" cy="16.2" r="1.5" fill={color} />
        </svg>
      );

    case 'our-outings':
      // Chapter VIII: Polaroid frame, location marker and travel-journal route
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          {/* Small Polaroid frame */}
          <rect
            x="4.5"
            y="6"
            width="11.5"
            height="13.5"
            rx="1.5"
            stroke={color}
            strokeWidth="1.25"
            fill={color}
            fillOpacity="0.08"
          />
          <rect
            x="6.5"
            y="8"
            width="7.5"
            height="6.5"
            rx="0.6"
            stroke={color}
            strokeWidth="0.95"
            strokeOpacity="0.75"
          />
          {/* Location pin on right */}
          <path
            d="M17.8 9.2 C17.8 7.5, 19.2 6.2, 20.9 6.2 C22.6 6.2, 24 7.5, 24 9.2 C24 11.7, 20.9 14.8, 20.9 14.8 C20.9 14.8, 17.8 11.7, 17.8 9.2 Z"
            stroke={color}
            strokeWidth="1.25"
            fill={color}
            fillOpacity="0.14"
          />
          <circle cx="20.9" cy="9.1" r="1.1" fill={color} />
          {/* Dotted travel journal route line */}
          <path
            d="M6.5 22.8 C11.5 20.5, 16.2 23.6, 22.5 19.2"
            stroke={color}
            strokeWidth="1.2"
            strokeDasharray="2 2.2"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

/**
 * Understated antique-gold swimming lane & water ripple margin accent
 * for Chapter II Page 08 ("A Little Talk About Swimming").
 */
export function SwimmingRippleMotif({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Delicate lane guide rule */}
      <path
        d="M8 9 H72 M108 9 H172"
        stroke="#9A743B"
        strokeWidth="0.75"
        strokeOpacity="0.45"
        strokeDasharray="3 4"
      />
      {/* Gentle central water ripple crest */}
      <path
        d="M78 10 C82 6.5, 86 6.5, 90 10 C94 13.5, 98 13.5, 102 10"
        stroke="#7A2337"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeOpacity="0.72"
      />
      <path
        d="M62 17 C68 13.5, 74 13.5, 80 17 C86 20.5, 94 20.5, 100 17 C106 13.5, 112 13.5, 118 17"
        stroke="#9A743B"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />
      <path
        d="M76 23 C83 20.5, 97 20.5, 104 23"
        stroke="#9A743B"
        strokeWidth="0.85"
        strokeLinecap="round"
        strokeOpacity="0.5"
      />
    </svg>
  );
}
