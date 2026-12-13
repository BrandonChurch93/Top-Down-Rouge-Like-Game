// A ride of the real rules with ONE weapon or fusion as the starter, for the sweep of the shapes a weapon roots
// at the knight's place (the lead's order of Dec 10, 2026, 2:38 AM MT: "A SWEEP OF EVERY WEAPON AND EVOLUTION
// THAT ROOTS A LINE, A BEAM, A CONE OR A THREAD AT THE PLACE OF THE KNIGHT (the list from the data, not from
// memory)"). The rider is the riders' own who holds the weapon (as assets-src/fx-falcon/falcon_ride.mjs, whose
// start this is, line for line), so that it reaches its evolved form at a chest where the rules give it one.
//
//   node assets-src/fx-curse/rooted_ride.mjs --weapon knight_lance --level LA1.1 --window wide --out out/work/rooted/rides [--until 3000]
//
// Writes <weapon>-<level>-<window>.json (the replay, read by the page's own call for a still) and
// <weapon>-<level>-<window>.scan.json: every step on which the rules list a shape of the weapon, each shape WHOLE
// as the rules hold it (its kind and every number of it, its phase, its word), the knight's place and the view
// on EVERY step (track), and the steps the field is covered by an overlay. Nothing is judged here: which shapes
// are rooted at the knight is read from this by rooted_moments.py. No number of the game is typed.
//
// --set evolved: FOR THE LIST ALONE, and no ride of the game: the script itself turns the weapon's slot to its
// evolved form at the cap of ranks (`rank_cap` of src/data/settings.json, read by name) before the first step,
// which no player's start can (RunStart holds no such word). It writes the scan alone, marked `set`, and NO
// replay: no still is ever made of it. It says which kinds of shape the evolved form lists where no ride
// reaches a chest that evolves it.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { args, at, config } from '../../tools/lib.mjs';
import { openRules } from '../../tools/lib/replay-run.mjs';
import { windowStart, BOTS } from '../../tools/lib/judged-ride.mjs';

const a = args();
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const windowName = typeof a.window === 'string' ? a.window : 'wide';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const weapon = a.weapon;
if (typeof weapon !== 'string') { console.error('rooted ride: --weapon <id>'); process.exit(1); }
const out = typeof a.out === 'string' ? a.out : 'out/work/rooted/rides';
const until = typeof a.until === 'string' ? Number(a.until) : Infinity;
const set = typeof a.set === 'string' ? a.set : null;
if (set !== null && set !== 'evolved') { console.error('rooted ride: --set evolved, or nothing'); process.exit(1); }
const r5 = (n) => Math.round(n * 1e5) / 1e5;
const CHEST_WORDS = new Set(['chestDropped', 'chestOpened', 'chestChoice', 'chestCollected', 'evolved', 'fused']);

