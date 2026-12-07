// A RIDE OF MY OWN IN WHICH A BAKED BODY IS MET IN THE STATES THE BAKE'S SHEETS DID NOT SHOW (the lead's yes of Dec 6,
// 2026, 4:55 PM MT: "your landed bake seen in the game on main ... with the two phones, a frozen body, a fade,
// Flashing reduced and a body over a danger mark"). The rules alone are ridden, as beside-ride.mjs rides them (the
// app's own view handed, a hand of cards answered by its first card, a chest collected on the first step the rules
// take it, until the Revive prompt or --limit steps), and the rules hand the ride back as a replay that
// `npm run view` draws in the game's own page.
//   node assets-src/body-la1-brigand-crossbowman/landed-ride.mjs --level LA1.2 --window wide --body crossbowman --out out/work/bodies-q4/landed/crossbowman-wide.json
//        [--replay replays/la1-1-all-seed-0.json] [--limit 16000] [--kept] [--chase]
// --kept: the rules' own test switch RunStart.keptAlive (beside-ride.mjs says why the Crossbowman's ride needs it).
// --chase: THE STICK IS HELD TOWARDS THE NEAREST LIVING BODY OF --body IN THE WINDOW (one of the eight ways, the
// stick's whole throw; let go where none is in the window or he is within NEAR_L): a Crossbowman keeps his range
// from a knight who stands, so a standing knight never strikes one. Without it the stick is never touched.
// THE RIDE IS MADE TWICE and the two replays must be equal byte for byte, or it stops.
// Beside the replay it writes <out>.landed.json, the moments of the named body (form regular) inside the window:
//   quiet   alive, no other living body within CROWD_L, the knight further than QUIET_RIDER_L
//   hit     the step his health fell and he lives (the white shape of a hit begins there)
//   frozen  the rules show him 'frozen' (Enemy.shown)
//   died    the step he is alive no more, at the place he last stood (his fade follows)
//   mark    a hazard of the rules, not his own, in its tell or live, lies under his ground point (a danger mark)
//   close   alive and inside the window, of each body the step the view stood closest (the least L across the
//           window: the most pixels a L, where a closer cut of his sheet shows most), the closest first
// of each kind the KEEP least crowded, the earliest first (of the marks: of each attack's name). The named values are this tool's own picks, in L or in
// steps, no number of the game.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { args, at } from '../../tools/lib.mjs';
import { openTs } from '../../tools/load-ts.mjs';
import { rideViewOf } from '../../src/world/rider/dev/ride-view.mjs';

const a = args();
const TWO = { crossbowman: 'enemy_la1_brigand_crossbowman', herald: 'enemy_la1_warhorn_herald' };
if (typeof a.level !== 'string' || typeof a.out !== 'string' || !(a.body in TWO)) {
  console.error('landed ride: --level <LA<n>.<m>>, --body crossbowman|herald and --out <file> are needed');
  process.exit(1);
}
const from = typeof a.replay === 'string' ? a.replay : 'replays/la1-1-all-seed-0.json';
const windowName = typeof a.window === 'string' ? a.window : 'wide';
const limit = typeof a.limit === 'string' ? Number(a.limit) : 16000;
const SIDE_L = 1.4;              // PICK: clear of the window's left and right edge
const HEAD_L = 1.8;              // PICK: clear of what hangs from the window's top: a body's head room over its ground point
const FOOT_L = 0.8;              // PICK: clear of the window's lower edge
const CROWD_L = 1.2;             // PICK: another living body this near is counted (`crowd`)
const QUIET_RIDER_L = 2.0;       // PICK: quiet: the knight no nearer than this
const NEAR_L = 1.0;              // PICK: the chase lets the stick go this near the body
const DEAD_L = 0.35;             // PICK: the chase holds no way along an axis on which he is this near
const KEEP = 40;                 // PICK: at most this many moments of a kind are kept

