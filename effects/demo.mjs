import { gazeOffset } from '../eye-tracking/gaze.mjs';
import { createTeleport, TELEPORT_MS } from './diagonal-shatter.mjs';
import { createZap } from './redline.mjs';

const find = selector => document.querySelector(selector);
const stage = find('canvas'), ctx = stage.getContext('2d');
const scrub = find('input'), status = find('#status');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const teleport = createTeleport(), zap = createZap();
const pads = [188, 712];
const sprite = document.createElement('canvas');
sprite.width = 292;
sprite.height = 420;
const pen = sprite.getContext('2d');
let pointer = null, mode = 'Teleport', start = 0, time = 0, raf = 0;
const duration = () => mode === 'Teleport' ? TELEPORT_MS : 500;
const side = () => mode === 'Teleport' && time >= TELEPORT_MS ? 1 - start : start;

function polygon(points, color) {
  pen.beginPath();
  for (const p of points) pen.lineTo(...p);
  pen.closePath();
  pen.fillStyle = color;
  pen.fill();
}

function drawSprite(x, dir) {
  pen.clearRect(0, 0, sprite.width, sprite.height);
  pen.save();
  pen.translate(146, 210);
  polygon([[-70,-44],[32,-147],[91,-65],[32,132],[-36,173]], '#7336ff');
  polygon([[-86,-63],[-17,-171],[58,-112],[88,-7],[12,159],[-47,68]], '#ff2152');
  polygon([[-47,42],[42,26],[10,114]], '#160f23');
  polygon([[-78,-77],[69,-87],[83,-12],[-45,3]], '#39f699');
  for (const ex of [-32, 32]) {
    const offset = gazeOffset({ pointer, origin:{ x, y:205 }, reducedMotion:reduced.matches });
    pen.fillStyle = '#100c1f';
    pen.beginPath();
    pen.ellipse(ex,-40,21,25,0,0,Math.PI*2);
    pen.fill();
    pen.fillStyle = '#ebfbff';
    pen.beginPath();
    pen.arc(ex+10*offset.x,-40+12*offset.y,9,0,Math.PI*2);
    pen.fill();
  }
  polygon([[50*dir,8],[96*dir,0],[134*dir,14],[69*dir,32]], '#fff4f6');
  pen.restore();
}

function draw(ms) {
  time = Math.max(0, Math.min(ms, duration()));
  const x = pads[start], dest = pads[1-start], dir = 1 - 2*start;
  const swapped = mode === 'Teleport' && time >= 330;
  drawSprite(swapped ? dest : x, swapped ? -dir : dir);
  ctx.clearRect(0,0,900,490);
  for (const px of pads) {
    ctx.strokeStyle = '#595277';
    ctx.beginPath();
    ctx.arc(px,259,22,0,Math.PI*2);
    ctx.stroke();
    ctx.fillStyle = '#65607a';
    ctx.fillRect(px-50,450,100,2);
  }
  if (mode === 'Teleport') {
    teleport(ctx,time,{image:sprite,x,y:245},{image:sprite,x:dest,y:245});
  } else {
    ctx.drawImage(sprite,x-146,35);
    zap(ctx,time,{x:x+134*dir,y:259},{x:dest,y:259});
  }
  scrub.value = Math.round(time);
  status.value = mode + ' · ' + Math.round(time) + ' ms';
}

function replay() {
  cancelAnimationFrame(raf);
  scrub.max = duration();
  if (reduced.matches) return draw(duration());
  const epoch = performance.now();
  function frame(now) {
    draw(now-epoch);
    if (time < duration()) raf = requestAnimationFrame(frame);
  }
  frame(epoch);
}

function begin(next) {
  start = side();
  mode = next;
  replay();
}

find('#jump').onclick = () => begin('Teleport');
find('#arc').onclick = () => begin('Zap');
find('#play').onclick = replay;
find('#reset').onclick = () => {
  cancelAnimationFrame(raf);
  mode = 'Teleport';
  start = 0;
  scrub.max = duration();
  draw(0);
};
scrub.oninput = () => {
  cancelAnimationFrame(raf);
  draw(Number(scrub.value));
};
stage.onpointermove = event => {
  const rect = stage.getBoundingClientRect();
  pointer = {x:(event.clientX-rect.left)*900/rect.width, y:(event.clientY-rect.top)*490/rect.height};
  draw(time);
};
stage.onpointerleave = () => { pointer = null; draw(time); };
reduced.onchange = () => {
  cancelAnimationFrame(raf);
  draw(duration());
};
if (reduced.matches) find('#help').textContent = 'Reduced motion is on. Use the slider to inspect each frame manually.';
draw(0);
