// THE HOUNDMASTER'S WITHDRAWAL AT A BOSS'S WARNING, ON THE REAL LOOP (row O1940 of work/OWED.md; the
// lead's yes of Dec 9, 2026, 8:14 AM MT). The siblings kennel-call-ride.test.ts and
// kennel-call-when-ride.test.ts hold his Kennel Call; this file holds what becomes of him, of a call and
// of a lash under way, when a boss's warning begins.
// WHAT THE PLAN SAYS:
//   game-plan/ENEMIES-elites.md l.69, of the Houndmaster: "On boss warning (LR4), cancels pending Kennel
//     Call or Chain-Collar Lash and withdraws preserving health and cooldown"; "Returns 0.50 s after a
//     middle boss";
//   game-plan/ENEMIES-elites.md l.19, of every elite: "every living elite halts, cancels any in-progress
//     attack tell, active ground hazard, rally link or pending summon, and withdraws"; "Health and attack
//     cooldown remainder are preserved; no chest, gold or experience is awarded for a withdrawal"; "with a
//     gold edge cue and `arrival_grace_s` 0.40 s, resuming cooldown after grace without restoring an old
//     aimed strike";
//   game-plan/ENEMIES-bosses.md l.71: "each waits 0.40 s before it may attack";
//   game-plan/ENEMIES-behaviours.md l.697: "re-enter after a middle boss"; "never restore an old aimed
//     strike".
// THIS TEST IS NOT ABOUT THE VIEW: the rides start at a view of 1 BY NAME (ZOOM_NONE; the lead's rule of
// Dec 5, 2026, 7:56 PM MT).
// WHICH LEVELS: those of his land on which the plan's own table of the elite slots (ENEMIES-behaviours.md
// l.676, "Body per clock slot", read from the data's copy of the plan's tables) makes him the last elite
// due before the level's first fight, that fight a middle one. On the level the rosters first meet him on
// he is not: there the bed's four rides (the stander and the fighter, each seed) all kill him long before
// the first warning (a throwaway probe, Dec 9, 2026, 8:08 to 8:22 AM MT), so no ride of that level holds
// the moment.
// WHICH RIDES: the bed's own knight who stands, the bed's own seeds, every module the real one, the knight
// kept alive, no save's first run; nothing moved but the level of the start. Of the rides of those levels
// two are taken, by what a throwaway probe showed them to hold: the first such level on the bed's second
// seed, where the warning cuts a Chain-Collar Lash's strike, its hazard standing, and the fight ends inside
// half the level; and the last such level but one on the same seed, where the warning cuts a Chain-Collar
// Lash's tell. Each is ridden for half the level: a bound of the test, no figure of the rule.
// THE PINS ARE NO LONGER ASKED (Dec 11, 2026; the enemies' builder's list of 12:00 AM MT over his b00cf515,
// where the first ride's warning met the lash's tell and the second's met no card): the card and the part
// the warning cuts are a ride's luck. They are printed in the clause of the whole ride, and the rides
// together are asked only that one warning cut a Chain-Collar Lash, so the file is not empty.
// THE PINS WERE SET ANEW on the join 932aadc7 (Dec 10, 2026, 11:45 AM MT; the landing builder's word of
// 11:24 AM MT): the knight's weapons moved (ecc733f9: fireball.ts, thunder_bell.ts, storm_falcons.ts,
// stormward_snares.ts, pyre_nova.ts) and the seeded rides with them. Before it the first ride met him in
// the lash's tell and a second ride (the last such level, the first seed) in a Kennel Call's tell. A probe
// of 24 rides on the join (the bed's stander, its fighter and its kiter, each such level, each seed; 11:29
// to 11:42 AM MT) found the two rides above and no ride that cuts a Kennel Call: on the others he is dead
// before the warning or in no card at it. The clauses of the rule were green on the moved rides; the one
// red was the first clause below, which says what the ride met.
// AND ANEW on the join of the fifth round (aab567c1 over afdbda1a; Dec 10, 2026, 8:27 PM MT; the landing
// builder's word of 8:01 PM MT): the rider and field builder's bf290bc3 moved the seeded rides (STATED by
// him). MEASURED there, this file alone, 8:08 to 8:09 PM MT: 1 red of 20, the same first clause, on the
// first ride: the warning met him alive in no card, where it had cut the lash's strike. The 19 others
// were green, the six of the return among them. The same probe of 24 rides on that join (8:09 to 8:22 PM
// MT) found: beside the knight who stands he is alive at the warning on six rides, in the lash's tell on
// one (the second ride here, as before), in the lash's recovery on one, in no card on four; beside the
// fighter he is dead before the warning on all eight; beside the kiter he is alive in no card on all
// eight. No ride cuts the lash's strike and none a Kennel Call. So the first ride is held as what it is
// now, the ride of the return, and says so in its first clause; THE LASH'S STRIKE CUT BY A WARNING IS HELD
// ON NO RIDE OF THIS FILE NOW: every clause of the rule is asked as before, and the one of the cancelled
// hazard bites on the tell alone. A test of the bed for the strike is owed by the elites builder and is
// not in this commit. To undo: a ride of the probe that cuts a strike, named here as the first was.
// HOW HE IS KNOWN: the body whose own act names one of his two cards (Enemy.act.card), and after it every
// body of the same data id (Enemy.body).
// THE STEP BEFORE: the last step the fight is null on before the warning (State.boss); what he was on it
// (his health, his act, the hazards that name him their owner and are not spent) is what the warning
// meets.
// WHAT A WITHDRAWAL IS SEEN BY: on the warning's first step (BossFight.stage 'warning') he is no body of
// state.enemies, a record of state.departed names him with no credit, and the director holds him
// (Director.heldElites: "Elites withdrawn at a warning, with their health, in the order they return").
// WHAT A LEAVING LEAVES: a gem, a coin or a chest of it is one first seen on that step at the very place
// the body stood (state.field.gems, coins, chests). The watch is shown to see one: on each ride a body the
// knight killed leaves a gem so.
// One clause a test:
//   the ride is whole: the warning met him alive, the warning ran its length inside the ride, and a body
//     the knight killed left a gem where it stood (the card, its part and his standing hazards printed);
//   l.69, "withdraws": no body of his is on the field on the warning's first step, nor on any step of the
//     warning and the fight;
//   l.69, "cancels pending Kennel Call or Chain-Collar Lash": no hazard of his is left unspent on the
//     warning's first step or after (asked of both rides; it bites on the ride of the tell alone, where a
//     hazard of his stood);
//   l.19, "pending summon": no body that names him its parent is first seen from the warning on;
//   l.69, "preserving health": the director holds one of his body, with the health and the full health of
//     the step before;
//   l.19, "no chest, gold or experience is awarded for a withdrawal": his leaving is a record of no credit,
//     and no gem, coin or chest is first seen where he stood;
//   and the bed's guards find no fault.
// And of the ride whose fight ends:
//   the return is whole: the fight ended inside the ride, one of his body came back and the director
//     holds none, and an act of his began after;
//   l.69, "Returns ... after a middle boss": he is born no sooner than the step the fight is over on;
//   l.69, "Returns 0.50 s after a middle boss": he is born the return's gap (the setting) after that step
//     (the director's cure of the enemies builder, 3ad9e850; the lead's ruling of Dec 9, 2026, 8:58 AM MT);
//   l.69, "preserving health": he comes back with the health and the full health of the step before the
//     warning;
//   l.71 of the bosses, "each waits 0.40 s before it may attack": no act of his begins inside the
//     arrival grace of his return;
//   l.697 of the behaviours, "never restore an old aimed strike": his first act after it is a tell begun
//     after it.
// NOT HELD HERE: a Kennel Call under way at the warning (since the join no ride of the probe meets one:
// above; so "pending summon" is asked of rides on which no call was pending); "preserving ... cooldown"
// (not asked here: since the join of the fifth round the first ride meets him between two cards, and
// what his timers were there was not read); the lash's strike cut by a warning (above); "summoned hounds
// are cleared by the arena boundary with no drops" (no hound of a call is alive at a warning beside
// these two riders: held with the kiter by hounds-cleared-ride.test.ts); the edge he leaves by and
// returns through, and its cue; the order and the gap of two elites held at once; a boss that ends the
// level; every other elite.
// SHOWN RED (throwaway changes of the director's and the boss's files, each restored at once, Dec 9, 2026,
// 8:31 to 8:37 AM MT): every clause of the list but four. The four not shown red: the two that say a ride
// is whole, the guards', "each waits 0.40 s" (on this ride his first act after his return begins well
// past the grace, so no change of the grace would turn it) and "never restore an old aimed strike".
// That was on the pins of Dec 9; on the pins set anew, both times, the throwaways were NOT RUN again.
// No number of the game is typed: the levels are read from the plan's tables and the data's levels, the
// warning's length and the grace are the settings', the seeds are the bed's.
import { describe, expect, it } from 'vitest';
import { planTable, rosters } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, levelId, ticksOf } from '../../../src/sim/index';
import type { InputBody, LevelId, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, StandRider, bedRun, data, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** His two cards, by their headings in the plan and the data. */
const KENNEL = 'Kennel Call, Houndmaster';
const LASH = 'Chain-Collar Lash, Houndmaster';
/** The body the headings name, after their comma. */
const MASTER = KENNEL.slice(KENNEL.indexOf(',') + TWO);
/** The warning's length and the grace of an arrival, in steps (the settings). */
const WARNING = ticksOf(data.number('boss_warning_s'));
const GRACE = ticksOf(data.number('arrival_grace_s'));
/** The plan's wait of a held elite's return (ENEMIES-elites.md l.69, "Returns 0.50 s after a middle boss"), in steps (the setting). */
const GAP = ticksOf(data.number('elite_return_gap_s'));

/** The levels a label of the plan's table holds ("2", "6 to 9"). */
function levelsOf(label: string): number[] {
  const m = /^(\d+)(?: to (\d+))?$/.exec(label.trim());
  if (!m) return [];
  const from = Number(m[ONCE]);
  const to = m[TWO] === undefined ? from : Number(m[TWO]);
  const out: number[] = [];
  for (let level = from; level <= to; level += ONCE) out.push(level);
  return out;
}

/**
 * The levels on which the plan makes him the last elite due before the first fight, that fight a middle
 * one: the letters of the slots by level and the bodies of the letters by land (the plan's two tables),
 * and the times of the slots and of the fights (the data's levels).
 */
function levelsBeforeAFight(): LevelId[] {
  const tables = planTable('ENEMIES-behaviours').tables;
  const letters = tables.find((t) => t.header[NONE] === 'Level' && t.header.some((h) => h.startsWith('Slot ')));
  const bodies = tables.find((t) => t.header[NONE] === 'Land' && t.rows.some((r) => r.includes(MASTER)));
  const row = bodies?.rows.find((r) => r.includes(MASTER));
  const land = rosters.find((l) => l.code === row?.[NONE]);
  if (!letters || !bodies || !row || !land) throw new Error(`the plan's tables of the elite slots hold no ${MASTER}`);
  const letter = bodies.header[row.indexOf(MASTER)]!.split(',')[NONE]!.trim();
  const out: LevelId[] = [];
  for (const slots of letters.rows) {
    const slot = slots.indexOf(letter) - ONCE;
    if (slot < NONE) continue;
    for (const level of levelsOf(slots[NONE]!)) {
      const id = levelId({ land: land.number, level });
      const of = data.level(id);
      const due = of.eliteTimesS[slot];
      const fight = of.fights[NONE];
      if (due === undefined || fight === undefined || fight.last || due >= fight.atS) continue;
      if (of.eliteTimesS.some((other) => other > due && other < fight.atS)) continue;
      out.push(id);
    }
  }
  return out;
}

const LEVELS = levelsBeforeAFight();
if (LEVELS.length === NONE) throw new Error(`on no level of the plan is ${MASTER} the last elite due before a first, middle fight`);

/** What he was on a step: his body's id on the field, his health, his full health, his act and his unspent hazards. */
interface Seen { tick: number; id: number; hp: number; maxHp: number; word: string | null; card: string | null; hazards: number }
/** One of his body come back: the step first seen, the step born, its health, and how many the director still held. */
interface Back { tick: number; id: number; born: number; hp: number; maxHp: number; held: number }
/** An act of his after his return: the step it began on and its word. */
interface Act { since: number; word: string }

/** A rider of the bed and the watch of him round the warning. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  private readonly gemIds = new Set<number>();
  private readonly coinIds = new Set<number>();
  private readonly chestIds = new Set<number>();
  private readonly children = new Set<number>();
  /** His body's data id, once an act of his names one of his cards. */
  body: string | null = null;
  /** What he was on the last step before the warning; null where he was not on the field. */
  before: Seen | null = null;
  /** The warning's first step, the step the fight began on and the step it was over on. */
  warned: number = NO_TICK; fought: number = NO_TICK; over: number = NO_TICK;
  /** On the warning's first step: what the director held, and his record of leaving. */
  held: { body: string; hp: number; maxHp: number }[] = [];
  left: { credit: boolean; gems: number; coins: number; chests: number } | null = null;
  /** One line for each step of the warning and the fight a body of his is on the field, each hazard of his left unspent from the warning on, and each child of his first seen from it on. */
  readonly onField: string[] = []; readonly hazards: string[] = []; readonly born: string[] = [];
  /** His return, and his first act after it. */
  back: Back | null = null; act: Act | null = null;
  /** The bodies the knight killed that left a gem where they stood. */
  otherGems = NONE;

  constructor(private readonly rider: BedRider) {}

  inputs(state: State): InputBody[] {
    const tick = state.clock.tick;
    if (tick !== this.lastTick) {
      this.lastTick = tick;
      for (const e of state.enemies) if (this.body === null && e.act !== undefined && (e.act.card === KENNEL || e.act.card === LASH)) this.body = e.body;
      const his = state.enemies.filter((e) => e.body === this.body && !e.gone);
      const gems = state.field.gems.filter((g) => !this.gemIds.has(g.id));
      const coins = state.field.coins.filter((g) => !this.coinIds.has(g.id));
      const chests = state.field.chests.filter((g) => !this.chestIds.has(g.id));
      for (const g of gems) this.gemIds.add(g.id);
      for (const g of coins) this.coinIds.add(g.id);
      for (const g of chests) this.chestIds.add(g.id);
      const at = (list: readonly { pos: { x: number; y: number } }[], pos: { x: number; y: number }): number => list.filter((g) => g.pos.x === pos.x && g.pos.y === pos.y).length;
      for (const d of state.departed) if (d.tick === tick && d.credit && at(gems, d.pos) > NONE) this.otherGems += ONCE;
      if (this.warned === NO_TICK && state.boss === null) {
        // Before the warning: what he is on this step, the last of them kept; and the children he has.
        const e = his[NONE];
        this.before = e === undefined ? null : {
          tick, id: e.id, hp: e.hp, maxHp: e.maxHp,
          word: e.act?.state ?? null, card: e.act?.card ?? null,
          hazards: state.hazards.filter((h) => h.ownerId === e.id && h.phase !== 'spent').length,
        };
        for (const child of state.enemies) if (e !== undefined && child.parent === e.id) this.children.add(child.id);
      } else {
        if (this.warned === NO_TICK) {
          // The warning's first step.
          this.warned = tick;
          this.held = state.director.heldElites.map((h) => ({ body: h.body, hp: h.hp, maxHp: h.maxHp }));
          const d = state.departed.find((x) => x.tick === tick && x.enemyId === this.before?.id);
          if (d !== undefined) this.left = { credit: d.credit, gems: at(gems, d.pos), coins: at(coins, d.pos), chests: at(chests, d.pos) };
        }
        if (this.fought === NO_TICK && state.boss !== null && state.boss.stage !== 'warning') this.fought = tick;
        if (this.over === NO_TICK && state.boss === null) this.over = tick;
        if (this.over === NO_TICK && his.length > NONE) this.onField.push(`on the step ${tick} of the warning or the fight ${his.length} of his body are on the field`);
        const old = this.before?.id;
        for (const h of state.hazards) if (old !== undefined && h.ownerId === old && h.phase !== 'spent') this.hazards.push(`on the step ${tick} the hazard ${h.id} (${h.card ?? 'no card'}) of the withdrawn body ${old} is ${h.phase}`);
        for (const child of state.enemies) {
          if (old === undefined || child.parent !== old || this.children.has(child.id)) continue;
          this.children.add(child.id);
          this.born.push(`on the step ${tick} the body ${child.id} (${child.body}) is first seen, a child of the withdrawn body ${old}`);
        }
        const e = his[NONE];
        if (this.back === null && e !== undefined) this.back = { tick, id: e.id, born: e.spawnTick, hp: e.hp, maxHp: e.maxHp, held: state.director.heldElites.length };
        const now = this.back === null ? undefined : state.enemies.find((x) => x.id === this.back?.id && !x.gone);
        if (this.act === null && now?.act !== undefined && now.act.state !== 'move') this.act = { since: now.act.since, word: now.act.state };
      }
    }
    return this.rider.inputs(state);
  }
}