const ts = await openTs();
try {
  const levels = await ts.load('bots/levels-ride.ts');
  const sim = await ts.load('src/sim/index.ts');
  const hudTop = await ts.load('src/ui/hud-top.ts');
  const rule = await ts.load('src/ui/window-rule.ts');
  const bar = await ts.load('bots/bar-view.ts');
  const geometry = await ts.load('src/sim/boss/lords/geometry.ts');
  const io = { read: (file) => fs.readFileSync(at(file), 'utf8') };
  const file = JSON.parse(io.read(from));
  const data = sim.buildData();
  const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: at('.'), encoding: 'utf8' }).trim();
  const whole = sim.STEER_GRID;
  if (a.chase && typeof whole !== 'number') throw new Error('the rules name no STEER_GRID: the chase cannot hold the stick');
  const body = TWO[a.body];

  const rideOnce = (keep) => {
    const { window, start: view, teller: tell } = rideViewOf({ levels, bar, sim, hudTop, rule }, io, data, a.level, windowName);
    const start = { ...structuredClone(file.start), level: a.level, firstRun: false, view, ...(a.kept ? { keptAlive: true } : {}) };
    const made = sim.createSim(start, file.seed, window.capRow, sim.buildModules(), { data, buildCommit: commit });
    const state = made.state;
    const alive = (e) => !e.gone && e.hp > 0;
    const inside = (p, v, foot) => Math.abs(p.x - v.x) <= v.w / 2 - SIDE_L && p.y >= v.y - v.h / 2 + foot + HEAD_L && p.y <= v.y + v.h / 2 - FOOT_L;
    const kinds = { quiet: [], hit: [], frozen: [], died: [], mark: [] };
    const last = new Map();        // id -> { hp, here, row }
    const closest = new Map();     // id -> the row of the step the view stood closest while he was inside it
    let played = 0, promptStep = null, way = [0, 0];
    while (played < limit && state.run.end === null) {
      const overlay = state.run.overlay;
      const due = overlay !== null && state.run.gateTick >= overlay.inputFrom;
      if (overlay !== null && overlay.kind === 'revive') { promptStep = played; break; }
      const told = tell?.(state) ?? null;
      const given = told === null ? [] : [told];
      if (a.chase && overlay === null) {
        const v = state.view, r = state.rider.pos, foot = sim.hudFoot(state) * v.zoom;
        let best = null, away = Infinity;
        for (const e of state.enemies) {
          if (e.body !== body || e.form !== 'regular' || !alive(e) || !inside(e.pos, v, foot)) continue;
          const d = Math.hypot(e.pos.x - r.x, e.pos.y - r.y);
          if (d < away) { away = d; best = e; }
        }
        const axis = (d) => (Math.abs(d) <= DEAD_L ? 0 : Math.sign(d));
        const next = best === null || away <= NEAR_L ? [0, 0] : [axis(best.pos.x - r.x), axis(best.pos.y - r.y)];
        if (next[0] !== way[0] || next[1] !== way[1]) { way = next; given.push({ type: 'steer', x: way[0] * whole, y: way[1] * whole }); }
      }
      if (due && overlay.kind === 'hand') given.push({ type: 'pick', position: 0 });
      else if (due && overlay.kind === 'chest') given.push({ type: 'prompt', prompt: 'chestCollect' });
      made.step(given);
      played += 1;
      if (!keep || state.run.overlay !== null) continue;
      const v = { x: state.view.x, y: state.view.y, w: state.view.w, h: state.view.h, zoom: state.view.zoom };
      const foot = sim.hudFoot(state) * state.view.zoom;
      const r = state.rider.pos;
      const now = new Set();
      for (const e of state.enemies) {
        if (e.body !== body || e.form !== 'regular') continue;
        const here = inside(e.pos, v, foot);
        const crowd = state.enemies.filter((o) => alive(o) && o !== e && Math.hypot(o.pos.x - e.pos.x, o.pos.y - e.pos.y) <= CROWD_L).length;
        const riderL = Math.hypot(r.x - e.pos.x, r.y - e.pos.y);
        const row = (more = {}) => ({ step: played, tick: state.clock.tick, id: e.id, x: e.pos.x, y: e.pos.y, st: e.act?.state ?? e.ai?.st ?? null, crowd, riderL, rider: { x: r.x, y: r.y }, view: v, hudFootL: foot, ...more });
        const before = last.get(e.id);
        if (alive(e)) {
          now.add(e.id);
          if (here && crowd === 0 && riderL >= QUIET_RIDER_L && kinds.quiet.length < KEEP) kinds.quiet.push(row());
          if (here && (!closest.has(e.id) || v.w < closest.get(e.id).view.w)) closest.set(e.id, row());
          if (here && before && e.hp < before.hp) kinds.hit.push(row({ from: before.hp, to: e.hp }));
          if (here && (e.shown ?? []).includes('frozen')) kinds.frozen.push(row());
          if (here) {
            const under = state.hazards.filter((h) => (h.phase === 'tell' || h.phase === 'live') && h.ownerId !== e.id && geometry.inShape(h.shape, e.pos));
            if (under.length) kinds.mark.push(row({ hazards: under.map((h) => ({ id: h.id, attack: h.attack, phase: h.phase, kind: h.shape.kind })) }));
          }
          last.set(e.id, { hp: e.hp, here, row: row() });
        }
      }
      for (const [id, was] of [...last]) {
        if (now.has(id)) continue;
        if (was.here) kinds.died.push({ ...was.row, step: played, tick: state.clock.tick, lastAliveStep: was.row.step, view: v, rider: { x: r.x, y: r.y }, hudFootL: foot });
        last.delete(id);
      }
    }
    const counts = Object.fromEntries(Object.entries(kinds).map(([k, list]) => [k, list.length]));
    const least = (list) => [...list].sort((p, q) => p.crowd - q.crowd || p.step - q.step).slice(0, KEEP);
    const kept = Object.fromEntries(Object.entries(kinds).map(([k, list]) => [k, least(list)]));
    kept.close = [...closest.values()].sort((p, q) => p.view.w - q.view.w || p.step - q.step).slice(0, KEEP);
    counts.close = closest.size;
    // of the marks, the KEEP least crowded OF EACH ATTACK'S NAME: one attack met often must not hide the others
    const attacks = [...new Set(kinds.mark.flatMap((m) => m.hazards.map((h) => h.attack)))].sort();
    kept.mark = attacks.flatMap((name) => least(kinds.mark.filter((m) => m.hazards.some((h) => h.attack === name))));
    return { text: `${JSON.stringify(made.replay())}\n`, facts: { level: a.level, window: windowName, body: a.body, keptAlive: Boolean(a.kept), chase: Boolean(a.chase), from, seed: file.seed, capRow: window.capRow,
      sideL: SIDE_L, headL: HEAD_L, footL: FOOT_L, crowdL: CROWD_L, quietRiderL: QUIET_RIDER_L, steps: played, endTick: state.clock.tick, promptStep, end: state.run.end, counts, kept } };
  };
  const first = rideOnce(true), second = rideOnce(false);
  if (first.text !== second.text) throw new Error('the second ride is not the first: the replays differ');
  const facts = first.facts;
  facts.secondRideEqual = true;
  facts.replaySha256 = createHash('sha256').update(first.text).digest('hex');
  fs.mkdirSync(path.dirname(at(a.out)), { recursive: true });
  fs.writeFileSync(at(a.out), first.text);
  fs.writeFileSync(at(a.out.replace(/\.json$/, '.landed.json')), `${JSON.stringify(facts)}\n`);
  console.log(`landed ride: ${a.level}, ${windowName}, ${a.body}${a.chase ? ', chased' : ''}${a.kept ? ', kept alive' : ''}: ${facts.steps} steps (${facts.promptStep === null ? `no prompt; end ${JSON.stringify(facts.end)}` : `the Revive prompt on step ${facts.promptStep}`}); ${Object.entries(facts.counts).map(([k, n]) => `${k} ${n}`).join(', ')}; the second ride equal; ${a.out}`);
} finally {
  await ts.close();
}
