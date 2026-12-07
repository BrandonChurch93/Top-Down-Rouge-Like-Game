// ONE GUARD ATTACK AT A TIME, IN A RIDDEN GAME (game-plan/ENEMIES-bosses.md l.485, "How the guards behave":
// "Only one guard attack is allowed at a time").
//
// What a guard's attack is, to this file: a card of its own under way, as the contract shows it on the body
// (Enemy.act, E15: its tell, its strike, its recovery; absent = it walks). The turn is given by the role
// alone (src/sim/boss/warlord.ts, `turnOf` and `writeGuards`) with the word it had (Enemy.holdAttackUntil,
// asked by the body's owner where a card begins, src/sim/enemies/). The lead's rulings of Dec 7, 2026,
// 4:44 AM and 4:50 AM MT: while the card of any guard is under way every other guard begins none; when none
// is, one guard is free at each step and the turn passes down the bag's order, a guard a step; a guard that
// stands still (a Freeze or a stun, Enemy.stunUntil) is passed over, both as a card under way and for the
// turn, and its card runs on at the thaw from the same point (game-plan/BALANCE-build.md l.94, LR80), even
// beside a card another guard began in the freeze; no third card begins beside two.
//
// The real loop (src/sim/loop/) with every real module of the registry: no role and no signature is handed
// in by the test and the guards are walked and played by their owner. Lands 1 and 3, both forms of the
// Warlord, both seeds of the bed, and two knights: the bed's kiter, who rides, and the still knight, who
// gives no input but his answers to a hand or a chest. The hand of the measure, as
// tests/sim/boss/warlord-sent-ride.test.ts has it: the knight starts as a first ride starts, the wave's
// clock is put one tick before the fight and the fights before it are marked done, and his health is filled
// before every tick. Nothing else of the game is written but what a test names in its own words (a weapon
// laid into the build; a Freeze asked of the weapons' door; a stun written as the weapons write it). No
// number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { WARLORD_KEY, warlordOwn } from '../../../src/sim/boss/warlord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, resumeSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { fightOf } from './role-helpers';

/**
 * The time limit of a test of this file, in the machine's milliseconds: it rides the real loop with every
 * real module (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test). A named
 * number of the file's own, no number of the game.
 */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The lands whose Warlord is ridden: places of the plan, no number of the game. */
const LANDS = [1, 3];

/**
 * The weapon that freezes, laid into the build of a ride that asks it: the Frost Horn in its evolved form,
 * which Freezes outright each foe of its gust (src/sim/weapons/frost_horn.ts; BALANCE-weapons.md l.467 to
 * l.509), at its first rank. Ids of the data, no number of the game.
 */
const HORN = { item: 'frost_horn', rank: 1, form: 'evolved' } as const;

/** True for a body whose card is under way (Enemy.act, E15: absent = 'move'). */
const attacks = (e: Enemy) => e.act !== undefined && e.act.state !== 'move';

/** True for a body whose card began on this tick. */
const began = (e: Enemy, tick: number) => e.act !== undefined && e.act.state === 'tell' && e.act.since === tick;

/** The Warlord's living guards, by its own bag. */
function guardsOf(state: State, fight: BossFight): Enemy[] {
  const out: Enemy[] = [];
  for (const g of warlordOwn(fight).guards) {
    const e = state.enemies.find((x) => x.id === g.id && !x.gone && x.hp > 0);
    if (e !== undefined) out.push(e);
  }
  return out;
}

/** The fight of this file's Warlord under way in the state, or null. */
function fightIn(state: State, who: number): BossFight | null {
  const fight = state.boss;
  return fight === null || fight.fight !== who || fight.stage !== 'fight' || fight.own[WARLORD_KEY] === undefined ? null : fight;
}

/** True for a guard that may begin a card at its next step, the enemies' of the tick after `tick`. */
const freeAt = (e: Enemy, tick: number) => e.holdAttackUntil === undefined || !(tick + 1 < e.holdAttackUntil);

