// THE EVOLVED FORMS AND THE FUSIONS AT A LET-GO, ON THE REAL LOOP (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md,
// rule 2: "The blade and the forward weapons turn with a roll for its ticks and are back on the kept way on
// the let-go tick"; game-plan/GAME-PLAN-systems.md l.92, "Facing is the last direction ridden; he keeps it
// while standing still. Forward weapons use it"; row O1940 of work/OWED.md, whose line names "the evolved
// forms and the fusions" NOT HELD after forward-lift-ride.test.ts). That file and let-go-ride.test.ts hold
// the rule for the base forms. Here it is held for what a chest makes of them (game-plan/BALANCE-weapons.md):
//   THE EVOLVED FORMS of the weapons whose aim is the facing or a fixed pattern laid on it: the run's first
//     weapon (l.172, "Aim: Facing"; l.170, Crimson Oath), the Knight's Lance (l.221; l.219, Sunderlance), the
//     Cinder Hatchets (l.405, "Aim: Facing, fixed fan"; l.403, Wildfire Volley), the Frost Horn (l.494; l.492,
//     Horn of the Long Winter), the Rune Stones (l.734, "Aim: Facing, then bounce"; l.732, Wyrd Stones), the
//     Iron Snares (l.637, "Aim: Fixed pattern behind the knight"; l.635, Maw of the Pit) and the Saint's Ray
//     (l.871, "Aim: Fixed pattern, sweep"; l.869, Eye of Dawn);
//   THE FUSIONS whose aim names the facing or a pattern laid on it: the Unbroken Charge (l.1101, "Aim: Facing
//     for the lance; around the knight for the wave"), the Stormward Snares (l.1108, "Aim: Fixed pattern
//     behind the knight, then nearest") and the Cathedral of Dawn (l.1130, "Aim: Fixed pattern, star, turned
//     with the facing").
// THE STAGE, laid by the test's hand and made by the rule: no ride of the first level's first seconds comes
// to a chest, so the form is made at the run's first tick. Behind the real weapons' `init` the hand lays the
// build READY and no more: the starter at the data's rank cap, beside it for a fusion its other parent at
// the cap (the data's `fusions[id].parents`), for an evolution the one relic at the least rank at which the
// rule itself says the recipe ready (every relic of the data is tried in its order through the real
// `readyRecipes`; no table of the plan is read here). Then the recipe the real `readyRecipes` names is made
// by the real `applyRecipe`. A clause of its own asks that the stage is whole: the build of every ride holds
// the made form and nothing of its parents.
// THE RIDES are forward-lift-ride.test.ts's: each LIFT rides a way, rolls a quarter turn or a half turn for
// no more than rider_stop_s, and lets go; beside it its TWIN, who rode the same steps straight and let go on
// the same step. One clause a test:
//   rule 2 and l.92: every shape the form lays on the facing in a strike begun after his let-go goes the
//     way of the twin's shape of the same tick and place among them;
//   THE RED CONTROL, rule 2's other half ("a turn of more than rider_stop_s steps is kept, as built"): where
//     the turn lasted one step more, every such shape of the first strike begun after his let-go goes another
//     way than the twin's: so the clause above is held by the rule, and not by a form that reads no way;
//   and the bed's guards on every such ride.
// A STRIKE BEGUN AFTER HIS LET-GO: a shape born after it; and where the shape is the live part of a strike
// that was told (a tell of its kind ends on the tick before it is born; `until` is "the tick it ends",
// WeaponShape), the tell was born after it too. A swing told before the let-go keeps the way it was told on
// (BALANCE-weapons.md l.139 of the timing table for the Ray, "the start angle is fixed when it appears"),
// and rule 2 says of the roll's own ticks that the weapons "turn with a roll": such a live part is no
// clause of the let-go, and is counted and said.
// WHAT IS LAID ON THE FACING, by the plan's own words above: the lance and not the wave of the Unbroken
// Charge; the snares and not the bolts of the Stormward Snares (a bolt says the weapon's word `bolt`,
// WeaponShape.what); the hatchets and not the burst where a hatchet ends (l.393). A full circle (the third
// cut of the Crimson Oath, l.170) goes no way. These are counted and said, not held.
// THE MAW OF THE PIT lays "four snares in a ring" round the knight (l.635) and the plan names no facing for
// the ring: rule 2's clause is asked of it (its ring after a lift lies as the twin's), THE RED CONTROL is
// not, and how many kept lifts laid the ring another way is said.
// THE WAY OF A SHAPE, read from the state alone, as forward-lift-ride.test.ts reads it: a sector's is its
// `dir`; a capsule's is its end less its start; a box's is its half length; a circle's is its place on the
// second step it was seen less its place on the first (a stone in flight), or its place less his on the step
// it was first seen (a snare laid down).
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the data's own start and a view of 1 BY NAME.
// HELD IN A FILE OF ITS OWN: the two fusions whose aim is around the knight (Frostfire Maelstrom l.1116,
// Comet Flail l.1138: around-lift-ride.test.ts, which says why no test of the let-go stands for The Wild
// Hunt, l.1123).
// NOT HELD HERE: a form made in the middle of a ride at a chest; a stone's way after its first bounce; the
// burst of the Sunderlance; a real thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// rank is the data's cap, the seed is the bed's first, the forms are named by their data ids, and every
// count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { catalogue, fusions, relics, settingNumber, weapons as weaponData } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, buildModules, ticksOf } from '../../../src/sim/index';
import type { InputBody, Modules, RunStart, Slot, State } from '../../../src/sim/index';
import { BED_SEEDS, LiftRider, bedRun, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
type Starter = RunStart['loadout']['starter'];
type Kind = State['shapes'][number]['shape']['kind'];

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** How a circle's way is read: a thing in flight by its second place seen less its first; a thing laid down by its place less his on the step it was first seen. */
type CircleWay = 'flight' | 'fromHim';
/**
 * A form of this file. `starter`: the weapon the run starts with; `beside`: what else the hand lays for the
 * recipe (a fusion's other parent); `into`: the recipe's id; `laid`: the kinds of shape the plan lays on the
 * facing; `control`: whether THE RED CONTROL is asked of it; `steps`: the steps of its rides (a bound, not a
 * figure of the rule).
 */
interface Subject { said: string; starter: Starter; beside: readonly string[]; kind: 'evolve' | 'fuse'; into: string; laid: readonly Kind[]; circle: CircleWay; control: boolean; steps: number }
/** The weapons of the Armoury, in the catalogue's order. */
const STARTERS = catalogue['Armoury and build IDs']!.order;
/** The fusions, in the catalogue's order. */
const FUSIONS = catalogue['Armoury and build IDs (Fusion ID)']!.order;
/** The rank at which a weapon may be made more (GAME-PLAN-systems.md l.138). */
const RANK_CAP = settingNumber('rank_cap');
/** The look back of the rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides before the turn: twice his time to full ride and to a halt, so he rode his way for more than the look back. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The time of the first caption, in his steps. */
const CAPTION = ticksOf(settingNumber('teach_ride_caption_s'));
/** The steps of a ride of this file: half the time of the first caption, in which the form strikes after his let-go. A bound, not a figure of the rule. */
const STEPS = CAPTION / TWO;

/** An evolved form, by its weapon's data id. */
function evolved(weapon: Starter, laid: readonly Kind[], circle: CircleWay = 'flight', steps = STEPS, control = true): Subject {
  return { said: `${String(weapon)}, evolved (${weaponData[weapon]!.armoury['Evolved ID']!})`, starter: weapon, beside: [], kind: 'evolve', into: weaponData[weapon]!.armoury['Evolved ID']!, laid, circle, control, steps };
}
/** A fusion, by its data id: the run starts with its first parent, and the hand lays the others. */
function fused(fusion: string, laid: readonly Kind[], circle: CircleWay = 'flight', steps = STEPS): Subject {
  const [first, ...rest] = fusions[fusion]!.parents;
  return { said: `${fusion}, a fusion of ${fusions[fusion]!.parents.join(' and ')}`, starter: first as Starter, beside: rest, kind: 'fuse', into: fusion, laid, circle, control: true, steps };
}
/** The evolved forms of the weapons whose aim is the facing (l.172, l.221, l.405, l.494, l.734). */
const EVOLVED_FORWARD: readonly Subject[] = [
  evolved(start.loadout.starter, ['sector']),
  evolved('knight_lance', ['capsule']),
  evolved('cinder_hatchets', ['capsule']),
  evolved('frost_horn', ['sector']),
  evolved('rune_stones', ['circle']),
];
/** The evolved forms of the weapons whose fixed pattern is laid on the facing (l.637, l.871). The Maw's ring: no RED CONTROL (the head of this file). A drop of snares comes again only after its cooldown: its rides are of the whole caption. */
const EVOLVED_PATTERNS: readonly Subject[] = [
  evolved('iron_snares', ['circle'], 'fromHim', CAPTION, false),
  evolved('saints_ray', ['box']),
];
/** The fusions whose aim names the facing or a pattern laid on it (l.1101, l.1108, l.1130). */
const FUSED: readonly Subject[] = [
  fused('unbroken_charge', ['capsule']),
  fused('stormward_snares', ['circle'], 'fromHim', CAPTION),
  fused('cathedral_of_dawn', ['box']),
];
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** The two turns of a lift: a quarter turn (a thumb's roll) and a half turn (a stick that swings past its middle). */
const TURNS: readonly (readonly [string, (way: Steer) => Steer])[] = [
  ['a quarter turn', (way) => ({ type: 'steer', x: -way.y, y: way.x })],
  ['a half turn', (way) => ({ type: 'steer', x: -way.x, y: -way.y })],
];
/** The rolls that are not kept: the least, one step, and the most, the whole look back. */
const ROLLS: readonly number[] = [ONCE, STOP];
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];

/** The relic of an evolution and the least rank of it at which the rule itself says the recipe ready: found once a form, at its first ride. */
const relicOf = new Map<string, { item: string; rank: number }>();

/**
 * THE STAGE (the head of this file): the real modules, and behind the real weapons' `init` the build laid
 * READY by the hand and the recipe made by the rule's own doors. Nothing else of the weapons is changed.
 */
function made(subject: Subject): Modules {
  const real = buildModules();
  const w = real.weapons;
  return {
    ...real,
    weapons: {
      ...w,
      init(state, ctx) {
        w.init(state, ctx);
        const slot = (item: string, rank: number): Slot => ({ item, rank, form: 'base', since: state.clock.tick, own: {} });
        state.build.weapons.find((s) => s.item === subject.starter)!.rank = RANK_CAP;
        for (const item of subject.beside) state.build.weapons.push(slot(item, RANK_CAP));
        const ready = () => w.readyRecipes(state, ctx).find((r) => r.into === subject.into && r.kind === subject.kind);
        if (subject.kind === 'evolve') {
          const known = relicOf.get(subject.into);
          if (known !== undefined) state.build.relics.push(slot(known.item, known.rank));
          else {
            search: for (const item of relics.order) {
              for (let rank = ONCE; rank <= RANK_CAP; rank += ONCE) {
                state.build.relics.push(slot(item, rank));
                if (ready() !== undefined) {
                  relicOf.set(subject.into, { item, rank });
                  break search;
                }
                state.build.relics.pop();
              }
            }
          }
        }
        const recipe = ready();
        if (recipe === undefined) throw new Error(`the stage of ${subject.said}: the rule says the recipe ${subject.into} is not ready`);
        w.applyRecipe(state, ctx, recipe);
      },
    },
  };
}

/**
 * A shape of the form as the ride saw it. `way`: the way it goes, null where it has none to read (a full
 * circle; a thing in flight seen on one step). `reach`: the size of the places its way was written from.
 * `word`: the weapon's own word for it (WeaponShape.what), '' where it says none.
 */
interface Sent { id: number; from: number; until: number; phase: string; kind: Kind; word: string; what: string; way: readonly [number, number] | null; reach: number; seen: number }
/** What a ride of this file met. `build`: the weapons he carried at his last asking. */
interface Met { name: string; letGoAt: number; sent: Sent[]; faults: number; firstFault: string; ridden: number; build: string[]; relics: string[] }

/** A whole turn, as an angle. */
const TURN = TWO * Math.PI;
/**
 * Whether a sector is a full circle: its two half angles make a whole turn, to the rounding of the two ends
 * they were written from (each no further from nought than its `dir` and half a turn).
 */
function wholeTurn(dir: number, halfAngle: number): boolean {
  return TURN - TWO * halfAngle <= Number.EPSILON * TWO * (Math.abs(dir) + TURN);
}

/** One ride on the stage of `subject`: `way` for RIDE steps, `turn` for `roll` more (`way` on, where `turn` is null), a let-go, and he stands. */
function rideOf(view: string, st: RunStart, subject: Subject, way: Steer, turn: Steer | null, roll: number): Met {
  const byId = new Map<number, Sent>();
  /** Where a circle in flight was on the first step it was seen. */
  const first = new Map<number, readonly [number, number]>();
  let build: string[] = [];
  let held: string[] = [];
  const rider = new LiftRider(way, RIDE, turn, roll, (state: State) => {
    build = state.build.weapons.map((s) => `${s.item} ${s.form} ${s.rank}`);
    held = state.build.relics.map((s) => `${s.item} ${s.rank}`);
    const mine = new Set(state.build.weapons.map((s) => s.item));
    for (const s of state.shapes) {
      if (!mine.has(s.weapon)) continue;
      const shape = s.shape;
      const seen = byId.get(s.id);
      if (seen === undefined) {
        const word = s.what ?? '';
        const sent: Sent = { id: s.id, from: s.from, until: s.until, phase: s.phase, kind: shape.kind, word, what: `${s.form} ${s.phase} ${shape.kind}${word === '' ? '' : ` ${word}`}`, way: null, reach: NONE, seen: ONCE };
        // A full circle goes no way: its `dir` is a writing of the source and no word of the plan.
        if (shape.kind === 'sector') {
          if (!wholeTurn(shape.dir, shape.halfAngle)) sent.way = [shape.dir, NONE];
        } else if (shape.kind === 'capsule') {
          sent.way = [shape.x1 - shape.x0, shape.y1 - shape.y0];
          sent.reach = Math.abs(shape.x0) + Math.abs(shape.y0) + Math.abs(shape.x1) + Math.abs(shape.y1);
        } else if (shape.kind === 'box') {
          sent.way = [shape.hx, shape.hy];
          sent.reach = TWO * (Math.abs(shape.x) + Math.abs(shape.y) + Math.abs(shape.hx) + Math.abs(shape.hy));
        } else if (shape.kind === 'circle' && subject.circle === 'fromHim') {
          const him = state.rider.pos;
          sent.way = [shape.x - him.x, shape.y - him.y];
          sent.reach = Math.abs(shape.x) + Math.abs(shape.y) + Math.abs(him.x) + Math.abs(him.y);
        } else if (shape.kind === 'circle') first.set(s.id, [shape.x, shape.y]);
        byId.set(s.id, sent);
      } else {
        seen.seen += ONCE;
        if (shape.kind === 'circle' && seen.way === null && first.has(s.id)) {
          const [x, y] = first.get(s.id)!;
          seen.way = [shape.x - x, shape.y - y];
          seen.reach = Math.abs(x) + Math.abs(y) + Math.abs(shape.x) + Math.abs(shape.y);
        }
      }
    }
  });
  const name = `${view}, ${subject.said}, the way ${way.x},${way.y}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y} for ${roll}`}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: { ...st, loadout: { ...st.loadout, starter: subject.starter } }, capSteps: subject.steps, modules: made(subject) });
  return { name, letGoAt: rider.letGoAt, sent: [...byId.values()], faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps, build, relics: held };
}

