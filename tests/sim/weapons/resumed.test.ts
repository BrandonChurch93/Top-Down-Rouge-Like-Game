// O158, CLAUSE 6, THE WEAPONS' DOOR `resumed`: A RIDE TAKEN UP FROM THE STORE (src/sim/contract/modules.ts,
// `Resumable.resumed`; src/sim/loop/sim.ts, `resumeRide`; work/INTEGRATION.md, "O158, the row for the
// mapper", clause 6: "every shape under way is dropped and its cooldown begins anew; a cooldown that was
// running stands as saved ... A pool that lingers goes too"; game-plan/GAME-PLAN-exact-rules.md l.125, H4).
//
// THE FAULT A PLAYER MEETS without the door: he closes the game with arrows in the air, a ring half grown and
// a pool on the ground; he opens it again, the bodies stand anew at the screen's edge (the enemies' clause),
// and the arrows, the ring and the pool of the sitting before go on over a field that is no longer theirs.
//
// THE CLAUSES HELD HERE, each by one test, on the weapons' real files, every weapon at its first rank and
// evolved, every fusion that has a file, each taken up at two moments read from a ride of its own (the first
// tick a shape of it is listed; the first tick none is listed while a cooldown runs), and the mount's lines:
//   (1) the door is there;
//   (2) no shape is listed after a take-up, none keeps its id, and the count of the ids given stands;
//   (3) what is left of a slot's own is its clocks and counts, each as saved;
//   (4) every key a save holds, and every key a weapon's file names, is sorted: kept or dropped, by name;
//   (5) a weapon whose shape was listed begins its cooldown anew: its next attack starts one whole period
//       after the take-up;
//   (6) a weapon none of whose shapes was listed keeps its cooldown as saved: its next attack starts on the
//       tick it would have started on;
//   (7) a pool that lingers goes;
//   (8) of the mount's lines the trail goes with the place of its last stamp, every other key as saved;
//   (9) the door sends no event and writes nothing but the weapons' keys;
//   (10) the same save taken up twice gives the same state;
//   (11) the ride after a take-up throws nothing.
// A bed here is not about the view: it stands on the view of 1 by name (helper.ts, BED_VIEW, by
// weaponFixture). Every loop has a bound. Every number is read from the data or from the state.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { catalogue, fusions, settingNumber, weapons as weaponRows } from '../../../src/data/index';
import type { Enemy, Fixture, Json, JsonObject, State } from '../../../src/sim/contract/index';
import { DEG, LEFT, LINE_SLOT, facingAngle } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { planWord, planWords } from '../../../src/sim/weapons/plan_words';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { ROOT, checkRows, forward, fusionRow, rideStraight, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). The rides of
// every weapon are made once, by the first test that asks for them. No number of the game.
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });

/**
 * THE KEYS OF A SLOT'S OWN THAT STAND AS SAVED: the clocks and the counts, by name (the test's own list; the
 * door's is src/sim/weapons/resumed.ts, RESUME_KEPT). `anewFrom` is the take-up's own mark beside a clock of
 * `cycle` (frame.ts, ANEW). Names, no number of the game.
 */
const KEPT = [
  'nextAt', 'attackNo', 'named', 'anewFrom',
  'paid',
  'angle', 'turned',
  'blockAt', 'blocks', 'charges', 'recharge',
  'couchFrom', 'couchHeading', 'couchTold', 'rideFrom',
  'birds', 'round', 'roundAt', 'next',
];
/** The take-up's mark, as the list above names it. */
const ANEW = 'anewFrom';
/** The key of the cooldown and of the count of the attacks (frame.ts, cycle). */
const NEXT = 'nextAt';
const ATTACKS = 'attackNo';
/** The keys of a slot's own that are the bag of a second clock of the weapon, kept by the same rule. */
const NESTED = ['star', 'flock'];
/**
 * THE KEYS OF A SLOT'S OWN THAT GO: the things under way and the flags of an attack. `gate` stands for a
 * ball's re-hit gate of every number (spiked_flail.ts, gateName: `gate`, `gate1`, ...).
 */