/** What a ride showed of its guards' cards. */
interface Turns {
  /** The ticks of the fight that were read, and those on which two guards or more lived. */
  fought: number;
  crowded: number;
  /**
   * The ticks on which two guards' cards or more ran at once (a card that stands still with its frozen
   * guard does not run), the first of them, and the most at once.
   */
  together: number;
  first: number | null;
  most: number;
  /** The stretches of such ticks, and those of them whose first tick is the thaw of one of the cards. */
  stretches: number;
  atThaw: number;
  /**
   * The cards the guards began, the guards that began one, the cards begun while another guard's ran, and
   * those begun while two others' ran.
   */
  begun: number;
  beginners: number[];
  beside: number;
  besideTwo: number;
  /** The most cards one guard began. */
  mostOfOne: number;
  /** The ticks a living guard stood still (Enemy.stunUntil). */
  stood: number;
  /**
   * Asked of the twin (`readyOf`): the steps on which no card was under way while a guard stood ready to
   * begin one, the longest run of them with the most guards that lived in it, the runs longer than the
   * guards that lived in them, the guards that stood ready on a step, and, of those that began no card,
   * the steps each stood ready.
   */
  idle: number;
  longest: number;
  longestGuards: number;
  over: number;
  ready: number;
  unbegun: number[];
  /**
   * The most steps on end one guard stood ready while no card was under way and began none, with the most
   * guards that lived in that wait, and the waits longer than the guards that lived in them.
   */
  waited: number;
  waitedGuards: number;
  waitedOver: number;
  /** The health the knight lost to the guards, by their cards and by their touch, and the hits. */
  byCards: number;
  cardHits: number;
  byTouch: number;
  touches: number;
}

/**
 * The guards that stood ready to begin a card at the step to come: the state copied, the turn's hold taken
 * off every guard of the copy (the hold of a tell, a pause and a grace left as the bag has them), the copy
 * stepped once with the same inputs; the guards whose card began on that step. Asked only where no card of
 * a guard is under way. The copy is thrown away: the ride is not touched.
 */
function readyOf(state: State, who: number, inputs: ReturnType<EveryTickRider['inputs']>): number[] {
  const copy = structuredClone(state);
  const fight = fightIn(copy, who);
  if (fight === null) return [];
  const own = warlordOwn(fight);
  const before = copy.clock.tick;
  for (const g of own.guards) {
    const e = copy.enemies.find((x) => x.id === g.id);
    if (e === undefined) continue;
    let hold = own.guardsHeldUntil;
    for (const p of own.paused) if (p.id === g.id && p.until > hold) hold = p.until;
    for (const p of own.graced) if (p.id === g.id && p.until > hold) hold = p.until;
    if (hold > before) e.holdAttackUntil = hold;
    else delete e.holdAttackUntil;
  }
  resumeSim(copy, buildModules()).step(inputs);
  if (copy.clock.tick === before) return [];
  return guardsOf(copy, fight).filter((e) => began(e, copy.clock.tick)).map((e) => e.id);
}

