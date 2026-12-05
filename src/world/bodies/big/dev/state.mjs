// A frozen and a hit still of each big body IN THE LEVEL, at the wide window (the lead's word of Dec 3, 2026,
// 2:00 PM MT): the game itself playing a committed replay on the dev page, the painted body told by the rules.
//   node src/world/bodies/big/dev/state.mjs
//   --replay la1-1-none-seed-0     the replay under replays/, or the path of a replay file ending .json
//   --only giant,ogre,captain      only the bodies named
//   --out out/work/giants/state    another folder under out/ for what it writes
// What it does: (1) plays the replay in the rules alone, no browser, and finds for each body the spans of
// ticks the rules hold it frozen (stunned, and `frozen` among the statuses it shows: the weapons' Freeze), and the
// steps at which it lost health while not stunned, whole inside the view and the knight not over it; (2) plays
// the replay on the page into the first frozen span that holds a step with the body whole inside the view and
// the knight not over it, to the first such step at which the scene's item carries no flash (the span's
// middle where there is none), and takes the game's own picture; then sets the
// player's `flashing` to its word `reduced`, goes to a step it lost health at and takes the picture when the
// scene's item carries the flash and the painter's sink the word (the next such step where it does not: a hit a
// guard halved, a tick of a status); (3) writes the pictures and FACTS-state.json (the step, the tick, the view,
// the body's place, what the item carried). state-proof.py lays them as one sheet a body.
// The wide window alone: a committed replay is a ride of the wide window's shape, and in another window it is
// that view cut, not what the window shows (the lead's ruling of Dec 3, 2026, 5:21 PM MT).
// Nothing here is in dist/, and no number of the game is typed: the page's own choices are named.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { standingPacks } from './standing.mjs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../../tools/browser.mjs';
import { openTs } from '../../../../../tools/load-ts.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/giants/state';
const REPLAY = typeof a.replay === 'string' ? a.replay : 'la1-1-none-seed-0';
const REPLAY_FILE = REPLAY.endsWith('.json') ? REPLAY : `replays/${REPLAY}.json`;
const PAGE = '/src/world/bodies/big/dev/index.html';
const WINDOW = 'wide';
/** The word of `flashing` the hit is shown under (game-plan/GAME-PLAN-settings.md l.36). */
const REDUCED = 'reduced';
/** The status the rules show on a frozen body (src/sim/contract/types.ts, SHOWN_STATUSES). */
const FROZEN = 'frozen';
/** The page's own, as still.mjs has them: the room a body takes about its feet, in its drawn lengths, and where the knight stands over it. */
const SEEN_BOX = { side: 0.75, up: 1.5, down: 0.25 };
const SEEN_RIDER = { side: 0.75, below: 1 };
/** The page's own: the ice is looked at from this many steps into the frozen span. */
const FROZEN_IN = 3;
/** The page's own: at most this many steps of lost health are tried for the hit. */
const HITS_MOST = 40;
const KEYS = JSON.parse(readFileSync(at('src/world/bodies/big/keys.json'), 'utf8')).parts;
/** The bodies: the part, and whether the rules hold it as a fight's body or as a named elite. */
const BODIES = {
  giant: { part: 'body-la1-giant-boar-raider', elite: false },
  ogre: { part: 'body-la1-siege-breaker-ogre', elite: false },
  captain: { part: 'body-la1-ironclad-captain', elite: true },
};
const only = typeof a.only === 'string' ? a.only.split(',') : Object.keys(BODIES);
for (const n of only) if (!BODIES[n]) { console.error(`big state: there is no body "${n}" (giant, ogre, captain)`); process.exit(1); }
const file = JSON.parse(readFileSync(at(REPLAY_FILE), 'utf8'));
const { width, height } = cfg.windows[WINDOW];