const DROPPED = [
  'startAt', 'loosed', 'dropped', 'landed', 'quiver', 'couched', 'burst', 'hitIds', 'aimed',
  'arrows', 'hatchets', 'glaives', 'stones', 'blasts', 'bolts', 'snares', 'pools', 'rings', 'sweeps',
  'threads', 'marks', 'gust', 'side', 'circle', 'faced', 'waves', 'waved', 'waveAt', 'waveIds', 'dives',
  // PICK (the lead's lb240w (4) of Dec 13, 2026, 8:12 AM MT: kept or dropped is the weapons' builder's; neither
  // the plan nor the row names a key of a weapon): the two words of a bird that waits (storm_falcons.ts, row
  // O2951) GO, as the door has them go (resumed.ts, layAnew: neither is named in RESUME_KEPT).
  // THE PLAN, for both: game-plan/GAME-PLAN-exact-rules.md l.125 (H4) names what a take-up restores, "the saved
  // wave clock, health, build, position, facing, XP and gold"; a shape of a weapon is not among them, and the
  // plan has no line more for either word.
  // `perched`, since which tick each waiting bird's shape stands, is the birth of a shape under way (the row,
  // as resumed.ts l.3 quotes it: "every shape under way is dropped"): kept, a shape the door dropped would be
  // listed again with a birth before the take-up.
  // `perchedOf`, the count that list was made for, says nothing without the list; the flock's `count` is read
  // anew each tick from the build, which H4 restores.
  // To undo: both words out of this list and into KEPT, and into RESUME_KEPT of src/sim/weapons/resumed.ts.
  'perched', 'perchedOf',
  'gate',
];
/** The keys of the weapons' bag that is no slot's (state.build.own; frame.ts, writeShapes). */
const BAG = ['shapeIds', 'shapeNext'];
/** The keys of a line's bag (mutation.ts) that go, and those that stand as saved. */
const LINE_DROPPED = ['trail', 'last'];
const LINE_KEPT = [
  'ledger', 'heals', 'riderHits', 'stampAt', 'gallopFrom', 'tickAt', 'arcAt', 'breathAt', 'wingsAt', 'gloryAt',
  'scanAt', 'pulseAt', 'puffAt', 'spreadAt', 'named',
];

const isBag = (v: Json | undefined): v is JsonObject => typeof v === 'object' && v !== null && !Array.isArray(v);
const numberOf = (v: Json | undefined): number | undefined => (typeof v === 'number' ? v : undefined);
/** A key as the lists name it: a ball's gate of any number is `gate`. */
const sortedAs = (name: string): string => (name.replace(/\d+$/, '') === 'gate' ? 'gate' : name);

/** The door, as the loop calls it (src/sim/loop/sim.ts, resumeRide). */
function door(state: State, fx: Fixture): void {
  const resumed = weapons.resumed;
  if (resumed === undefined) throw new Error('the weapons module has no door `resumed` (O158, clause 6)');
  resumed(state, fx.ctx);
}

/** A span every weapon starts an attack in, and a snare's whole armed life (shape_show.test.ts, `span`). */
const span = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_armed_s'));
const reach = settingNumber('aim_reach_nearest_L');
const body = settingNumber('rider_body_radius_L');
const cap = settingNumber('rank_cap');

/** Still bodies for every weapon to act on (shape_show.test.ts, `field`). */
function field(fx: Fixture): Enemy[] {
  const facing = forward(fx).x;
  const jaw = facingAngle(fx.state) + LEFT * planWords('w_snares_ring_deg_evolved')[0]! * DEG;
  const ring = planWord('w_snares_ring_L_evolved');
  return [
    still(fx, body * facing, 0),
    still(fx, (reach / 2) * facing, 0),
    still(fx, 0, body + body),
    still(fx, -planWord('w_snares_line_first_L') * facing, 0),
    still(fx, cos(jaw) * ring, sin(jaw) * ring),
  ];
}

interface Carried { id: string; row: CheckRow }
/** Every weapon at its first rank and its evolved row, and every fusion that has a file (shape_show.test.ts, CARRIED). */
const CARRIED: Carried[] = [
  ...Object.keys(weaponRows).flatMap((id) => [checkRows(id)[0]!, checkRows(id).at(-1)!].map((row) => ({ id, row }))),
  ...Object.keys(fusions).filter((id) => WEAPONS[id] !== undefined).map((id) => ({ id, row: fusionRow(id) })),
];

function bed(c: Carried): WeaponFixture {
  const fx = weaponFixture(c.id, c.row.rank, c.row.form);
  field(fx);
  return fx;
}

/** The one slot of a bed, read from the state as it stands (a take-up lays the state's own objects anew). */
const slotOf = (state: State) => state.build.weapons.at(-1)!;
const slotIndex = (state: State) => state.build.weapons.length - 1;

