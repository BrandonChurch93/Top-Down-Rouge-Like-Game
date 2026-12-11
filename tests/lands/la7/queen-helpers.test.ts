// The Gloaming Queen's helpers, ridden on the real loop (the report, LAND-7 4: "UNKNOWN: that the Queen's
// called helpers pay no experience, no gold and no chest, are two at the most and carry no land rule, ON THE
// REAL LOOP").
//
// THE PLAN (game-plan/ENEMIES-lords.md):
//   l.558, her Helpers line: "Two base Gloam Hounds at most. G4 calls them once. Post-call rest: 1.55 s, one
//     legal Cut-in from the first-born eligible hound. The other paces; neither can hide behind copies. G4
//     calls the base Cut-in only, with no regular land rule. ... Called helpers give no experience, no gold
//     and no chest. Kills of helpers still count for weapons that act on a kill."
//   l.556, her Fight order: "II: G4 once per fight on phase entry".
//   l.41, the lords' shared Helpers line: "Only then can helpers start an attack. Reserve one helper at a
//     time ...; no reservation crosses the next lord tell. ... if none qualify, keep pacing and recheck while
//     time remains. Outside that window helpers never attack, deal contact damage or block the rider's
//     escape. Remove at `lord_helper_lifetime_s` = 9.0 s after emergence or on a reset".
//
// THE HAND OF THE MEASURE, as tests/sim/boss/lords/ride-suite.ts has it: the real loop with every real module
// of the registry; the wave's clock is put one tick before her fight and the fights before it are marked
// done; the knight has not ridden those minutes, so LEVELS levels are given him through the real
// cards.gainXp, each hand answered by an input; his health is filled before every tick (whether he lives is
// not asked). He is moved by his inputs alone: round the Queen, and at the first-born living hound while one
// lives, to the middle of its card's own range.
// TWO RIDES A SEED:
//   - THE ARMED ride, to her death: his weapons kill the hounds. What a killed helper pays is read here.
//   - THE UNARMED ride, to the hounds' leaving: his weapons are taken away on the tick the hounds step out
//     (the hand of tests/sim/boss/lords/union-ride.ts), so that they live their whole life and nothing but
//     their own gait moves them. What they do in and out of the rest is read here.
// THE CONTROL of the pay: the same knight on the same level from its first tick kills a regular Gloam Hound
// of the waves, and that kill leaves its pay on the field. The control of the land rule is the Horse-Thief's
// hounds, which form their copy (tests/lands/la7/fights-ride.test.ts).
//
// NO DIFFERENCE IS LEFT. D2, "The other paces" (the keeper's row O2434), was an expected fail by rule R47
// until the lords builder's cure (agent/land-5 d7090934, src/sim/boss/lords/frame.ts holdHelper) was merged
// under this line by the lead's word (ld7n, 10:00 PM MT, Dec 9, 2026); it is a plain test since.
//
// No number of the game is typed here: each time, count and length is asked of the data by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { isLordFight, lordOwn, lordSection } from '../../../src/sim/boss/lords/index';
import { lordHelpers, lordKit } from '../../../src/sim/boss/lords/numbers';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { bodyDef } from '../../../src/sim/enemies/bodies';
import { COPY } from '../../../src/sim/enemies/glamour';
import { STEER_GRID, buildModules, createSim } from '../../../src/sim/index';
import type { InputBody } from '../../../src/sim/index';
import { AwayRider, BED_SEEDS, data, start } from '../../sim/integration/bed';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choices, no numbers of the game (those of ride-suite.ts): the levels given, how he circles her. */
const LEVELS = 30;
const ORBIT_L = 1;
const ORBIT_STEP = 0.5;
const CAP_ROW = 'computer';
const SAY = process.env['LA7_SAY'] !== undefined;

