// R89 IN A WHOLE RIDE, AND THE STORED RIDES (work/OWED.md row O1512, its rest: "a stored ride on the join,
// not recorded"; the lead's word of Dec 8, 2026, 12:17 AM MT: "whether a stored ride carries a lands rule
// stays open until the rides are recorded anew").
//
// tests/sim/boss/land-rule-ask.test.ts holds the boss's half on a fixture, and land-rule-real.test.ts the
// two halves on the real loop, each fight played from one tick before its mark with the knight's health
// filled. Neither is a ride: no level is ridden from its start, with the land's regulars in the field, to a
// giant that carries its land's rule. This file holds that, and reads the stored rides for it.
//
// THE WATCH: the enemies' own four calls (EnemiesModule.landRuleAim, landRuleStart, landRuleCarry,
// landRuleEnded) are wrapped, answer as they answer, and each ask is read as it is made. HELD of every ride
// the watch plays, made here or stored:
//   WHOSE:  the door is asked while a fight stands, for that fight's body and no other (the boss asks it for
//           every giant; which giant a rule answers is the rule's own file's);
//   ONCE:   on one tick the carry is asked at most once and the start at most once, and a start is asked
//           after that tick's carry (the fixture's clause of land-rule-ask.test.ts, here in a ride);
//   STEP:   on a tick the rule carries the body the boss asks nothing more of the door;
//   ENDS:   no more ends are said than aims were asked.
// THE RIDES:
//   - one made here as the capture builder would store one (the pattern of runner-wall-what.test.ts,
//     clause 5): the real loop with every real module, the all-upgrades rider's start of bots/riders.ts
//     on the data's first level with such a giant, the bed's kiter in the saddle, to the fight's end. It
//     reaches the giant, and the door is asked for a step, a start and an aim in its fight. Its file,
//     played anew under the same watch, reads the same to the last count: the watch reads a file as it
//     reads a ride.
//   - each stored ride (replays/, judged/) that starts in a level with such a giant, played anew from its
//     file. TODAY NONE STARTS IN ONE (the rides are Land 1's, which has no rule, and one of LA7.5, which
//     has no giant): the clause holds the count and says so in its title. A ride of another data set is
//     skipped by name (word-watch.ts, ofThisDataSet, the lead's ruling of Dec 6, 2026, 9:24 AM MT).
// What the door ANSWERS (how many steps a rule begins, how many aims it turns, how many marks lie for the
// body) is the rules' own and is read here, not held: the Fae Glamour shows a copy "Once per life" and a
// struck copy pops (ENEMIES-behaviours.md l.594, l.597), so a ride may hold no step and be right.
// HOW EACH SUCH MARK ENDED is read too (`Seen.copies`; the lead's word of Dec 9, 2026, bb12: "why the Hounds
// copy ended with no step is yours to read"): by the words the rule itself says of it and no other. A pop is
// the rule's own beat (src/sim/enemies/glamour.ts, `pop`: an attackBeat 'strike' under the mark's own name,
// the class 'none', for the carrier); a step is the enemies' beat 'copyStep'; a mark that left with neither
// ended by the rule's own retest or look (`drop`, 'end'). With a pop is read whether the body lost health
// while the mark stood (l.597, "A landed rider-weapon hit on the real carrier also pops its copy": the rule
// looks at the carrier's health first, glamour.ts, `look`) and how far the rider was from the mark.
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { riderStart } from '../../../bots/riders';
import { hypot } from '../../../src/core/math';
import { levels } from '../../../src/data/index';
import type { Ctx, Enemy, LaidShape, LandRuleEnd, LandRuleStart, ReplayFile, SimEvent, Vec } from '../../../src/sim/contract/index';
import { FORMATION_GIANTS } from '../../../src/sim/enemies/formation';
import { GLAMOUR_GIANTS } from '../../../src/sim/enemies/glamour';
import { buildModules, createSim } from '../../../src/sim/index';
import type { InputBody, LevelId, Modules, State } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, inputsByTick, start } from '../integration/bed';
import { ofThisDataSet, stored } from './word-watch';