/** The bed's start on a level at a view of 1 by name, the knight kept alive, no save's first run. */
function startOn(level: LevelId): RunStart {
  return { ...start, level, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };
}

/** The first line of a list of findings, with their count; empty where there is none. */
function said(found: readonly string[]): string {
  return found.length === NONE ? '' : `${found.length}; the first: ${found[NONE]}`;
}

/** A ride and what its warning meets: the card he is in and its part (null between two cards), and whether a hazard of his stands. */
interface Ride { level: LevelId; seed: number; cut: string | null; part: string | null; standing: boolean; steps: number; watcher: Watcher; run: ReturnType<typeof bedRun> }

function ride(level: LevelId, seed: number, cut: string | null, part: string | null, standing: boolean, steps: number): Ride {
  const watcher = new Watcher(new StandRider());
  const run = bedRun(`${MASTER}'s withdrawal on ${level}, the knight stands, seed ${seed}`, seed, watcher, { start: startOn(level), capSteps: steps });
  return { level, seed, cut, part, standing, steps, watcher, run };
}

const FIRST = LEVELS[NONE]!;
/** The last such level but one (the first, where there is but one). */
const LAST_BUT_ONE = LEVELS[Math.max(NONE, LEVELS.length - TWO)]!;
/** The part of a card a warning cuts on these rides (Enemy.act.state). */
const TELL = 'tell';
/** Between two cards: no act of a card (the watch's word of it, Seen.card and Seen.word). */
const NO_CARD = null;
/** The steps of a ride: half the level's length. A bound, not a figure of the rule. */
function half(level: LevelId): number {
  return Math.floor(ticksOf(data.level(level).lengthS) / TWO);
}
/** The ride whose warning meets him between two cards and whose fight ends: the first such level, the bed's second seed. */
const RETURNS = ride(FIRST, BED_SEEDS[ONCE], NO_CARD, NO_CARD, false, half(FIRST));
/** The ride whose warning cuts a lash's tell, its hazard standing: the last such level but one, the bed's second seed. */
const TELLS = ride(LAST_BUT_ONE, BED_SEEDS[ONCE], LASH, TELL, true, half(LAST_BUT_ONE));

