# Orbit / Keyframe Studio

A small 3D keyframe animation study built with Three.js and Vite. A sphere and a box move through the same five timeline keys using different interpolation modes. The timeline includes Play, Pause, Reset, and drag-to-scrub controls.

## Run locally

Requirements: Node.js 18 or newer.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production build with `npm run build`; run the timeline unit tests with `npm test`.

## Timeline and animation state

`src/timeline.js` owns the shared clock, duration, frame rate, keyframe states, and interpolation functions. Each keyframe stores its timestamp in seconds plus position, Euler rotation, and scale vectors. Key times are 0, 2, 4, 6, and 8 seconds; the full loop is 8 seconds at a displayed 30 fps (240 frames).

The scene samples each object from its neighboring keys. The sphere uses linear interpolation, `p(u) = (1 - u)p0 + up1`, while the box uses smoothstep easing, `u²(3 - 2u)`. Both position and rotation/scale components are interpolated. The preview labels and curve diagrams make the constant-speed and eased motion easy to compare.

The clock advances from `requestAnimationFrame` timestamps using elapsed seconds, rather than assuming a fixed amount per rendered frame. That keeps motion speed consistent across display refresh rates. Pause preserves the current time; Reset pauses and restores time zero and its initial poses. Seeking pauses playback and evaluates the selected time immediately. The first and last keyframes of each track have matching poses, so wrapping the 8-second clock does not jump to a different position or scale.

## Files

- `src/timeline.js` — reusable keyframe sampler and elapsed-time clock
- `src/main.js` — Three.js scene, rendering, transport controls, and timeline UI wiring
- `test/timeline.test.js` — interpolation, endpoint, pause/reset, and loop tests