/** A ridden fight of a land's Warlord through half the level's length of fight, or to its death. */
function turnsOf(land: number, strong: boolean, seed: number, still: boolean, with_: { horn: boolean; twin: boolean }): Turns {
  const where = fightOf('Warlord', strong, land);
  const row = data.level(where.level);
  const who = where.fight;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  if (with_.horn) state.build.weapons.push({ ...HORN, since: state.clock.tick, own: {} });
  const rider = new EveryTickRider(seed);
  // The guard of the ride: half as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS) / 2;
  const got: Turns = {
    fought: 0, crowded: 0, together: 0, first: null, most: 0, stretches: 0, atThaw: 0, begun: 0, beginners: [], beside: 0, besideTwo: 0, mostOfOne: 0,
    stood: 0, idle: 0, longest: 0, longestGuards: 0, over: 0, ready: 0, unbegun: [], waited: 0, waitedGuards: 0, waitedOver: 0, byCards: 0, cardHits: 0, byTouch: 0, touches: 0,
  };
  const ever = new Set<number>();
  const cards = new Map<number, number>();
  const readySteps = new Map<number, number>();
  let stoodBefore = new Set<number>();
  let inStretch = false;
  let run = 0;
  let runGuards = 0;
  // A guard's wait: the steps on end it stood ready, and the most guards that lived in them.
  let waits = new Map<number, { steps: number; guards: number }>();
  const endRun = () => {
    if (run > runGuards) got.over += 1;
    run = 0;
    runGuards = 0;
    waits = new Map();
  };
  // The steps of the gate (a reward's pause is a step and no tick), as the bed has it.
  for (let steps = 0; state.run.end === null && got.fought < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    const inputs = still && state.run.overlay === null ? [] : rider.inputs(state);
    // Before the step: who stands still at it (the enemies ask `tick < stunUntil` at their step), and who
    // stands ready (the twin), where the fight is under way and no card of a guard is.
    const standing = new Set<number>(state.enemies.filter((e) => tick + 1 < e.stunUntil).map((e) => e.id));
    let ready: number[] | null = null;
    const was = fightIn(state, who);
    if (with_.twin && was !== null && state.run.overlay === null) {
      const guards = guardsOf(state, was);
      if (guards.length > 0 && !guards.some(attacks)) ready = readyOf(state, who, inputs);
    }
    const events = sim.step(inputs).events;
    for (const ev of events) {
      if (ev.type !== 'riderHit' || !ever.has(ev.from)) continue;
      if (ev.attack === 'contact') {
        got.touches += 1;
        got.byTouch += ev.taken;
      } else {
        got.cardHits += 1;
        got.byCards += ev.taken;
      }
    }
    if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) break;
    const fight = fightIn(state, who);
    if (fight === null || state.clock.tick === tick) continue;
    const now = state.clock.tick;
    got.fought += 1;
    const guards = guardsOf(state, fight);
    for (const e of guards) ever.add(e.id);
    if (guards.length > 1) got.crowded += 1;
    got.stood += guards.filter((e) => standing.has(e.id)).length;
    // The cards that ran on this tick: under way, and their guard did not stand still.
    const under = guards.filter((e) => attacks(e) && !standing.has(e.id));
    if (under.length > got.most) got.most = under.length;
    if (under.length > 1) {
      got.together += 1;
      if (got.first === null) got.first = now;
      if (!inStretch) {
        got.stretches += 1;
        if (under.some((e) => stoodBefore.has(e.id))) got.atThaw += 1;
      }
      inStretch = true;
    } else {
      inStretch = false;
    }
    for (const e of under) {
      if (!began(e, now)) continue;
      got.begun += 1;
      cards.set(e.id, (cards.get(e.id) ?? 0) + 1);
      if (!got.beginners.includes(e.id)) got.beginners.push(e.id);
      if (under.length > 1) got.beside += 1;
      if (under.length > 2) got.besideTwo += 1;
    }
    stoodBefore = standing;
    if (ready !== null && ready.length > 0) for (const id of ready) readySteps.set(id, (readySteps.get(id) ?? 0) + 1);
    if (ready !== null && ready.length > 0 && !guards.some(attacks)) {
      got.idle += 1;
      run += 1;
      if (guards.length > runGuards) runGuards = guards.length;
      if (run > got.longest) {
        got.longest = run;
        got.longestGuards = runGuards;
      }
      const next = new Map<number, { steps: number; guards: number }>();
      for (const id of ready) {
        const w = waits.get(id) ?? { steps: 0, guards: 0 };
        w.steps += 1;
        if (guards.length > w.guards) w.guards = guards.length;
        next.set(id, w);
        if (w.steps > got.waited) {
          got.waited = w.steps;
          got.waitedGuards = w.guards;
        }
        if (w.steps === w.guards + 1) got.waitedOver += 1;
      }
      waits = next;
    } else {
      endRun();
    }
  }
  endRun();
  got.ready = readySteps.size;
  got.unbegun = [...readySteps.entries()].filter(([id]) => !cards.has(id)).map(([, n]) => n);
  for (const n of cards.values()) if (n > got.mostOfOne) got.mostOfOne = n;
  return got;
}

const RIDES = LANDS.flatMap((land) => [false, true].flatMap((strong) => BED_SEEDS.flatMap((seed) => [false, true].map((still) => ({
  land, strong, seed, still, name: `land ${land}, ${strong ? 'the stronger form' : 'the plain form'}, seed ${seed}, the knight who ${still ? 'stands still' : 'rides'}`,
})))));

/** A ride's figures, a line. */
function line(got: Turns): string {
  return `${got.fought} ticks of fight, ${got.crowded} with two guards or more; two cards or more ran on ${got.together}${got.first === null ? '' : ` (first on tick ${got.first})`}, in ${got.stretches} stretches, ${got.atThaw} of them from a thaw, ${got.most} at most at once; ${got.begun} cards begun by ${got.beginners.length} guards, ${got.mostOfOne} at most by one, ${got.beside} beside another's, ${got.besideTwo} beside two; guards' ticks standing still ${got.stood}; harm to the knight by the guards' cards ${got.byCards.toFixed(1)} in ${got.cardHits} hits, by their touch ${got.byTouch.toFixed(1)} in ${got.touches}`;
}

