import assert from 'node:assert/strict';
import {
  computeDampedDragOffset,
  detectSwipeAxis,
  evaluateSwipeRelease,
} from '../../../lib/swipeGesture';

function runTest(name: string, fn: () => void) {
  try {
    fn();
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    throw err;
  }
}

runTest('detectSwipeAxis stays undecided below threshold and locks cleanly', () => {
  assert.equal(detectSwipeAxis(4, 3), null);
  assert.equal(detectSwipeAxis(-14, 4), 'horizontal');
  assert.equal(detectSwipeAxis(5, 16), 'vertical');
  assert.equal(detectSwipeAxis(12, 12), 'vertical');
});

runTest('computeDampedDragOffset clamps drag and applies edge resistance at boundaries', () => {
  assert.equal(computeDampedDragOffset(-90, true, true, 200), -90);
  assert.equal(computeDampedDragOffset(-350, true, true, 200), -200);
  // Boundary resistance when cannot advance
  assert.equal(computeDampedDragOffset(-100, false, true, 200), -28);
  assert.equal(computeDampedDragOffset(100, true, false, 200), 28);
});

runTest('evaluateSwipeRelease triggers next/prev for clear horizontal swipes and fast flicks', () => {
  const nextByDistance = evaluateSwipeRelease({
    dx: -64,
    dy: 8,
    durationMs: 320,
    lockedAxis: 'horizontal',
    canGoNext: true,
    canGoPrev: true,
  });
  assert.deepEqual(nextByDistance, {
    triggered: true,
    direction: 'next',
    numericDirection: 1,
  });

  const prevByFlick = evaluateSwipeRelease({
    dx: 28,
    dy: 4,
    durationMs: 55,
    lockedAxis: 'horizontal',
    canGoNext: true,
    canGoPrev: true,
  });
  assert.deepEqual(prevByFlick, {
    triggered: true,
    direction: 'prev',
    numericDirection: -1,
  });
});

runTest('evaluateSwipeRelease ignores vertical scroll gestures, weak drags, and blocked boundaries', () => {
  const verticalScroll = evaluateSwipeRelease({
    dx: -80,
    dy: 14,
    durationMs: 200,
    lockedAxis: 'vertical',
    canGoNext: true,
    canGoPrev: true,
  });
  assert.equal(verticalScroll.triggered, false);

  const weakDrag = evaluateSwipeRelease({
    dx: -20,
    dy: 2,
    durationMs: 400,
    lockedAxis: 'horizontal',
    canGoNext: true,
    canGoPrev: true,
  });
  assert.equal(weakDrag.triggered, false);

  const blockedBoundary = evaluateSwipeRelease({
    dx: 90,
    dy: 6,
    durationMs: 240,
    lockedAxis: 'horizontal',
    canGoNext: true,
    canGoPrev: false,
  });
  assert.equal(blockedBoundary.triggered, false);
});

console.log('All 4 swipe gesture verification tests passed.');