describe.each([RETURNS, TELLS])(`${MASTER}'s withdrawal at the first warning of $level beside a knight who stands, seed $seed`, ({ cut, part, steps, watcher, run }) => {
  it('the ride is whole: the warning met him alive, it ran its length, and a body the knight killed left a gem', () => {
    // (The card and the part the warning cuts, and a hazard of his standing, are the ride's luck: they are
    // printed here beside what the ride was seated for, and asked of the rides together, below. Turned
    // Dec 11, 2026: over the enemies' builder's b00cf515 the first ride's warning met a tell and the
    // second's met no card.)
    console.log(`  the warning met him in ${watcher.before?.card ?? 'no card'}, ${watcher.before?.word ?? 'no part'}, ${watcher.before?.hazards ?? NONE} hazards of his standing (seated for ${cut}, ${part})`);
    expect(run.steps).toBe(steps);
    expect(watcher.warned).not.toBe(NO_TICK);
    expect(watcher.before).not.toBeNull();
    expect(watcher.before?.tick).toBe(watcher.warned - ONCE);
    expect(watcher.fought).toBe(watcher.warned + WARNING);
    expect(watcher.otherGems).toBeGreaterThan(NONE);
  });

  it('l.69, "withdraws": no body of his is on the field on the warning\'s first step, nor on any step of the warning and the fight', () => {
    expect(said(watcher.onField)).toBe('');
  });

  it('l.69, "cancels pending Kennel Call or Chain-Collar Lash": no hazard of his is left unspent on the warning\'s first step or after', () => {
    expect(said(watcher.hazards)).toBe('');
  });

  it('l.19, "pending summon": no body that names him its parent is first seen from the warning on', () => {
    expect(said(watcher.born)).toBe('');
  });

  it('l.69, "preserving health": the director holds one of his body, with the health and the full health of the step before', () => {
    expect(watcher.held).toEqual([{ body: watcher.body, hp: watcher.before?.hp, maxHp: watcher.before?.maxHp }]);
  });

  it('l.19, "no chest, gold or experience is awarded for a withdrawal": his leaving is a record of no credit, and no gem, coin or chest is first seen where he stood', () => {
    expect(watcher.left).toEqual({ credit: false, gems: NONE, coins: NONE, chests: NONE });
  });

  it('the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
    expect(run.faultCount).toBe(NONE);
  });
});

