import type { BirthdayCharacterId } from './birthdayTypes';

export type CorridorBayKey = 'library' | 'twilight' | 'alcove' | 'salon' | 'grand_finale';

export interface CorridorLightPoint {
  left: string;
  top: string;
  size: string;
  duration: number;
  delay: number;
  tint: 'amber' | 'rose' | 'twilight';
}

export interface CorridorFairyBulb {
  left: string;
  top: string;
  duration: number;
  delay: number;
}

export interface CorridorBayMeta {
  key: CorridorBayKey;
  imageUrl: string;
  alt: string;
  moodTint: string;
  hasRainWindows: boolean;
  rainRegionClass?: string;
  hasStarRibbons?: boolean;
  lights: CorridorLightPoint[];
  fairyBulbs: CorridorFairyBulb[];
}

export interface CorridorStationSpec {
  id: BirthdayCharacterId;
  orderNumber: number;
  name: string;
  bay: CorridorBayKey;
  bayLabel: string;
  /** Which side the character rests/presents on (desk & CTA sit cleanly opposite on desktop). */
  characterSide: 'left' | 'right';
  /** Subtle personality rhythm for arrival & idle animations. */
  personality: 'reflective' | 'playful_warm' | 'enthusiastic' | 'relaxed' | 'gentle' | 'protective_fun' | 'tall_warm' | 'alcove';
  /** Spacious corridor full-body height classes preserving natural human proportions (Deekshith ~6'4" tallest!). */
  corridorHeightClass: string;
  /** Subtle accent tagline for reserved stations (07, 08, 09, 11) — zero invented avatars. */
  stationAtmosphereNote: string;
}

