// LAND 4, WHY AN END OF A GIANT'S INHERITED ATTACK TELLS NO SAND RIDGE (the team of Land 4; the keeper's row
// O2454, asked by the lead's pr13 of Dec 9, 2026, 6:26 PM MT: "Why the other ends told no ridge: one row to the
// keeper, UNKNOWN stands"). A MEASURE with two clauses of its own; it says no fault and cures none.
// THE RIDE is the one of giants-ridges.test.ts beside it (the real loop, the level of the data whose fight is
// the giant's, the knight standing, his health made whole before every step). At each end the boss says to the
// land's rules (EnemiesModule.landRuleEnded) the tests the rule and its frame make are asked BEFORE the word is
// handed on, by the names the two files give away, in the rule's own order (src/sim/enemies/ridges.ts, `ended`,
// `groundHolds`; landrule.ts, `layRule`), and the first that refuses is the end's reason:
//   boundary  an arena's boundary or a stage's end (game-plan/ENEMIES-behaviours.md l.517; ridges.ts atBoundary);
//   bearing   a bearing of no length (ridgeAt);
//   solids    on a solid, behind one, or against another barrier (l.561: "If a Ram ended on a solid, do not
//             spawn behind or through it"; "Do not raise in a doorway, dead-end mouth or against another
//             barrier"; clearOfSolids);
//   view      a tip not whole in the camera's rectangle (l.561, "visible"; read here as ridges.ts reads it);
//   floor     a part off the floor (l.561, "open floor"; the frame's onFloor along the ridge);
//   cap       the rule's cap is full (l.523: "Levels 1 to 3 use a cap of one across the land, including pending
//             reservations and visible instances"; ruleInPlay against ruleCap);
//   site      the site is held by a mark, a wall to be or its own rest (l.523, "`LandRule.SiteRest` ... before
//             the same footprint may host another instance"; l.519; siteFree);
//   unnamed   none of those: what this file cannot ask without laying the ridge (a tip with no open route at
//             the way-out widths, l.561; the land's place and the rider's way out, l.519).
// WHAT IT CANNOT TELL: the ground's test of the tips stands before the cap in the rule and after it here, so an
// end whose tips are shut AND whose cap is full is counted under the cap.
// THE CLAUSES HELD, two, a test each for each giant (one ride a giant, read by both):
//   1. the reading agrees with the rule: no end that TOLD a ridge is one this file names a refusal for;
//   2. the count closes: the ends told and the ends refused are the ends said.
// The counts by reason are printed, a line a giant: figures of a ride at this file's seed with a knight who
// stands. No count is asserted: a refusal is the plan's own answer ("If a follow-up cannot meet the tests, use
// the plain parent result", l.519), and how many there are moves with every rule of the fight.
// No number of the game is typed: the giants are named by the plan's words, the level and the fight are the
// data's, each measure is asked by its name.
// MENDED (Dec 11, 2026, row O3282, the tools' builder by the keeper's lot OY): the wrap of the door is taken off
// at the ride's end; no expect, no clause and no step of the ride moved.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { solidsOf } from '../../../src/sim/contract/index';
import type { Ctx, Enemy, Hazard, State, Vec } from '../../../src/sim/contract/index';
import { onFloor, ruleCap, ruleInPlay, siteFree } from '../../../src/sim/enemies/landrule';
import { RIDGE, RIDGE_RULE, atBoundary, clearOfSolids, ridgeAt } from '../../../src/sim/enemies/ridges';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';

/** The limit of one test of this file, of its own (the lead's rule (1) of Dec 4, 2026: a ride of the real loop). */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const data = buildData();
/** A seed of this file: any whole number (the one of giants-ridges.test.ts, so that the two read one ride). */
const SEED = 20261209;
const NONE = 0;
const HALF = 2;
/** The length of a ride from the fight's first tick, in seconds: a length of the test's own, no number of the game. */
const SPAN_S = 60;
/** The warnings the ride may wait for the fight to stand, a count of the test's own bound. */
const WARNINGS = 4;
const CAP = 'LandRule.SandRidgesCap';
/** The word of an end no named test refuses. */
const UNNAMED = 'unnamed';

/** The giants of the land that carry Sand Ridges (ENEMIES-bosses.md l.612), by their shown names. */
const GIANTS = ['Giant Jackal Raider', 'Giant Sandstone Golem'] as const;

/** The first level of the data that holds a fight of this card. */
function fightOf(card: string): { id: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => x.cardName === card);
      if (fight >= NONE) return { id: `LA${land.number}.${lv.level}` as LevelId, fight };
    }
  }
  throw new Error(`The data holds no fight of the ${card}`);
}