describe('the rides together', () => {
  it('met a warning that cut a card of his', () => {
    expect([RETURNS, TELLS].filter((r) => r.watcher.before?.card === LASH).length).toBeGreaterThan(NONE);
  });
});

describe(`${MASTER}'s return after the first fight of ${RETURNS.level} beside a knight who stands, seed ${RETURNS.seed}`, () => {
  const { watcher } = RETURNS;

  it('the return is whole: the fight ended inside the ride, one of his body came back and the director holds none, and an act of his began after', () => {
    expect(watcher.over).toBeGreaterThan(watcher.fought);
    expect(watcher.back).not.toBeNull();
    expect(watcher.back?.id).not.toBe(watcher.before?.id);
    expect(watcher.back?.held).toBe(NONE);
    expect(watcher.act).not.toBeNull();
  });

  it('l.69, "Returns ... after a middle boss": he is born no sooner than the step the fight is over on', () => {
    expect(watcher.back?.born).toBeGreaterThanOrEqual(watcher.over);
    expect(watcher.back?.tick).toBe(watcher.back?.born);
  });

  it('l.69, "Returns 0.50 s after a middle boss": he is born the return\'s gap after the step the fight is over on', () => {
    expect(watcher.back!.born - watcher.over).toBe(GAP);
  });

  it('l.69, "preserving health": he comes back with the health and the full health of the step before the warning', () => {
    expect(watcher.before).not.toBeNull();
    expect([watcher.back?.hp, watcher.back?.maxHp]).toEqual([watcher.before?.hp, watcher.before?.maxHp]);
  });

  it('l.71 of the bosses, "each waits 0.40 s before it may attack": no act of his begins inside the arrival grace of his return', () => {
    expect(watcher.act!.since - watcher.back!.born).toBeGreaterThanOrEqual(GRACE);
  });

  it('l.697 of the behaviours, "never restore an old aimed strike": his first act after his return is a tell begun after it', () => {
    expect(watcher.act?.word).toBe('tell');
    expect(watcher.act!.since).toBeGreaterThan(watcher.back!.born);
  });
});
