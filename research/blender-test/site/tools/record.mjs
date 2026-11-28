#!/usr/bin/env node
// Frame-stepped recording (never real time): one __mt.advance(1) + one screenshot per video frame.
// Usage: node tools/record.mjs <style> [seconds=18] [out=out/<style>.mp4] [n=300]
//        options: --warm=20 --seed=1 --fps=60 --crf=16 --fx=... --size=1280x720 --format=png|jpeg
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, parseArgs, attachConsole, extraParams, ROOT } from './lib.mjs';

const args = parseArgs(process.argv.slice(2), { warm: '20', seed: '1', fps: '60', crf: '16', size: '1280x720', format: 'png' });
const style = args._[0] || 'A';
const seconds = parseFloat(args._[1] || '18');
const out = path.resolve(args._[2] || path.join(ROOT, 'out', `${style}.mp4`));
const n = parseInt(args._[3] || '300', 10);
const fps = parseInt(args.fps, 10);
const [W, H] = args.size.split('x').map(Number);
const stepsPerFrame = Math.max(1, Math.round(60 / fps));
fs.mkdirSync(path.dirname(out), { recursive: true });

const { srv, url } = await serve();
const browser = await launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const log = [];
attachConsole(page, log);
const qs = new URLSearchParams({ style, capture: '1', hud: '0', warm: args.warm, n: String(n), seed: args.seed });
if (args.fx) qs.set('fx', args.fx);
if (args.art) qs.set('art', args.art);
extraParams(args, ['warm','seed','fps','crf','size','format','fx','art'], qs);
await page.goto(url + 'index.html?' + qs.toString());
await page.waitForFunction(() => window.__mt && window.__mt.advance, null, { timeout: 120000 });
await page.evaluate(() => window.__mt.ready);

const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', args.crf, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const done = new Promise((res, rej) => ff.on('close', c => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));

const frames = Math.round(seconds * fps);
const t0 = Date.now();
for (let i = 0; i < frames; i++) {
  if (i > 0) await page.evaluate(s => window.__mt.advance(s), stepsPerFrame);
  const buf = await page.screenshot({ type: args.format, quality: args.format === 'jpeg' ? 95 : undefined, clip: { x: 0, y: 0, width: W, height: H } });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 120 === 0) process.stderr.write(`frame ${i}/${frames} (${((Date.now() - t0) / 1000).toFixed(0)} s)\n`);
}
ff.stdin.end();
await done;
const stats = await page.evaluate(() => window.__mt.stats());
await browser.close();
srv.close();
console.log(JSON.stringify({ out, style, seconds, fps, frames, n, wallSeconds: (Date.now() - t0) / 1000, consoleIssues: log, finalState: { enemiesAlive: stats.enemiesAlive, pickups: stats.pickups, spritesDrawn: stats.spritesDrawn, drawCalls: stats.drawCalls, art: stats.art } }, null, 1));