/** The first test that refuses a ridge at this end as the state stands, in the rule's order; UNNAMED where none of them does. */
function reasonOf(state: State, ctx: Ctx, body: Enemy, end: { at: Vec; dir: Vec }): string {
  if (atBoundary(state)) return 'boundary';
  const ridge = ridgeAt(ctx, body, end.at, end.dir);
  if (!ridge) return 'bearing';
  if (!clearOfSolids(solidsOf(state), end.at, ridge, ctx.data.number('way_out_clear_L'))) return 'solids';
  const [a, b] = ridge.tips;
  const whole = (p: Vec): boolean => Math.abs(p.x - state.view.x) + ridge.r <= state.view.w / HALF && Math.abs(p.y - state.view.y) + ridge.r <= state.view.h / HALF;
  if (!whole(a) || !whole(b)) return 'view';
  const parts = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / ridge.r));
  for (let i = NONE; i <= parts; i++) {
    if (!onFloor(state, ctx, { x: a.x + ((b.x - a.x) * i) / parts, y: a.y + ((b.y - a.y) * i) / parts }, ridge.r)) return 'floor';
  }
  if (ruleInPlay(state, RIDGE_RULE) >= ruleCap(state, ctx, CAP)) return 'cap';
  const shape: Hazard['shape'] = { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r: ridge.r };
  if (!siteFree(state, shape)) return 'site';
  return UNNAMED;
}

interface Seen {
  id: LevelId;
  cap: number;
  ends: number;
  told: number;
  /** The ends that told a ridge although this file named a refusal: the reading's faults. */
  misread: string[];
  /** The ends that told none, by the reason named. */
  refused: Record<string, number>;
}

const rode = new Map<string, Seen>();

/** One ride a giant, read by both its tests. */
function ride(card: string): Seen {
  const kept = rode.get(card);
  if (kept !== undefined) return kept;
  const level = fightOf(card);
  const row = data.level(level.id);
  const modules = buildModules();
  const out: Seen = { id: level.id, cap: NONE, ends: NONE, told: NONE, misread: [], refused: {} };
  let giant = -1;
  const door = modules.enemies.landRuleEnded!;
  modules.enemies.landRuleEnded = (s, c, b, end) => {
    const mine = b.id === giant;
    const reason = mine ? reasonOf(s, c, b, end) : UNNAMED;
    const before = new Set(s.hazards.map((h) => h.id));
    door.call(modules.enemies, s, c, b, end);
    if (!mine) return;
    out.ends += 1;
    if (s.hazards.some((h) => !before.has(h.id) && h.ownerId === b.id && h.own['hand'] === RIDGE)) {
      out.told += 1;
      if (reason !== UNNAMED) out.misread.push(reason);
    } else out.refused[reason] = (out.refused[reason] ?? NONE) + 1;
  };
  // The wrap comes off with the ride, whatever its end (row O3282): buildModules() hands the rules' own module
  // objects, the same to every file of a worker, so a wrap left on would be heard by the next ride.
  try {
    const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, SEED, 'computer', modules);
    const { state, ctx } = sim;
    state.build.weapons = [];
    modules.weapons.rebuild(state, ctx);
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
    state.clock.wave = ctx.ticks(row.fights[level.fight]!.atS) - 1;
    const span = ctx.ticks(SPAN_S);
    const most = WARNINGS * ctx.ticks(data.number('boss_warning_s')) + span;
    let reached = false;
    let fought = NONE;
    for (let i = NONE; i < most && fought < span; i++) {
      state.rider.hp = state.rider.maxHp;
      const fight = state.boss;
      const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
      if (reached && body === undefined) break;
      if (body !== undefined) giant = body.id;
      sim.step([]);
      if (fight === null || body === undefined) continue;
      reached = true;
      fought += 1;
    }
    out.cap = ruleCap(state, ctx, CAP);
  } finally {
    modules.enemies.landRuleEnded = door;
  }
  rode.set(card, out);
  return out;
}

/** What a ride saw, in one line. */
function told(card: string, seen: Seen): string {
  const by = Object.keys(seen.refused).sort().map((k) => `${k} ${seen.refused[k]}`).join(', ');
  return `${card} on ${seen.id} (the rule's cap on this level ${seen.cap}): ${seen.ends} ends said, ${seen.told} told a ridge, ${seen.ends - seen.told} told none: ${by === '' ? 'none' : by}`;
}

describe('LA4, a measure: why an end of a carrier giant\'s inherited attack tells no Sand Ridge (ENEMIES-behaviours.md l.519, l.523, l.561; the keeper\'s O2454)', () => {
  for (const card of GIANTS) {
    it(`the ${card}: no end that told a ridge is one a named test refuses`, () => {
      const seen = ride(card);
      const says = told(card, seen);
      console.log(`  ${says}`);
      expect(seen.ends, says).toBeGreaterThan(NONE);
      expect(seen.misread, says).toEqual([]);
    });

    it(`the ${card}: the ends told and the ends refused are the ends said`, () => {
      const seen = ride(card);
      const says = told(card, seen);
      expect(seen.told + Object.values(seen.refused).reduce((a, n) => a + n, NONE), says).toBe(seen.ends);
    });
  }
});
