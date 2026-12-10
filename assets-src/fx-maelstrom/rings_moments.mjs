// THE MOMENTS OF THE FROSTFIRE MAELSTROM'S TWO RINGS AND OF ITS SHATTER on a ride of the real rules with the
// fusion as the starter (the ride of assets-src/fx-curse/rooted_ride.mjs, whose start this is, line for line; the
// knight's track is held against that ride's scan and the script stops if a step differs). On every step the
// weapon's shapes are read from the rules' state, the foes near him from the scene's own list
// (src/scenes/level/model.ts, SceneModel.list) and the shatters from the rules' own beats (the events of the
// step). It writes the moments rings_cells.py reads and changes nothing.
//
//   node assets-src/fx-maelstrom/rings_moments.mjs --level LA1.1 --window wide --until 3000 --scan out/work/rooted/mael/frostfire_maelstrom-la1-1-wide.scan.json --out out/work/rooted/mael/wide.moments.json
//
// WHICH COOLDOWN: of the ride's whole cooldowns (an ice ring and the fire ring after it, no step of them covered
// by an overlay) the one with the most foes within the ring's last radius of the knight on the ice ring's first
// step; the earliest of equals. Of it, the ice ring on its step INTO[0] and INTO[1], and the fire ring on the same
// two: on the first of them the ice ring is on the steps the scene still lists it (going out).
// THE SHATTERS: the first SHATTERS beats of the ride, APART steps apart at the least, each SHATTER_AFTER steps on.
// No number of the game is typed: the rings' steps and sizes are the rules' own. INTO, SHATTERS, APART and
// SHATTER_AFTER are the script's picks.
import { readFileSync, writeFileSync } from 'node:fs';
import { args, at, config } from '../../tools/lib.mjs';
import { openRules } from '../../tools/lib/replay-run.mjs';
import { windowStart, BOTS } from '../../tools/lib/judged-ride.mjs';
const a = args();
const INTO = [5, 29];        // PICKS, steps into a ring's growth: young, and near its end
const SHATTERS = 2, APART = 120, SHATTER_AFTER = 4;   // PICKS: so many shatters a ride; steps between two; the still's step after the beat
const level = typeof a.level === 'string' ? a.level : 'LA1.1', windowName = a.window ?? 'wide', seed = 20261202, weapon = 'frostfire_maelstrom';
const scan = JSON.parse(readFileSync(a.scan, 'utf8'));
const rules = await openRules();
try {
  const cfg = config();
  const { sim, data } = rules;
  const io = { read: (file) => readFileSync(at(file), 'utf8') };
  const bots = await rules.load(BOTS);
  const { SceneModel } = await rules.load('src/scenes/level/model.ts');
  const { isKnight, MAELSTROM_SHATTER } = await rules.load('src/scenes/level/kinds.ts');
  const start0 = await windowStart(rules, cfg, windowName);
  const score = bots.readCardScore(io.read(bots.MODEL_FILE)).value;
  const recipes = bots.readRecipes(io.read(bots.SYSTEMS_FILE), io.read(bots.BUILD_FILE), bots.weaponIdsByName(data)).value;
  const barView = bots.barViewOf(start0.hudTop, data, level, start0.viewOfKind);
  const start = bots.riderStart('none', { level, view: barView.start, modelWay: false, data });
  start.loadout = { ...start.loadout, starter: weapon };
  start.firstRun = true; start.keptAlive = true;
  const run = sim.createSim(structuredClone(start), seed, start0.capRow, sim.buildModules(), { data, buildCommit: '' });
  const mind = bots.makeMind({ ...bots.RIDES_WITH, data, seed, score, recipes, modelWay: false, lord: bots.levelFactsOf(level, data).lord, holds: weapon });
  const tell = barView.teller();
  const state = run.state;
  const model = new SceneModel();
  let steps = 0;
  const track = [], rings = new Map(), shatters = [];
  const until = Number(a.until ?? 3000);
  const r5 = (v) => Math.round(v * 1e5) / 1e5;
  while (state.run.end === null && steps < until) {
    const told = tell ? tell(state) : null;
    const inputs = bots.decide(state, mind);
    const sent = run.step(told === null || told === undefined ? inputs : [...inputs, told]);
    steps++;
    const events = sent?.events ?? [];
    model.tick(state, events);
    const v = state.view, r = state.rider;
    const was = scan.track[steps - 1];
    if (!was || was[0] !== r5(r.pos.x) || was[1] !== r5(r.pos.y)) throw new Error(`rings moments: step ${steps}: the knight is not where the scan's ride has him`);
    const list = model.list(state, 1);
    const me = list.find(isKnight);
    track.push({ tick: state.clock.tick, knight: [r.pos.x, r.pos.y], view: { x: v.x, y: v.y, w: v.w, h: v.h }, covered: !!(state.run.overlay || state.run.phase !== 'live'),
      foes: list.filter((it) => it.kind === 'enemy').map((it) => Math.hypot(it.x - me.x, it.y - me.y)) });
    for (const s of state.shapes) {
      if (s.weapon !== weapon || s.shape.kind !== 'ring') continue;
      const ring = rings.get(s.id) ?? { id: s.id, what: s.what, first: steps, last: steps, most: 0, at: {} };
      ring.last = steps; ring.most = Math.max(ring.most, s.shape.rOuter); ring.at[steps] = { inner: s.shape.rInner, outer: s.shape.rOuter };
      rings.set(s.id, ring);
    }
    // each shatter with the rules' own tick of its beat and the world's tick after this step, and what the scene
    // lists of it a step (the item's own share of its life, at the tick's end): shatter_moments.mjs reads the age from these
    for (const e of events) if (e.weapon === weapon && e.beat === MAELSTROM_SHATTER) shatters.push({ step: steps, tick: e.tick, now: state.clock.tick, x: e.pos.x, y: e.pos.y, listed: {} });
    for (const it of list) {
      if (it.kind !== 'shape' || it.look !== weapon || it.state !== MAELSTROM_SHATTER) continue;
      const of = shatters.filter((s) => s.tick === it.stateSince && s.x === it.x && s.y === it.y);
      if (of.length !== 1) throw new Error(`rings moments: step ${steps}: a listed shatter is the show of ${of.length} beats`);
      of[0].listed[steps] = it.t;
    }
  }
  const all = [...rings.values()];
  const open = (from, to) => { for (let s = from; s <= to; s++) if (!track[s - 1] || track[s - 1].covered) return false; return true; };
  let best = null;
  for (const ice of all.filter((x) => x.what === 'ice')) {
    const fire = all.find((x) => x.what === 'fire' && x.first === ice.last + 1);
    if (!fire || fire.last + 1 > steps || !open(ice.first, fire.last)) continue;
    const foes = track[ice.first - 1].foes.filter((d) => d <= ice.most).length;
    if (!best || foes > best.foes) best = { ice, fire, foes };
  }
  if (!best) throw new Error('rings moments: no whole cooldown in the ride');
  const moments = [];
  const add = (asked, show, extra) => { const t = track[show - 1]; moments.push({ asked, show, tick: t.tick, knight: t.knight, view: t.view, ...extra }); };
  for (const [name, ring] of [['ice', best.ice], ['fire', best.fire]]) {
    for (const [i, into] of INTO.entries()) {
      const show = ring.first + into;
      if (!ring.at[show]) throw new Error(`rings moments: the ${name} ring is not listed on its step ${into}`);
      add(`${name}-${i === 0 ? 'young' : 'late'}`, show, { kind: 'ring', what: name, into, band: ring.at[show], last: ring.most, foesInReach: best.foes });
    }
  }
  for (const s of shatters) {
    const show = s.step + SHATTER_AFTER;
    const taken = moments.filter((m) => m.kind === 'shatter');
    if (taken.length >= SHATTERS) break;
    if (show > steps || !open(s.step, show) || (taken.length && show - taken[taken.length - 1].show < APART)) continue;
    add(`shatter${taken.length + 1}`, show, { kind: 'shatter', beat: s.step, at: [s.x, s.y] });
  }
  writeFileSync(a.out, JSON.stringify({ weapon, level, window: windowName, seed, steps, until, end: state.run.end, cooldowns: all.filter((x) => x.what === 'ice').length, shatters: shatters.length, everyShatter: shatters,
    picks: { INTO, SHATTERS, APART, SHATTER_AFTER }, moments }));
  console.log(`rings moments: ${windowName}: ${all.length} rings and ${shatters.length} shatters in ${steps} steps; the cooldown from step ${best.ice.first} (${best.foes} foes in reach, last radius ${best.ice.most}); moments at ${moments.map((m) => `${m.asked}@${m.show}`).join(', ')}`);
} finally { await rules.close(); }
