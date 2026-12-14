import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createZap, ZAP_START_MS, ZAP_END_MS} from './redline.mjs';
import {createTeleport, TELEPORT_MS} from './diagonal-shatter.mjs';

// Record drawing operations without requiring a browser or a canvas package.
function recorder() {
  const ops = [];
  const ctx = {ops, canvas:{width:200,height:360}};
  for (const name of [
    'save','restore','beginPath','closePath','moveTo','lineTo','rect','clip',
    'translate','rotate','scale','transform','fill','stroke','drawImage','fillRect'
  ]) ctx[name] = (...args) => {
    for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a));
    ops.push([name, ...args]);
  };
  return ctx;
}

function balanced(ctx) {
  let depth = 0;
  for (const [name] of ctx.ops) {
    if (name === 'save') depth++;
    if (name === 'restore') depth--;
    assert.ok(depth >= 0);
  }
  assert.equal(depth, 0);
}

const a = {x:155, y:215}, b = {x:690, y:280};
test('no early, expired, missing-tip or zero-distance discharge', () => {
  const zap = createZap(), ctx = recorder();
  for (const t of [0, ZAP_START_MS - 0.01, ZAP_END_MS, NaN]) zap(ctx,t,a,b);
  zap(ctx,200,null,b);
  zap(ctx,200,a,a);
  assert.equal(ctx.ops.length, 0);
});

test('both directions originate at the moving tip and reach the target on time', () => {
  const zap = createZap();
  for (const [from, to] of [[a,b],[b,a]]) {
    const ctx = recorder();
    assert.equal(zap(ctx,125,from,to).progress,0);
    assert.equal(zap(ctx,216,from,to).hit,false);
    assert.equal(zap(ctx,217,from,to).hit,true);
    assert.deepEqual(ctx.ops.find(op=>op[0]==='translate'),['translate',from.x,from.y]);
    assert.equal(ctx.ops.find(op=>op[0]==='rotate')[1],Math.atan2(to.y-from.y,to.x-from.x));
    balanced(ctx);
  }
});

test('teleport uses each registered sprite at its own endpoint and reuses dye buffers', t => {
  const old = globalThis.document;
  t.after(() => {
    if (old === undefined) delete globalThis.document;
    else globalThis.document = old;
  });
  let made = 0;
  globalThis.document = {createElement() {
    made++;
    const layer = recorder();
    return Object.assign(layer.canvas,{getContext:()=>layer});
  }};
  const from = {...a,image:{width:200,height:320}};
  const to = {...b,image:{width:250,height:280},pivotX:80,pivotY:120};
  const teleport = createTeleport();
  for (const ms of [-1,0,94,260,369,430,575,719,TELEPORT_MS]) {
    const ctx = recorder();
    teleport(ctx,ms,from,to);
    if (ms < 0) assert.deepEqual(ctx.ops,[['drawImage',from.image,55,55,200,320]]);
    if (ms >= TELEPORT_MS) assert.deepEqual(ctx.ops,[['drawImage',to.image,610,160,250,280]]);
    if (ms === 369) assert.ok(!ctx.ops.some(op=>op[0]==='drawImage'));
    if (ms === 94 || ms === 575) {
      const expected = ms === 94 ? from : to;
      assert.ok(ctx.ops.some(op=>op[0] === 'drawImage' && op[1] === expected.image));
    }
    balanced(ctx);
  }
  assert.equal(made,2);
});
