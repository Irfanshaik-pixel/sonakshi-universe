import type { PetContextSnapshot, PetId, PetSpeedTier, PetSurfaceKind, PetWaypoint } from './petTypes';

export interface SafeSpot {
  x: number;
  y: number;
  zone:
    | 'bottom-left'
    | 'bottom-center'
    | 'bottom-right'
    | 'margin-left'
    | 'margin-right'
    | 'perch'
    | 'hide-edge'
    | 'landmark';
  surface: PetSurfaceKind;
  /** Optional jump arc height if leaping onto this surface looks natural */
  preferredJumpPx?: number;
}

interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function getViewport(): { w: number; h: number } {
  if (typeof window === 'undefined') return { w: 1280, h: 800 };
  return { w: window.innerWidth, h: window.innerHeight };
}

/**
 * Collect exclusion rects for critical interactive elements, controls, videos, iframes,
 * and readable text/photo blocks so cats roam freely across the viewport without ever
 * covering active media controls, text paragraphs, or clickable buttons.
 */
function getExclusionRects(includeReadingBlocks = false): RectBox[] {
  if (typeof document === 'undefined') return [];
  const selectors = [
    '[data-soundtrack-control="true"]',
    '[data-pet-control="true"]',
    '[data-pet-avoid="true"]',
    'video',
    'iframe',
    'header',
  ];
  if (includeReadingBlocks) {
    selectors.push('main h1', 'main h2', 'main p', 'main img', 'main button', 'main a');
  }

  const boxes: RectBox[] = [];
  const { h } = getViewport();

  for (const sel of selectors) {
    const els = document.querySelectorAll<HTMLElement>(sel);
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > 6 && r.height > 6 && r.bottom > 0 && r.top < h) {
        const pad = sel === 'video' || sel === 'iframe' ? 14 : 8;
        boxes.push({
          left: r.left - pad,
          top: r.top - pad,
          right: r.right + pad,
          bottom: r.bottom + pad,
        });
      }
    });
  }
  return boxes;
}

