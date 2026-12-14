import test from 'node:test';
import assert from 'node:assert/strict';
import { easeInOut, sampleKeyframes, TimelineClock } from '../src/timeline.js';

const keys = [
  { time: 0, position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { time: 2, position: [10, 4, -2], rotation: [2, 4, 6], scale: [3, 5, 7] },
];

test('linear interpolation fills the midpoint of a keyframe segment', () => {
  assert.deepEqual(sampleKeyframes(keys, 1), {
    time: 1,
    position: [5, 2, -1],
    rotation: [1, 2, 3],
    scale: [2, 3, 4],
  });
});

test('smooth interpolation eases toward the next keyframe', () => {
  const eased = sampleKeyframes(keys, 0.5, 'smooth');
  assert.equal(easeInOut(0.25), 0.15625);
  assert.ok(Math.abs(eased.position[0] - 1.5625) < 1e-10);
  assert.ok(eased.position[0] < sampleKeyframes(keys, 0.5).position[0]);
});

test('sampling clamps to endpoint poses and rejects empty tracks', () => {
  assert.equal(sampleKeyframes(keys, -1), keys[0]);
  assert.equal(sampleKeyframes(keys, 3), keys[1]);
  assert.throws(() => sampleKeyframes([], 0), RangeError);
});

test('clock advances by elapsed time, pauses, and resets cleanly', () => {
  const clock = new TimelineClock(8);
  clock.play(100);
  assert.equal(clock.update(1100), 1);
  clock.pause();
  assert.equal(clock.update(3100), 1);
  clock.seek(5);
  clock.reset();
  assert.equal(clock.timeSeconds, 0);
  assert.equal(clock.isPlaying, false);
});

test('clock wraps after duration without relying on frame count', () => {
  const clock = new TimelineClock(8);
  clock.play(0);
  assert.equal(clock.update(9000), 1);
});
