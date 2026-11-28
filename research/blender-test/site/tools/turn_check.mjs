#!/usr/bin/env node
// Frame-stepped check of the Blender knight's facing and anchor: steps the sim, logs direction changes and the
// knight's ground position, and saves crops around the knight. Usage:
//   node tools/turn_check.mjs [--seconds=12] [--every=0.5] [--out=out/turn] [--knight=blender --path=turn --kset=plain ...]
import fs from 'node:fs';
import { serve, launch, parseArgs, attachConsole, extraParams } from './lib.mjs';

const args = parseArgs(process.argv.slice(2), { seconds: '12', every: '0.5', out: 'out/turn', warm: '0', knight: 'blender', path: 'turn', style: 'ACE2', crop: '260' });
fs.mkdirSync(args.out, { recursive: true });
const { srv, url } = await serve();
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const log = [];
attachConsole(page, log);
const qs = extraParams(args, ['seconds', 'every', 'out', 'crop'], new URLSearchParams({ capture: '1', hud: '0', n: '300' }));
await page.goto(url + 'index.html?' + qs.toString());
await page.waitForFunction(() => window.__mt && window.__mt.advance, null, { timeout: 120000 });
await page.evaluate(() => window.__mt.ready);
const C = +args.crop, steps = Math.round(+args.seconds * 60), every = Math.round(+args.every * 60);
const rows = [];
let lastDir = null, changes = 0;
for (let i = 0; i <= steps; i++) {
  if (i) await page.evaluate(() => window.__mt.advance(1));
  const s = await page.evaluate(() => {
    const g = window.__mtGame(), k = g.k;
    return { t: +g.time.toFixed(3), x: k.x, y: k.y, vx: k.vx, vy: k.vy, dir: g.bl ? g.bl.dirNames[k.dir] : null, wx: g.world.position.x, wy: g.world.position.y };
  });
  if (s.dir !== lastDir) { rows.push({ t: s.t, dir: s.dir, heading: +(Math.atan2(s.vy, s.vx) * 180 / Math.PI).toFixed(1) }); if (lastDir) changes++; lastDir = s.dir; }
  if (i % every === 0) {
    const sx = Math.round(s.x + s.wx - C / 2), sy = Math.round(s.y + s.wy - C * 0.7);
    await page.screenshot({ path: `${args.out}/f_${String(i).padStart(4, '0')}.png`, clip: { x: Math.max(0, sx), y: Math.max(0, sy), width: C, height: C } });
  }
}
console.log(JSON.stringify({ changes, sequence: rows, console: log }, null, 0));
await browser.close(); srv.close();
