#!/usr/bin/env node
// Quick deterministic stills for checking: node tools/shot.mjs <style> <out.png> [--warm=20] [--size=1280x720] [--n=300] [--steps=0] [--fx=]
import { serve, launch, parseArgs, attachConsole, extraParams } from './lib.mjs';

const args = parseArgs(process.argv.slice(2), { warm: '20', size: '1280x720', n: '300', steps: '0', seed: '1', hud: '0' });
const [style = 'A', out = 'out/shot.png'] = args._;
const [W, H] = args.size.split('x').map(Number);
const { srv, url } = await serve();
const browser = await launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const log = [];
attachConsole(page, log);
const qs = new URLSearchParams({ style, capture: '1', hud: args.hud, warm: args.warm, n: args.n, seed: args.seed });
if (args.fx) qs.set('fx', args.fx);
if (args.art) qs.set('art', args.art);
extraParams(args, ['warm','size','n','steps','seed','hud','fx','art'], qs);
await page.goto(url + 'index.html?' + qs.toString());
await page.waitForFunction(() => window.__mt && window.__mt.advance, null, { timeout: 120000 });
await page.evaluate(() => window.__mt.ready);
if (+args.steps) await page.evaluate(s => window.__mt.advance(s), +args.steps);
await page.screenshot({ path: out });
const s = await page.evaluate(() => window.__mt.stats());
console.log(JSON.stringify({ out, console: log, enemies: s.enemiesAlive, sprites: s.spritesDrawn, draws: s.drawCalls, art: s.art, renderer: s.renderer }));
await browser.close();
srv.close();
