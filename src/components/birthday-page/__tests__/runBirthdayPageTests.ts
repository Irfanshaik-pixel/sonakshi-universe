import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  TARGET_BIRTHDAY_END_MS,
  TARGET_BIRTHDAY_ISO_IST,
  TARGET_BIRTHDAY_MS,
  computeBirthday2027Countdown,
} from '../../../data/birthdayPhotoArchive';
import {
  BIRTHDAY_VIDEO_CONFIG,
  BIRTHDAY_YOUTUBE_URL,
  birthdayPhotoCollection,
  extractYouTubeVideoId,
  resolveBirthdayYouTubeVideo,
} from '../../../data/birthdayMediaConfig';
import { DEVELOPED_BIRTHDAY_CHARACTERS } from '../../birthday/birthdayRegistry';

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

const EXPECTED_UPLOADED_BIRTHDAY_FILES = [
  '/assets/aistudio/IMG-20261204-WA0031_e4f30aa6.jpg',
  '/assets/aistudio/IMG-20261204-WA0040_1bf95363.jpg',
  '/assets/aistudio/IMG-20261204-WA0132_16bdae69.jpg',
  '/assets/aistudio/IMG-20261204-WA0133_45015134.jpg',
  '/assets/aistudio/IMG-20261204-WA0135_4cc67c55.jpg',
  '/assets/aistudio/IMG-20261204-WA0172_5f1bef3d.jpg',
  '/assets/aistudio/IMG-20261204-WA0146_e77cea5a.jpg',
  '/assets/aistudio/IMG-20261204-WA0148_72052d7b.jpg',
  '/assets/aistudio/IMG-20261204-WA0150_5ddd6f7c.jpg',
  '/assets/aistudio/IMG20261204173411_8a8a3424.jpg',
  '/assets/aistudio/IMG20261204183108_cbef83ad.jpg',
  '/assets/aistudio/IMG20261204173443_add5d5e0.jpg',
  '/assets/aistudio/IMG20261204173538_4329e0f2.jpg',
  '/assets/aistudio/IMG20261204173349_a75cd76b.jpg',
  '/assets/aistudio/IMG20261204173441_0ebcbab6.jpg',
];

test('IST target constants match 2027-12-06 00:00:00 Asia/Kolkata', () => {
  assert.equal(TARGET_BIRTHDAY_ISO_IST, '2027-12-06T00:00:00+05:30');
  assert.equal(TARGET_BIRTHDAY_MS, Date.parse('2027-12-05T18:30:00Z'));
  assert.equal(TARGET_BIRTHDAY_END_MS - TARGET_BIRTHDAY_MS, 24 * 60 * 60 * 1000);
});

test('Countdown handles pre-midnight, celebration day, and post-birthday without negatives', () => {
  const pre = computeBirthday2027Countdown(TARGET_BIRTHDAY_MS - 1000);
  assert.equal(pre.phase, 'countdown');
  assert.equal(pre.seconds, 1);

  const exact = computeBirthday2027Countdown(TARGET_BIRTHDAY_MS);
  assert.equal(exact.phase, 'celebration');
  assert.equal(exact.days, 0);
  assert.equal(exact.seconds, 0);

  const after = computeBirthday2027Countdown(TARGET_BIRTHDAY_END_MS);
  assert.equal(after.phase, 'after');
  assert.equal(after.daysSinceCelebration, 1);
  assert.equal(after.days, 0);
});

test('birthdayPhotoCollection contains ONLY the exact 15 uploaded birthday photos with zero duplicates or invented captions', () => {
  assert.equal(birthdayPhotoCollection.length, 15);
  const actualPaths = birthdayPhotoCollection.map((p) => p.src);
  assert.deepEqual(actualPaths, EXPECTED_UPLOADED_BIRTHDAY_FILES);

  const seenIds = new Set<string>();
  const seenSrcs = new Set<string>();
  const publicDir = path.resolve(process.cwd(), 'public');

  for (const photo of birthdayPhotoCollection) {
    assert.ok(!seenIds.has(photo.id), `Duplicate id: ${photo.id}`);
    assert.ok(!seenSrcs.has(photo.src), `Duplicate src: ${photo.src}`);
    seenIds.add(photo.id);
    seenSrcs.add(photo.src);

    assert.equal(photo.caption, undefined, `No invented captions allowed on ${photo.id}`);
    assert.ok(photo.width && photo.width > 0 && photo.height && photo.height > 0);

    const filePath = path.join(publicDir, photo.src.replace(/^\/+/, ''));
    assert.ok(fs.existsSync(filePath), `Missing uploaded photo on disk: ${filePath}`);
    assert.ok(fs.statSync(filePath).size > 10000, `Suspiciously small image: ${filePath}`);
  }
});

