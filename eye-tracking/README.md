# Cursor gaze for layered 2D sprites

Standalone adaptation of Capri Guide’s cursor-to-gaze math. It maps pointer coordinates into a bounded offset in the head’s local axes. The host decides where the pointer comes from. No webcam, biometric tracking, global hooks, packages, timers, or artwork are included.

```js
import { gazeOffset } from './gaze.mjs';
const gaze = gazeOffset({
  pointer: { x: event.clientX, y: event.clientY },
  origin: { x: eyeAnchorX, y: eyeAnchorY },
  angle: headRotationRadians,
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
});
// Local sprite units. Tune max offsets per pose.
const pupilX = neutralPupilX + gaze.x * 7;
const pupilY = neutralPupilY + gaze.y * 4;
```

Use a head-relative anchor for each pose and clip each pupil to its own eye shape. Draw the lids over the pupils. A blink should affect the lids, not reset the gaze. An app that samples the screen-wide cursor must supply its own pointer coordinates. Pass null when pointer-to-eye tracking is not desired. This only supplies the gaze offset; Capri’s sprite layers, blink renderer, and desktop behavior are not included.

Run tests with `node --test gaze.test.mjs`.

License: [MIT](LICENSE), for this standalone code and its documentation only.