describe('only one guard attack is allowed at a time, in a ridden game (ENEMIES-bosses.md l.485)', () => {
  for (const r of RIDES) {
    it(`${r.name}: on no tick of the fight are two guards' cards under way at once, no guard's card begins while another's is under way, and the guards go on attacking, more than one of them in its turn`, () => {
      const got = turnsOf(r.land, r.strong, r.seed, r.still, { horn: false, twin: true });
      console.log(`ONE GUARD ATTACK AT A TIME, ${r.name}: ${line(got)}; no card under way while a guard stood ready on ${got.idle} steps, the longest run ${got.longest} (${got.longestGuards} guards lived in it), ${got.over} runs longer than the guards that lived; the longest wait of one guard that stood ready ${got.waited} steps (${got.waitedGuards} guards lived in it), ${got.waitedOver} waits longer than the guards that lived; ${got.ready} guards stood ready on a step, ${got.unbegun.length} of them began no card (the steps each stood ready: ${got.unbegun.join(', ') || 'none'})`);
      // The ride is a ride of guards: two or more lived through a good part of it.
      expect(got.crowded).toBeGreaterThan(0);
      // The plan's line.
      expect(got.together, `the first on tick ${got.first}`).toBe(0);
      expect(got.beside).toBe(0);
      expect(got.most).toBeLessThanOrEqual(1);
      // The guards are not stilled by it: cards are begun, and by more than one guard.
      expect(got.begun).toBeGreaterThan(0);
      expect(got.beginners.length).toBeGreaterThan(1);
      // The turn comes round: no guard that stands ready, step after step, waits more steps than guards
      // live (it has had the turn by then, and it was ready when it had it).
      expect(got.waitedOver).toBe(0);
      // No weapon of this ride freezes: no guard stood still.
      expect(got.stood).toBe(0);
    }, REAL_RIDE_MS);
  }
});

describe('the turn and the ice, in a ridden game: a weapon that freezes laid into the build (ENEMIES-bosses.md l.485; BALANCE-build.md l.94, LR80)', () => {
  for (const r of RIDES) {
    it(`${r.name}, the Frost Horn in its evolved form laid in: every stretch of ticks on which two guards' cards run at once begins at the thaw of one of them, no card begins beside a card that runs, and none beside two`, () => {
      const got = turnsOf(r.land, r.strong, r.seed, r.still, { horn: true, twin: false });
      console.log(`THE TURN AND THE ICE, ${r.name}: ${line(got)}`);
      expect(got.crowded).toBeGreaterThan(0);
      // The overlap the lead took (Dec 7, 2026, 4:50 AM MT): from a thaw, and from nothing else.
      expect(got.atThaw).toBe(got.stretches);
      // A card begins only where none runs: never beside one, so never a third beside two.
      expect(got.beside).toBe(0);
      expect(got.besideTwo).toBe(0);
      expect(got.begun).toBeGreaterThan(0);
    }, REAL_RIDE_MS);
  }
});

/** How the test stands a guard still: both write Enemy.stunUntil, as the contract says a freeze and a stun do. */
const ICES = [
  { how: 'freeze', name: 'the Freeze of the weapons\' own door (WeaponsModule.freeze, as the Stillwater Phial asks it)' },
  { how: 'stun', name: 'a stun, written on the body as the weapons write one (Enemy.stunUntil) with no Freeze in their bag' },
] as const;

/** What a ride of trials showed: a guard stood still in the first step of its tell, again and again. */
interface Iced {
  /** The trials, and those whose guard fell before its card ended. */
  trials: number;
  fell: number;
  /** The trials at whose next step the turn had passed on: one other guard was free, the still guard was not. */
  passed: number;
  /** The trials in whose freeze another guard began a card, the cards so begun, and the fewest steps from the freeze to one. */
  withBegun: number;
  begunIn: number;
  soonest: number | null;
  /** The rounds of the turn read in a freeze: as many steps on end with no card under way as other guards lived, each of them free once. */
  rounds: number;
  /** The trials whose card ran on at the thaw from the same point, and those whose strike came on the tick that point says. */
  ranOn: number;
  struck: number;
  /** The trials at whose thaw another guard's card ran: two at once; the ticks of it; the steps of them on which a third guard stood ready. */
  two: number;
  twoTicks: number;
  thirdReady: number;
  /** Of the whole ride: the stretches of two cards or more running, those begun at a thaw, the cards begun beside one that ran and beside two. */
  stretches: number;
  atThaw: number;
  beside: number;
  besideTwo: number;
}