function overlapsAny(
  x: number,
  y: number,
  halfW: number,
  height: number,
  boxes: RectBox[]
): boolean {
  const catBox: RectBox = {
    left: x - halfW,
    right: x + halfW,
    top: y - height,
    bottom: y,
  };
  for (const b of boxes) {
    if (
      catBox.left < b.right &&
      catBox.right > b.left &&
      catBox.top < b.bottom &&
      catBox.bottom > b.top
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Scan visible structural containers (book stage, cards, editorial frames) for clean
 * top-edge perches that have unobstructed headroom above them so cats can leap onto
 * decorative platforms in mid-viewport rather than staying stuck on the bottom bar.
 */
function scanSafePerches(exclusions: RectBox[]): SafeSpot[] {
  if (typeof document === 'undefined') return [];
  const { w, h } = getViewport();
  if (w < 640) return []; // Keep mobile clean and uncluttered

  const candidates: SafeSpot[] = [];
  const platformSelectors = [
    '[data-pet-platform="true"]',
    'main article',
    'main figure',
    'main section > div',
  ];

  const seenY = new Set<number>();
  for (const sel of platformSelectors) {
    const els = document.querySelectorAll<HTMLElement>(sel);
    els.forEach((el) => {
      if (candidates.length >= 6) return;
      const r = el.getBoundingClientRect();
      // Only consider mid-screen ledges with clear headroom below the top navbar
      if (r.width < 180 || r.height < 90) return;
      if (r.top < 170 || r.top > h - 135) return;

      const bucketY = Math.round(r.top / 40);
      if (seenY.has(bucketY)) return;

      // Test left-corner and right-corner perch positions on the top ledge
      const testXs = [
        Math.max(88, Math.min(w - 110, r.left + 64)),
        Math.max(88, Math.min(w - 110, r.right - 64)),
      ];
      for (const px of testXs) {
        const py = Math.round(r.top + 6);
        if (!overlapsAny(px, py, 44, 86, exclusions)) {
          seenY.add(bucketY);
          candidates.push({
            x: px,
            y: py,
            zone: 'perch',
            surface: 'perch',
            preferredJumpPx: 54,
          });
          break;
        }
      }
    });
  }

  return candidates;
}

/**
 * Query a DOM landmark (`data-pet-landmark="..."`) and return a polite adjacent spot
 * beside or beneath it without covering the landmark itself.
 */
export function getLandmarkSpot(landmarkName: string): {
  spot: SafeSpot;
  lookAt: { x: number; y: number };
} | null {
  if (typeof document === 'undefined') return null;
  const el = document.querySelector<HTMLElement>(`[data-pet-landmark="${landmarkName}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const { w, h } = getViewport();
  if (r.width < 12 || r.height < 12 || r.bottom < 0 || r.top > h) return null;

  const lookAt = { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
  const floorY = Math.min(h - 14, Math.max(170, r.bottom + 24));
  const clampedX = Math.max(88, Math.min(w - 110, r.left + r.width * 0.36));

  return {
    spot: {
      x: clampedX,
      y: floorY > h - 18 ? h - 14 : floorY,
      zone: 'landmark',
      surface: 'landmark',
    },
    lookAt,
  };
}

/**
 * Compute curated, multi-zone safe roaming destinations across the full visible viewport:
 * - Lower corridor across width
 * - Left & right editorial margins (upper-mid, mid, lower-mid on desktop/tablet)
 * - Real visible top-edge perches on safe frames/cards
 * - Hide-and-peek spots along viewport edges
 */
export function getSafeRoamingSpots(context: PetContextSnapshot): SafeSpot[] {
  const { w, h } = getViewport();
  const isMobile = w < 640;
  const isTabletUp = w >= 860;
  const isWideDesktop = w >= 1140;

  const strictExclusions = getExclusionRects(false);
  const readingExclusions = getExclusionRects(true);

  const bottomY = h - (isMobile ? 12 : 14);
  const leftSafeX = isMobile ? 74 : 142;
  const rightSafeX = isMobile ? w - 74 : w - 214;

  const candidates: SafeSpot[] = [
    { x: leftSafeX + (isMobile ? 6 : 24), y: bottomY, zone: 'bottom-left', surface: 'floor' },
    { x: Math.round(w * 0.28), y: bottomY, zone: 'bottom-center', surface: 'floor' },
    { x: Math.round(w * 0.48), y: bottomY, zone: 'bottom-center', surface: 'floor' },
    { x: Math.round(w * 0.66), y: bottomY, zone: 'bottom-center', surface: 'floor' },
    { x: Math.max(leftSafeX + 44, rightSafeX - 20), y: bottomY, zone: 'bottom-right', surface: 'floor' },
  ];

  // Generous side margins & elevated zones across the full viewport height
  if (isTabletUp && !context.lightboxOpen) {
    const leftMarginX = isWideDesktop ? 66 : 56;
    const rightMarginX = isWideDesktop ? w - 66 : w - 56;
    const marginHeights = isWideDesktop ? [0.38, 0.56, 0.74, 0.86] : [0.64, 0.82];

    for (const frac of marginHeights) {
      const y = Math.round(h * frac);
      if (y > 165 && y < h - 42) {
        candidates.push(
          {
            x: leftMarginX,
            y,
            zone: 'margin-left',
            surface: 'margin',
            preferredJumpPx: 44,
          },
          {
            x: rightMarginX,
            y,
            zone: 'margin-right',
            surface: 'margin',
            preferredJumpPx: 44,
          }
        );
      }
    }

    // Add peek/hide spots just inside outer edges for Zara's mischievous ambush play
    candidates.push(
      { x: 46, y: Math.round(h * 0.72), zone: 'hide-edge', surface: 'hide-edge' },
      { x: w - 46, y: Math.round(h * 0.72), zone: 'hide-edge', surface: 'hide-edge' }
    );
  }

  // Filter floor/margin candidates against strict media/control exclusions, and elevated spots against reading blocks
  const safe: SafeSpot[] = [];
  for (const spot of candidates) {
    const boxes = spot.surface === 'floor' ? strictExclusions : readingExclusions;
    if (!overlapsAny(spot.x, spot.y, 44, 84, boxes)) {
      safe.push(spot);
    }
  }

  // Add real scanned mid-screen decorative perches when not playing video or viewing lightbox
  if (!context.videoPlaying && !context.lightboxOpen && isTabletUp) {
    const perches = scanSafePerches(readingExclusions);
    safe.push(...perches);
  }

  if (safe.length > 0) return safe;

  return [
    { x: Math.max(74, Math.round(w * 0.24)), y: bottomY, zone: 'bottom-left', surface: 'floor' },
    { x: Math.min(w - 92, Math.round(w * 0.66)), y: bottomY, zone: 'bottom-right', surface: 'floor' },
  ];
}

export function pickSafeSpotForCat(
  petId: PetId,
  context: PetContextSnapshot,
  options?: {
    avoidPos?: { x: number; y: number };
    preferElevated?: boolean;
    preferHide?: boolean;
    preferFloor?: boolean;
    minDistPx?: number;
  }
): SafeSpot {
  const spots = getSafeRoamingSpots(context);
  const minDist = options?.minDistPx ?? 115;

  const spaced = options?.avoidPos
    ? spots.filter((s) => Math.hypot(s.x - options.avoidPos!.x, s.y - options.avoidPos!.y) > minDist)
    : spots;
  let pool = spaced.length > 0 ? spaced : spots;

  if (context.videoPlaying) {
    const cornerPool = pool.filter(
      (s) =>
        s.zone === 'bottom-left' ||
        s.zone === 'bottom-right' ||
        s.zone === 'margin-left' ||
        s.zone === 'margin-right'
    );
    if (cornerPool.length > 0) {
      return cornerPool[petId === 'zara' ? 0 : cornerPool.length - 1];
    }
  }

  if (options?.preferHide) {
    const hides = pool.filter((s) => s.zone === 'hide-edge' || s.zone === 'margin-left' || s.zone === 'margin-right');
    if (hides.length > 0) return hides[Math.floor(Math.random() * hides.length)];
  }

  if (options?.preferElevated) {
    const elevated = pool.filter((s) => s.surface === 'perch' || s.surface === 'margin');
    if (elevated.length > 0) return elevated[Math.floor(Math.random() * elevated.length)];
  }

  if (options?.preferFloor) {
    const floor = pool.filter((s) => s.surface === 'floor');
    if (floor.length > 0) return floor[Math.floor(Math.random() * floor.length)];
  }

  // Personality weighting: Zara loves elevated perches & wide cross-screen leaps; Ash favours majestic corners & high perches
  if (petId === 'ash' && Math.random() < 0.5) {
    const calm = pool.filter((s) => s.zone !== 'bottom-center');
    if (calm.length > 0) pool = calm;
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Build a multi-waypoint energetic path (with optional zigzag curve and mid-run leap!)
 * so sprints and chases curve organically across the visible viewport instead of sliding in a straight line.
 */
export function buildSprintPath(
  start: { x: number; y: number },
  end: { x: number; y: number },
  speedTier: PetSpeedTier,
  options?: { zigzag?: boolean; includeJump?: boolean }
): PetWaypoint[] {
  const { w, h } = getViewport();
  const floorY = h - (w < 640 ? 12 : 14);
  const dx = end.x - start.x;
  const dist = Math.hypot(dx, end.y - start.y);

  if (!options?.zigzag || dist < 170) {
    return [
      {
        x: end.x,
        y: end.y,
        speedTier,
        jumpArcPx: options?.includeJump ? 46 : undefined,
        jumpKind: 'leap',
      },
    ];
  }

  // Create a lively 2- or 3-segment feline zigzag with subtle elevation shifts & optional mid-sprint bound
  const midX1 = Math.max(84, Math.min(w - 110, start.x + dx * 0.42));
  const midY1 = Math.max(180, Math.min(floorY, (start.y + end.y) * 0.5 - (w < 640 ? 14 : 38)));
  const midX2 = Math.max(84, Math.min(w - 110, start.x + dx * 0.76));
  const midY2 = Math.max(180, Math.min(floorY, floorY - (w < 640 ? 4 : 12)));

  return [
    {
      x: midX1,
      y: midY1,
      speedTier,
      jumpArcPx: options.includeJump ? 48 : undefined,
      jumpKind: 'leap',
    },
    {
      x: midX2,
      y: midY2,
      speedTier,
    },
    {
      x: end.x,
      y: end.y,
      speedTier,
    },
  ];
}

/**
 * Clamp and de-collide a user-dragged drop position so the cat lands gently in a valid area.
 */
export function clampDroppedPosition(rawX: number, rawY: number): { x: number; y: number } {
  const { w, h } = getViewport();
  const marginX = w < 640 ? 54 : 64;
  const minY = 136;
  const maxY = h - 12;

  let x = Math.max(marginX, Math.min(w - marginX, rawX));
  let y = Math.max(minY, Math.min(maxY, rawY));

  const exclusions = getExclusionRects(false);
  if (overlapsAny(x, y, 42, 78, exclusions)) {
    y = maxY;
    if (overlapsAny(x, y, 42, 78, exclusions)) {
      x = Math.max(marginX + 60, Math.min(w - marginX - 140, x));
    }
  }

  return { x, y };
}