// (1) the rules alone: the frozen span and the steps of lost health of each body
const found = {};
{
  const ts = await openTs();
  try {
    const sim = await ts.load('src/sim/index.ts');
    const data = sim.buildData();
    if (file.dataHash !== data.hash) { console.error(`big state: the replay ${REPLAY_FILE} is of data ${String(file.dataHash).slice(0, 8)}, this tree's is ${data.hash.slice(0, 8)}: it is not played`); process.exit(1); }
    const by = new Map();
    for (const i of file.inputs) { if (!by.has(i.tick)) by.set(i.tick, []); by.get(i.tick).push(i); }
    const run = sim.createSim(file.start, file.seed, file.capRow, sim.buildModules(), { data, buildCommit: file.buildCommit });
    const was = {};
    for (const n of only) { found[n] = { look: KEYS[BODIES[n].part].look, L: JSON.parse(readFileSync(at(`assets-src/${BODIES[n].part}/part.json`), 'utf8')).size.L, frozen: null, spans: [], frozenTicks: 0, hits: [] }; was[n] = null; }
    for (let s = 1; s <= file.steps; s++) {
      run.step(by.get(s - 1) ?? []);
      const st = run.state, now = st.clock.tick, v = st.view;
      for (const n of only) {
        const f = found[n];
        // the body the page speaks of: the fight's own, or the living elite of the lowest id (dev.ts, statuses)
        const e = BODIES[n].elite
          ? st.enemies.filter((x) => x.body === f.look && x.hp > 0).sort((p, q) => p.id - q.id)[0]
          : st.enemies.find((x) => st.boss && x.id === st.boss.enemyId && x.body === f.look && x.hp > 0);
        if (!e) { was[n] = null; continue; }
        const stunned = e.stunUntil > now, ice = stunned && (e.shown ?? []).includes(FROZEN);
        const dx = e.pos.x - v.x, dy = e.pos.y - v.y, top = v.hudTop ?? 0;
        const inside = dx - SEEN_BOX.side * f.L >= -v.w / 2 && dx + SEEN_BOX.side * f.L <= v.w / 2 && dy - SEEN_BOX.up * f.L >= -v.h / 2 + top && dy + SEEN_BOX.down * f.L <= v.h / 2;
        const r = st.rider.pos;
        const covered = Math.abs(r.x - e.pos.x) <= SEEN_RIDER.side * f.L && r.y - e.pos.y >= 0 && r.y - e.pos.y <= SEEN_RIDER.below * f.L;
        if (ice) {
          f.frozenTicks += 1;
          const last = f.spans[f.spans.length - 1];
          const span = last && last.id === e.id && last.to === s - 1 ? last : (f.spans.push({ id: e.id, from: s, to: s, clear: [] }), f.spans[f.spans.length - 1]);
          span.to = s;
          // a step of the span at which the ice may be looked at: whole inside the view, the knight not over it
          if (inside && !covered) span.clear.push(s);
        }
        if (was[n] && was[n].id === e.id && e.hp < was[n].hp && !stunned && inside && !covered) f.hits.push(s);
        was[n] = { id: e.id, hp: e.hp };
      }
    }
  } finally { await ts.close(); }
}
for (const n of only) {
  const f = found[n];
  // the span looked at: the first with a step, FROZEN_IN steps in or later, whole in the view and the knight not over the body; the first span where none has one
  for (const sp of f.spans) sp.clear = sp.clear.filter((s) => s >= Math.min(sp.from + FROZEN_IN, sp.to));
  f.frozen = f.spans.find((sp) => sp.clear.length > 0) ?? f.spans[0] ?? null;
  console.log(`big state: ${n}: ${f.frozen ? `the rules hold it frozen in ${f.spans.length} spans (${f.frozenTicks} steps in the whole ride); looked at: steps ${f.frozen.from} to ${f.frozen.to}, ${f.frozen.clear.length} of them from ${FROZEN_IN} steps in with the body whole in the view and the knight not over it` : 'the rules never hold it frozen in this ride'}; it loses health, not stunned, whole in the view, the knight not over it, at ${f.hits.length} steps${f.hits.length ? ` (the first ${f.hits[0]})` : ''}`);
}

