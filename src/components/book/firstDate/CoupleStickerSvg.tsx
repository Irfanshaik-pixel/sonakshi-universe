/**
 * Consistent 2D hand-drawn sticker-style travelling couple SVG:
 * - Male character: young man in a black button-down shirt & light cream/beige trousers.
 * - Female character: young woman in a maroon long-sleeve top & dark outfit.
 * Both travel together hand-in-hand as one cohesive pair with subtle walking stride,
 * orientation flip around turns, and soft arrival celebration bounce.
 */
export function CoupleStickerSvg({
  isWalking,
  walkPhase,
  facingLeft,
  celebrating,
}: {
  isWalking: boolean;
  walkPhase: number;
  facingLeft: boolean;
  celebrating: boolean;
}) {
  const stride = isWalking ? Math.sin(walkPhase) : 0;
  const bobY = isWalking ? -Math.abs(Math.sin(walkPhase)) * 2.2 : celebrating ? -2.4 : 0;
  const maleLeftLeg = stride * 15;
  const maleRightLeg = -stride * 15;
  const femaleLeftLeg = -stride * 14;
  const femaleRightLeg = stride * 14;
  const armSwing = stride * 7;

  return (
    <g
      transform={`scale(${facingLeft ? -1 : 1}, 1) translate(0, ${bobY.toFixed(2)})`}
      style={{ transition: 'transform 120ms ease-out' }}
    >
      {/* Soft warm ground contact shadow beneath the pair */}
      <ellipse cx="0" cy="4" rx="22" ry="5.5" fill="#4A1A26" opacity="0.24" />

      {/* Cream sticker backing halo so the couple pops clearly against map roads */}
      <g
        stroke="#FCF5E6"
        strokeWidth="5.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity="0.92"
      >
        <circle cx="-9" cy="-32" r="7.5" fill="#FCF5E6" />
        <rect x="-15" y="-24" width="12" height="17" rx="4" fill="#FCF5E6" />
        <circle cx="10" cy="-30" r="7" fill="#FCF5E6" />
        <rect x="4" y="-23" width="12" height="16" rx="4" fill="#FCF5E6" />
      </g>

      {/* ================================================================
          MALE CHARACTER (Left): Black shirt, light cream trousers, wavy dark hair
         ================================================================ */}
      <g transform="translate(-9, 0)">
        {/* Back leg (light beige trousers) */}
        <g transform={`translate(-2, -10) rotate(${maleLeftLeg.toFixed(1)})`}>
          <path d="M0 0 L-1.5 11" stroke="#DDD0B4" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M0 0 L-1.5 11" stroke="#5A4A3A" strokeWidth="1.1" strokeLinecap="round" opacity="0.5" />
          <ellipse cx="-1" cy="12" rx="3" ry="1.6" fill="#3B2E2B" />
        </g>

        {/* Front leg (light beige trousers) */}
        <g transform={`translate(2.5, -10) rotate(${maleRightLeg.toFixed(1)})`}>
          <path d="M0 0 L1.8 11" stroke="#EAE0C9" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M0 0 L1.8 11" stroke="#6E5B45" strokeWidth="1.1" strokeLinecap="round" opacity="0.45" />
          <ellipse cx="2.5" cy="12" rx="3.1" ry="1.6" fill="#2E2320" />
        </g>

        {/* Torso — Black shirt with tiny white buttons */}
        <path
          d="M-6 -24 C-6 -25.5, 6 -25.5, 6 -24 L7 -10 H-7 Z"
          fill="#222126"
          stroke="#110E12"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        {/* Crisp shirt collar & tiny buttons */}
        <path d="M-2.8 -24.5 L0 -21.5 L2.8 -24.5" stroke="#4D4A52" strokeWidth="1.1" fill="none" />
        <circle cx="0.6" cy="-19" r="0.65" fill="#F2EAD9" />
        <circle cx="0.6" cy="-15.8" r="0.65" fill="#F2EAD9" />
        <circle cx="0.6" cy="-12.6" r="0.65" fill="#F2EAD9" />

        {/* Outer swinging arm (black sleeve) */}
        <g transform={`translate(-5.5, -22) rotate(${armSwing.toFixed(1)})`}>
          <path d="M0 0 L-2.5 8.5" stroke="#222126" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="-2.5" cy="9.2" r="1.7" fill="#D9A37C" />
        </g>

        {/* Neck & Head */}
        <rect x="-2" y="-26.5" width="4" height="3" rx="1.2" fill="#D59D75" />
        <circle cx="0" cy="-32" r="6.8" fill="#E1AC84" stroke="#533322" strokeWidth="1.2" />
        {/* Wavy dark hair */}
        <path
          d="M-7.2 -32.5 C-7.5 -38.5, -2 -40.8, 3.2 -39.5 C7 -38.5, 7.8 -34.5, 6.8 -31 C5.6 -33.6, 3.2 -34.8, 0.2 -34.4 C-2.8 -34, -5.2 -33.2, -7.2 -32.5 Z"
          fill="#20181A"
          stroke="#120C0E"
          strokeWidth="1"
        />
        {/* Eyes & gentle smile */}
        <circle cx="-1.8" cy="-31.4" r="0.85" fill="#241517" />
        <circle cx="2.5" cy="-31.4" r="0.85" fill="#241517" />
        <path d="M-0.8 -28.6 Q0.8 -27.4 2.4 -28.6" stroke="#6E392C" strokeWidth="1" strokeLinecap="round" fill="none" />
        {/* Subtle warm cheek blush */}
        <circle cx="-3.4" cy="-29.7" r="1.1" fill="#D4767B" opacity="0.35" />
        <circle cx="3.8" cy="-29.7" r="1.1" fill="#D4767B" opacity="0.35" />
      </g>

      {/* ================================================================
          FEMALE CHARACTER (Right): Maroon top, dark outfit/jacket waist & dark jeans
         ================================================================ */}
      <g transform="translate(10, 0)">
        {/* Flowing dark wavy back hair */}
        <path
          d="M-7.2 -31 C-9 -25, -8.8 -18, -6.2 -15.5 C-3 -14.5, 4 -14.5, 6.8 -16 C9 -18.5, 8.8 -25, 7 -31 Z"
          fill="#1F1619"
          stroke="#120C0E"
          strokeWidth="1"
        />

        {/* Back leg (dark outfit / trousers) */}
        <g transform={`translate(-2, -9.5) rotate(${femaleLeftLeg.toFixed(1)})`}>
          <path d="M0 0 L-1.4 10.5" stroke="#2D3140" strokeWidth="3.8" strokeLinecap="round" />
          <ellipse cx="-1" cy="11.5" rx="2.7" ry="1.5" fill="#231A1D" />
        </g>

        {/* Front leg (dark outfit / trousers) */}
        <g transform={`translate(2.4, -9.5) rotate(${femaleRightLeg.toFixed(1)})`}>
          <path d="M0 0 L1.6 10.5" stroke="#363B4D" strokeWidth="3.9" strokeLinecap="round" />
          <ellipse cx="2.2" cy="11.5" rx="2.8" ry="1.5" fill="#231A1D" />
        </g>

        {/* Dark waist wrap / dark lower outfit */}
        <path
          d="M-6 -14.5 H6 L7 -8.5 H-7 Z"
          fill="#222128"
          stroke="#120E14"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Maroon top */}
        <path
          d="M-5.5 -23 C-5.5 -24.5, 5.5 -24.5, 5.5 -23 L6 -14 H-6 Z"
          fill="#7C2238"
          stroke="#46101E"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Outer arm (maroon sleeve) */}
        <g transform={`translate(5.2, -21.5) rotate(${(-armSwing).toFixed(1)})`}>
          <path d="M0 0 L2.2 8" stroke="#7C2238" strokeWidth="3" strokeLinecap="round" />
          <circle cx="2.3" cy="8.7" r="1.5" fill="#DBA680" />
        </g>

        {/* Neck & Head */}
        <rect x="-1.8" y="-25.5" width="3.6" height="2.8" rx="1.1" fill="#D59F78" />
        <circle cx="0" cy="-30.4" r="6.4" fill="#E2AE88" stroke="#533322" strokeWidth="1.15" />
        {/* Hair crown & soft bangs */}
        <path
          d="M-6.6 -30.5 C-6.8 -36.5, -2.5 -38.5, 1.5 -38 C5.5 -37.4, 7.2 -34, 6.6 -30.2 C4.6 -32.2, 2.2 -32.8, -0.4 -32.5 C-2.8 -32.2, -4.8 -31.8, -6.6 -30.5 Z"
          fill="#1F1619"
          stroke="#120C0E"
          strokeWidth="0.95"
        />
        {/* Delicate bangs strands */}
        <path d="M-3.5 -33.2 L-3 -31.4 M-0.5 -33.4 L-0.3 -31.3 M2.5 -33 L2.8 -31.2" stroke="#1F1619" strokeWidth="1" strokeLinecap="round" />
        {/* Eyes & warm smile */}
        <circle cx="-2.1" cy="-29.8" r="0.85" fill="#241517" />
        <circle cx="2.1" cy="-29.8" r="0.85" fill="#241517" />
        <path d="M-1.5 -27.2 Q0 -25.9 1.6 -27.2" stroke="#7A323B" strokeWidth="1" strokeLinecap="round" fill="none" />
        {/* Warm rosy cheeks */}
        <circle cx="-3.6" cy="-28.3" r="1.15" fill="#D66D7C" opacity="0.45" />
        <circle cx="3.6" cy="-28.3" r="1.15" fill="#D66D7C" opacity="0.45" />
      </g>

      {/* Joined hands linking them together as one travelling pair */}
      <path d="M-3.2 -20.5 L0.2 -14.8" stroke="#222126" strokeWidth="3.1" strokeLinecap="round" />
      <path d="M4.6 -20 L1.2 -14.8" stroke="#7C2238" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="0.7" cy="-14.4" r="1.9" fill="#E0AB84" stroke="#6E3B2B" strokeWidth="0.8" />

      {/* Subtle tiny heart above the pair on destination arrival */}
      {celebrating && (
        <path
          d="M0.5 -46 C0.5 -48.6, 4 -49, 4.8 -46.4 C5.6 -49, 9.1 -48.6, 9.1 -46 C9.1 -42.6, 4.8 -39.8, 4.8 -39.8 C4.8 -39.8, 0.5 -42.6, 0.5 -46 Z"
          transform="translate(-4.3 0)"
          fill="#9E2440"
          stroke="#FCF4E4"
          strokeWidth="0.9"
        />
      )}
    </g>
  );
}