/** The land's last level, the lord's; her fight in it; her helpers and her kit by the data. */
const LEVEL = levelId({ land: land.number, level: land.levels.length });
const ROW = data.level(LEVEL);
const LORD_AT = ROW.fights.findIndex((f) => f.row.lord === true);
const HELPERS = lordHelpers(data, land.number);
if (HELPERS === null) throw new Error(`the data names no helpers of the lord of land ${land.number}`);
const KIT = lordKit(data, land.number);
/** The regular card a helper of hers plays (l.558 "the base Cut-in"): the first card of its body. */
const CARD = bodyDef(data, HELPERS.body, 'helper').cards[0]!;
/** Where the knight stands to a hound: the middle of its card's own range. */
const STAND_L = (CARD.minL + CARD.rangeL) / 2;
const LIFE = ticksOf(KIT.helperLifeS);
/** The phase her Fight order gives a one-time entry card (l.556 "II: G4 once per fight on phase entry"), counted from one. */
const ENTRY_PHASE = lordSection(data, land.number).entry.findIndex((card) => card !== undefined && card !== null && card !== '') + 1;

/** What a step in which a body was killed left on the field and in the run's counts, each as a difference. */
interface Pay {
  tick: number;
  id: number;
  helper: boolean;
  credit: boolean;
  gems: number;
  coins: number;
  pickups: number;
  chests: number;
  gold: number;
  kills: number;
  /** The events of the step that pay: experience gained, a chest dropped. */
  paid: number;
  /** The gems and the coins on the field after the step that were not on it before, by their ids. */
  laid: number;
  /** The gems and the coins on the field before the step that are not on it after: taken up in it. */
  taken: number;
}
interface Hound {
  id: number;
  body: string;
  form: string;
  tougher: boolean;
  born: number;
  /** The tick it was killed and the tick it was taken off (enemyBeat 'helperRemoved'); -1 where it was not. */
  killed: number;
  removed: number;
  /** The length it moved in its life, and of that the length inside the rests after a call. */
  path: number;
  inRest: number;
}
interface Ride {
  seed: number;
  steps: number;
  /** The ticks of her moment 'helpersCalled', each with the phase it came in. */
  called: { tick: number; phase: number }[];
  /** The rests after a call in which helpers may attack: the first tick and the first tick after. */
  rests: { from: number; to: number }[];
  hounds: Hound[];
  /** The most helpers alive on a tick; the copies of Fae Glamour a helper laid. */
  most: number;
  copies: number;
  pays: Pay[];
  /** The attack beats of helpers and the hits of the knight by a helper. */
  beats: { tick: number; id: number; attack: string; beat: string }[];
  hits: { tick: number; id: number; attack: string }[];
  lordKilled: boolean;
}

const steer = (x: number, y: number): InputBody[] => {
  const d = Math.hypot(x, y);
  // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
  return d > 0 ? [{ type: 'steer', x: Math.round((x / d) * STEER_GRID) + 0, y: Math.round((y / d) * STEER_GRID) + 0 }] : [{ type: 'steer', x: 0, y: 0 }];
};

/** The knight's inputs of a tick of her fight; null where the bed's rider answers (a hand; no fight). */
function inputs(state: State, firstBorn: Enemy | undefined): InputBody[] | null {
  const fight = state.boss;
  const lord = fight === null ? undefined : state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
  if (state.run.overlay !== null || fight === null || lord === undefined || fight.stage !== 'fight') return null;
  const at = state.rider.pos;
  if (firstBorn !== undefined) {
    const away = Math.hypot(firstBorn.pos.x - at.x, firstBorn.pos.y - at.y);
    return away > STAND_L ? steer(firstBorn.pos.x - at.x, firstBorn.pos.y - at.y) : steer(0, 0);
  }
  const a = Math.atan2(at.y - lord.pos.y, at.x - lord.pos.x) + ORBIT_STEP;
  return steer(lord.pos.x + Math.cos(a) * (ORBIT_L + lord.radius) - at.x, lord.pos.y + Math.sin(a) * (ORBIT_L + lord.radius) - at.y);
}