test('No unrelated website section photos appear in birthdayPhotoCollection', () => {
  const forbiddenSubstrings = [
    'Playful_Bouquet_Portrait',
    'IMG-20261026',
    'IMG-20260910',
    'IMG_0145',
    'IMG_0147',
    'memory_photo_',
    'IMG-20261017',
    'Screenshot_2026-10-21',
    'file_00000000',
  ];
  for (const photo of birthdayPhotoCollection) {
    for (const forbidden of forbiddenSubstrings) {
      assert.ok(
        !photo.src.includes(forbidden),
        `Unrelated photo leaked into birthday gallery: ${photo.src}`
      );
    }
  }
});

test('Central YouTube config resolves exact supplied link https://youtu.be/BDaIBoCCeSQ', () => {
  assert.equal(BIRTHDAY_YOUTUBE_URL, 'https://youtu.be/BDaIBoCCeSQ');
  const resolved = resolveBirthdayYouTubeVideo(BIRTHDAY_VIDEO_CONFIG.url);
  assert.equal(resolved.status, 'valid');
  if (resolved.status === 'valid') {
    assert.equal(resolved.videoId, 'BDaIBoCCeSQ');
    assert.equal(resolved.isShorts, false);
    assert.equal(resolved.aspectRatio, '16 / 9');
    assert.ok(resolved.embedUrl.startsWith('https://www.youtube-nocookie.com/embed/BDaIBoCCeSQ?'));
    assert.ok(resolved.embedUrl.includes('rel=0'));
    assert.equal(resolved.watchUrl, 'https://www.youtube.com/watch?v=BDaIBoCCeSQ');
  }
});

test('YouTube URL parser supports watch, youtu.be, Shorts, empty, and rejects invalid URLs', () => {
  assert.deepEqual(extractYouTubeVideoId('https://www.youtube.com/watch?v=BDaIBoCCeSQ&t=12s'), {
    videoId: 'BDaIBoCCeSQ',
    isShorts: false,
  });
  assert.deepEqual(extractYouTubeVideoId('https://youtu.be/BDaIBoCCeSQ?si=test123'), {
    videoId: 'BDaIBoCCeSQ',
    isShorts: false,
  });
  assert.deepEqual(extractYouTubeVideoId('https://www.youtube.com/shorts/BDaIBoCCeSQ'), {
    videoId: 'BDaIBoCCeSQ',
    isShorts: true,
  });

  const shortsResolved = resolveBirthdayYouTubeVideo('https://www.youtube.com/shorts/BDaIBoCCeSQ');
  assert.equal(shortsResolved.status, 'valid');
  if (shortsResolved.status === 'valid') {
    assert.equal(shortsResolved.aspectRatio, '9 / 16');
  }

  assert.equal(resolveBirthdayYouTubeVideo('').status, 'empty');
  assert.equal(resolveBirthdayYouTubeVideo('https://example.com/not-youtube').status, 'invalid');
  assert.equal(resolveBirthdayYouTubeVideo('https://youtu.be/short').status, 'invalid');
});

test('All 11 existing birthday character letters remain preserved intact in birthdayRegistry', () => {
  assert.equal(DEVELOPED_BIRTHDAY_CHARACTERS.length, 11);
  const expectedIds = [
    'irfan',
    'snigdha',
    'eva',
    'shahul',
    'yusra',
    'oggy',
    'deekshith',
    'sowjanya',
    'rohan',
    'sheersh',
    'ramya',
  ];
  const actualIds = DEVELOPED_BIRTHDAY_CHARACTERS.map((c) => c.id);
  for (const id of expectedIds) {
    assert.ok(actualIds.includes(id as (typeof actualIds)[number]), `Missing character: ${id}`);
  }
});

console.log(`\nAll ${passed} Birthday Page isolation & media verification tests passed.`);