export const CORRIDOR_BAYS: Record<CorridorBayKey, CorridorBayMeta> = {
  library: {
    key: 'library',
    imageUrl: '/assets/birthday/corridor/corridor_arch_library.jpg',
    alt: 'Grand burgundy and dark cherrywood library corridor bay with carved bookshelves, draped velvet curtains, glowing brass sconces, blush peonies, and chandeliers receding into perspective',
    moodTint: 'rgba(255, 198, 122, 0.14)',
    hasRainWindows: false,
    lights: [
      { left: '9%', top: '28%', size: '170px', duration: 4.3, delay: 0.2, tint: 'amber' },
      { left: '60%', top: '22%', size: '240px', duration: 5.7, delay: 1.1, tint: 'amber' },
      { left: '84%', top: '34%', size: '165px', duration: 3.9, delay: 0.6, tint: 'rose' },
    ],
    fairyBulbs: [
      { left: '6%', top: '7%', duration: 2.9, delay: 0.1 },
      { left: '14%', top: '12%', duration: 3.6, delay: 0.9 },
      { left: '37%', top: '9%', duration: 2.7, delay: 1.4 },
      { left: '46%', top: '19%', duration: 3.4, delay: 0.5 },
      { left: '79%', top: '11%', duration: 3.1, delay: 1.7 },
    ],
  },
  twilight: {
    key: 'twilight',
    imageUrl: '/assets/birthday/corridor/corridor_twilight_windows.jpg',
    alt: 'Spacious rainy twilight mansion corridor bay with tall arched indigo windows, golden bokeh lights outside, burgundy velvet drapes, polished wood reflections, and blush peonies',
    moodTint: 'rgba(148, 184, 240, 0.13)',
    hasRainWindows: true,
    rainRegionClass: 'left-[2%] top-[4%] w-[36%] h-[78%]',
    lights: [
      { left: '56%', top: '10%', size: '220px', duration: 5.2, delay: 0.4, tint: 'amber' },
      { left: '83%', top: '31%', size: '185px', duration: 4.1, delay: 1.3, tint: 'amber' },
      { left: '18%', top: '44%', size: '210px', duration: 6.4, delay: 0.8, tint: 'twilight' },
    ],
    fairyBulbs: [
      { left: '48%', top: '8%', duration: 3.2, delay: 0.3 },
      { left: '58%', top: '12%', duration: 2.8, delay: 1.1 },
      { left: '69%', top: '28%', duration: 3.7, delay: 0.6 },
      { left: '82%', top: '30%', duration: 2.6, delay: 1.5 },
    ],
  },
  alcove: {
    key: 'alcove',
    imageUrl: '/assets/birthday/corridor/corridor_peony_alcove.jpg',
    alt: 'Burgundy damask corridor bay with a velvet-curtained cushioned reading alcove, lush blush-pink peonies, framed botanical art, warm wall sconces, and receding hallway arches',
    moodTint: 'rgba(242, 184, 198, 0.14)',
    hasRainWindows: false,
    lights: [
      { left: '18%', top: '26%', size: '175px', duration: 4.6, delay: 0.5, tint: 'rose' },
      { left: '39%', top: '33%', size: '160px', duration: 3.8, delay: 1.4, tint: 'amber' },
      { left: '70%', top: '24%', size: '220px', duration: 5.5, delay: 0.2, tint: 'amber' },
      { left: '91%', top: '26%', size: '175px', duration: 4.2, delay: 1.8, tint: 'rose' },
    ],
    fairyBulbs: [
      { left: '30%', top: '5%', duration: 2.8, delay: 0.2 },
      { left: '41%', top: '14%', duration: 3.5, delay: 0.9 },
      { left: '48%', top: '13%', duration: 2.9, delay: 1.6 },
      { left: '61%', top: '22%', duration: 3.3, delay: 0.4 },
      { left: '86%', top: '6%', duration: 3.1, delay: 1.2 },
    ],
  },
  salon: {
    key: 'salon',
    imageUrl: '/assets/birthday/salon/birthday_salon_bg.jpg',
    alt: 'Candlelit burgundy damask study bay with dark cherrywood bookshelves, tall arched rainy twilight windows, velvet curtains, brass candelabras, and blush peonies',
    moodTint: 'rgba(255, 206, 134, 0.14)',
    hasRainWindows: true,
    rainRegionClass: 'left-[35%] top-[16%] w-[16%] h-[48%]',
    lights: [
      { left: '16%', top: '28%', size: '185px', duration: 4.9, delay: 0.3, tint: 'amber' },
      { left: '56%', top: '34%', size: '190px', duration: 4.1, delay: 1.1, tint: 'amber' },
      { left: '77%', top: '34%', size: '200px', duration: 5.4, delay: 0.7, tint: 'rose' },
    ],
    fairyBulbs: [
      { left: '11%', top: '8%', duration: 3.0, delay: 0.2 },
      { left: '26%', top: '15%', duration: 3.6, delay: 1.0 },
      { left: '46%', top: '16%', duration: 2.8, delay: 1.5 },
      { left: '66%', top: '14%', duration: 3.4, delay: 0.6 },
      { left: '85%', top: '10%', duration: 2.9, delay: 1.3 },
    ],
  },
  grand_finale: {
    key: 'grand_finale',
    imageUrl: '/assets/birthday/corridor/corridor_grand_hearth.jpg',
    alt: 'Grand vaulted dark cherrywood corridor hall with twin glowing crystal chandeliers, hanging antique-gold star ribbons, tall burgundy velvet curtains, candlelit brass candelabras, and a twilight garden archway ahead',
    moodTint: 'rgba(255, 212, 146, 0.16)',
    hasRainWindows: false,
    hasStarRibbons: true,
    lights: [
      { left: '50%', top: '14%', size: '290px', duration: 5.3, delay: 0.2, tint: 'amber' },
      { left: '19%', top: '38%', size: '175px', duration: 4.1, delay: 1.2, tint: 'amber' },
      { left: '81%', top: '39%', size: '185px', duration: 4.5, delay: 0.6, tint: 'rose' },
      { left: '92%', top: '52%', size: '195px', duration: 3.7, delay: 1.5, tint: 'amber' },
    ],
    fairyBulbs: [
      { left: '14%', top: '6%', duration: 2.7, delay: 0.1 },
      { left: '23%', top: '13%', duration: 3.4, delay: 0.8 },
      { left: '34%', top: '26%', duration: 2.9, delay: 1.4 },
      { left: '72%', top: '21%', duration: 3.3, delay: 0.5 },
      { left: '83%', top: '10%', duration: 2.8, delay: 1.2 },
    ],
  },
};

/**
 * Exact 11 sequential corridor stations for every contributor who wrote a birthday letter:
 * 01 Irfan -> 02 Snigdha -> 03 Eva -> 04 Shahul -> 05 Yusra -> 06 Oggy
 * -> 07 Deekshith (6'4" tallest!) -> 08 Sowjanya -> 09 Rohan -> 10 Sheersh Gupta -> 11 Ramya
 */