/**
 * The time limit of a test of this file, in the machine's milliseconds: two whole rides to a giant's fight
 * and through it (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of the test's own, at least
 * 240,000 for a test that rides the real loop). No number of the game.
 */
const TWO_RIDES_MS = 600_000;

/** The faults a play keeps by name: a count of the test, no number of the game. */
const KEPT = 8;

/** The giants that carry their land's rule at the door, by the names the rules' own files give them (ENEMIES-bosses.md l.612, LR74). */
const CARRIERS: readonly string[] = [...GLAMOUR_GIANTS, FORMATION_GIANTS.file, FORMATION_GIANTS.ram];

/** The fights of a level whose giant carries a rule at the door, by their place in the level's list. */
function carrierFights(id: LevelId): number[] {
  for (const land of levels) {
    for (const lv of land.levels) {
      if (`LA${land.number}.${lv.level}` !== id) continue;
      return lv.fights.map((f, i) => (CARRIERS.includes(f.cardName ?? f.who) ? i : -1)).filter((i) => i >= 0);
    }
  }
  throw new Error(`the data holds no level ${id}`);
}

/** The data's levels with such a fight, in the data's order. */
const carrierLevels: LevelId[] = levels.flatMap((land) => land.levels.map((lv) => `LA${land.number}.${lv.level}` as LevelId)).filter((id) => carrierFights(id).length > 0);

const WORDS = ['landRuleAim', 'landRuleStart', 'landRuleCarry', 'landRuleEnded'] as const;
type Door = {
  landRuleAim: (s: State, c: Ctx, b: Enemy, card: string, plain: Vec) => Vec | null;
  landRuleStart: (s: State, c: Ctx, b: Enemy, ready: () => readonly LaidShape[] | null) => LandRuleStart;
  landRuleCarry: (s: State, c: Ctx, b: Enemy) => boolean;
  landRuleEnded: (s: State, c: Ctx, b: Enemy, end: LandRuleEnd) => void;
};

/** What the watch saw in a play. */
interface Seen {
  /** The steps after which a carrier's fight stood with its body. */
  fought: number;
  /** The asks of the door, by the call. */
  aims: number;
  starts: number;
  carries: number;
  ends: number;
  /** The door's answers, read and not held: the steps a rule began, the ticks it took with none, the ticks it carried the body, the aims it turned. */
  begun: number;
  waited: number;
  carried: number;
  turned: number;
  /** The marks of the enemies' own that lay for the fight's body (a rule's: the Fae Glamour's copy is one), each counted once. Read, not held. */
  marks: number;
  /** How each of those marks ended, in the order they were laid, a line a mark. Read, not held. */
  copies: string[];
  /** What was not as the watch says, each with its tick: the first few. */
  faults: string[];
}
const newSeen = (): Seen => ({ fought: 0, aims: 0, starts: 0, carries: 0, ends: 0, begun: 0, waited: 0, carried: 0, turned: 0, marks: 0, copies: [], faults: [] });

/** The ways a mark of the enemies' for the fight's body is read to have ended (the head of the file). */
const ENDINGS = ['stands', 'popped', 'stepped', 'ended with no pop and no step'] as const;

/** A mark of the enemies' for the fight's body, as the watch follows it. */
interface Followed {
  id: number;
  /** The name the mark is laid under (the rule's own). */
  attack: string;
  /** The tick it was first seen, and the last. */
  first: number;
  last: number;
  /** The body's health after the step before the mark was first seen. */
  hpBefore: number;
  how: (typeof ENDINGS)[number];
  /** With a pop: the health the body lost from before the mark was laid to the step of the pop, and the rider's distance from the place the pop was said at. */
  lost: number;
  away: number;
}

