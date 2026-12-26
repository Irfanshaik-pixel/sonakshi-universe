import type { LightboxSlide } from '../components/media/EditorialMedia';

export type DateStickerKind =
  | 'peony-heart'
  | 'key-ticket'
  | 'pasta-bowl'
  | 'leather-needle'
  | 'fish-bubbles'
  | 'heart-moon';

export interface DateJourneyStop {
  index: number;
  stopNumber: string;
  id: string;
  locationName: string;
  postcardHeading: string;
  shortMapLabel: string;
  addressOrSubtitle: string;
  caption: string;
  handwrittenNote: string;
  sticker: DateStickerKind;
  photoUrl: string;
  /** Optional transparent cutout shown on parchment mat when appropriate; lightbox always shows full original photoUrl */
  displayPhotoUrl?: string;
  photoAlt: string;
  photoAspect: 'landscape' | 'portrait' | 'envelope-cutout';
  /** Coordinates on the 640x580 custom Bengaluru SVG map reconstructed from Our_Date__Bengaluru_Adventure_Map_f74ee6c3.png */
  mapX: number;
  mapY: number;
  /** Label anchor offset so no marker label overlaps the route path or neighboring markers */
  labelOffsetX: number;
  labelOffsetY: number;
  labelAlign: 'start' | 'middle' | 'end';
}

export const FIRST_DATE_YOUTUBE_ID = '36ZxECwLHsM';

export const FIRST_DATE_COVER_PHOTO = {
  url: '/assets/aistudio/IMG-20261026-WA0070_bd4aec0a.jpg',
  alt: 'Irfan in a black shirt and light trousers and Sonakshi in a maroon top smiling together in a mall mirror selfie on 26 October',
  title: 'Our Little Adventure · 26 October',
  caption: 'A day that became one of our favourite memories.',
  dateLabel: '26 October',
};

export const FIRST_DATE_ENVELOPE_CUTOUT = '/assets/book/first_date_cover_envelope.png';
export const FIRST_DATE_ENVELOPE_ORIGINAL = '/assets/aistudio/IMG-20261026-WA0063_be79b01e.jpg';

/**
 * Exact 6-stop chronological journey for 26 October.
 * Coordinates faithfully reproduce the clockwise Bengaluru route geometry from
 * /assets/aistudio/Our_Date__Bengaluru_Adventure_Map_f74ee6c3.png:
 *   REVA (NNE) -> Mystery Rooms (Mid-East) -> Nexus Koramangala (SE) ->
 *   Leather Diary Making (SW) -> Aquarium Paradise (Central-West) -> Back to REVA (NNE)
 */