export const CORRIDOR_STATIONS: CorridorStationSpec[] = [
  {
    id: 'irfan',
    orderNumber: 1,
    name: 'Irfan',
    bay: 'library',
    bayLabel: 'Bay 01 · The Library Archway',
    characterSide: 'left',
    personality: 'reflective',
    corridorHeightClass: 'h-[315px] sm:h-[400px] lg:h-[464px]',
    stationAtmosphereNote: 'Waiting beside the cherrywood bookshelves where this little universe began.',
  },
  {
    id: 'snigdha',
    orderNumber: 2,
    name: 'Snigdha',
    bay: 'alcove',
    bayLabel: 'Bay 02 · The Peony Reading Alcove',
    characterSide: 'right',
    personality: 'playful_warm',
    corridorHeightClass: 'h-[296px] sm:h-[378px] lg:h-[438px]',
    stationAtmosphereNote: 'Smiling by the velvet reading nook with donuts, chaos, and love.',
  },
  {
    id: 'eva',
    orderNumber: 3,
    name: 'Eva',
    bay: 'twilight',
    bayLabel: 'Bay 03 · The Rainy Twilight Gallery',
    characterSide: 'left',
    personality: 'enthusiastic',
    corridorHeightClass: 'h-[298px] sm:h-[380px] lg:h-[440px]',
    stationAtmosphereNote: 'Standing by the tall arched twilight windows, bursting to share her letter.',
  },
  {
    id: 'shahul',
    orderNumber: 4,
    name: 'Shahul',
    bay: 'salon',
    bayLabel: 'Bay 04 · The Candlelit Study',
    characterSide: 'right',
    personality: 'relaxed',
    corridorHeightClass: 'h-[314px] sm:h-[398px] lg:h-[462px]',
    stationAtmosphereNote: 'Relaxed in the warm amber glow with his Tamil-English birthday note.',
  },
  {
    id: 'yusra',
    orderNumber: 5,
    name: 'Yusra',
    bay: 'alcove',
    bayLabel: 'Bay 05 · The Blush Peony Nook',
    characterSide: 'left',
    personality: 'gentle',
    corridorHeightClass: 'h-[296px] sm:h-[378px] lg:h-[438px]',
    stationAtmosphereNote: 'Waiting gently beside the blush peonies with a bond from day one of college.',
  },
  {
    id: 'oggy',
    orderNumber: 6,
    name: 'Oggy',
    bay: 'library',
    bayLabel: 'Bay 06 · The Crimson Runner Hall',
    characterSide: 'right',
    personality: 'protective_fun',
    corridorHeightClass: 'h-[310px] sm:h-[394px] lg:h-[456px]',
    stationAtmosphereNote: 'Cheering for his GOAT down the chandelier-lit gallery.',
  },
  {
    id: 'deekshith',
    orderNumber: 7,
    name: 'Deekshith',
    bay: 'grand_finale',
    bayLabel: 'Bay 07 · The Grand Vaulted Hall',
    characterSide: 'left',
    personality: 'tall_warm',
    // Visibly tallest (~6'4" / 193 cm) on the exact same floor baseline with generous vaulted ceiling headroom!
    corridorHeightClass: 'h-[364px] sm:h-[468px] lg:h-[548px]',
    stationAtmosphereNote: 'Standing tall beneath the vaulted cherrywood arches with a warm smile and his letter.',
  },
  {
    id: 'sowjanya',
    orderNumber: 8,
    name: 'Sowjanya',
    bay: 'alcove',
    bayLabel: 'Bay 08 · The Garden Peony Alcove',
    characterSide: 'right',
    personality: 'gentle',
    corridorHeightClass: 'h-[296px] sm:h-[378px] lg:h-[438px]',
    stationAtmosphereNote: 'Waiting warmly beside the dusty-rose peonies with eight years of memories and her letter.',
  },
  {
    id: 'rohan',
    orderNumber: 9,
    name: 'Rohan',
    bay: 'twilight',
    bayLabel: 'Bay 09 · The Twilight Conservatory Archway',
    characterSide: 'left',
    personality: 'relaxed',
    corridorHeightClass: 'h-[312px] sm:h-[396px] lg:h-[460px]',
    stationAtmosphereNote: 'Waiting calmly beside the twilight windows with an easy smile and his letter.',
  },
  {
    id: 'sheersh',
    orderNumber: 10,
    name: 'Sheersh Gupta',
    bay: 'salon',
    bayLabel: 'Bay 10 · The Elder Brother Study Alcove',
    characterSide: 'right',
    personality: 'protective_fun',
    corridorHeightClass: 'h-[314px] sm:h-[398px] lg:h-[462px]',
    stationAtmosphereNote: 'Standing arms-crossed in the warm amber study glow with a playful grin and his letter.',
  },
  {
    id: 'ramya',
    orderNumber: 11,
    name: 'Ramya',
    bay: 'alcove',
    bayLabel: 'Bay 11 · The Blush Peony Gallery Alcove',
    characterSide: 'left',
    personality: 'gentle',
    corridorHeightClass: 'h-[296px] sm:h-[378px] lg:h-[438px]',
    stationAtmosphereNote: 'Waiting warmly beside the blush peonies with a gentle smile and her birthday letter.',
  },
];
