#!/usr/bin/env node
// Real-time frame-rate measurement, headless. NOTE: numbers are SOFTWARE WebGL (SwiftShader)
// on a 2-core cloud machine with no GPU: compare configurations against each other, not against phones.
// Usage: node tools/measure.mjs [--seconds=20] [--configs="A:300,ACE:300,ACE:600,ACE:300:-lightmap"]
//   config = style[:n[:fx]][|url params]   e.g. "ACE2:300|knight=painted,ACE2:300|knight=both&kset=plain"
//   (fx uses the ?fx= syntax, e.g. none,shadows or -lightmap,-embers); other --key=value args go to every page's URL
import { serve, launch, parseArgs, attachConsole, extraParams } from './lib.mjs';

const args = parseArgs(process.argv.slice(2), { seconds: '20', configs: 'A:300,ACE:300', size: '1280x720', warm: '5' });
const [W, H] = args.size.split('x').map(Number);
const configs = args.configs.split(',').map(c => { const [main, extra = ''] = c.split('|'); const [style, n = '300', ...fx] = main.split(':'); return { style, n, fx: fx.join(':'), extra }; });
const { srv, url } = await serve();
const browser = await launch();
const results = [];
for (const c of configs) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const log = [];
  attachConsole(page, log);
  const qs = new URLSearchParams({ style: c.style, n: c.n, hud: '0', warm: args.warm });
  if (c.fx) qs.set('fx', c.fx);
  extraParams(args, ['seconds', 'configs', 'size', 'warm'], qs);
  for (const [k, v] of new URLSearchParams(c.extra)) qs.set(k, v);
  await page.goto(url + 'index.html?' + qs.toString());
  await page.waitForFunction(() => window.__mt && window.__mt.stats, null, { timeout: 120000 });
  await page.evaluate(() => window.__mt.ready);
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__mt.resetStats());
  await page.waitForTimeout(parseFloat(args.seconds) * 1000);
  const s = await page.evaluate(() => window.__mt.stats());
  const bl = await page.evaluate(() => window.__mt.blender);
  results.push({ blender: bl, config: `${c.style} n=${c.n}${c.fx ? ' fx=' + c.fx : ''}${c.extra ? ' ' + c.extra : ''}`, ...s, consoleIssues: log });
  await page.close();
}
await browser.close();
srv.close();
console.log(JSON.stringify({ note: 'software WebGL (SwiftShader) on a 2-core cloud machine, no GPU; headless Chromium; 1280x720 at resolution 1', seconds: +args.seconds, results }, null, 1));
