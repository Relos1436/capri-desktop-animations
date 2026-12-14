# Motion lab

Draw Diagonal Shatter and fingertip Redline on a Canvas 2D context. The demo connects both effects to [cursor-following eyes](../eye-tracking/). Everything runs locally with a geometric test sprite. The animated [gallery](../README.md) shows the character renders.

## Try it

[Download the offline demo](https://github.com/Relos1436/capri-desktop-animations/releases/download/guide-r1/Capri-Motion-Lab.html) and open it directly in a browser. To rebuild that file from the repository root, run `node effects/pack-demo.mjs`.

### Run from source

From the repository root, run `python -m http.server 8000 --bind 127.0.0.1` and open [the demo](http://127.0.0.1:8000/effects/). You can also use any static server that serves `.mjs` as JavaScript. Directly opening the HTML file may block module imports.

- Move the pointer over the stage to steer the eyes.
- **Teleport** switches ends. **Zap** fires toward the opposite marker.
- Drag **Frame** to inspect the current effect. **Replay** repeats the same shot.
- Reduced motion skips automatic playback and pointer tracking. Manual scrubbing remains available.

## Use your own artwork

Create each renderer once. Call it with elapsed milliseconds from the start of the action. Clear the previous frame first, and draw any background before the effect. Use the same logical units for the artwork, pivots and endpoints. You can scale the context once for device pixel ratio.

```js
import { createTeleport, TELEPORT_MS } from './diagonal-shatter.mjs';
import { createZap, ZAP_START_MS, ZAP_END_MS } from './redline.mjs';

const teleport = createTeleport({ teleport: '#ff2152' });
const zap = createZap({ zap: '#ff2152' });

// standing and seated are loaded transparent images or current frame canvases.
const from = { image: standing, x: 185, y: 240, width: 220, height: 420 };
const to = { image: seated, x: 710, y: 285, width: 244, height: 320 };

function transferFrame(ctx, elapsedMs) {
  teleport(ctx, elapsedMs, from, to);
}

function pointingFrame(ctx, elapsedMs, tip, target) {
  // Draw the pointing pose first. Pass the current fingertip every frame.
  zap(ctx, elapsedMs, tip, target);
}
```

### Diagonal Shatter

The module draws the sprite and the effect together. It splits the source into 14 angled pieces, collapses them into a slit, sends a narrow streak at 330 ms, starts the destination seam at 390 ms and finishes rebuilding at **721 ms**. Keep both endpoints fixed for the shot.

Each endpoint takes the seam center `x, y` and an `image`. Optional `width, height` specify the display dimensions. The optional `pivotX, pivotY` are measured from the top left in those display units and default to the center. Keep visible pixels within 163 units horizontally and 238 units vertically of the pivot. For wide poses use `wide: true` for a horizontal range of 211 units. Resize large art using the display dimensions. The renderer reuses two temporary canvases for tinted slices.

### Fingertip Redline

This is an overlay. Both `tip` and `target` are points with `x, y`. The reach starts at zero, charge begins at **125 ms**, impact starts around **217 ms** and the last sparks clear by **409 ms**. Supply a null tip to suppress the shot. Stop calling the renderer on interruption. The module draws in either direction and includes no arm animation or audio.

The two factories accept independent color overrides. Both use `violet` and `ink`. The teleport also uses `paper`. The host controls scheduling, reduced motion, target selection and drawing order. No desktop integration, accounts or network requests are required.

## Tests

From the repository root run `node --test eye-tracking/gaze.test.mjs effects/effects.test.mjs`. These tests check gaze math, timing and canvas calls. Use the demo for a visual check.