/** A lift and its twin: the knight who rolled, and the knight who rode the same steps straight. */
interface Pair { name: string; subject: Subject; lift: Met; twin: Met }

/** Every lift of a form at a view whose roll is `roll` steps, each beside its twin. */
function pairsOf(view: string, st: RunStart, subject: Subject, roll: number): Pair[] {
  const pairs: Pair[] = [];
  for (const way of WAYS) {
    const twin = rideOf(view, st, subject, way, null, roll);
    for (const [, turned] of TURNS) {
      const lift = rideOf(view, st, subject, way, turned(way), roll);
      pairs.push({ name: lift.name, subject, lift, twin });
    }
  }
  return pairs;
}

/** The shapes of a ride born after its let-go that the plan lays on the facing: of the form's kinds, with no word of the weapon's own. */
function laidAfter(m: Met, subject: Subject): Sent[] {
  return m.sent.filter((s) => s.from > m.letGoAt && subject.laid.includes(s.kind) && s.word === '');
}
/** Whether a live shape is the live part of a strike told before the let-go or on it (the head of this file, A STRIKE BEGUN AFTER HIS LET-GO). */
function toldBefore(m: Met, s: Sent): boolean {
  return s.phase === 'live' && m.sent.some((t) => t.phase === 'tell' && t.kind === s.kind && t.word === s.word && t.until + ONCE === s.from && t.from <= m.letGoAt);
}
/** A thing in flight born on the ride's last step: seen once, so with no second place to read a way from. */
function lastBorn(s: Sent): boolean {
  return s.kind === 'circle' && s.way === null && s.seen === ONCE;
}
/** The shapes laid on the facing in a strike begun after the let-go, with a way to read. */
function begun(m: Met, subject: Subject): Sent[] {
  return laidAfter(m, subject).filter((s) => !toldBefore(m, s) && !lastBorn(s) && s.way !== null);
}
/** The shapes of the first strike begun after the let-go. */
function firstStrike(m: Met, subject: Subject): Sent[] {
  const all = begun(m, subject);
  const at = Math.min(...all.map((s) => s.from));
  return all.filter((s) => s.from === at);
}
const told = (list: readonly Sent[]): string[] => list.map((s) => `${s.from} ${s.what}`);