/** A followed mark's line. */
function lineOf(m: Followed): string {
  const stood = `laid at tick ${m.first}, seen ${m.last - m.first + 1} ticks`;
  if (m.how === 'popped') return `${m.attack}: ${stood}, popped; the body ${m.lost > 0 ? `lost ${m.lost} health while it stood` : 'lost no health while it stood'}; the rider ${m.away} L from it`;
  return `${m.attack}: ${stood}, ${m.how}`;
}

/**
 * A ride under the watch: `ride` is handed the registry with the door wrapped and a `tick` to call after
 * each step it plays. The door is the module's own again when it returns.
 */
function underWatch(id: LevelId, ride: (modules: Modules, tick: (state: State, events: readonly SimEvent[]) => void) => void): Seen {
  const fights = carrierFights(id);
  const modules = buildModules();
  const mod = modules.enemies as unknown as Partial<Door>;
  const was: Partial<Door> = {};
  for (const w of WORDS) Object.assign(was, { [w]: mod[w] });
  if (!WORDS.every((w) => typeof was[w] === 'function')) throw new Error('the enemies\' module holds no door of R89');
  const door = was as Door;
  const seen = newSeen();
  // The asks of the tick under way, in order.
  let now: string[] = [];
  let carriedNow = false;
  const marks = new Map<number, Followed>();
  /** The health of the fight's body after the step before; none where no fight stood. */
  let hpWas: number | null = null;
  const fault = (s: State, words: string) => { if (seen.faults.length < KEPT) seen.faults.push(`tick ${s.clock.tick}: ${words}`); };
  const asked = (s: State, b: Enemy, word: string) => {
    const fight = s.boss;
    if (fight === null) fault(s, `${word} is asked and no fight stands`);
    else if (b.id !== fight.enemyId) fault(s, `${word} is asked for the body ${b.id}, not the fight's ${fight.enemyId}`);
    if (carriedNow) fault(s, `${word} is asked on a tick the rule carries the body`);
    now.push(word);
  };
  try {
    Object.assign(mod, {
      landRuleAim(s: State, c: Ctx, b: Enemy, card: string, plain: Vec): Vec | null {
        asked(s, b, 'aim');
        seen.aims += 1;
        const answer = door.landRuleAim(s, c, b, card, plain);
        if (answer !== null && (answer.x !== plain.x || answer.y !== plain.y)) seen.turned += 1;
        return answer;
      },
      landRuleStart(s: State, c: Ctx, b: Enemy, ready: () => readonly LaidShape[] | null): LandRuleStart {
        asked(s, b, 'start');
        if (now.filter((w) => w === 'start').length > 1) fault(s, 'the start is asked twice on one tick');
        if (!now.includes('carry')) fault(s, 'the start is asked and the carry was not asked before it on the tick');
        seen.starts += 1;
        const answer = door.landRuleStart(s, c, b, ready);
        if (answer === 'step') seen.begun += 1;
        if (answer === 'wait') seen.waited += 1;
        return answer;
      },
      landRuleCarry(s: State, c: Ctx, b: Enemy): boolean {
        asked(s, b, 'carry');
        if (now.filter((w) => w === 'carry').length > 1) fault(s, 'the carry is asked twice on one tick');
        seen.carries += 1;
        const answer = door.landRuleCarry(s, c, b);
        if (answer) {
          seen.carried += 1;
          carriedNow = true;
        }
        return answer;
      },
      landRuleEnded(s: State, c: Ctx, b: Enemy, end: LandRuleEnd): void {
        asked(s, b, 'ended');
        seen.ends += 1;
        if (seen.ends > seen.aims) fault(s, `${seen.ends} ends are said and ${seen.aims} aims were asked`);
        door.landRuleEnded(s, c, b, end);
      },
    } satisfies Door);
    ride(modules, (state, events) => {
      const fight = state.boss;
      const body = fight === null ? undefined : state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
      if (fight !== null && fight.stage === 'fight' && fights.includes(fight.fight) && body !== undefined) {
        seen.fought += 1;
        const tick = state.clock.tick;
        const standing = new Set<number>();
        for (const h of state.hazards) {
          if (h.owner !== 'enemies' || h.ownerId !== fight.enemyId) continue;
          let m = marks.get(h.id);
          if (m === undefined) {
            m = { id: h.id, attack: h.attack, first: tick, last: tick, hpBefore: hpWas ?? body.hp, how: 'stands', lost: 0, away: 0 };
            marks.set(h.id, m);
          }
          if (h.phase === 'spent') continue;
          m.last = tick;
          standing.add(h.id);
        }
        // The rule's own words of a mark on this step: its pop, its step. The newest mark of the name that stood is the one.
        const newest = (attack: string | null): Followed | undefined => [...marks.values()].reverse().find((m) => m.how === 'stands' && (attack === null || m.attack === attack));
        for (const e of events) {
          if (e.type === 'attackBeat' && e.id === fight.enemyId && e.beat === 'strike' && e.class === 'none') {
            const m = newest(e.attack);
            if (m === undefined) continue;
            m.how = 'popped';
            m.lost = m.hpBefore - body.hp;
            m.away = hypot(state.rider.pos.x - e.pos.x, state.rider.pos.y - e.pos.y);
          }
          if (e.type === 'enemyBeat' && e.id === fight.enemyId && e.beat === 'copyStep') {
            const m = newest(null);
            if (m !== undefined) m.how = 'stepped';
          }
        }
        for (const m of marks.values()) if (m.how === 'stands' && !standing.has(m.id)) m.how = 'ended with no pop and no step';
        seen.marks = marks.size;
        seen.copies = [...marks.values()].map(lineOf);
        hpWas = body.hp;
      } else {
        hpWas = null;
      }
      now = [];
      carriedNow = false;
    });
  } finally {
    for (const w of WORDS) Object.assign(mod, { [w]: was[w] });
  }
  return seen;
}

