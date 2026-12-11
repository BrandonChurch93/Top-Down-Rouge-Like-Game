// node tests/app/ride-press-drawn-check.mjs [--window=<name>]
// THE FIRST PRESS OF RIDE ON THE TITLE IS DRAWN BEFORE THE HEAVY WORK OF THE PAGE (row O3078; the lead's row of
// Dec 11, 2026, 4:17 AM MT: "the mark of the press is first drawn 466 ms after it on main ... THE CURE WANTED:
// the press is drawn at once, before the heavy work of the page; failing test first; real devices UNKNOWN").
// THE CAUSE, MEASURED that day on the built page by a profile of the press (the computer's window and the upright
// phone's, software drawing): the press's own turn of the page held it 308 and 218 ms before any picture could
// be drawn, and in it the audio context was made (195 and 86 ms) and the land was asked for (45 and 96 ms: the
// layouts looked up, the files asked of the net).
// WHAT IS JUDGED IS AN ORDER, NOT A TIME (no clause hangs on the speed of a machine): on the built page by the
// player's own door, a fresh visit, RIDE pressed by the window's own device:
//   1. the audio context is made before the press is heard, and none in the press or after it;
//   2. the first picture drawn after the press is heard carries the mark of the press (src/ui/press-taken.ts);
//   3. no file is asked of the net from the press until that picture's work has ended;
//   4. files are asked after it, and the ride begins.
// The times are SAID beside, as measures of this machine, and judge nothing.
// NOT JUDGED: a real device, a real graphics card, a browser that refuses a context before a press.
import { readFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';

const ONE = process.argv.find((a) => a.startsWith('--window='))?.slice('--window='.length) ?? null;
/** The check's own: the windows it opens (the widest picture and the heaviest), its patience and how long the Title rests before the press. No number of the game. */
const WINDOWS = ONE === null ? ['wide', 'phoneUpright'] : [ONE];
const STAND_MS = 120_000;
const REST_MS = 3_000;
const AFTER_MS = 500;
const LOOK_MS = 20;
const RIDE = 'menu.title.ride';
const rules = JSON.parse(readFileSync(at('src', 'data', 'ui', 'rules.json'), 'utf8'));
ensureBuilt();
const site = await serveDist();
const { browser, version, drawing } = await launch({});
console.log(`ride-press: Chromium ${version}, ${drawing}`);
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`ride-press: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

/** Laid in the page before its own code: every picture's work, every audio context made, every press heard. */
const watch = () => {
  const M = (window.__ridePress = { pictures: [], contexts: [], downs: [] });
  try { performance.setResourceTimingBufferSize(100000); } catch { /* the browser's own size */ }
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((t) => {
    const begins = performance.now();
    try { cb(t); } finally {
      let mark = null, ride = null;
      try { const g = window.game; mark = g && g.taken ? g.taken() : null; ride = g && g.state ? g.state() !== null : null; } catch { /* not yet */ }
      M.pictures.push({ t, begins, ends: performance.now(), mark: mark !== null && mark.pressed === true, ride });
    }
  });
  if (typeof window.AudioContext === 'function') {
    const Own = window.AudioContext;
    window.AudioContext = class extends Own { constructor(...a) { const from = performance.now(); super(...a); M.contexts.push({ from, to: performance.now() }); } };
  }
  window.addEventListener('pointerdown', (e) => M.downs.push({ stamp: e.timeStamp, heard: performance.now() }), true);
};

try {
  const windows = config().windows;
  for (const name of WINDOWS) {
    const win = windows[name];
    const family = Object.keys(rules.shapes).find((f) => rules.shapes[f].pt[0] * rules.shapes[f].px_per_pt === win.width && rules.shapes[f].pt[1] * rules.shapes[f].px_per_pt === win.height);
    if (!family) { say(false, `${name}: no family of rules.json has a reference window of ${win.width} by ${win.height} px`); continue; }
    const shape = rules.shapes[family];
    const context = await browser.newContext({ viewport: { width: shape.pt[0], height: shape.pt[1] }, deviceScaleFactor: shape.px_per_pt, hasTouch: shape.touch });
    await context.addInitScript(watch);
    const page = await context.newPage();
    const faults = []; page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
    await page.goto(site.url);
    const box = await page.evaluate(async ({ ride, patience, look }) => {
      const until = Date.now() + patience;
      for (;;) {
        const g = window.game;
        if (g && g.controls) {
          const k = g.controls().find((b) => b.id === ride && b.enabled);
          const c = document.getElementById('stage');
          if (k && c) { const r = c.getBoundingClientRect(); return { x: r.left + r.width * (k.x + k.width / 2) / c.width, y: r.top + r.height * (k.y + k.height / 2) / c.height, family: g.layout().family }; }
        }
        if (Date.now() > until) return null;
        await new Promise((d) => setTimeout(d, look));
      }
    }, { ride: RIDE, patience: STAND_MS, look: LOOK_MS });
    say(box !== null && box.family === family, `${name}: the Title stands with a RIDE that takes a press, in the family of the window, ${family} (${JSON.stringify(box)})`);
    if (box === null) { await context.close(); continue; }
    // The Title rests: the rest of the kit comes behind the first screen, and the press is a player's, made on a Title that stands.
    await page.waitForTimeout(REST_MS);
    const before = await page.evaluate(() => ({ downs: window.__ridePress.downs.length, now: performance.now() }));
    if (shape.touch) await page.touchscreen.tap(box.x, box.y); else await page.mouse.click(box.x, box.y);
    const rode = await page.evaluate(async ({ patience, look, after }) => {
      const until = Date.now() + patience;
      while (Date.now() < until && window.game.state() === null) await new Promise((d) => setTimeout(d, look));
      await new Promise((d) => setTimeout(d, after));
      return window.game.state() !== null;
    }, { patience: STAND_MS, look: LOOK_MS, after: AFTER_MS });
    const M = await page.evaluate(() => ({ ...window.__ridePress, files: performance.getEntriesByType('resource').map((e) => ({ at: e.startTime, name: e.name.slice(e.name.lastIndexOf('/') + 1) })) }));
    const down = M.downs[before.downs] ?? null;
    if (down === null) { say(false, `${name}: the press of RIDE was heard by the page`); await context.close(); continue; }
    // The first picture drawn after the press was heard: every piece of work of the browser's one frame (its stamp `t`) that began after it.
    const first = M.pictures.find((p) => p.begins >= down.heard) ?? null;
    const work = first === null ? [] : M.pictures.filter((p) => p.t === first.t);
    const ends = work.length === 0 ? null : work[work.length - 1].ends;
    const r = (x) => (x === null ? null : Math.round(x));
    const inPress = M.contexts.filter((c) => c.to >= down.heard);
    say(M.contexts.length > 0 && inPress.length === 0, `${name}: 1. the audio context is made before the press is heard and none after: ${M.contexts.length} made, ${inPress.length} from the press on (${JSON.stringify(M.contexts.map((c) => ({ at: r(c.from - down.heard), ms: r(c.to - c.from) })))} ms against the press)`);
    say(work.length > 0 && work[work.length - 1].mark, `${name}: 2. the first picture drawn after the press is heard carries the mark of the press (${JSON.stringify(work.map((p) => ({ begins: r(p.begins - down.heard), ms: r(p.ends - p.begins), mark: p.mark })))})`);
    const early = ends === null ? [] : M.files.filter((f) => f.at >= down.stamp && f.at < ends);
    const late = ends === null ? [] : M.files.filter((f) => f.at >= ends);
    say(ends !== null && early.length === 0, `${name}: 3. no file is asked of the net from the press until that picture's work has ended: ${early.length} asked (${early.slice(0, 4).map((f) => `${f.name} at ${r(f.at - down.heard)} ms`).join(', ')})`);
    say(late.length > 0 && rode, `${name}: 4. the files are asked after it, ${late.length} of them, and the ride begins (${rode})`);
    say(faults.length === 0, `${name}: the page throws nothing (${JSON.stringify(faults)})`);
    console.log(`ride-press: SAID  ${name}: a measure of this machine, judging nothing: the press was heard ${r(down.heard - down.stamp)} ms after its stamp; the picture with the mark began ${r(first === null ? null : first.begins - down.heard)} ms after the press was heard and its work ended at ${r(ends === null ? null : ends - down.heard)} ms; the ride's first picture began at ${r((M.pictures.find((p) => p.ride === true && p.begins >= down.heard)?.begins ?? Number.NaN) - down.heard)} ms`);
    await context.close();
  }
} finally {
  await browser.close();
  site.close?.();
}
console.log(`ride-press: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