/** The clocks of `cycle` a slot's own may hold: its own, and one in each bag of NESTED. '' is the slot's own. */
const PATHS = ['', ...NESTED];
function bagAt(own: JsonObject, path: string): JsonObject | undefined {
  if (path === '') return own;
  const v = own[path];
  return isBag(v) ? v : undefined;
}
const nextOf = (own: JsonObject, path: string) => numberOf(bagAt(own, path)?.[NEXT]);
const attacksOf = (own: JsonObject, path: string) => numberOf(bagAt(own, path)?.[ATTACKS]) ?? 0;

/** What a save of every tick of a ride that is not taken up would hold: is a shape of the slot listed, and each clock. */
interface Twin { span: number; listed: boolean[]; next: (number | undefined)[][]; attacks: number[][] }
function twinOf(c: Carried): Twin {
  const fx = bed(c);
  const out: Twin = { span: span(fx), listed: [], next: [], attacks: [] };
  const read = () => {
    out.listed.push(fx.state.shapes.some((s) => s.slot === slotIndex(fx.state)));
    out.next.push(PATHS.map((p) => nextOf(slotOf(fx.state).own, p)));
    out.attacks.push(PATHS.map((p) => attacksOf(slotOf(fx.state).own, p)));
  };
  // Twice the span: an attack that starts a whole period after the last tick a ride is taken up on is seen.
  run(fx, out.span + out.span, read);
  read();
  return out;
}
/** The first tick from `from` on that the clock `path` of the twin starts an attack on; undefined when none. */
function twinStart(w: Twin, path: number, from: number): number | undefined {
  for (let t = from; t + 1 < w.attacks.length; t++) if (w.attacks[t + 1]![path]! > w.attacks[t]![path]!) return t;
  return undefined;
}
/** The period of the clock `path`, in ticks: from the twin's first start to the tick its cooldown then names. */
function periodOf(w: Twin, path: number): number | undefined {
  const start = twinStart(w, path, 0);
  return start === undefined ? undefined : w.next[start + 1]![path]! - start;
}

interface Taken {
  label: string; at: number; under: boolean; twin: Twin;
  /** The save, the state as the door left it, and the same save taken up a second time. */
  save: State; laid: State; again: State;
  /** The events the door sent. */
  events: unknown[];
  /** The tick each clock of PATHS first started an attack on after the take-up. */
  starts: (number | undefined)[];
  /** What the ride after the take-up threw, if it threw. */
  threw: string | undefined;
}

function takeUp(c: Carried, at: number, under: boolean, twin: Twin): Taken {
  const fx = bed(c);
  run(fx, at);
  fx.ctx.takeEvents();
  // A save is the state as the store holds it (tests/sim/loop/doubles.ts: structuredClone); the state taken
  // up is that save read again, no object of the sitting before in it.
  const save = structuredClone(fx.state);
  Object.assign(fx.state, structuredClone(save));
  door(fx.state, fx);
  const events = fx.ctx.takeEvents();
  const laid = structuredClone(fx.state);
  const again = structuredClone(save);
  door(again, fx);
  const starts: (number | undefined)[] = PATHS.map(() => undefined);
  let threw: string | undefined;
  try {
    for (let t = at; t < at + span(fx); t++) {
      const before = PATHS.map((p) => attacksOf(slotOf(fx.state).own, p));
      run(fx, 1);
      PATHS.forEach((p, i) => { if (starts[i] === undefined && attacksOf(slotOf(fx.state).own, p) > before[i]!) starts[i] = t; });
    }
  } catch (e) {
    threw = String(e);
  }
  return { label: `${c.id} ${c.row.label}, taken up at tick ${at}, ${under ? 'a shape of it listed' : 'no shape of it listed'}`, at, under, twin, save, laid, again, events, starts, threw };
}

/** Every take-up of this file, made once: each carried weapon at the two moments its own ride gives. */
let made: Taken[] | undefined;
function takeUps(): Taken[] {
  if (made !== undefined) return made;
  const out: Taken[] = [];
  for (const c of CARRIED) {
    const twin = twinOf(c);
    const moments = Array.from({ length: twin.span }, (_, t) => t);
    const under = moments.find((t) => twin.listed[t] === true);
    const idle = moments.find((t) => twin.listed[t] === false && twin.next[t]!.some((n) => n !== undefined && n > t));
    if (under !== undefined) out.push(takeUp(c, under, true, twin));
    if (idle !== undefined) out.push(takeUp(c, idle, false, twin));
  }
  made = out;
  return out;
}