/** A ride played anew from its file on the real loop, every step of it under the watch. The loop refuses a file of another data set by name. */
function playedUnderWatch(file: ReplayFile): Seen {
  const inputs = inputsByTick(file);
  return underWatch(file.start.level, (modules, tick) => {
    const sim = createSim(file.start, file.seed, file.capRow, modules, { data, buildCommit: file.buildCommit });
    for (let played = 0; played < file.steps; played++) tick(sim.state, sim.step(inputs.get(played) ?? []).events);
  });
}

/**
 * A ride made here as the capture builder would store one: the all-upgrades rider's start (bots/riders.ts,
 * riderStart; the rider of the stored rides named `all`) on a level with a carrier's fight, in the bed's own
 * view, the bed's kiter in the saddle, from the level's start to the first tick after a carrier's fight on
 * which no fight stands, or to the run's end. Its guard: twice the level's length, a length of the data.
 * Its file is the loop's own (`Sim.replay`).
 */
/**
 * THE SEED of the made ride: a seed of the bed, found by search and no number of the game. Found anew on
 * Dec 10, 2026 (J 131) over the enemies' builder's f6d80445: at the bed's first seed the kiter dies among
 * the land's regulars before the giant's mark is reached (read: the run ends by death, no fight named), so
 * the ride held nothing of a fight; at the bed's second it reaches the fight alive. The clauses are as they
 * were. If the regulars move again and this ride no longer reaches the fight, the cure is a new search
 * here and never a softer clause.
 */
const MADE_SEED = BED_SEEDS[1];