export const FIRST_DATE_STOPS: DateJourneyStop[] = [
  {
    index: 0,
    stopNumber: '01',
    id: 'reva-start',
    locationName: 'REVA University',
    postcardHeading: 'REVA University',
    shortMapLabel: 'REVA University',
    addressOrSubtitle: 'Starting point · North Bengaluru',
    caption: 'And our little adventure began...',
    handwrittenNote: 'setting out together on 26 October',
    sticker: 'peony-heart',
    photoUrl: '/assets/aistudio/IMG-20261026-WA0070_bd4aec0a.jpg',
    photoAlt: 'Our mall mirror selfie together from our 26 October first date',
    photoAspect: 'landscape',
    mapX: 426,
    mapY: 74,
    labelOffsetX: 20,
    labelOffsetY: -6,
    labelAlign: 'start',
  },
  {
    index: 1,
    stopNumber: '02',
    id: 'mystery-rooms',
    locationName: 'Mystery Rooms, Indiranagar',
    postcardHeading: 'Mystery Rooms',
    shortMapLabel: 'Mystery Rooms',
    addressOrSubtitle: 'Our escape-room adventure · Indiranagar',
    caption: 'Our first challenge together!',
    handwrittenNote: 'gold medals & biggest grins in front of the sign',
    sticker: 'key-ticket',
    photoUrl: '/assets/aistudio/IMG-20261026-WA0028_97a175af.jpg',
    photoAlt: 'Posing with our gold medals in front of the Mystery Rooms Bangalore sign',
    photoAspect: 'landscape',
    mapX: 474,
    mapY: 276,
    labelOffsetX: 18,
    labelOffsetY: 4,
    labelAlign: 'start',
  },
  {
    index: 2,
    stopNumber: '03',
    id: 'nexus-koramangala',
    locationName: 'Nexus Koramangala Mall',
    postcardHeading: 'Nexus Koramangala Mall',
    shortMapLabel: 'Nexus Mall',
    addressOrSubtitle: 'Our pasta break · Koramangala',
    caption: 'A little pasta break, just for us.',
    handwrittenNote: 'two sweet bowls held side by side',
    sticker: 'pasta-bowl',
    photoUrl: '/assets/aistudio/IMG-20261026-WA0066_e18be84e.jpg',
    photoAlt: 'Two bowls of chocolate-covered treat held side by side during our Nexus Mall stop',
    photoAspect: 'portrait',
    mapX: 438,
    mapY: 434,
    labelOffsetX: 18,
    labelOffsetY: 16,
    labelAlign: 'start',
  },
  {
    index: 3,
    stopNumber: '04',
    id: 'leather-diary',
    locationName: 'Leather Diary Making',
    postcardHeading: 'Leather Diary Making',
    shortMapLabel: 'Leather Diary Making',
    addressOrSubtitle: '716, 38th Cross Road, 4th T Block East, Pattabhirama Nagar',
    caption: 'Making something we could keep forever.',
    handwrittenNote: 'cut by hand, stitched together & sealed in wax',
    sticker: 'leather-needle',
    photoUrl: '/assets/aistudio/IMG-20261026-WA0063_be79b01e.jpg',
    displayPhotoUrl: '/assets/book/first_date_cover_envelope.png',
    photoAlt: 'Our burgundy handmade diary envelope sealed with dried purple flowers and a rose wax seal',
    photoAspect: 'envelope-cutout',
    mapX: 286,
    mapY: 464,
    labelOffsetX: 0,
    labelOffsetY: 32,
    labelAlign: 'middle',
  },
  {
    index: 4,
    stopNumber: '05',
    id: 'aquarium-paradise',
    locationName: 'Aquarium Paradise',
    postcardHeading: 'Aquarium Paradise',
    shortMapLabel: 'Aquarium Paradise',
    addressOrSubtitle: 'Our aquarium visit · Bengaluru',
    caption: 'A little world beneath the water.',
    handwrittenNote: 'quiet smiles inside the themed stone corridor',
    sticker: 'fish-bubbles',
    photoUrl: '/assets/aistudio/IMG-20261026-WA0069_51bae081.jpg',
    photoAlt: 'Our selfie together inside the themed stone corridor at Aquarium Paradise',
    photoAspect: 'landscape',
    mapX: 222,
    mapY: 294,
    labelOffsetX: -18,
    labelOffsetY: -6,
    labelAlign: 'end',
  },
  {
    index: 5,
    stopNumber: '06',
    id: 'reva-return',
    locationName: 'REVA University',
    postcardHeading: 'Back to REVA',
    shortMapLabel: 'REVA University',
    addressOrSubtitle: 'Return journey · North Bengaluru',
    caption: 'One beautiful day, a hundred memories.',
    handwrittenNote: 'back where the morning started, holding onto the whole day',
    sticker: 'heart-moon',
    photoUrl: '/assets/aistudio/IMG-20261026-WA0070_bd4aec0a.jpg',
    photoAlt: 'Our 26 October keepsake portrait together after returning to REVA University',
    photoAspect: 'landscape',
    mapX: 426,
    mapY: 74,
    labelOffsetX: 20,
    labelOffsetY: -6,
    labelAlign: 'start',
  },
];

/**
 * Five exact curved SVG route legs matching the uploaded Bengaluru reference map shape:
 *   Leg 0: REVA (426,74) -> Mystery Rooms (474,276) [eastward arc + inward west kink + SE bend]
 *   Leg 1: Mystery Rooms (474,276) -> Nexus Mall (438,434) [outer SE sweep -> SW curve]
 *   Leg 2: Nexus Mall (438,434) -> Leather Diary Making (286,464) [south-west dip -> westward run]
 *   Leg 3: Leather Diary Making (286,464) -> Aquarium Paradise (222,294) [western arc sweeping NNW -> NE]
 *   Leg 4: Aquarium Paradise (222,294) -> REVA (426,74) [long Bellary/Airport NNE climb curving home]
 */