const fieldOf = (state: State): { gems: number; coins: number; pickups: number; chests: number; gold: number; kills: number; ids: Set<string> } => ({
  gems: state.field.gems.length, coins: state.field.coins.length, pickups: state.field.pickups.length, chests: state.field.chests.length,
  gold: state.gold.collected, kills: state.stats.kills,
  // Each gem and each coin by its own id (a gem and a coin may bear the same number, so the kind is said).
  ids: new Set([...state.field.gems.map((g) => `gem ${g.id}`), ...state.field.coins.map((c) => `coin ${c.id}`)]),
});

const payOf = (state: State, before: ReturnType<typeof fieldOf>, events: readonly SimEvent[], e: Extract<SimEvent, { type: 'enemyKilled' }>): Pay => {
  const now = fieldOf(state);
  return {
    tick: state.clock.tick, id: e.id, helper: e.helper === true, credit: e.credit,
    gems: now.gems - before.gems, coins: now.coins - before.coins, pickups: now.pickups - before.pickups, chests: now.chests - before.chests,
    gold: now.gold - before.gold, kills: now.kills - before.kills,
    paid: events.filter((x) => x.type === 'xpGained' || x.type === 'chestDropped').length,
    laid: [...now.ids].filter((id) => !before.ids.has(id)).length,
    taken: [...before.ids].filter((id) => !now.ids.has(id)).length,
  };
};

/** The knight of every ride of this file: the first ride's start on the lord's level, LEVELS levels given. */
function knight(seed: number): ReturnType<typeof createSim> {
  const sim = createSim({ ...start, level: LEVEL, firstRun: false }, seed, CAP_ROW, buildModules());
  for (let i = 0; i < LEVELS; i += 1) sim.modules.cards.gainXp(sim.state, sim.ctx, sim.modules.cards.xpForNextLevel(sim.state, sim.ctx), 'test');
  return sim;
}

/** Her fight from her warning: armed to her death, or unarmed from the call to the hounds' leaving. */
function ride(seed: number, armed: boolean): Ride {
  const sim = knight(seed);
  const state = sim.state;
  state.fightsDone = ROW.fights.map((_, i) => i).filter((i) => i < LORD_AT);
  state.clock.wave = ticksOf(ROW.fights[LORD_AT]!.atS) - 1;
  const bed = new AwayRider(seed, 'far');
  const out: Ride = { seed, steps: 0, called: [], rests: [], hounds: [], most: 0, copies: 0, pays: [], beats: [], hits: [], lordKilled: false };
  const byId = new Map<number, Hound>();
  const was = new Map<number, { x: number; y: number }>();
  const copies = new Set<number>();
  let rest: { from: number; to: number } | null = null;
  // The guard of the ride: twice the level's length, as ride-suite.ts has it.
  const cap = 2 * ticksOf(ROW.lengthS);
  while (state.run.end === null && out.steps < cap) {
    state.rider.hp = state.rider.maxHp;
    const living = out.hounds.map((h) => state.enemies.find((e) => e.id === h.id && !e.gone)).filter((e): e is Enemy => e !== undefined);
    if (!armed && out.hounds.length > 0) {
      if (living.length === 0) break;
      // THE TEST'S HAND: nothing of the knight's hits a hound from the tick they stepped out.
      state.build.weapons = [];
    }
    const before = fieldOf(state);
    const events: readonly SimEvent[] = sim.step(inputs(state, living[0]) ?? bed.inputs(state)).events;
    out.steps += 1;
    const tick = state.clock.tick;
    const fight = state.boss;
    const own = fight !== null && isLordFight(fight) ? lordOwn(fight) : null;
    for (const e of events) {
      if (e.type === 'enemySpawned' && e.form === 'helper') {
        const hound: Hound = { id: e.id, body: e.body, form: e.form, tougher: state.enemies.find((x) => x.id === e.id)?.tougher === true, born: tick, killed: -1, removed: -1, path: 0, inRest: 0 };
        out.hounds.push(hound);
        byId.set(e.id, hound);
      }
      if (e.type === 'bossBeat' && e.moment === 'helpersCalled') out.called.push({ tick, phase: own?.phase ?? -1 });
      if (e.type === 'enemyKilled' && byId.has(e.id)) {
        byId.get(e.id)!.killed = tick;
        out.pays.push(payOf(state, before, events, e));
      }
      if (e.type === 'enemyBeat' && e.beat === 'helperRemoved' && byId.has(e.id)) byId.get(e.id)!.removed = tick;
      if (e.type === 'attackBeat' && byId.has(e.id)) out.beats.push({ tick, id: e.id, attack: e.attack, beat: e.beat });
      if (e.type === 'riderHit' && byId.has(e.from)) out.hits.push({ tick, id: e.from, attack: e.attack });
      if (e.type === 'lordKilled') out.lordKilled = true;
    }
    // The rest after a call, by the lords' own of the fight: `window` stands while helpers may attack.
    if (own !== null && own.window && rest === null) {
      rest = { from: tick, to: -1 };
      out.rests.push(rest);
    } else if (rest !== null && (own === null || !own.window)) {
      rest.to = tick;
      rest = null;
    }
    let alive = 0;
    for (const e of state.enemies) {
      const hound = byId.get(e.id);
      if (hound === undefined || e.gone) continue;
      alive += 1;
      const at = was.get(e.id);
      if (at !== undefined) {
        const moved = Math.hypot(e.pos.x - at.x, e.pos.y - at.y);
        hound.path += moved;
        if (rest !== null && tick > rest.from) hound.inRest += moved;
      }
      was.set(e.id, { x: e.pos.x, y: e.pos.y });
    }
    out.most = Math.max(out.most, alive, state.enemies.filter((e) => e.form === 'helper' && !e.gone).length);
    for (const h of state.hazards) if (h.own['hand'] === COPY && byId.has(h.ownerId)) copies.add(h.id);
  }
  out.copies = copies.size;
  if (SAY) console.log(JSON.stringify({ armed, ...out }));
  return out;
}

