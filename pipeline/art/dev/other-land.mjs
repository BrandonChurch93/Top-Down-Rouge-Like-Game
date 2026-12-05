// A measure, no check (the lead's question of Dec 4, 2026, 11:12 PM MT: "after a run is left 122.4 MB stay held
// in the wide window; when a ride of ANOTHER land begins after that, is the peak under 290"). In each of the four
// windows: the screens are shown (each screen's first moment), the Title's Ride is pressed and the first land is
// ridden until the menus' pictures are given back; the run is left by the contract's own call; the screens are
// shown again until the menus' pictures stand again; then a ride of the first level of ANOTHER land is begun by
// the tool's door (`startRun`, which is no press: the door of a level pressed is the app's own, not measured
// here) and drawn until the menus' pictures are given back. The count is the page's own
// (src/app/doorways/picture-memory.mjs, TALLY_SCRIPT). The page's peak is its highest since it began, so it is
// set to what is held at the moment the run is left: the peak named last is of what follows the left run.
// No number of the game is typed: the windows are the config's, the step rate the plan's by its name, the
// danger line the plan's. The rests and the far limit of a wait are the measure's own patience.
//
//   npm run build && node pipeline/art/dev/other-land.mjs [land's number, by default 4]
import { readFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../../tools/browser.mjs';
import { at, config } from '../../../tools/lib.mjs';
import { LEDGER, MENUS, TALLY_SCRIPT, mb, planLine } from '../../../src/app/doorways/picture-memory.mjs';

ensureBuilt();
const plan = planLine();
const site = await serveDist();
const { browser } = await launch({});
const cfg = config();
const windows = Object.entries(cfg.windows).filter(([, w]) => typeof w === 'object');
const STEPS = JSON.parse(readFileSync(at('src', 'data', 'settings.json'), 'utf8'))[cfg.simulation?.simStepSetting ?? 'sim_step_hz'].value;
const rows = readFileSync(at(LEDGER), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).slice(1).map((l) => l.split('\t')).map(([group, file, width, height, bytes]) => ({ group, file, size: `${width}x${height}`, bytes: Number(bytes) }));
const menus = rows.filter((r) => r.group === MENUS);
const others = new Set(rows.filter((r) => r.group !== MENUS).map((r) => r.size));
// The menus' pictures a count of textures can tell: the sizes no other picture has (tests/doorways/picture-memory-check.mjs).
const own = [...new Set(menus.map((r) => r.size))].filter((size) => !others.has(size));
const OTHER = process.argv[2] ?? '4';
const REST_MS = 250;
const PATIENCE_MS = 600000;
let bad = 0;
try {
  for (const [name, win] of windows) {
    const context = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1 });
    await context.addInitScript(TALLY_SCRIPT);
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
    const m = await page.evaluate(async ({ steps, own, other, restMs, patienceMs }) => {
      try { await window.showcase.ready; } catch (e) { return { fault: String(e.message ?? e) }; }
      try {
        const g = window.game;
        const t = window.__pictureMemory;
        const snap = () => ({ live: t.liveBytes, peak: t.peakBytes, textures: t.textures, menus: own.reduce((n, size) => n + (t.held[size] ?? 0), 0) });
        const rest = () => new Promise((done) => setTimeout(done, restMs));
        const show = async () => { const seen = new Set(); for (const moment of g.moments()) { const cut = moment.indexOf('/'); const id = moment.slice(0, cut); if (seen.has(id)) continue; seen.add(id); g.openScreen(id, moment.slice(cut + 1)); await g.draw(); } };
        const until = async (ask) => { const from = performance.now(); for (;;) { const far = await ask(); if (far === 0) return true; if (performance.now() - from > patienceMs) return false; await rest(); } };
        const out = {};
        g.openScreen('title', 'first_ride'); await g.draw();
        await show();
        out.menusFirst = snap();
        g.openScreen('title', 'first_ride'); await g.draw();
        g.pressControl('menu.title.ride');
        if (g.state() === null) return { fault: 'Ride started no run.' };
        for (let i = 0; i < 3; i++) { g.advance(steps); await g.draw(); }
        out.run1Released = await until(async () => { await g.draw(); return snap().menus; });
        out.run1 = snap();
        const first = g.replay();
        out.level1 = first.start.level;
        // The run is left.
        g.openScreen('title', 'first_ride'); await g.draw(); await g.draw();
        out.left = { ...snap(), runStands: g.state() !== null };
        t.peakBytes = t.liveBytes;
        out.menusAgainStood = await until(async () => { await show(); return Math.max(0, out.menusFirst.menus - snap().menus); });
        out.menusAgain = snap();
        g.openScreen('title', 'first_ride'); await g.draw();
        // A ride of another land, by the tool's door.
        const level = first.start.level.replace(/\d+/, other);
        g.startRun({ ...first.start, level }, first.seed, g.layout().capRow);
        if (g.state() === null) return { fault: 'startRun started no run.' };
        for (let i = 0; i < 3; i++) { g.advance(steps); await g.draw(); }
        out.run2AtOnce = snap();
        out.run2Released = await until(async () => { await g.draw(); return snap().menus; });
        out.run2 = snap();
        out.level2 = g.replay().start.level;
        out.world = g.world();
        return out;
      } catch (e) { return { fault: String(e.stack ?? e) }; }
    }, { steps: STEPS, own, other: OTHER, restMs: REST_MS, patienceMs: PATIENCE_MS });
    await context.close();
    if (m.fault || faults.length) { bad += 1; console.log(`other-land: FAULT ${name}: ${m.fault ?? faults.join(' | ').slice(0, 400)}`); continue; }
    const whole = m.run1Released && m.menusAgainStood && m.run2Released && m.left.runStands === false && m.world.level === m.level2 && m.world.painted === true && m.world.faults.length === 0 && m.level2 !== m.level1;
    if (!whole) bad += 1;
    console.log(`other-land: ${whole ? 'MEASURED' : 'NOT WHOLE'} ${name}: ${m.level1} ridden (${mb(m.run1.live)} MB held, the page's peak ${mb(m.run1.peak)} MB) and left (${mb(m.left.live)} MB held, no run stands: ${m.left.runStands === false}); the screens shown again (${mb(m.menusAgain.live)} MB held, ${m.menusAgain.menus} textures of the menus' own sizes); ${m.level2} begun: ${mb(m.run2AtOnce.live)} MB held at its start, ${mb(m.run2.live)} MB once the menus' pictures are given back (${m.run2.menus} of them held); THE PEAK from the leaving to there ${mb(m.run2.peak)} MB, the danger line ${plan.dangerMb} MB; the land painted: ${m.world.painted}, the door's faults: ${m.world.faults.length}; the waits met: ${m.run1Released} ${m.menusAgainStood} ${m.run2Released}`);
  }
} finally { await browser.close(); await site.close(); }
console.log(`other-land: ${bad === 0 ? 'MEASURED in every window' : `${bad} window(s) NOT WHOLE`}`);
process.exit(bad === 0 ? 0 : 1);
