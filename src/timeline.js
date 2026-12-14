export const FRAME_RATE = 30;
export const DURATION_SECONDS = 8;

export const animationTracks = {
  sphere: {
    interpolation: 'linear',
    keyframes: [
      { time: 0, position: [-3.2, 0.8, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
      { time: 2, position: [0, 1.35, 0.8], rotation: [0, Math.PI, 0], scale: [1.2, 1.2, 1.2] },
      { time: 4, position: [3.2, 0.8, 0], rotation: [0, Math.PI * 2, 0], scale: [1, 1, 1] },
      { time: 6, position: [0, 1.2, -0.8], rotation: [0, Math.PI * 3, 0], scale: [0.85, 0.85, 0.85] },
      { time: 8, position: [-3.2, 0.8, 0], rotation: [0, Math.PI * 4, 0], scale: [1, 1, 1] },
    ],
  },
  box: {
    interpolation: 'smooth',
    keyframes: [
      { time: 0, position: [3.2, 0.8, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
      { time: 2, position: [0, 1.1, -0.8], rotation: [Math.PI / 2, Math.PI / 2, 0], scale: [1.15, 1.15, 1.15] },
      { time: 4, position: [-3.2, 0.8, 0], rotation: [Math.PI, Math.PI, 0], scale: [1, 1, 1] },
      { time: 6, position: [0, 1.35, 0.8], rotation: [Math.PI * 1.5, Math.PI * 1.5, 0], scale: [0.85, 0.85, 0.85] },
      { time: 8, position: [3.2, 0.8, 0], rotation: [Math.PI * 2, Math.PI * 2, 0], scale: [1, 1, 1] },
    ],
  },
};

const lerp = (from, to, amount) => from + (to - from) * amount;
const lerpVector = (from, to, amount) => from.map((value, index) => lerp(value, to[index], amount));

export function easeInOut(amount) {
  return amount * amount * (3 - 2 * amount);
}

export function sampleKeyframes(keyframes, timeSeconds, interpolation = 'linear') {
  if (keyframes.length === 0) throw new RangeError('A keyframe track must contain at least one keyframe.');
  if (timeSeconds <= keyframes[0].time) return keyframes[0];
  const last = keyframes[keyframes.length - 1];
  if (timeSeconds >= last.time) return last;

  const nextIndex = keyframes.findIndex((keyframe) => keyframe.time >= timeSeconds);
  const start = keyframes[nextIndex - 1];
  const end = keyframes[nextIndex];
  const progress = (timeSeconds - start.time) / (end.time - start.time);
  const amount = interpolation === 'smooth' ? easeInOut(progress) : progress;

  return {
    time: timeSeconds,
    position: lerpVector(start.position, end.position, amount),
    rotation: lerpVector(start.rotation, end.rotation, amount),
    scale: lerpVector(start.scale, end.scale, amount),
  };
}

export class TimelineClock {
  constructor(durationSeconds = DURATION_SECONDS) {
    if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
      throw new RangeError('Timeline duration must be a positive number.');
    }
    this.durationSeconds = durationSeconds;
    this.timeSeconds = 0;
    this.isPlaying = false;
    this.lastTimestamp = null;
  }

  play(timestamp = performance.now()) {
    if (!this.isPlaying) {
      this.lastTimestamp = timestamp;
      this.isPlaying = true;
    }
  }

  pause() {
    this.isPlaying = false;
    this.lastTimestamp = null;
  }

  reset() {
    this.pause();
    this.timeSeconds = 0;
  }

  seek(timeSeconds) {
    if (!Number.isFinite(timeSeconds)) throw new RangeError('Timeline time must be finite.');
    this.timeSeconds = Math.min(this.durationSeconds, Math.max(0, timeSeconds));
  }

  update(timestamp) {
    if (!this.isPlaying) return this.timeSeconds;
    if (this.lastTimestamp === null) {
      this.lastTimestamp = timestamp;
      return this.timeSeconds;
    }
    const elapsedSeconds = Math.max(0, timestamp - this.lastTimestamp) / 1000;
    this.timeSeconds = (this.timeSeconds + elapsedSeconds) % this.durationSeconds;
    this.lastTimestamp = timestamp;
    return this.timeSeconds;
  }
}