/** The control of the pay: the level from its first tick, to the first regular of the helper's body the knight kills. */
function regularKill(seed: number): Pay | null {
  const sim = knight(seed);
  const state = sim.state;
  const bed = new AwayRider(seed, 'far');
  const cap = ticksOf(ROW.lengthS);
  for (let steps = 0; state.run.end === null && steps < cap; steps += 1) {
    state.rider.hp = state.rider.maxHp;
    const before = fieldOf(state);
    const events: readonly SimEvent[] = sim.step(bed.inputs(state)).events;
    const kills = events.filter((e): e is Extract<SimEvent, { type: 'enemyKilled' }> => e.type === 'enemyKilled');
    const hound = kills.find((e) => e.body === HELPERS!.body && e.form === 'regular' && e.credit);
    // A step with one kill alone: what it left is that body's.
    if (hound !== undefined && kills.length === 1) {
      const pay = payOf(state, before, events, hound);
      if (SAY) console.log(JSON.stringify({ control: true, seed, ...pay }));
      return pay;
    }
  }
  return null;
}

const SEEDS = BED_SEEDS.map((seed) => ({ seed, name: `seed ${seed}` }));

describe('the Queen\'s hounds on the real loop, the knight armed, her fight ridden to her death (ENEMIES-lords.md l.558, l.556)', () => {
  const rides = new Map<number, Ride>();
  const controls = new Map<number, Pay | null>();
  beforeAll(() => {
    for (const { seed } of SEEDS) {
      rides.set(seed, ride(seed, true));
      controls.set(seed, regularKill(seed));
    }
  });

  for (const { seed, name } of SEEDS) {
    it(`${name}: she calls her hounds once in the fight, on the entry of her second phase`, () => {
      const got = rides.get(seed)!;
      expect(got.lordKilled).toBe(true);
      expect(got.called).toHaveLength(1);
      expect(ENTRY_PHASE).toBeGreaterThan(0);
      expect(got.called[0]!.phase).toBe(ENTRY_PHASE);
    });

    it(`${name}: two base Gloam Hounds at most: the data's cap of them step out, each the land's regular as a helper, none tougher, and never more stand`, () => {
      const got = rides.get(seed)!;
      expect(got.hounds).toHaveLength(HELPERS.cap);
      for (const h of got.hounds) expect({ body: h.body, form: h.form, tougher: h.tougher }, `the helper ${h.id}`).toEqual({ body: HELPERS.body, form: 'helper', tougher: false });
      expect(got.most).toBe(HELPERS.cap);
    });

    it(`${name}: a hound he kills gives no experience, no gold and no chest, and its kill is counted in the run's kills`, () => {
      const got = rides.get(seed)!;
      expect(got.pays.length).toBeGreaterThan(0);
      for (const p of got.pays) {
        expect({ helper: p.helper, credit: p.credit }, `tick ${p.tick}`).toEqual({ helper: true, credit: true });
        // Row O3149, the same count read here (the control below says what was seen): a hound's gem or
        // coin could hide behind one the knight takes up in the same step, and such a step would read gems
        // -1 though the hound paid nothing. So what its step laid is read by the ids (`laid`), on every
        // kill, and the two counts are asked as before wherever nothing was taken up in the step (the core
        // math builder's word of Dec 11, 2026, 10:02 AM MT). The rest of the clause stands as it was: a step
        // in which the knight takes up a gem still reads that gem's experience as paid.
        expect(p.laid, `tick ${p.tick}: the gems and coins the kill's step laid on the field`).toBe(0);
        if (p.taken === 0) expect({ gems: p.gems, coins: p.coins }, `tick ${p.tick}`).toEqual({ gems: 0, coins: 0 });
        expect({ pickups: p.pickups, chests: p.chests, gold: p.gold, paid: p.paid }, `tick ${p.tick}`).toEqual({ pickups: 0, chests: 0, gold: 0, paid: 0 });
        expect(p.kills, `tick ${p.tick}`).toBe(1);
      }
    });

    it(`${name}, the control: a regular Gloam Hound of the level's waves killed by the same knight leaves its pay on the field`, () => {
      const pay = controls.get(seed)!;
      expect(pay).not.toBeNull();
      expect(pay.helper).toBe(false);
      // THE VIEW'S ROW 0.83 (row O3149): `gems` and `coins` are the field's counts after the step less
      // those before it, and a step in which the knight takes up an older gem takes one from what the kill
      // adds. Seen with the view at 0.83 on seed 20261202, tick 3786: the kill laid the gem 241 and the
      // knight took up the gem 240 in the same step, so the counts' difference was nought though the pay lay
      // on the field. What the kill left is therefore read by the ids (`laid`), which no pickup of the step
      // can hide, on every ride; the counts are asked as before wherever nothing was taken up in the step.
      expect(pay.laid, 'the gems and coins the kill\'s step laid on the field').toBeGreaterThan(0);
      if (pay.taken === 0) expect(pay.gems + pay.coins).toBeGreaterThan(0);
      expect(pay.kills).toBe(1);
    });

    it(`${name}: no regular land rule: no hound of hers lays a copy of Fae Glamour`, () => {
      expect(rides.get(seed)!.copies).toBe(0);
    });
  }
});

