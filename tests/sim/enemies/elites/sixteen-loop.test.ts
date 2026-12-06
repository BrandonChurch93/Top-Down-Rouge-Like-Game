// The sixteen named elites on the real loop (the lead's yes of Dec 6, 2026, 9:37 AM MT: "the sixteen named
// elites on the real loop, held by a test, a new file only over ELITES 44; a card that never begins there
// mailed in one line, no rule tuned").
//
// WHY THIS FILE. Every card of the hand has its own test on a bed of the hand or of the enemies' module
// (./module.test.ts, ./soak.test.ts, each elite's own file); on the real loop only the withdrawal
// (./field-cleared.test.ts) and the glyph's word (./glyph-loop.test.ts) ride. That each elite plays both of
// his cards in a level of the game, I had by scratch rides of lands 1 to 8 alone (my report, Dec 6, 2026),
// and the lead's rule is: "a figure of a builders own probe is STATED until a test holds it".
//
// WHAT IS HELD, of each of the sixteen, plain and in his veteran's trim (game-plan/ENEMIES-elites.md l.24,
// "Starting on Level 6 of each land, named elites appear in veteran trim"; the level by the data's own name of
// it, `elite_veteran_from_level`):
//  - a level of his own land brings him by the director's own hand: a level before the veteran's for the
//    plain elite, one from it on for the veteran (the hand reads the trim off the level's number, ../../../../
//    src/sim/enemies/elites/play.ts `veteranAt`), and the cards held are that trim's;
//  - against a knight who rides, with the level's regulars about him, each of his two cards begins (says its
//    tell) within the time his slot would have taken to fall due;
//  - on every tick to there: his place is a number; every thing on the ground with his number that the hand
//    laid names one of his two cards as its card, and every other thing with his number is the module's, for
//    a land's rule one of his cards lays or follows: the rest of its site (../frame.ts, Host.rest) or the
//    Fae Glamour's own (../glamour.ts); every tell said in his name is of one of his two cards or of such a
//    rule; the ride has not ended;
//  - killed by the module's own word with a thing of his live on the ground, he is gone on that tick, his
//    death is said once in the next step, and from that tick for a second nothing with his number is on the
//    ground but what his card left there to outlive him (`own.stays`: a snag, the glyph, a pool, a ridge, the
//    veteran Dread Champion's last ring; ENEMIES-behaviours.md l.517, "Drop pending or live land effects on an
//    arena boundary or stage end, not merely because their source gets hit").
// Each case rides on each seed of the integration bed (BED_SEEDS), every one a ride of its own.
// What it does NOT hold: how often a card begins, how it reads on the page, a ride of a whole level, a seed
// beyond the bed's, his children after him, what a knight who STANDS meets (row O681 of the mapper's list, ruled:
// against him some cards begin once and no more; ./module.test.ts holds the switch), or the director's word
// `eliteArrived.veteran` (the contract's V5; the director sends none today: rows O450 and O651, not mine).
//
// HOW IT RIDES (as ./field-cleared.test.ts rides, and for its reasons): the real loop and the real modules
// (createSim, buildModules); the elite's slot is made due on the ride's first tick by the loop's own word of
// it (State.due.elites), so the director brings him by its own hand onto a field that is still thin, and
// brings the level's regulars after him as it does in the game. The knight's health is kept whole on every
// tick, so that no ride ends before its state is reached, and he answers what is asked of him (a reward's
// choice) as the bed's every-tick rider does.
// THE KNIGHT RIDES A CIRCLE, as ./soak.test.ts has him ride on its bed: a circle through the place he starts
// on, as wide as the longest range of the elite's two cards, at his own speed, by his own steering. He comes
// into and out of each card's range as a rider does who neither flees nor waits; no card is handed a place.
// PICK (no plan line names a test's rider): this rider. To undo: `inputs` below.
// The view is the level's own, as the data lays it (field_zoom_start): no bed is laid here, and the cards'
// rule of the whole shape in sight (ENEMIES-behaviours.md l.37) reads that view.
// No number of the game is typed: each is read by its name.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../../src/core/math';
import { STEER_GRID, buildData, firstRideStart } from '../../../../src/sim/contract/index';
import type { DataId, Hazard, InputBody, LevelId, Modules, RunStart, State } from '../../../../src/sim/contract/index';
import { cardsOfElite, eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { GLAMOUR_RULE } from '../../../../src/sim/enemies/glamour';
import { buildModules, createSim, enemyById } from '../../../../src/sim/index';
import type { Sim, SimEvent } from '../../../../src/sim/index';
import { TEST_WEAPON } from '../../boss/helpers';
import { BED_SEEDS, EveryTickRider } from '../../integration/bed';
import { makeBed } from '../driver';
import { atWindowItself, idByName, rulesOf } from './bed';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. Each rides the real loop
 * (createSim), so it has the long limit of the lead's rule of Dec 4, 2026, 1:22 AM MT.
 */
const REAL_LOOP_MS = 240_000;

const data = buildData();
/** The first level on which the elites wear their veteran's trim, by the data's own name of it. */
const VETERAN_FROM = data.number('elite_veteran_from_level');
/** The cards as the hand reads them, plain: their names, their headings and the keys of their numbers. */
const probe = atWindowItself(makeBed());
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
const names = [...new Set(all.map((c) => c.elite))];

interface Ride {
  sim: Sim;
  state: State;
  /** The elite: his number and his body. */
  id: number;
  body: DataId;
  step(): SimEvent[];
}

/** The levels of a land ("LA2") from that level on, in the plan's order: each id the data holds. */
function levelsOf(land: string, from: number): LevelId[] {
  const out: LevelId[] = [];
  // The loop's bound: no land holds more levels than the longest land of the data's own table.
  const most = Math.max(...data.tables.levels.map((l) => l.levels.length));
  for (let n = from; n <= most; n++) {
    const id = `${land}.${n}` as LevelId;
    try { data.level(id); } catch { return out; }
    out.push(id);
  }
  return out;
}

/**
 * A ride of a level whose elite of that slot arrives on its first ticks: the slot is named due once, before
 * the director's first step, and the director brings him as it brings every elite, and everybody after him.
 * `far`: how wide the knight's circle is, in L; `seed`: the ride's seed. Null when no elite arrived within a second.
 */
function rideOf(level: LevelId, slot: number, far: number, seed: number): Ride | null {
  const start: RunStart = { ...firstRideStart(data), level, firstRun: false };
  const built = buildModules();
  let told = false;
  const modules: Modules = {
    ...built,
    director: {
      ...built.director,
      spawn(state, ctx) {
        if (!told) {
          told = true;
          state.due.elites.push(slot);
        }
        built.director.spawn(state, ctx);
      },
    },
  };
  const sim = createSim(start, seed, 'computer', modules);
  const state = sim.state;
  const answers = new EveryTickRider(seed);
  /** The middle of the knight's circle: `far` beside the place he starts on, so that the circle goes through it. */
  const mid = { x: state.rider.pos.x + far, y: state.rider.pos.y };
  /**
   * The knight's hand: along the circle, and back onto it by as much as he is off it (the share of the
   * circle's own width he is off, at most the whole of his steering).
   */
  const inputs = (): InputBody[] => {
    if (state.run.overlay !== null) return answers.inputs(state);
    const rx = state.rider.pos.x - mid.x;
    const ry = state.rider.pos.y - mid.y;
    const d = hypot(rx, ry);
    if (!(d > 0)) return [{ type: 'steer', x: -STEER_GRID, y: 0 }];
    const ux = rx / d;
    const uy = ry / d;
    const off = Math.max(-1, Math.min(1, (far - d) / far));
    const along = 1 - Math.abs(off);
    const x = -uy * along + ux * off;
    const y = ux * along + uy * off;
    const n = hypot(x, y);
    return n > 0 ? [{ type: 'steer', x: Math.round((x / n) * STEER_GRID) + 0, y: Math.round((y / n) * STEER_GRID) + 0 }] : [];
  };
  const ride: Ride = {
    sim,
    state,
    id: -1,
    body: '' as DataId,
    step() {
      state.rider.hp = state.rider.maxHp;
      const events = sim.step(inputs()).events;
      for (const e of events) if (e.type === 'eliteArrived' && ride.id < 0) { ride.id = e.id; ride.body = e.body; }
      return events;
    },
  };
  for (let i = 0; i < sim.ctx.ticks(1) && ride.id < 0; i++) ride.step();
  return ride.id < 0 ? null : ride;
}

/** The ride of the first level of the elite's own land, from that level on, that brings him, and of its first slot that does. */
function rideTo(name: string, from: number, far: number, seed: number): { ride: Ride; level: LevelId } {
  const who = idByName(name);
  for (const level of levelsOf(who.land, from)) {
    const slots = data.level(level).eliteTimesS.length;
    for (let slot = 0; slot < slots; slot++) {
      const ride = rideOf(level, slot, far, seed);
      if (ride && ride.body === who.id) return { ride, level };
    }
  }
  throw new Error(`No level of ${who.land} from its level ${from} on brings "${name}"`);
}

/** Everything on the list with his number that is not spent. */
const his = (ride: Ride): Hazard[] => ride.state.hazards.filter((h) => h.owner === 'enemies' && h.ownerId === ride.id && h.phase !== 'spent');
const said = (hs: Hazard[]): string[] => hs.map((h) => `${String(h.own['form'])} ${h.phase} of "${h.attack}"`);

describe('the sixteen named elites on the real loop: each plays both of his cards in a level of his own land, and leaves the ground as his cards say', () => {
  it('the data: each named elite holds as many cards as every other, and his land has levels before the veteran\'s and from it on', { timeout: REAL_LOOP_MS }, () => {
    for (const name of names) {
      expect(all.filter((c) => c.elite === name).length, name).toBe(all.length / names.length);
      // His land holds a level before the veteran's and one from it on.
      const land = idByName(name).land;
      expect(levelsOf(land, VETERAN_FROM).length, `${name}: a veteran's level of ${land}`).toBeGreaterThan(0);
      expect(levelsOf(land, 1).length, `${name}: a level of ${land} before the veteran's`).toBeGreaterThan(levelsOf(land, VETERAN_FROM).length);
    }
  });

  for (const name of names) {
    for (const veteran of [false, true]) for (const seed of BED_SEEDS) {
      it(`${name}${veteran ? ', a veteran' : ''}, seed ${seed}: brought by the director, he begins both of his cards against a knight who rides, lays nothing that is not theirs, and killed he leaves only what a card left to the ground`, { timeout: REAL_LOOP_MS }, () => {
        const cards = cardsOfElite((s) => probe.ctx.ticks(s), probe.data.stepHz, name, veteran);
        const headings = cards.map((c) => c.heading);
        /** The land's rules his cards lay or follow: the module holds their rest, and the Glamour's copy, under his number. */
        const rules = [...rulesOf(cards), ...(cards.some((c) => c.glamour) ? [GLAMOUR_RULE] : [])];
        const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
        const { ride, level } = rideTo(name, veteran ? VETERAN_FROM : 1, far, seed);
        const { sim, state } = ride;
        expect(cards.length, 'his cards in this trim').toBe(all.filter((c) => c.elite === name).length);
        expect(state.meta.level.level >= VETERAN_FROM, `${level}: the level's trim, as the hand reads it`).toBe(veteran);
        /** The ride's bound: the time the level's first slot would have taken to fall due. */
        const cap = sim.ctx.ticks(sim.data.level(level).eliteTimesS[0]!);
        /** The tick each attack was first told on, in his name. */
        const told = new Map<string, number>();
        const holds = (events: SimEvent[]): void => {
          const tick = state.clock.tick;
          expect(state.run.end, `${level}: the ride has not ended (tick ${tick})`).toBeNull();
          for (const e of events) {
            if (e.type !== 'attackBeat' || e.id !== ride.id || e.beat !== 'tell') continue;
            expect([...cards.map((c) => c.name), ...rules], `${level}: a tell said in his name (tick ${tick})`).toContain(e.attack);
            if (!told.has(e.attack)) told.set(e.attack, tick);
          }
          const body = enemyById(state, ride.id);
          if (body && !body.gone) expect(Number.isFinite(body.pos.x) && Number.isFinite(body.pos.y), `${level}: his place (tick ${tick})`).toBe(true);
          for (const h of his(ride)) {
            if (h.own['elite'] === true) expect(headings, `${level}: the card of his ${String(h.own['form'])} "${h.attack}" (tick ${tick})`).toContain(h.card);
            else {
              expect(h.own['rest'] === true || h.own['rule'] === GLAMOUR_RULE, `${level}: a thing with his number the hand did not lay is a rule's rest or the Glamour's: "${h.attack}" (tick ${tick})`).toBe(true);
              expect(rules, `${level}: the rule it is of (tick ${tick})`).toContain(h.own['rest'] === true ? h.attack : h.own['rule']);
            }
          }
        };
        const both = (): boolean => cards.every((c) => told.has(c.name));
        let steps = 0;
        for (; steps < cap && !both(); steps++) {
          const body = enemyById(state, ride.id);
          expect(body !== undefined && !body.gone, `${level}: he is on the field until both cards have begun (tick ${state.clock.tick}; begun: ${[...told.keys()].join(', ') || 'none'})`).toBe(true);
          holds(ride.step());
        }
        expect(cards.filter((c) => !told.has(c.name)).map((c) => c.name), `${level}: the cards that did not begin within the slot's own time`).toEqual([]);
        // On to a tick on which a thing the hand laid for him is live, within the same bound.
        const live = (): boolean => his(ride).some((h) => h.own['elite'] === true && h.phase === 'live');
        for (; steps < cap && !live(); steps++) holds(ride.step());
        expect(live(), `${level}: a thing of his is live on the ground`).toBe(true);
        const before = said(his(ride));
        // His death, by the module's own word (as ./field-cleared.test.ts kills the Scarab-Guard).
        sim.modules.enemies.kill(state, sim.ctx, ride.id, TEST_WEAPON);
        const dead = enemyById(state, ride.id);
        expect(dead === undefined || dead.gone, 'he is gone on the tick he is killed').toBe(true);
        const left = (when: string): void => {
          for (const h of his(ride)) expect(h.own['stays'], `${level}: ${when}, his ${String(h.own['form'])} ${h.phase} of "${h.attack}" was left to the ground by its card (before the kill: ${before.join(', ')})`).toBe(true);
        };
        left('on the tick of the kill');
        const first = ride.step();
        expect(first.filter((e) => e.type === 'enemyKilled' && e.id === ride.id).length, 'his death is said once').toBe(1);
        left('a tick after the kill');
        for (let i = 0; i < sim.ctx.ticks(1); i++) {
          const events = ride.step();
          expect(events.filter((e) => e.type === 'enemyKilled' && e.id === ride.id), 'his death is not said again').toEqual([]);
          expect(events.filter((e) => e.type === 'attackBeat' && e.id === ride.id && e.beat === 'tell' && !rules.includes(e.attack)), `${level}: no card of his begins after him`).toEqual([]);
          left(`${i} ticks on`);
        }
        expect(state.run.end).toBeNull();
      });
    }
  }
});