/** A ride of the still knight in which the test stands a guard still in the first step of its tell, one guard at a time. */
function iceOf(land: number, seed: number, how: (typeof ICES)[number]['how']): Iced {
  const where = fightOf('Warlord', false, land);
  const row = data.level(where.level);
  const who = where.fight;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const cap = ticksOf(row.lengthS) / 2;
  // The length of the ice: the Phial's, a setting of the data.
  const iceS = data.number('phial_freeze_s');
  const got: Iced = { trials: 0, fell: 0, passed: 0, withBegun: 0, begunIn: 0, soonest: null, rounds: 0, ranOn: 0, struck: 0, two: 0, twoTicks: 0, thirdReady: 0, stretches: 0, atThaw: 0, beside: 0, besideTwo: 0 };
  let trial: { id: number; froze: number; thaw: number; left: number; begun: number; ran: boolean; struck: boolean; two: boolean } | null = null;
  let round: number[] = [];
  let roundOf = '';
  let stoodBefore = new Set<number>();
  let inStretch = false;
  let ranBefore = 0;
  let fought = 0;
  for (let steps = 0; state.run.end === null && fought < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    const inputs = state.run.overlay === null ? [] : rider.inputs(state);
    const standing = new Set<number>(state.enemies.filter((e) => tick + 1 < e.stunUntil).map((e) => e.id));
    // The guards that live before the step: one that falls in it (the weapons fire after the boss has
    // written) was read by the role and is not there to be read after.
    const fightBefore = fightIn(state, who);
    const before = fightBefore === null ? [] : guardsOf(state, fightBefore).map((e) => e.id);
    // Two cards ran on the last tick: who would begin one at this step, were the turn's hold off (the twin).
    const third = ranBefore > 1 && state.run.overlay === null ? readyOf(state, who, inputs) : [];
    const events = sim.step(inputs).events;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) break;
    const fight = fightIn(state, who);
    if (fight === null || state.clock.tick === tick) continue;
    const now = state.clock.tick;
    fought += 1;
    const own = warlordOwn(fight);
    const guards = guardsOf(state, fight);
    const under = guards.filter((e) => attacks(e) && !standing.has(e.id));
    // The whole ride: a stretch of two begins at a thaw; a card begins beside none that runs.
    if (under.length > 1) {
      if (!inStretch) {
        got.stretches += 1;
        if (under.some((e) => stoodBefore.has(e.id))) got.atThaw += 1;
      }
      inStretch = true;
    } else {
      inStretch = false;
    }
    for (const e of under) {
      if (!began(e, now)) continue;
      if (under.length > 1) got.beside += 1;
      if (under.length > 2) got.besideTwo += 1;
    }
    if (ranBefore > 1 && under.length > 1 && third.length > 0) got.thirdReady += 1;
    stoodBefore = standing;
    ranBefore = under.length;

    if (trial === null) {
      // A trial begins: a guard's card began on this tick, two other guards or more live, none stands
      // still, and no hold of a tell or of a beat's walk stands at the steps to come.
      const g = guards.find((e) => began(e, now));
      if (g === undefined || guards.length < 3 || guards.some((e) => now < e.stunUntil) || own.guardsHeldUntil > now + 1) continue;
      const left = g.act!.until - now;
      if (how === 'freeze') sim.modules.weapons.freeze!(state, sim.ctx, g.id, iceS, data.number('phial_hard_body_slow'), data.number('phial_hard_body_slow_s'), 'phial');
      else g.stunUntil = Math.max(g.stunUntil, now + ticksOf(iceS));
      // It stands still for more than a step.
      expect(g.stunUntil).toBeGreaterThan(now + 2);
      trial = { id: g.id, froze: now, thaw: g.stunUntil, left, begun: 0, ran: false, struck: false, two: false };
      got.trials += 1;
      round = [];
      continue;
    }
    const t = trial;
    const g = guards.find((e) => e.id === t.id);
    if (g === undefined) {
      got.fell += 1;
      trial = null;
      continue;
    }
    if (now < t.thaw) {
      // It stands still: its card is not broken off and its clock stands (LR80).
      expect(g.act?.state, `tick ${now}`).toBe('tell');
      expect(g.act!.until - now, `tick ${now}`).toBe(t.left);
      const others = guards.filter((e) => e.id !== t.id);
      const begun = others.filter((e) => began(e, now));
      if (begun.length > 0) {
        if (t.begun === 0) {
          got.withBegun += 1;
          if (got.soonest === null || now - t.froze < got.soonest) got.soonest = now - t.froze;
        }
        t.begun += begun.length;
        got.begunIn += begun.length;
      }
      // The turn, where no other card is under way, no guard fell on this tick and no hold of the bag's
      // holds them all at the next step: of the others that step then and that no pause or grace holds,
      // one is free; the still guard is not.
      const next = now + 1;
      const may = others.filter((e) => !(next < e.stunUntil) && !own.paused.some((p) => p.id === e.id && p.until > next) && !own.graced.some((p) => p.id === e.id && p.until > next));
      const fellNow = before.some((id) => !guards.some((e) => e.id === id));
      if (!fellNow && !others.some(attacks) && own.guardsHeldUntil <= next && next < t.thaw && may.length > 0) {
        const free = others.filter((e) => freeAt(e, now));
        expect(free.map((e) => e.id), `tick ${now}`).toHaveLength(1);
        expect(freeAt(g, now), `tick ${now}`).toBe(false);
        if (now === t.froze + 1) got.passed += 1;
        // A round: as many such steps on end as guards may take the turn, each free once.
        const of = may.map((e) => e.id).join(',');
        if (of !== roundOf) round = [];
        roundOf = of;
        round.push(free[0]!.id);
        if (round.length === may.length) {
          expect(new Set(round).size, `tick ${now}: the turns ${round.join(', ')} of the guards ${of}`).toBe(may.length);
          got.rounds += 1;
          round = [];
        }
      } else {
        round = [];
      }
      continue;
    }
    // The thaw and after: the card runs on from the same point, a step on.
    if (!t.ran) {
      expect(now).toBe(t.thaw);
      expect(g.act?.state, `tick ${now}`).toBe('tell');
      expect(g.act!.until - now, `tick ${now}`).toBe(t.left - 1);
      t.ran = true;
      got.ranOn += 1;
      if (under.length > 1) {
        t.two = true;
        got.two += 1;
      }
    }
    if (under.length > 1) got.twoTicks += 1;
    if (!t.struck && g.act?.state === 'strike') {
      // The strike on the tick the point says: the steps of the tell that were left at the freeze, from the thaw.
      expect(g.act.since).toBe(t.thaw + t.left - 1);
      t.struck = true;
      got.struck += 1;
    }
    if (!attacks(g)) trial = null;
  }
  return got;
}