describe('the Queen\'s hounds on the real loop, nothing of the knight\'s hitting them: their whole life (ENEMIES-lords.md l.558, l.41)', () => {
  const rides = new Map<number, Ride>();
  beforeAll(() => {
    for (const { seed } of SEEDS) rides.set(seed, ride(seed, false));
  });

  for (const { seed, name } of SEEDS) {
    it(`${name}: one rest after the call; only the first-born attacks, by its regular card, told once and inside the rest`, () => {
      const got = rides.get(seed)!;
      expect(got.rests).toHaveLength(1);
      const rest = got.rests[0]!;
      // "Post-call rest" (l.558), by the data's own number of it.
      expect(rest.to - rest.from).toBe(ticksOf(HELPERS.postCallRestS));
      const tells = got.beats.filter((b) => b.beat === 'tell');
      expect(tells).toHaveLength(1);
      for (const b of got.beats) {
        expect({ id: b.id, attack: b.attack }, `tick ${b.tick}`).toEqual({ id: got.hounds[0]!.id, attack: CARD.name });
        // "no reservation crosses the next lord tell" (l.41): nothing of it is said from the rest's end on.
        expect(b.tick, `the ${b.beat} of tick ${b.tick}`).toBeGreaterThanOrEqual(rest.from);
        expect(b.tick, `the ${b.beat} of tick ${b.tick}`).toBeLessThan(rest.to);
      }
    });

    // LOOSENED (LAND-7 23, Dec 9, 2026) to the plan's word: l.41 forbids a helper's touch "Outside that
    // window"; inside it a let-go helper's touch is the plan's (the lead's reading, ld7m, 9:27 PM MT). Before,
    // this test held that no touch of a hound hurts at all, which is more than the plan says: with the lords
    // builder's head 7ced841a merged under (not committed) the first-born's touch hurt him at tick 10829 of
    // seed 20261202, inside the rest (10740 to 10833), and the test failed on it.
    // PICK (l.41 is silent on the touch inside the window): the touch of the helper let go may hurt there;
    // the keeper holds the question for a play review.
    it(`${name}: a hound hurts him inside the rest alone, and only the first-born, let go: by that card or by its touch, by no other card`, () => {
      const got = rides.get(seed)!;
      const rest = got.rests[0]!;
      for (const h of got.hits) {
        expect(h.id, `tick ${h.tick}: the hound that hurt him`).toBe(got.hounds[0]!.id);
        // A hit that is not the card's is of no card told in the ride: the body's touch.
        if (h.attack !== CARD.name) expect(got.beats.map((x) => x.attack), `tick ${h.tick}: a hit by ${h.attack}`).not.toContain(h.attack);
        expect(h.tick, `tick ${h.tick}`).toBeGreaterThanOrEqual(rest.from);
        expect(h.tick, `tick ${h.tick}`).toBeLessThan(rest.to);
      }
    });

    it(`${name}: each hound is taken off lord_helper_lifetime_s after it stepped out, which is no kill and pays nothing`, () => {
      const got = rides.get(seed)!;
      expect(got.hounds).toHaveLength(HELPERS.cap);
      for (const h of got.hounds) expect({ killed: h.killed, removedAfter: h.removed - h.born }, `the helper ${h.id}`).toEqual({ killed: -1, removedAfter: LIFE });
      expect(got.pays).toHaveLength(0);
    });

    it(`${name}: the first-born, let go, moves inside the rest`, () => {
      expect(rides.get(seed)!.hounds[0]!.inRest).toBeGreaterThan(0);
    });
  }

  // D2, CURED (game-plan/ENEMIES-lords.md l.558, l.41). It was an expected fail by RULE R47 (the lead,
  // 3:41 PM MT, Dec 9, 2026): the hound that is not let go stood on its entry place from its first tick to
  // its removal, on each seed, held by Enemy.stunUntil. The lords builder's cure (agent/land-5 d7090934,
  // src/sim/boss/lords/frame.ts, holdHelper) holds it by the contract's Enemy.holdAttackUntil, which leaves
  // it its gait. Under RULE R53 and the lead's word (ld7n) the cure is merged under this line and the mark
  // and its row of tests/tools/skips.list.ts are out in this sha, by the Land 7 team.
  it('D2, cured (game-plan/ENEMIES-lords.md l.558, l.41; the lords\' frame): the other hound paces', () => {
    for (const { seed, name } of SEEDS) expect(rides.get(seed)!.hounds[1]!.path, name).toBeGreaterThan(0);
  });
});