export const BENGALURU_ROUTE_LEGS: Array<{
  fromStop: number;
  toStop: number;
  d: string;
  travelDurationMs: number;
}> = [
  {
    fromStop: 0,
    toStop: 1,
    d: 'M 426 74 C 452 106, 468 142, 456 178 C 446 206, 424 218, 434 238 C 444 256, 464 264, 474 276',
    travelDurationMs: 4200,
  },
  {
    fromStop: 1,
    toStop: 2,
    d: 'M 474 276 C 504 304, 514 348, 494 388 C 480 412, 460 426, 438 434',
    travelDurationMs: 3600,
  },
  {
    fromStop: 2,
    toStop: 3,
    d: 'M 438 434 C 414 460, 386 472, 350 470 C 324 468, 304 466, 286 464',
    travelDurationMs: 3400,
  },
  {
    fromStop: 3,
    toStop: 4,
    d: 'M 286 464 C 242 464, 194 446, 178 408 C 166 376, 176 346, 194 322 C 204 308, 214 300, 222 294',
    travelDurationMs: 4000,
  },
  {
    fromStop: 4,
    toStop: 5,
    d: 'M 222 294 C 254 274, 282 252, 306 214 C 330 176, 344 134, 366 100 C 382 78, 404 72, 426 74',
    travelDurationMs: 4600,
  },
];

export const BENGALURU_FULL_LOOP_PATH =
  'M 426 74 C 452 106, 468 142, 456 178 C 446 206, 424 218, 434 238 C 444 256, 464 264, 474 276 C 504 304, 514 348, 494 388 C 480 412, 460 426, 438 434 C 414 460, 386 472, 350 470 C 324 468, 304 466, 286 464 C 242 464, 194 446, 178 408 C 166 376, 176 346, 194 322 C 204 308, 214 300, 222 294 C 254 274, 282 252, 306 214 C 330 176, 344 134, 366 100 C 382 78, 404 72, 426 74';

export const FIRST_DATE_LIGHTBOX_SLIDES: LightboxSlide[] = [
  {
    url: FIRST_DATE_COVER_PHOTO.url,
    title: 'Our Little Adventure · Cover Selfie',
    caption: '26 October — A day that became one of our favourite memories.',
    dateLabel: '26 October',
    location: 'Bengaluru',
  },
  {
    url: '/assets/aistudio/IMG-20261026-WA0028_97a175af.jpg',
    title: 'Mystery Rooms, Indiranagar',
    caption: 'Our first challenge together!',
    dateLabel: '26 October',
    location: 'Indiranagar, Bengaluru',
  },
  {
    url: '/assets/aistudio/IMG-20261026-WA0066_e18be84e.jpg',
    title: 'Nexus Koramangala Mall',
    caption: 'A little pasta break, just for us.',
    dateLabel: '26 October',
    location: 'Koramangala, Bengaluru',
  },
  {
    url: '/assets/aistudio/IMG-20261026-WA0063_be79b01e.jpg',
    title: 'Leather Diary Making',
    caption: 'Making something we could keep forever.',
    dateLabel: '26 October',
    location: '716, 38th Cross Road, 4th T Block East, Pattabhirama Nagar',
  },
  {
    url: '/assets/aistudio/IMG-20261026-WA0069_51bae081.jpg',
    title: 'Aquarium Paradise',
    caption: 'A little world beneath the water.',
    dateLabel: '26 October',
    location: 'Aquarium Paradise, Bengaluru',
  },
];

export function getLightboxSlideIndexForStop(stopIndex: number): number {
  // Stops 0 (REVA start) and 5 (Back to REVA) map to slide 0 (Cover mirror selfie);
  // Stops 1..4 map to slides 1..4 respectively.
  if (stopIndex >= 1 && stopIndex <= 4) return stopIndex;
  return 0;
}
