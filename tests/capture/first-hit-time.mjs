// THE FIRST HIT'S STANDING PICTURE, TIMED (the lead's R134, the order of Dec 5, 2026, 2:05 AM MT: "measure it your
// way on T45's landed main as the BEFORE and on T46's as the AFTER, the same ride and tick, the four windows").
//
// What it does: the BUILT page (dist/) in a real browser, by the address `?mode=autopilot&replay=FILE`
// (src/app/mode.ts: the page plays a replay file by ITS OWN clock and frames; the file's inputs are the only
// ones the rules get, and a stalled frame lays no Pause, src/app/core.ts). Each window of config/showcase.json
// is opened as the device's own (the play proof's frameWindow: its points and its scale) and rides ITS OWN
// judged ride (judged/README.md's files of one seed: a player's ride in that window, its start view the
// window's). A recorder laid before the page's first script keeps, for every picture frame: its time, the gap
// to the frame before, the ms of script run inside the frame's callbacks, the ride's step and the screen; and
// every program the page asks the card to link, with its step and whether its text holds the word of the flat
// picture (src/scenes/level/flat-picture.ts, the flash of a struck body, made at the first hit).
// It sends nothing. It reads no number of the game: the windows, the files and the word are read from the tree.
//
// Usage (from the tree's root, the page built):
//   node tests/capture/first-hit-time.mjs [--runs N] [--windows a,b] [--ticks window=tick,...] [--gpu] [--out DIR]
//   --ticks: with no flat program made inside the ride (the cure), the picture that crosses that step is told.
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const tool = (file) => import(pathToFileURL(resolve(root, file)).href);
const { ensureBuilt, launch, serveDist } = await tool('tools/browser.mjs');
const proof = await tool('tools/playproof.mjs');
const { windowSpecs } = proof;
// The device's own window (the play proof's frameWindow where the tree holds it; else the same rule here: the window's pixels over its scale).
const frameWindow = proof.frameWindow ?? ((w) => ({ viewport: { width: w.width / w.deviceScale, height: w.height / w.deviceScale }, deviceScaleFactor: w.deviceScale }));
const { replayName } = await tool('tools/lib/judged-ride.mjs');

const argv = process.argv.slice(2);
const word = (name, fallback = null) => { const i = argv.indexOf(`--${name}`); return i < 0 ? fallback : argv[i + 1]; };
const runs = Number(word('runs', '2'));
const gpu = argv.includes('--gpu');
const out = resolve(root, word('out', 'out/work/first-hit'));
const cfg = JSON.parse(readFileSync(resolve(root, 'config/showcase.json'), 'utf8'));
const asked = word('windows');
const specs = windowSpecs().filter((w) => asked === null || asked.split(',').includes(w.name));
const ticks = Object.fromEntries((word('ticks', '') || '').split(',').filter(Boolean).map((p) => p.split('=')).map(([w, t]) => [w, Number(t)]));
/** The word of the flat picture's program, read from its file (never typed): the name its vertex text hands on. */
const FLAT_FILE = 'src/scenes/level/flat-picture.ts';
const flatWord = (/\bout\s+\w+\s+(v[A-Z]\w*)\s*;/.exec(readFileSync(resolve(root, FLAT_FILE), 'utf8')) ?? [])[1];
if (!flatWord) throw new Error(`${FLAT_FILE} names no word its vertex text hands on: the flat picture's program cannot be told from another.`);
/** The judged rides: one seed that has a file in every window asked. */
const judged = readdirSync(resolve(root, 'judged')).filter((f) => f.endsWith('.json'));
const rideOf = (window) => {
  for (const f of judged.sort()) {
    const r = JSON.parse(readFileSync(resolve(root, 'judged', f), 'utf8'));
    if (f.endsWith(`-seed-${replayName(r.start.level, 'x', r.seed, window).split('-seed-')[1]}`)) return { file: `judged/${f}`, replay: r };
  }
  throw new Error(`judged/ holds no ride of the window ${window}.`);
};
const AFTER = 5; // pictures read after the one that stood
const BEFORE = 30; // pictures before it, for the ordinary picture
const PATIENCE_MS = 10 * 60 * 1000;
const STEPS_MOST = 1200; // a ride with no flat program by then is told so (20 s of the game)