function madeRide(id: LevelId): { seen: Seen; file: ReplayFile } {
  const kept: ReplayFile[] = [];
  const seen = underWatch(id, (modules, tick) => {
    const sim = createSim(riderStart('all', { level: id, view: start.view, modelWay: false, data }), MADE_SEED, 'computer', modules);
    const rider = new EveryTickRider(MADE_SEED);
    const state = sim.state;
    const cap = 2 * sim.ctx.ticks(data.level(id).lengthS);
    let stood = false;
    for (let steps = 0; steps < cap && state.run.end === null; steps++) {
      const inputs: InputBody[] = rider.inputs(state);
      tick(state, sim.step(inputs).events);
      const fight = state.boss;
      if (fight !== null && fight.stage === 'fight' && carrierFights(id).includes(fight.fight)) stood = true;
      if (stood && fight === null) break;
    }
    kept.push(sim.replay());
  });
  return { seen, file: kept[0]! };
}

/** The stored rides that start in a level with a carrier's fight. */
const startThere = stored.filter((s) => carrierFights(s.file.start.level).length > 0);

describe('R89 in a whole ride: a giant that carries its land\'s rule asks it through the enemies\' own door (O1512)', () => {
  it('the data holds levels with such a giant, every name of the rules\' files is a fight of the data, and each stored ride\'s start names a level of the data', () => {
    expect(carrierLevels.length).toBeGreaterThan(0);
    const shown = levels.flatMap((land) => land.levels.flatMap((lv) => lv.fights.map((f) => f.cardName ?? f.who)));
    for (const name of CARRIERS) expect(shown, name).toContain(name);
    expect(stored.length).toBeGreaterThan(0);
    for (const s of stored) expect(() => carrierFights(s.file.start.level), s.name).not.toThrow();
  });

  it('the watch bites: asked by a hand that is not a fight\'s, the door\'s asks are named, each with its tick, and the door is the module\'s own again after', () => {
    const before = WORDS.map((w) => (buildModules().enemies as unknown as Partial<Door>)[w]);
    const seen = underWatch(carrierLevels[0]!, (modules, tick) => {
      const sim = createSim(riderStart('all', { level: carrierLevels[0]!, view: start.view, modelWay: false, data }), BED_SEEDS[0], 'computer', modules);
      const rider = new EveryTickRider(BED_SEEDS[0]);
      const cap = sim.ctx.ticks(data.level(carrierLevels[0]!).lengthS);
      // To the first body of the land in the field: no fight stands yet.
      for (let steps = 0; steps < cap && sim.state.enemies.length === 0; steps++) tick(sim.state, sim.step(rider.inputs(sim.state)).events);
      const body = sim.state.enemies[0]!;
      expect(sim.state.boss).toBeNull();
      const door = modules.enemies as unknown as Door;
      door.landRuleStart(sim.state, sim.ctx, body, () => null);
      door.landRuleCarry(sim.state, sim.ctx, body);
      door.landRuleCarry(sim.state, sim.ctx, body);
      // An end as a hand would say it: the body's own feet, its bearing to the rider, no card's name (the test's own).
      const to = { x: sim.state.rider.pos.x - body.pos.x, y: sim.state.rider.pos.y - body.pos.y };
      const far = hypot(to.x, to.y);
      door.landRuleEnded(sim.state, sim.ctx, body, { at: { ...body.pos }, dir: { x: to.x / far, y: to.y / far }, card: '', blocked: false });
      tick(sim.state, []);
    });
    expect(seen.faults.filter((f) => f.includes('no fight stands'))).toHaveLength(WORDS.length);
    expect(seen.faults.some((f) => f.includes('the start is asked and the carry was not asked before it'))).toBe(true);
    expect(seen.faults.some((f) => f.includes('the carry is asked twice on one tick'))).toBe(true);
    expect(seen.faults.some((f) => f.includes('ends are said'))).toBe(true);
    for (const f of seen.faults) expect(f).toMatch(/^tick \d+: /);
    expect(seen.fought).toBe(0);
    expect(WORDS.map((w) => (buildModules().enemies as unknown as Partial<Door>)[w])).toEqual(before);
  }, TWO_RIDES_MS);

  it(`a ride made here on ${carrierLevels[0]}, from the level's start: the giant's fight is reached, the door is asked for a step, a start and an aim in it and nothing of the watch is broken; its file, of this tree's data set, played anew reads the same`, () => {
    const made = madeRide(carrierLevels[0]!);
    expect(made.seen.faults).toEqual([]);
    expect(made.seen.fought).toBeGreaterThan(0);
    expect(made.seen.carries).toBeGreaterThan(0);
    expect(made.seen.starts).toBeGreaterThan(0);
    expect(made.seen.aims).toBeGreaterThan(0);
    // A start is asked on a tick its carry was asked, so no more starts than carries.
    expect(made.seen.starts).toBeLessThanOrEqual(made.seen.carries);
    expect(made.seen.ends).toBeLessThanOrEqual(made.seen.aims);
    // How each mark of the enemies' for the giant ended is read, a line a mark, and printed: not held.
    expect(made.seen.copies).toHaveLength(made.seen.marks);
    console.log(`READING ${carrierLevels[0]}, the marks of the enemies' for the giant: ${made.seen.copies.length === 0 ? 'none' : made.seen.copies.join(' | ')}; steps begun ${made.seen.begun}`);
    expect(made.file.start.level).toBe(carrierLevels[0]);
    expect(ofThisDataSet(made.file)).toBe(true);
    expect(playedUnderWatch(made.file)).toEqual(made.seen);
  }, TWO_RIDES_MS);

  it(`the stored rides that start in a level with such a giant: ${startThere.length} of ${stored.length}${startThere.length === 0 ? ' (none is recorded on the join; the clause below plays each that comes)' : ''}`, () => {
    for (const s of startThere) expect(carrierLevels, s.name).toContain(s.file.start.level);
    expect(startThere.length).toBeLessThanOrEqual(stored.length);
  });

  for (const s of startThere) {
    it.skipIf(!ofThisDataSet(s.file))(`${s.name}, which starts in a level with such a giant, played anew: nothing of the watch is broken, and where the giant's fight stood the door was asked in it`, () => {
      const seen = playedUnderWatch(s.file);
      expect(seen.faults, s.name).toEqual([]);
      if (seen.fought > 0) expect(seen.carries, s.name).toBeGreaterThan(0);
      else expect(seen.carries + seen.starts + seen.aims + seen.ends, s.name).toBe(0);
    }, TWO_RIDES_MS);
  }
});