// (2) the page
const server = await createServer({
  configFile: at('vite.config.ts'), root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/big/dev/index.html'] },
  cacheDir: at(`${OUT}/.vite`),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const stills = [];
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const n of only) {
    const f = found[n], says = BODIES[n].elite ? 'elite' : 'fight';
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.bigDev), null, { timeout: 120000 });
    await page.evaluate(([standing]) => window.bigDev.load('/assets/', [], standing), [standingPacks(at('public/assets'))]);
    await page.evaluate(([r]) => window.showcase.loadReplay(r), [file]);
    await page.evaluate(([id]) => { window.bigDev.pick(id); window.bigDev.says('rules'); }, [f.look]);
    const words = await page.evaluate(() => window.bigDev.flashing(window.bigDev.flashing('on')[0]));
    if (!words.includes(REDUCED)) { failed = true; console.error(`big state: the game names no flashing "${REDUCED}" (${words.join(', ')})`); await context.close(); continue; }
    /** Go to a step (forwards: one step at a time over the last, so the scene reads that step's events), take the game's picture and say what stood. */
    const shot = async (step, word) => page.evaluate(async ([s, w, call]) => {
      if (window.showcase.run().step > s - 1) window.showcase.toTick(0);
      window.showcase.toTick(s - 1);
      window.showcase.advance(1);
      window.bigDev.flashing(w);
      const url = await window.showcase.gamePng({ alpha: 1 });
      const got = window.bigDev[call]();
      return { url, step: window.showcase.run().step, got, painted: window.bigDev.painted(), statuses: window.bigDev.statuses() };
    }, [step, word, says]);
    const keep = (state, s, word) => {
      const out = `${OUT}/${n}-${state}.png`;
      const bytes = pngBytes(s.url);
      writeFileSync(at(out), bytes);
      const g = s.got;
      stills.push({ file: out, body: f.look, part: BODIES[n].part, name: n, state, flashing: word, window: WINDOW, width, height, replay: REPLAY, step: s.step, tick: g.tick, phase: g.phase, attack: g.attack, place: g.body, view: g.view, pxPerL: Math.max(width / g.view.w, height / g.view.h), painted: s.painted, statuses: s.statuses, sha256: createHash('sha256').update(bytes).digest('hex') });
      console.log(`big state: ${out}  ${width}x${height}  ${n} ${state}: step ${s.step}, tick ${g.tick}, ${g.phase} ${g.attack}; flashing ${word}; the item: flash ${s.painted.flash}, stunned ${s.painted.stunned}, the sink's word ${s.painted.flashing}; the rules: stunned ${s.statuses.stunned}, shows ${s.statuses.shown.join(' ') || 'nothing'}`);
    };
    const icy = (s) => Boolean(s.got && s.painted && s.statuses && s.statuses.stunned && s.statuses.shown.includes(FROZEN) && s.painted.stunned);
    const jobs = [];
    if (f.frozen) jobs.push({ state: 'frozen', from: f.frozen.from, to: f.frozen.to, clear: f.frozen.clear, step: f.frozen.from + Math.floor((f.frozen.to - f.frozen.from) / 2) });
    else { failed = true; console.error(`big state: ${n}: no frozen still: the rules never hold it frozen in ${REPLAY}`); }
    if (f.hits.length) jobs.push({ state: 'hit', step: f.hits[0] });
    else { failed = true; console.error(`big state: ${n}: no hit still: it never loses health in view in ${REPLAY}`); }
    jobs.sort((p, q) => p.step - q.step);
    for (const job of jobs) {
      if (job.state === 'frozen') {
        // the first step of the span, from FROZEN_IN steps in, at which the item carries no flash (the ice over the body as painted); the middle where there is none
        let kept = false;
        const steps = job.clear.length ? job.clear : Array.from({ length: job.to - Math.min(job.from + FROZEN_IN, job.to) + 1 }, (_, i) => Math.min(job.from + FROZEN_IN, job.to) + i);
        if (!job.clear.length) console.log(`big state: ${n}: TO SEE: no frozen span of this ride holds a step with the body whole in the view and the knight not over it; the first span is looked at`);
        for (const step of steps) {
          if (kept) break;
          const s = await shot(step, words[0]);
          if (!icy(s)) { failed = true; console.error(`big state: ${n}: at step ${step} the body is not frozen on the page (${JSON.stringify(s.statuses)}, ${JSON.stringify(s.painted)})`); break; }
          if (!s.painted.flash) { keep('frozen', s, words[0]); kept = true; }
        }
        if (!kept && !failed) {
          const s = await shot(job.step, words[0]);
          if (icy(s)) { keep('frozen', s, words[0]); console.log(`big state: ${n}: TO SEE: the item carries the flash at every step of the frozen span from ${FROZEN_IN} steps in; the still is the span's middle, the flash on`); }
          else { failed = true; console.error(`big state: ${n}: at step ${job.step} the body is not frozen on the page`); }
        }
      } else {
        let done = false;
        for (const step of f.hits.slice(0, HITS_MOST)) {
          const s = await shot(step, REDUCED);
          if (s.got && s.painted && s.painted.flash && !s.painted.stunned && s.painted.flashing === REDUCED) { keep('hit', s, REDUCED); done = true; break; }
        }
        await page.evaluate(([w]) => window.bigDev.flashing(w), [words[0]]);
        if (!done) { failed = true; console.error(`big state: ${n}: at none of the first ${Math.min(HITS_MOST, f.hits.length)} steps it loses health does the scene's item carry the flash`); }
      }
    }
    if (errors.length > 0) { failed = true; console.error(`big state: ${n}: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS-state.json`), JSON.stringify({ browser: version, drawing, replay: REPLAY, pack: 'public/assets', window: WINDOW, found, stills }, null, 2) + '\n');
  console.log(`big state: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