const recorder = (flat) => `(() => {
  const rec = { frames: [], programs: [], t0: performance.now() };
  window.__firstHit = rec;
  let cur = null;
  const now = () => performance.now();
  const stepNow = () => { try { const s = window.showcase; const c = s && typeof s.clock === 'function' ? s.clock() : null; return c === null ? -1 : c.step; } catch { return -1; } };
  const screenNow = () => { try { const s = window.showcase; return s && typeof s.screen === 'function' ? s.screen().id : ''; } catch { return ''; } };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((t) => {
    if (cur === null || cur.t !== t) { cur = { t, gap: rec.frames.length ? t - rec.frames[rec.frames.length - 1].t : 0, script: 0, stepBefore: stepNow(), step: -1, screen: '', programs: 0 }; rec.frames.push(cur); }
    const a = now();
    try { return cb(t); } finally { cur.script += now() - a; cur.step = stepNow(); cur.screen = screenNow(); }
  });
  const texts = new WeakMap(); const parts = new WeakMap();
  const P = WebGL2RenderingContext.prototype;
  const src = P.shaderSource; P.shaderSource = function (s, text) { texts.set(s, String(text)); return src.call(this, s, text); };
  const att = P.attachShader; P.attachShader = function (p, s) { (parts.get(p) ?? parts.set(p, []).get(p)).push(s); return att.call(this, p, s); };
  const seen = new WeakSet();
  const link = P.linkProgram; P.linkProgram = function (p) {
    if (!seen.has(p)) { seen.add(p); const t = (parts.get(p) ?? []).map((s) => texts.get(s) ?? ''); rec.programs.push({ at: now(), frame: rec.frames.length - 1, step: stepNow(), screen: screenNow(), letters: t.map((x) => x.length), flat: t.some((x) => x.includes(${JSON.stringify(flat)})) }); if (cur) cur.programs += 1; }
    return link.call(this, p);
  };
})();`;

