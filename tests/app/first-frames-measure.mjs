// node tests/app/first-frames-measure.mjs [window=<name>] [span=<ms>] [runs=<n>]
// A MEASURE, not a test (the lead's order of Dec 6, 2026, 7:23 AM MT: "say what the page does in the first
// second of a level that can take over 0.50 s in one frame ... a real ride through the door, the longest frame
// of the first five seconds and its tick"). On the built page as a visitor gets it (no word in the address, a
// new context: nothing in the browser's store), in the four windows as their families' devices have them
// (src/data/ui/rules.json: points and px a point), RIDE is pressed by the pointer on its box, and every picture
// from the press to SPAN_MS after the rules' first step is written down: its length (requestAnimationFrame to
// requestAnimationFrame, the time the loop's clock reads), the tick before and after it, the time its own
// script took, and what it did to the card: pictures sent (texImage2D, texSubImage2D: how many, their px, the
// time in the call), programs made (compileShader, linkProgram and the asking that makes the link end), words
// drawn on a 2D canvas (fillText: a new word's picture), draws. It says what it drew with. It judges nothing
// and fails on nothing: it prints lines that begin `first-frames:`.
import { readFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';

const arg = (name, fallback = null) => process.argv.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? fallback;
/** The measure's own span, patience and how many of the longest pictures it names: no number of the game. */
const SPAN_MS = Number(arg('span', '5000'));
const RUNS = Number(arg('runs', '1'));
const [TITLE_MS, RIDE_MS, NAMED] = [120000, 180000, 4];
/** The length over which a picture is named with what the browser says of it: the measure's own (`over=<ms>`), not the plan's. */
const OVER_MS = Number(arg('over', '500'));
const oneWindow = arg('window');
const rules = JSON.parse(readFileSync(at('src', 'data', 'ui', 'rules.json'), 'utf8'));
/** The stall's own length, read from the plan's table as the loop reads it; said beside the figures, never judged here. */
ensureBuilt();
const site = await serveDist();
const { browser, drawing, version } = await launch({});
console.log(`first-frames: Chromium ${version}, drawing with ${drawing}; the span ${SPAN_MS} ms from the rules' first step`);

const INIT = () => {
  const now = () => performance.now();
  const fresh = () => ({ firstDrawn: 0, firstPx: 0, tex: 0, texMs: 0, texPx: 0, big: [], prog: 0, progMs: 0, text: 0, textMs: 0, draws: 0, waitMs: 0, bitmaps: 0 });
  const F = { frames: [], t0: null, screens: [], acc: fresh(), scriptMs: 0 };
  window.__ff = F;
  const P = typeof WebGL2RenderingContext === 'undefined' ? null : WebGL2RenderingContext.prototype;
  const wrap = (proto, name, on) => {
    const o = proto?.[name];
    if (typeof o !== 'function') return;
    proto[name] = function wrapped(...a) { const t = now(); try { return o.apply(this, a); } finally { on(now() - t, a); } };
  };
  const sent = (wAt, hAt, long) => (ms, a) => {
    const src = a[a.length - 1];
    const w = a.length >= long ? a[wAt] : (src?.width ?? src?.videoWidth ?? 0);
    const h = a.length >= long ? a[hAt] : (src?.height ?? src?.videoHeight ?? 0);
    F.acc.tex += 1; F.acc.texMs += ms; F.acc.texPx += w * h;
    if (w * h >= 512 * 512) F.acc.big.push(`${w}x${h}`);
  };
  if (P) {
    wrap(P, 'texImage2D', sent(3, 4, 9));
    wrap(P, 'texSubImage2D', sent(4, 5, 9));
    wrap(P, 'compileShader', (ms) => { F.acc.progMs += ms; });
    wrap(P, 'linkProgram', (ms) => { F.acc.prog += 1; F.acc.progMs += ms; });
    wrap(P, 'getProgramParameter', (ms) => { F.acc.progMs += ms; });
    wrap(P, 'getUniformLocation', (ms) => { F.acc.progMs += ms; });
    // A PICTURE DRAWN FOR THE FIRST TIME: the textures bound to the card's units when a draw is called and never
    // bound at a draw before (a unit's old binding counts with it: an over-count, never an under-count).
    const units = new Map(); let unit = 0; const drawn = new WeakSet(); const px = new WeakMap(); let boundNow = null;
    wrap(P, 'activeTexture', (ms, a) => { unit = a[0]; });
    wrap(P, 'bindTexture', (ms, a) => { if (a[1]) units.set(unit, a[1]); else units.delete(unit); boundNow = a[1] ?? null; });
    const sized = (wAt, hAt, long) => (ms, a) => { if (boundNow === null) return; const src = a[a.length - 1]; const w = a.length >= long ? a[wAt] : (src?.width ?? 0); const h = a.length >= long ? a[hAt] : (src?.height ?? 0); px.set(boundNow, Math.max(px.get(boundNow) ?? 0, w * h)); };
    wrap(P, 'texImage2D', sized(3, 4, 9)); wrap(P, 'texStorage2D', (ms, a) => { if (boundNow !== null) px.set(boundNow, a[3] * a[4]); });
    const atDraw = () => { F.acc.draws += 1; for (const t of units.values()) if (!drawn.has(t)) { drawn.add(t); F.acc.firstDrawn += 1; F.acc.firstPx += px.get(t) ?? 0; } };
    for (const d of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) wrap(P, d, atDraw);
    for (const d of ['finish', 'readPixels', 'clientWaitSync', 'getError']) wrap(P, d, (ms) => { F.acc.waitMs += ms; });
  }
  if (typeof CanvasRenderingContext2D !== 'undefined') wrap(CanvasRenderingContext2D.prototype, 'fillText', (ms) => { F.acc.text += 1; F.acc.textMs += ms; });
  if (typeof window.createImageBitmap === 'function') { const o = window.createImageBitmap.bind(window); window.createImageBitmap = (...a) => { F.acc.bitmaps += 1; return o(...a); }; }
  // What the browser itself says of a long stretch: its long tasks, and its long animation frames with the
  // scripts that ran in them (where this browser tells them).
  F.long = [];
  for (const kind of ['longtask', 'long-animation-frame']) {
    try {
      new PerformanceObserver((l) => { for (const e of l.getEntries()) F.long.push({ kind, at: e.startTime, ms: e.duration, block: e.blockingDuration ?? null, render: e.renderStart ? e.renderStart - e.startTime : null, scripts: (e.scripts ?? []).map((x) => `${x.invokerType}:${String(x.invoker).slice(0, 60)}:${String(x.sourceFunctionName).slice(0, 30)}:${Math.round(x.duration)}ms`).slice(0, 4) }); }).observe({ type: kind, buffered: true });
    } catch { /* this browser does not tell it */ }
  }
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((t) => { const s = now(); try { cb(t); } finally { F.scriptMs += now() - s; } });
  let last = null, lastTick = null, lastId = null;
  const tickNow = () => { try { const s = window.game?.state?.(); return s === null || s === undefined ? null : s.clock.tick; } catch { return null; } };
  const look = (t) => {
    const tick = tickNow();
    if (last !== null) F.frames.push({ from: last, to: t, ms: t - last, tick0: lastTick, tick1: tick, scriptMs: F.scriptMs, ...F.acc });
    F.acc = fresh(); F.scriptMs = 0; last = t; lastTick = tick;
    if (F.t0 === null && tick !== null && tick > 0) F.t0 = t;
    try { const id = window.game?.screen?.().id ?? null; if (id !== lastId) { F.screens.push([Math.round(t), id, tick]); lastId = id; } } catch { /* not up yet */ }
    raf(look);
  };
  raf(look);
};

const r1 = (n) => Math.round(n * 10) / 10;
const names = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'].filter((n) => oneWindow === null || n === oneWindow);
try {
  for (let runAt = 1; runAt <= RUNS; runAt++) for (const name of names) {
    const win = config().windows[name];
    const family = Object.keys(rules.shapes).find((f) => rules.shapes[f].pt[0] * rules.shapes[f].px_per_pt === win.width && rules.shapes[f].pt[1] * rules.shapes[f].px_per_pt === win.height);
    if (!family) { console.log(`first-frames: ${name}: no family of rules.json has a reference window of ${win.width} by ${win.height} px`); continue; }
    const shape = rules.shapes[family];
    const context = await browser.newContext({ viewport: { width: shape.pt[0], height: shape.pt[1] }, deviceScaleFactor: shape.px_per_pt, hasTouch: shape.touch });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 160)));
    await page.addInitScript(INIT);
    const run = (fn, a) => page.evaluate(fn, a).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    const until = (fn, ms) => page.waitForFunction(fn, null, { timeout: ms }).then(() => true, () => false);
    await page.goto(site.url);
    const titled = await until(() => !!window.game && window.game.controls().some((c) => c.id === 'menu.title.ride' && c.enabled !== false), TITLE_MS);
    if (!titled) { console.log(`first-frames: ${name}: the Title did not stand with RIDE; faults ${JSON.stringify(faults)}`); await context.close(); continue; }
    const box = await run(() => {
      const c = document.getElementById('stage');
      const k = window.game.controls().find((b) => b.id === 'menu.title.ride');
      const r = c.getBoundingClientRect();
      return { x: r.left + r.width * (k.x + k.width / 2) / c.width, y: r.top + r.height * (k.y + k.height / 2) / c.height, t: performance.now() };
    });
    await page.mouse.click(box.x, box.y);
    const riding = await until(() => window.__ff.t0 !== null, RIDE_MS);
    if (!riding) { console.log(`first-frames: ${name}: no ride began; screens ${JSON.stringify(await run(() => window.__ff.screens))}; faults ${JSON.stringify(faults)}`); await context.close(); continue; }
    await page.waitForTimeout(SPAN_MS + 1500);
    const got = await run(({ pressed, span }) => {
      const F = window.__ff;
      const s = window.game.state();
      return { long: F.long.filter((e) => e.at + e.ms > F.t0 && e.at <= F.t0 + span + 1500), t0: F.t0, wait: F.frames.filter((f) => f.to > pressed && f.to <= F.t0), ride: F.frames.filter((f) => f.to > F.t0 && f.from <= F.t0 + span), screens: F.screens, tick: s === null ? null : s.clock.tick, paused: s === null ? null : (s.run?.paused ?? s.paused ?? null), laid: window.game.laid?.() ?? window.game.screen().id };
    }, { pressed: box.t, span: SPAN_MS });
    if (got.fault) { console.log(`first-frames: ${name}: ${got.fault}`); await context.close(); continue; }
    const said = (f) => `${Math.round(f.to - got.t0)} ms after the first step: ${r1(f.ms)} ms long, ticks ${f.tick0} to ${f.tick1}, script ${r1(f.scriptMs)} ms; pictures sent ${f.tex} (${f.texPx} px, ${r1(f.texMs)} ms${f.big.length ? `; ${f.big.slice(0, 6).join(' ')}${f.big.length > 6 ? ` and ${f.big.length - 6} more` : ''}` : ''}); programs ${f.prog} (${r1(f.progMs)} ms); words drawn ${f.text} (${r1(f.textMs)} ms); draws ${f.draws}, pictures drawn for the first time ${f.firstDrawn} (${f.firstPx} px); waits on the card ${r1(f.waitMs)} ms`;
    const total = (rows) => rows.reduce((o, f) => ({ tex: o.tex + f.tex, texPx: o.texPx + f.texPx, texMs: o.texMs + f.texMs, prog: o.prog + f.prog, progMs: o.progMs + f.progMs, text: o.text + f.text, firstDrawn: o.firstDrawn + f.firstDrawn, firstPx: o.firstPx + f.firstPx }), { firstDrawn: 0, firstPx: 0, tex: 0, texPx: 0, texMs: 0, prog: 0, progMs: 0, text: 0 });
    const sorted = got.ride.map((f) => f.ms).sort((a, b) => a - b);
    const middle = sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
    const longest = [...got.ride].sort((a, b) => b.ms - a.ms).slice(0, NAMED);
    const w = total(got.wait), r = total(got.ride);
    console.log(`first-frames: run ${runAt}: ${name} (${family}, ${shape.pt[0]} by ${shape.pt[1]} points at ${shape.px_per_pt}): the press to the first step ${Math.round(got.t0 - box.t)} ms in ${got.wait.length} pictures: pictures sent ${w.tex} (${w.texPx} px, ${r1(w.texMs)} ms), programs ${w.prog} (${r1(w.progMs)} ms), words drawn ${w.text}, pictures drawn for the first time ${w.firstDrawn} (${w.firstPx} px); the longest of that wait ${r1(Math.max(0, ...got.wait.map((f) => f.ms)))} ms`);
    console.log(`first-frames: run ${runAt}: ${name}: THE FIRST ${SPAN_MS} ms OF THE RIDE: ${got.ride.length} pictures, the middle one ${middle === null ? '-' : r1(middle)} ms; in them pictures sent ${r.tex} (${r.texPx} px, ${r1(r.texMs)} ms), programs ${r.prog} (${r1(r.progMs)} ms), words drawn ${r.text}, pictures drawn for the first time ${r.firstDrawn} (${r.firstPx} px); the screens by the clock [ms, id, tick] ${JSON.stringify(got.screens.filter(([t]) => t >= box.t - 1)).slice(0, 400)}; at the end laid ${got.laid}, tick ${got.tick}; page faults ${faults.length}`);
    console.log(`first-frames: run ${runAt}: ${name}: every picture of the span [ms long, tick after, draws, first-drawn, sent]: ${got.ride.map((f) => `${Math.round(f.ms)}/${f.tick1}/${f.draws}/${f.firstDrawn}/${f.tex}`).join(' ')}`);
    for (const f of got.ride.filter((x) => x.ms > OVER_MS)) console.log(`first-frames: run ${runAt}: ${name}: OVER ${OVER_MS} ms: ${said(f)}; what the browser says of that stretch: ${JSON.stringify(got.long.filter((e) => e.at < f.to && e.at + e.ms > f.from).map((e) => ({ ...e, at: Math.round(e.at - got.t0), ms: Math.round(e.ms), render: e.render === null ? null : Math.round(e.render) }))).slice(0, 900)}`);
    longest.forEach((f, i) => console.log(`first-frames: run ${runAt}: ${name}: longest ${i + 1}: ${said(f)}`));
    for (const f of got.ride.filter((x) => (x.tex > 0 || x.prog > 0) && !longest.includes(x)).slice(0, 6)) console.log(`first-frames: run ${runAt}: ${name}: also sends to the card: ${said(f)}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