describe('a guard that stands still in its card, in a ridden game: the turn passes it by and its card runs on at the thaw (ENEMIES-bosses.md l.485; BALANCE-build.md l.94, LR80)', () => {
  for (const land of LANDS) {
    for (const ice of ICES) {
      it(`land ${land}, the plain form, seed ${BED_SEEDS[0]}, the knight who stands still, ${ice.name} on a guard in the first step of its tell: at the next step the turn has passed on to another guard, and another guard begins a card in the freeze; the still card is not broken off and its clock stands; at the thaw it runs on from the same point and strikes when that point says; two cards run at once only from a thaw, and no card begins beside one that runs or beside two`, () => {
        const got = iceOf(land, BED_SEEDS[0], ice.how);
        console.log(`A GUARD THAT STANDS STILL IN ITS CARD, land ${land}, ${ice.how}: ${got.trials} trials, ${got.fell} whose guard fell; the turn passed on at the next step in ${got.passed}; another guard began a card in the freeze of ${got.withBegun} (${got.begunIn} cards, the soonest ${got.soonest} steps after the freeze); ${got.rounds} rounds of the turn read; the card ran on at the thaw from the same point in ${got.ranOn} and struck on its tick in ${got.struck}; two ran at once from the thaw of ${got.two}, on ${got.twoTicks} ticks, a third guard stood ready on ${got.thirdReady} of those steps; the whole ride: ${got.stretches} stretches of two or more, ${got.atThaw} from a thaw, ${got.beside} cards begun beside one that ran, ${got.besideTwo} beside two`);
        expect(got.trials).toBeGreaterThan(0);
        // The turn passes on at the next step, and another guard may begin: one did.
        expect(got.passed).toBeGreaterThan(0);
        expect(got.withBegun).toBeGreaterThan(0);
        // The card of the still guard is not broken off: it runs on and strikes.
        expect(got.ranOn).toBeGreaterThan(0);
        expect(got.struck).toBeGreaterThan(0);
        // The overlap is the thaw's alone, and nothing begins beside it.
        expect(got.two).toBeGreaterThan(0);
        expect(got.atThaw).toBe(got.stretches);
        expect(got.beside).toBe(0);
        expect(got.besideTwo).toBe(0);
      }, REAL_RIDE_MS);
    }
  }
});