const median = (list) => { const s = [...list].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
const ms = (n) => (Number.isFinite(n) ? n.toFixed(1) : 'none');

ensureBuilt();
const server = await serveDist(resolve(root, 'dist'));
const launched = await launch({ gpu });
console.log(`first-hit: the built page (dist/), browser ${launched.version}, drawing by ${launched.drawing}; address ?mode=autopilot&replay=FILE; ${runs} run(s) a window; the flat picture's word "${flatWord}" from ${FLAT_FILE}`);
mkdirSync(out, { recursive: true });
const lines = [];
try {
  for (const spec of specs) {
    const ride = rideOf(spec.name);
    for (let run = 1; run <= runs; run++) {
      const opened = frameWindow(spec);
      const context = await launched.browser.newContext({ ...opened, hasTouch: spec.touch === true, colorScheme: 'dark', reducedMotion: 'no-preference' });
      const outside = [];
      const rideUrl = `${server.url}__first-hit-ride.json`;
      await context.route('**/*', (route) => {
        const url = route.request().url();
        if (url === rideUrl) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ride.replay) });
        if (url.startsWith(server.url) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
        outside.push(url);
        return route.abort();
      });
      await context.addInitScript(recorder(flatWord));
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
      const started = Date.now();
      await page.goto(`${server.url}?mode=autopilot&replay=${encodeURIComponent('__first-hit-ride.json')}`, { waitUntil: 'load' });
      let got = null;
      const tick = ticks[spec.name] ?? null;
      while (Date.now() - started < PATIENCE_MS) {
        got = await page.evaluate((asked) => {
          const r = window.__firstHit; const last = r.frames[r.frames.length - 1];
          const flat = r.programs.find((p) => p.flat && p.step >= 1);
          return { frames: r.frames.length, step: last ? last.step : -1, flatAt: flat ? flat.frame : -1, crossedAt: asked === null ? -1 : r.frames.findIndex((f) => f.step >= asked) };
        }, tick);
        if (got.flatAt >= 0 && got.frames > got.flatAt + AFTER + 1) break;
        if (got.flatAt < 0 && tick !== null && got.crossedAt >= 0 && got.frames > got.crossedAt + AFTER + 1) break;
        if (got.flatAt < 0 && tick === null && got.step >= STEPS_MOST) break;
        if (faults.length) break;
        await page.waitForTimeout(250);
      }
      const rec = await page.evaluate(() => window.__firstHit);
      const info = await page.evaluate(() => { try { const i = window.showcase.info(); return { mode: i.mode, drive: i.drive, family: i.layout?.family, scale: i.layout?.scale, widthPx: i.layout?.widthPx, heightPx: i.layout?.heightPx, dataHash: i.game?.dataHash, dpr: window.devicePixelRatio, w: window.innerWidth, h: window.innerHeight, canvas: [document.querySelector('canvas').width, document.querySelector('canvas').height] }; } catch (e) { return { fault: String(e) }; } });
      await context.close();
      const frames = rec.frames;
      const first = frames.findIndex((f) => f.step >= 1);
      const inRide = rec.programs.filter((p) => p.step >= 1);
      const flat = inRide.find((p) => p.flat) ?? null;
      // The picture that stood: the frame in whose callbacks the flat program was linked; with none, the frame that crosses the tick asked.
      const at = flat ? flat.frame : tick === null ? -1 : frames.findIndex((f) => f.step >= tick);
      const before = at < 0 ? [] : frames.slice(Math.max(first, at - BEFORE), at);
      const after = at < 0 ? [] : frames.slice(at + 1, at + 1 + AFTER);
      const stood = at < 0 ? null : frames[at];
      const row = {
        window: spec.name, run, ride: ride.file, seed: ride.replay.seed, opened, page: info, wallS: (Date.now() - started) / 1000, faults, outside: outside.length,
        programsBeforeRide: rec.programs.length - inRide.length, programsInRide: inRide.map((p) => ({ step: p.step, screen: p.screen, letters: p.letters, flat: p.flat })),
        flatStep: flat ? flat.step : null, tickAsked: tick,
        stood: stood && { step: stood.step, stepBefore: stood.stepBefore, scriptMs: stood.script, gapMs: stood.gap, gapAfterMs: after[0]?.gap ?? null },
        longestGapAfterMs: after.length ? Math.max(...after.map((f) => f.gap)) : null, longestScriptAfterMs: after.length ? Math.max(...after.map((f) => f.script)) : null,
        ordinary: { pictures: before.length, medianGapMs: median(before.map((f) => f.gap)), medianScriptMs: median(before.map((f) => f.script)), longestGapMs: before.length ? Math.max(...before.map((f) => f.gap)) : null },
      };
      writeFileSync(resolve(out, `${spec.name}-${run}.json`), JSON.stringify({ ...row, frames, programs: rec.programs }));
      const line = `first-hit: ${spec.name} run ${run} (${opened.viewport.width}x${opened.viewport.height} at scale ${opened.deviceScaleFactor}, canvas ${info.canvas?.join('x')}, laid as ${info.family}), ${ride.file}: ` +
        (flat ? `the flat picture's program made at step ${flat.step} (${flat.letters.join(' + ')} letters); ` : `NO flat program made inside the ride${tick === null ? ` by step ${frames[frames.length - 1]?.step}` : `; the picture that crosses step ${tick}`}; `) +
        (stood ? `that picture: script ${ms(stood.script)} ms, the gap before it ${ms(stood.gap)} ms, the gap after it ${ms(after[0]?.gap)} ms; the ${before.length} pictures before: median gap ${ms(row.ordinary.medianGapMs)} ms, median script ${ms(row.ordinary.medianScriptMs)} ms, longest gap ${ms(row.ordinary.longestGapMs)} ms; the ${after.length} after: longest gap ${ms(row.longestGapAfterMs)} ms; ` : '') +
        `programs made inside the ride: ${inRide.length} (${inRide.map((p) => `step ${p.step}${p.flat ? ' flat' : ''}`).join(', ') || 'none'}), before it ${row.programsBeforeRide}; ${row.wallS.toFixed(0)} s` + (faults.length ? `; PAGE FAULTS: ${faults.slice(0, 2).join(' | ')}` : '') + (outside.length ? `; ${outside.length} outside address(es) asked` : '');
      console.log(line);
      lines.push(row);
    }
  }
} finally {
  await launched.browser.close();
  await server.close();
}
writeFileSync(resolve(out, 'first-hit.json'), JSON.stringify({ drawing: launched.drawing, browser: launched.version, flatWord, rows: lines }, null, 1));
console.log(`first-hit: ${lines.length} run(s) written to ${out}`);