/** What the door leaves of a bag of a slot's own: the kept keys as saved, a nested bag by the same rule, the mark beside a clock. */
function left(own: JsonObject, anewFrom: number | undefined): JsonObject {
  const out: JsonObject = {};
  for (const [name, v] of Object.entries(own)) {
    if (NESTED.includes(name) && isBag(v)) out[name] = left(v, anewFrom);
    else if (KEPT.includes(name)) out[name] = v;
  }
  if (anewFrom !== undefined && typeof own[NEXT] === 'number') out[ANEW] = anewFrom;
  return out;
}

/** A state with the weapons' keys taken out: what the door may not write. */
const beside = (s: State) => ({ ...s, shapes: null, build: { ...s.build, own: null, weapons: s.build.weapons.map((w) => ({ ...w, own: null })) } });

const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
const lines = [...new Set(pool.map((id) => factsOf(id)!.element.toLowerCase()))];

/** A run that carries a line's weapon evolved at the rank cap, the line shown at its last stage (shape_show.test.ts, `line`). */
function lineBed(name: string): WeaponFixture {
  const fx = weaponFixture(pool.find((id) => factsOf(id)!.element.toLowerCase() === name)!, cap, 'evolved');
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  field(fx);
  return fx;
}
/** The bags of the lines in the weapons' bag that is no slot's (mutation.ts, keeper). */
const lineBags = (state: State): [string, JsonObject][] => Object.entries(state.build.own).flatMap(([name, v]) => (isBag(v) && !BAG.includes(name) ? [[name, v] as [string, JsonObject]] : []));