/**
 * How far the ways of two shapes lie apart, over the most that rounding can part them (as
 * forward-lift-ride.test.ts): NONE where the two are written alike; no more than ONCE where the ways are one.
 */
function apart(a: Sent, b: Sent): number {
  const gap = Math.abs(a.way![NONE] - b.way![NONE]) + Math.abs(a.way![ONCE] - b.way![ONCE]);
  return gap === NONE ? NONE : gap / (Number.EPSILON * (a.reach + b.reach));
}

/** The rides of a block: the lifts that are not kept, and those of one step more. */
interface Rides { notKept: Pair[]; kept: Pair[] }
/** The rides of a block, ridden once at the first asking. */
const ridden = new Map<readonly Subject[], Rides>();
function ridesOf(subjects: readonly Subject[]): Rides {
  if (!ridden.has(subjects)) {
    ridden.set(subjects, {
      notKept: subjects.flatMap((subject) => VIEWS.flatMap(([view, st]) => ROLLS.flatMap((roll) => pairsOf(view, st, subject, roll)))),
      kept: subjects.flatMap((subject) => VIEWS.flatMap(([view, st]) => pairsOf(view, st, subject, STOP + ONCE))),
    });
  }
  return ridden.get(subjects)!;
}

/** The clauses of a block, one a test. */
function clauses(subjects: readonly Subject[], said: string): void {
  it('the stage is whole: the hand laid the build ready and the rule made the form; every ride carries the made form at the cap and nothing of its parents', () => {
    const { notKept: NOT_KEPT, kept: KEPT } = ridesOf(subjects);
    for (const subject of subjects) {
      expect(STARTERS, subject.said).toContain(subject.starter);
      if (subject.kind === 'fuse') expect(FUSIONS, subject.said).toContain(subject.into);
      // The made form, as recipes of the rule write it: an evolved weapon keeps its id; a fusion takes its own.
      const carried = subject.kind === 'evolve' ? `${String(subject.starter)} evolved ${RANK_CAP}` : `${subject.into} fusion ${RANK_CAP}`;
      const of = [...NOT_KEPT, ...KEPT].filter((p) => p.subject === subject);
      expect(of.length, subject.said).toBeGreaterThanOrEqual(ONCE);
      for (const { lift, twin } of of) for (const m of [lift, twin]) {
        expect(m.build, m.name).toEqual([carried]);
        // An evolution: its one relic, the one the rule asked; a fusion: none.
        const relic = relicOf.get(subject.into);
        expect(m.relics, m.name).toEqual(subject.kind === 'evolve' ? [`${relic?.item} ${relic?.rank}`] : []);
      }
    }
    const stages = subjects.map((s) => `${s.said}${s.kind === 'evolve' ? ` with ${relicOf.get(s.into)?.item} at rank ${relicOf.get(s.into)?.rank}` : ''}`);
    console.log(`  ${said}: the stages made by the rule: ${stages.join('; ')}`);
  });

  it('the rides are whole: every lift let go on its twin\'s step, and the form laid shapes on the facing in strikes begun after it, on the twin\'s ticks and of its kinds, each with a way to read', () => {
    const { notKept: NOT_KEPT, kept: KEPT } = ridesOf(subjects);
    expect(NOT_KEPT.length).toBe(subjects.length * VIEWS.length * ROLLS.length * WAYS.length * TURNS.length);
    expect(KEPT.length).toBe(subjects.length * VIEWS.length * WAYS.length * TURNS.length);
    for (const { name, subject, lift, twin } of [...NOT_KEPT, ...KEPT]) {
      for (const m of [lift, twin]) {
        expect(m.ridden, m.name).toBe(subject.steps);
        // The reading's own guard: no shape laid on the facing is without a way but a thing born on the last step or a full circle.
        for (const s of laidAfter(m, subject)) if (s.way === null) expect([s.what, lastBorn(s) || s.kind === 'sector'], m.name).toEqual([s.what, true]);
        expect(begun(m, subject).length, m.name).toBeGreaterThanOrEqual(ONCE);
      }
      expect(lift.letGoAt, name).not.toBe(NO_TICK);
      expect(lift.letGoAt, name).toBe(twin.letGoAt);
      // The first strike begun after the let-go: on the same tick, of the same kinds.
      expect(told(firstStrike(lift, subject)), name).toEqual(told(firstStrike(twin, subject)));
    }
    // On the lifts that are not kept the two struck as often, on the same ticks, with the same kinds of shape.
    for (const { name, subject, lift, twin } of NOT_KEPT) expect(told(begun(lift, subject)), name).toEqual(told(begun(twin, subject)));
    const met = subjects.map((subject) => {
      const of = NOT_KEPT.filter((p) => p.subject === subject);
      const counts = of.map((p) => begun(p.lift, subject).length);
      const kinds = [...new Set(of.flatMap((p) => begun(p.lift, subject).map((s) => s.what)))];
      const before = of.reduce((n, p) => n + laidAfter(p.lift, subject).filter((s) => toldBefore(p.lift, s)).length, NONE);
      const others = new Map<string, number>();
      for (const p of of) for (const s of p.lift.sent) {
        if (s.from <= p.lift.letGoAt || (subject.laid.includes(s.kind) && s.word === '' && s.way !== null)) continue;
        others.set(s.what, (others.get(s.what) ?? NONE) + ONCE);
      }
      const beside = [...others].map(([what, n]) => `${n} ${what}`).join(', ');
      return `${subject.said}: ${Math.min(...counts)} to ${Math.max(...counts)} a lift (${kinds.join(', ')}); live parts of a strike told before the let-go, left out: ${before}; not laid on the facing or with no way, said and not held: ${beside === '' ? 'none' : beside}`;
    });
    console.log(`  ${said} at a let-go: ${NOT_KEPT.length} lifts of ${ROLLS.join(' and ')} steps and ${KEPT.length} of ${STOP + ONCE} at ${VIEWS.length} views, each beside its twin; shapes laid on the facing in strikes begun after a let-go:\n    ${met.join('\n    ')}`);
  });

  it('rule 2 and the plan\'s l.92: every shape the form lays on the facing in a strike begun after his let-go goes the way of the twin\'s shape of the same tick and place among them', () => {
    let most = NONE;
    for (const { name, subject, lift, twin } of ridesOf(subjects).notKept) {
      const his = begun(twin, subject);
      begun(lift, subject).forEach((s, i) => {
        const gap = apart(s, his[i]!);
        most = Math.max(most, gap);
        expect(gap, `${name}, the shape ${s.id} of tick ${s.from}`).toBeLessThanOrEqual(ONCE);
      });
    }
    console.log(`  ${said}: the widest gap to the twin's way is ${most} of what rounding allows`);
  });

  it('THE RED CONTROL: a turn of one step more than rider_stop_s is kept, and every shape of the first strike begun after his let-go goes another way than the twin\'s', () => {
    const KEPT = ridesOf(subjects).kept;
    for (const { name, subject, lift, twin } of KEPT.filter((p) => p.subject.control)) {
      const his = firstStrike(twin, subject);
      firstStrike(lift, subject).forEach((s, i) => expect(apart(s, his[i]!), `${name}, the shape ${s.id} of tick ${s.from}`).toBeGreaterThan(ONCE));
    }
    // Said, not held: a form of which the control is not asked (the head of this file).
    for (const subject of subjects.filter((s) => !s.control)) {
      const of = KEPT.filter((p) => p.subject === subject);
      const other = of.filter(({ lift, twin }) => {
        const his = firstStrike(twin, subject);
        return firstStrike(lift, subject).some((s, i) => apart(s, his[i]!) > ONCE);
      });
      console.log(`  ${subject.said}: the control is not asked of it; ${other.length} of ${of.length} kept lifts laid its first strike another way than the twin's`);
    }
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    const { notKept: NOT_KEPT, kept: KEPT } = ridesOf(subjects);
    for (const { name, lift, twin } of [...NOT_KEPT, ...KEPT]) {
      expect([name, lift.faults, lift.firstFault], name).toEqual([name, NONE, '']);
      expect([name, twin.faults, twin.firstFault], name).toEqual([name, NONE, '']);
    }
  });
}

describe('addendum 046, rule 2, on the real loop: the evolved forms of the forward weapons are back on the kept way after a let-go', () => {
  clauses(EVOLVED_FORWARD, 'the evolved forms of the forward weapons');
});

describe('addendum 046, rule 2, on the real loop: the evolved forms of the fixed patterns are laid on the kept way after a let-go', () => {
  clauses(EVOLVED_PATTERNS, 'the evolved forms of the fixed patterns');
});

describe('addendum 046, rule 2, on the real loop: the fusions that read the facing are back on the kept way after a let-go', () => {
  clauses(FUSED, 'the fusions that read the facing');
});
