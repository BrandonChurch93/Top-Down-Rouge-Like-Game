#!/usr/bin/env node
// Deterministic script-time check: capture=1, warm, then N frame steps (one sim step + one render each), same seed.
// Usage: node tools/step_time.mjs [--steps=600] [--configs="knight=painted;knight=both;knight=blender&path=turn"] [--style=ACE2]
import { serve, launch, parseArgs } from './lib.mjs';
const args = parseArgs(process.argv.slice(2), { steps: '600', warm: '10', style: 'ACE2', configs: 'knight=painted;knight=both;knight=blender&path=turn;knight=both&attack=1' });
const { srv, url } = await serve();
const browser = await launch();
const out = [];
for (const c of args.configs.split(';')) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const qs = new URLSearchParams({ style: args.style, capture: '1', hud: '0', n: '300', warm: args.warm });
  for (const [k, v] of new URLSearchParams(c)) qs.set(k, v);
  await page.goto(url + 'index.html?' + qs);
  await page.waitForFunction(() => window.__mt && window.__mt.advance, null, { timeout: 120000 });
  await page.evaluate(() => window.__mt.ready);
  await page.evaluate(() => { window.__mt.advance(30); window.__mt.resetStats(); });
  await page.evaluate(n => { for (let i = 0; i < n; i++) window.__mt.advance(1); }, +args.steps);
  const s = await page.evaluate(() => window.__mt.stats());
  out.push({ config: c, steps: s.frames, simMsAvg: s.simMsAvg, simMsP95: s.simMsP95, renderMsAvg: s.renderMsAvg, renderMsP95: s.renderMsP95, sprites: s.spritesDrawn, draws: s.drawCalls });
  await page.close();
}
console.log(JSON.stringify({ note: 'MEASURED, software WebGL (SwiftShader), 2-core cloud machine, no GPU; frame-stepped, same seed', results: out }, null, 1));
await browser.close(); srv.close();