describe('O158, clause 6: the weapons\' door `resumed`, a ride taken up from the store', () => {
  it('(1) the weapons module has the door', () => {
    expect(typeof weapons.resumed).toBe('function');
  });

  it('(2) no shape is listed after a take-up, none keeps its id, and the count of the ids given stands', () => {
    const all = takeUps();
    expect(all.filter((t) => t.save.shapes.length > 0).length, 'a save that lists a shape was taken up').toBeGreaterThan(0);
    for (const t of all) {
      expect(t.laid.shapes, t.label).toEqual([]);
      expect(t.laid.build.own['shapeIds'], `${t.label}: no shape keeps its id`).toBeUndefined();
      expect(t.laid.build.own['shapeNext'], `${t.label}: the count of the ids given`).toEqual(t.save.build.own['shapeNext']);
    }
  });

  it('(3) what is left of a slot\'s own is its clocks and counts, each as saved', () => {
    for (const t of takeUps()) {
      const saved = slotOf(t.save).own;
      expect(slotOf(t.laid).own, t.label).toEqual(left(saved, t.under ? t.at : undefined));
    }
  });

  it('(4) every key a save holds, and every key a weapon\'s file names, is sorted: kept or dropped, by name', () => {
    const sorted = [...KEPT, ...NESTED, ...DROPPED];
    const strays: string[] = [];
    const sort = (own: JsonObject, where: string) => {
      for (const [name, v] of Object.entries(own)) {
        if (!sorted.includes(sortedAs(name))) strays.push(`${where}: ${name}`);
        if (NESTED.includes(name) && isBag(v)) sort(v, `${where}, ${name}`);
      }
    };
    for (const t of takeUps()) sort(slotOf(t.save).own, t.label);
    // The files' own words: a slot's own is read as `own['<key>']` and through the two readers of frame.ts.
    const folder = join(ROOT, 'src', 'sim', 'weapons');
    const words = [/\bown\['(\w+)'\]/g, /\bown(?:Number|List)(?:<[^(]*>)?\(\s*[\w.]+,\s*'(\w+)'/g, /\bevery\(\s*\w+,\s*\w+,\s*'(\w+)'/g, /\ball\['(\w+)'\]/g];
    const files = readdirSync(folder).filter((name) => name.endsWith('.ts')).sort();
    expect(files.length, 'the files of src/sim/weapons were read').toBeGreaterThan(0);
    for (const name of files) {
      const text = readFileSync(join(folder, name), 'utf8');
      // mutation.ts keeps the lines' bags; every other file a slot's own, and the frame the bag that is no slot's.
      const lists = name === 'mutation.ts' ? [...LINE_KEPT, ...LINE_DROPPED] : [...sorted, ...BAG];
      for (const word of words) for (const m of text.matchAll(word)) if (!lists.includes(sortedAs(m[1]!))) strays.push(`${name}: ${m[1]!}`);
    }
    expect([...new Set(strays)]).toEqual([]);
  });

  it('(5) a weapon whose shape was listed begins its cooldown anew: its next attack starts one whole period after the take-up', () => {
    let held = 0;
    for (const t of takeUps().filter((x) => x.under)) {
      PATHS.forEach((p, i) => {
        if (nextOf(slotOf(t.save).own, p) === undefined) return;
        const period = periodOf(t.twin, i);
        expect(period, `${t.label}, clock '${p}': the ride that is not taken up names its period`).toBeDefined();
        expect(bagAt(slotOf(t.laid).own, p)![ANEW], `${t.label}, clock '${p}': the take-up's mark`).toBe(t.at);
        expect(t.starts[i], `${t.label}, clock '${p}': the next attack's start`).toBe(t.at + period!);
        held += 1;
      });
    }
    expect(held, 'a clock of a weapon whose shape was listed was held').toBeGreaterThan(0);
  });

  it('(6) a weapon none of whose shapes was listed keeps its cooldown as saved: its next attack starts on the tick it would have started on', () => {
    let held = 0;
    for (const t of takeUps().filter((x) => !x.under)) {
      PATHS.forEach((p, i) => {
        const saved = nextOf(slotOf(t.save).own, p);
        if (saved === undefined) return;
        expect(nextOf(slotOf(t.laid).own, p), `${t.label}, clock '${p}': the cooldown`).toBe(saved);
        expect(bagAt(slotOf(t.laid).own, p)![ANEW], `${t.label}, clock '${p}': no mark of a take-up`).toBeUndefined();
        expect(t.starts[i], `${t.label}, clock '${p}': the next attack's start`).toBe(twinStart(t.twin, i, t.at));
        held += 1;
      });
    }
    expect(held, 'a clock of a weapon none of whose shapes was listed was held').toBeGreaterThan(0);
  });

  it('(7) a pool that lingers goes', () => {
    const pooled = takeUps().filter((t) => { const p = slotOf(t.save).own['pools']; return Array.isArray(p) && p.length > 0; });
    expect(pooled.length, 'a save with a pool on the ground was taken up').toBeGreaterThan(0);
    for (const t of pooled) expect(slotOf(t.laid).own['pools'], t.label).toBeUndefined();
  });

  it('(8) of the mount\'s lines the trail goes with the place of its last stamp, every other key as saved', () => {
    const trailed: string[] = [];
    for (const name of lines) {
      const fx = lineBed(name);
      const most = span(fx) * cap;
      const trail = () => lineBags(fx.state).some(([, bag]) => Array.isArray(bag['trail']) && bag['trail'].length > 0);
      for (let t = 0; t < most && !trail(); t++) run(fx, 1, rideStraight);
      if (trail()) trailed.push(name);
      const save = structuredClone(fx.state);
      if (trail()) expect(save.shapes.some((s) => s.slot === LINE_SLOT), `${name}: the trail is listed in the save`).toBe(true);
      door(fx.state, fx);
      expect(fx.state.shapes, `${name}: the shapes of the line and of its weapon`).toEqual([]);
      for (const [bagName, bag] of lineBags(save)) {
        const kept = Object.fromEntries(Object.entries(bag).filter(([key]) => !LINE_DROPPED.includes(key)));
        expect(fx.state.build.own[bagName], `${name}, ${bagName}`).toEqual(kept);
      }
      // The ride after it throws nothing.
      for (let t = 0; t < span(fx); t++) run(fx, 1, rideStraight);
    }
    expect(trailed.length, 'a line with a trail on the ground was taken up').toBeGreaterThan(0);
  });

  it('(9) the door sends no event and writes nothing but the weapons\' keys', () => {
    for (const t of takeUps()) {
      expect(t.events, `${t.label}: the events the door sent`).toEqual([]);
      expect(beside(t.laid), t.label).toEqual(beside(t.save));
    }
  });

  it('(10) the same save taken up twice gives the same state', () => {
    for (const t of takeUps()) expect(t.again, t.label).toEqual(t.laid);
  });

  it('(11) the ride after a take-up throws nothing', () => {
    expect(takeUps().filter((t) => t.threw !== undefined).map((t) => `${t.label}: ${t.threw}`)).toEqual([]);
  });
});