/**
 * THE MEASURE, ridden only when asked (LAND_RULE_RIDES=1): a made ride of every level with such a giant,
 * and what the door was asked and answered in it, a line a level. No rule; a reading for the record and
 * for the capture builder's pick of a level to store.
 */
const MEASURE = process.env['LAND_RULE_RIDES'] === '1';
describe.skipIf(!MEASURE)('MEASURE: a made ride of every level whose giant carries its land\'s rule at the door, and what the door was asked and answered', () => {
  for (const id of carrierLevels) {
    it(`${id}`, () => {
      const made = madeRide(id);
      const end = made.file.end;
      console.log(`LAND RULE RIDE ${id} | steps ${made.file.steps} | end ${end === null ? 'none' : end.route} | fought ${made.seen.fought} | asked: carry ${made.seen.carries}, start ${made.seen.starts}, aim ${made.seen.aims}, ended ${made.seen.ends} | answered: steps begun ${made.seen.begun}, waits ${made.seen.waited}, ticks carried ${made.seen.carried}, aims turned ${made.seen.turned}, marks of the enemies' for the body ${made.seen.marks}${made.seen.copies.length ? ` (${made.seen.copies.join('; ')})` : ''} | faults ${made.seen.faults.length}${made.seen.faults.length ? `: ${made.seen.faults.join('; ')}` : ''}`);
      expect(made.seen.faults).toEqual([]);
    }, TWO_RIDES_MS);
  }
});