const rules = await openRules();
try {
  const cfg = config();
  const { sim, data } = rules;
  const io = { read: (file) => readFileSync(at(file), 'utf8') };
  const bots = await rules.load(BOTS);
  const start0 = await windowStart(rules, cfg, windowName);
  const score = bots.readCardScore(io.read(bots.MODEL_FILE)).value;
  const recipes = bots.readRecipes(io.read(bots.SYSTEMS_FILE), io.read(bots.BUILD_FILE), bots.weaponIdsByName(data)).value;
  const barView = bots.barViewOf(start0.hudTop, data, level, start0.viewOfKind);
  const start = bots.riderStart('none', { level, view: barView.start, modelWay: false, data });
  start.loadout = { ...start.loadout, starter: weapon };
  start.firstRun = true;
  start.keptAlive = true;
  const run = sim.createSim(structuredClone(start), seed, start0.capRow, sim.buildModules(), { data, buildCommit: '' });
  const mind = bots.makeMind({ ...bots.RIDES_WITH, data, seed, score, recipes, modelWay: false, lord: bots.levelFactsOf(level, data).lord, holds: weapon });
  const tell = barView.teller();
  const state = run.state;
  if (set !== null) {
    const slot = state.build.weapons.find((w) => w.item === weapon);
    if (!slot || slot.form !== 'base') { console.error(`rooted ride: ${weapon} has no base form to set`); process.exit(1); }
    slot.form = set;
    slot.rank = JSON.parse(io.read('src/data/settings.json')).rank_cap.value;
  }
  const lines = [];
  const forms = [];
  const track = [];
  const covered = [];
  let steps = 0;
  let lastForm = null;
  let lastHeld = null;
  const carried = [];
  let died = null;
  const chests = [];
  while (state.run.end === null && steps < until) {
    const told = tell ? tell(state) : null;
    const inputs = bots.decide(state, mind);
    let sent;
    try { sent = run.step(told === null || told === undefined ? inputs : [...inputs, told]); } catch (e) { died = `${steps + 1}: ${e.message}`; break; }
    steps++;
    // What a chest gave and what a recipe made, as the rules sent it (the contract's names, src/sim/contract/events.ts
    // l.162 to l.168): why a form was reached, or was not, is read from this and not guessed.
    for (const e of sent?.events ?? []) if (CHEST_WORDS.has(e.type)) chests.push({ step: steps, ...e });
    const slot = state.build.weapons.find((w) => w.item === weapon) ?? null;
    const form = slot ? `${slot.form}/${slot.rank}` : 'none';
    if (form !== lastForm) { forms.push({ step: steps, tick: state.clock.tick, form }); lastForm = form; }
    // What the knight carries beside it, each time it changes: the picker of a cell where the starter is ALONE
    // (assets-src/fx-arsenal/arsenal_moments.py) reads it; a cell cut later says what else is in it.
    const held = state.build.weapons.map((w) => `${w.item}:${w.form}/${w.rank}`).join(' ');
    if (held !== lastHeld) { carried.push({ step: steps, held }); lastHeld = held; }
    const rider = state.rider;
    const v = state.view;
    track.push([r5(rider.pos.x), r5(rider.pos.y), r5(v.x), r5(v.y), r5(v.w), r5(v.h)]);
    if (state.run.overlay || state.run.phase !== 'live') covered.push(steps);
    const mine = state.shapes.filter((s) => s.weapon === weapon);
    if (mine.length === 0) continue;
    lines.push({
      step: steps, tick: state.clock.tick, form: slot ? slot.form : null, rank: slot ? slot.rank : null,
      shapes: mine.map((s) => ({ id: s.id, phase: s.phase, from: s.from, until: s.until, ...(s.what !== undefined ? { what: s.what } : {}), shape: s.shape })),
    });
  }
  if (died !== null) { console.log(`rooted ride: ${weapon} DIED AT STEP ${died}`); process.exitCode = 2; }
  else {
    const name = `${weapon}-${level.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${windowName}${set !== null ? `-set-${set}` : ''}`;
    mkdirSync(at(out), { recursive: true });
    if (set === null) writeFileSync(at(out, `${name}.json`), JSON.stringify(run.replay()));
    writeFileSync(at(out, `${name}.scan.json`), JSON.stringify({ level, window: windowName, seed, weapon, set, until: Number.isFinite(until) ? until : null, steps, end: state.run.end, forms, carried, chests, build: { weapons: state.build.weapons.map((w) => ({ item: w.item, form: w.form, rank: w.rank })), relics: state.build.relics.map((r) => ({ item: r.item, rank: r.rank })) }, track, covered, lines }));
    console.log(`rooted ride: ${weapon} ${level} ${windowName}: ${steps} steps, end ${JSON.stringify(state.run.end)}, forms ${forms.map((f) => `${f.form}@${f.step}`).join(' ')}; ${lines.length} steps with a shape; chests collected ${chests.filter((c) => c.type === 'chestCollected').length}, relics at the end ${state.build.relics.map((r) => `${r.item}/${r.rank}`).join(' ') || 'none'}`);
  }
} finally {
  await rules.close();
}
