// The two signatures of Land 7's bosses that no ride of the land had met, ridden on the real loop
// (the report, LAND-7 3: "NOT met in any ride: the Boggart's tantrum, the Courtier caught, the Herald's
// topple. The test rider does not answer them"). The Herald's is ridden already by its own file,
// tests/sim/boss/warlord-la7-ride.test.ts, and is not ridden twice. Here are the other two.
//
// THE BOGGART, Standing Stone (game-plan/boss-cards/LA7-gloaming-glade.md l.53 to l.55): "the band passes on
//   both sides of the stone and the strip behind it stays safe. If the knight is inside the strip when the
//   band passes the stone, the Boggart sees its quake break round its own club and flies into a tantrum ...
//   for `boggart.tantrum_open_s` = 1.5 s, open (`open_bonus_boss`). Then it goes to haul out the stone, which
//   is its normal opening."
// THE COURTIER, Follow Her Through (l.82 to l.84): "If the knight rides into the near arch's mouth (within
//   0.5 L of its centre) while it stands, he comes out of the far arch 0.25 s later, 1.0 L behind her. She is
//   caught: ... she stands open for `courtier.caught_open_s` = 2.0 s (`open_bonus_boss`). Nothing can hurt
//   the knight for `courtier.arch_arrival_grace_s` = 0.4 s after he comes out."
//
// THE HAND OF THE MEASURE, as tests/sim/boss/warlord-la7-ride.test.ts has it: the real loop with every real
// module of the registry; no role and no signature is handed in by the test. The knight starts as a first
// ride starts, the wave's clock is put one tick before the fight and the fights before it are marked done,
// and his health is filled before every tick (whether he lives there is not asked). He is moved by his inputs
// alone: on the ticks on which the card's answer can be given he rides to the place the card names (the strip
// behind the stone; the near arch's mouth); on the others he rides to where the boss sets the answer up (at
// the Boggart, whose Smash plants a stone only on a knight in its reach; behind the stone that stands; at the
// Courtier, who Falls Back only from a knight near her). Where a file names no place he is the bed's kiter.
// The level is the land's first whose fight is that role's, in each form.
//
// THE OTHER RIDER of each signature is the control: he rides the same way to the answer's door and does not
// go in (out of the strip by its side as it is shown; to the far arch, never into the near one's mouth). His
// ride must hold the same strips and arches and no tantrum and no catch: so it is the answer that earns it.
//
// No number of the game is typed here: each time and length is asked of the data by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { STANDING_STONE_KEY, standingStoneOwn } from '../../../src/sim/boss/breaker-la7';
import { FOLLOW_KEY, followOwn } from '../../../src/sim/boss/marksman-la7';
import { firstHit, levelId, solidsOf, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { STEER_GRID, buildModules, createSim } from '../../../src/sim/index';
import type { InputBody } from '../../../src/sim/index';
import { BED_SEEDS, BODY_L, EveryTickRider, clearSteer, data, start } from '../../sim/integration/bed';
import type { BedRider } from '../../sim/integration/bed';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const BREAKER = 'Breaker';
const MARKSMAN = 'Marksman';
/** The moments of the plan's sound list (game-plan/sound/cues.tsv): ids, no measures. The tantrum; her gasp. */
const TANTRUM = 'B285';
const GASP = 'B295';
/** A length under which two places are one to this file's reading: a slack of the test, no number of the game. */
const HAIR = 1e-6;
/** The signatures a ride is ridden to: a count of the test, no number of the game. */
const TIMES = 2;
/** The window of the bed's rides (tests/sim/boss/warlord-la7-ride.test.ts): the cap row's name. */
const CAP_ROW = 'computer';
const SAY = process.env['LA7_SAY'] !== undefined;

const far = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

/** The land's first level whose fight is a role's, in its plain or its stronger form: the level and the fight's place. */
function fightOf(role: string, strong: boolean): { level: LevelId; fight: number } {
  for (const row of land.levels) {
    const at = row.fights.findIndex((f) => f.role === role && f.strongerForm === strong);
    if (at >= 0) return { level: levelId({ land: land.number, level: row.level }), fight: at };
  }
  throw new Error(`Land ${land.number} holds no fight of the ${role}${strong ? ', stronger form' : ''}`);
}

/**
 * A rider who gives the card's answer: where `aim` names a place he rides to it, round a solid in his way
 * (the bed's clearSteer), and stands on it; where it names none he is the bed's kiter.
 */
class Answering implements BedRider {
  constructor(private readonly bed: BedRider, private readonly aim: (state: State, fight: BossFight, body: Enemy) => Vec | null) {}

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    if (state.run.overlay !== null || fight === null || fight.stage !== 'fight') return this.bed.inputs(state);
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) return this.bed.inputs(state);
    const to = this.aim(state, fight, body);
    if (to === null) return this.bed.inputs(state);
    const at = state.rider.pos;
    const d = far(to, at);
    // On the place, to within a stride's rounding: he stands.
    if (d <= BODY_L / STEER_GRID) return [{ type: 'steer', x: 0, y: 0 }];
    // Straight at the place where nothing solid stands between; round a solid in his way by the bed's reckoning.
    // (The bed's clearSteer looks a whole look ahead, past a place that lies nearer than that: asked of a free
    // way to a place by a ring's wall it would turn him from the wall and from the place.)
    const straight: readonly [number, number] = [(to.x - at.x) / d, (to.y - at.y) / d];
    const blocked = firstHit(solidsOf(state), at.x, at.y, to.x, to.y, BODY_L) !== null;
    const way = (blocked ? clearSteer(state, straight[0], straight[1]) : null) ?? straight;
    // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
    return [{ type: 'steer', x: Math.round(way[0] * STEER_GRID) + 0, y: Math.round(way[1] * STEER_GRID) + 0 }];
  }
}

/** One signature earned, as the ride saw it. */
interface Earned {
  /** The world tick of its moment. */
  tick: number;
  /** The world ticks the fight stood open running from it, counted to the first tick it stood open no more. */
  openTicks: number;
  /** The file's own words of it. */
  words: Record<string, number | boolean>;
}
interface Ride {
  level: LevelId;
  /** The world ticks fought. */
  fought: number;
  earned: Earned[];
  /** Counts of the ride, by name. */
  counts: Record<string, number>;
}

/**
 * A ridden fight, to TIMES signatures or a level's length of fight at the most. `key`: the key of fight.own the
 * signature keeps its state under; `moment`: the moment it says when earned; `each`: asked after every step in
 * the fight with the step's events, to gather the file's own words into the ride; `enough`: the other rider's
 * end, asked after `each` (a ride that earns nothing has no TIMES to end on).
 */
function ride(role: string, strong: boolean, seed: number, key: string, moment: string, aim: (state: State, fight: BossFight, body: Enemy) => Vec | null, each: (state: State, fight: BossFight, body: Enemy, out: Ride, said: boolean) => Record<string, number | boolean>, enough?: (out: Ride) => boolean): Ride {
  const where = fightOf(role, strong);
  const row = data.level(where.level);
  const who = where.fight;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, CAP_ROW, buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const rider = new Answering(new EveryTickRider(seed), (s, f, b) => (f.fight === who && f.own[key] !== undefined ? aim(s, f, b) : null));
  const out: Ride = { level: where.level, fought: 0, earned: [], counts: {} };
  // The guard of the ride: as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS);
  /** The signature whose open stand is still being counted. */
  let counting: Earned | null = null;
  for (let steps = 0; state.run.end === null && out.fought < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    const events: readonly SimEvent[] = sim.step(rider.inputs(state)).events;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) break;
    const fight = state.boss;
    if (fight === null || fight.fight !== who || fight.stage !== 'fight' || fight.own[key] === undefined) continue;
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) continue;
    const ticked = state.clock.tick !== tick;
    if (ticked) out.fought += 1;
    const said = events.some((e) => e.type === 'bossBeat' && e.id === body.id && e.moment === moment);
    const words = each(state, fight, body, out, said);
    if (enough?.(out) === true) break;
    if (counting !== null && ticked) {
      if (fight.open) counting.openTicks += 1;
      else {
        counting = null;
        if (out.earned.length >= TIMES) break;
      }
    }
    if (said) {
      counting = { tick: state.clock.tick, openTicks: fight.open ? 1 : 0, words };
      out.earned.push(counting);
    }
  }
  if (SAY) console.log(JSON.stringify({ role, strong, seed, ...out }));
  return out;
}

/** The rides of each signature: each form, on each seed of the bed. */
const FORMS = [false, true].flatMap((strong) => BED_SEEDS.map((seed) => ({ strong, seed, name: `${strong ? 'the stronger form' : 'the plain form'}, seed ${seed}` })));

describe('Standing Stone on the real loop: the knight in the strip behind the stone earns the tantrum (l.54, l.55)', () => {
  /**
   * Where the knight rides: while the strip is shown, to the place of its middle line nearest him where his
   * body stands clear of the stone and inside the wall (the place the signature itself asks that he can reach,
   * src/sim/boss/breaker-la7.ts, the PICK of l.53); while the stone stands and no strip is shown yet, to the
   * far side of the stone from the Boggart, a body's width clear of it, where the strip will lie; while no
   * stone stands, at the Boggart.
   */
  const aim = (state: State, fight: BossFight, body: Enemy): Vec | null => {
    const own = standingStoneOwn(fight);
    const lee = own.lee;
    if (lee !== null) {
      const ux = Math.cos(lee.dir);
      const uy = Math.sin(lee.dir);
      const along = Math.max(lee.fromL + BODY_L, Math.min(lee.toL - BODY_L, (state.rider.pos.x - lee.x) * ux + (state.rider.pos.y - lee.y) * uy));
      return { x: lee.x + ux * along, y: lee.y + uy * along };
    }
    // No stone stands: he rides at the Boggart, so that its Smash finds him in reach and plants one (l.48).
    if (own.solid === undefined) return body.pos;
    const stone = solidsOf(state).find((s) => s.class === 'barrier' && s.id === own.solid);
    if (stone === undefined) return body.pos;
    const d = far(stone.shape, body.pos);
    if (d <= 0) return body.pos;
    const reach = stone.shape.r + BODY_L + BODY_L;
    return { x: stone.shape.x + ((stone.shape.x - body.pos.x) / d) * reach, y: stone.shape.y + ((stone.shape.y - body.pos.y) / d) * reach };
  };
  /** Counted: the Quakes whose strip was shown; those whose band passed the stone with him inside it. */
  let shown = false;
  let passed = false;
  const each = (_state: State, fight: BossFight, _body: Enemy, out: Ride): Record<string, number | boolean> => {
    const own = standingStoneOwn(fight);
    if (own.lee !== null && !shown) out.counts['strips'] = (out.counts['strips'] ?? 0) + 1;
    if (own.passed && !passed) out.counts['bands'] = (out.counts['bands'] ?? 0) + 1;
    if (own.passed && !passed && own.tantrum) out.counts['inside'] = (out.counts['inside'] ?? 0) + 1;
    shown = own.lee !== null;
    passed = own.passed;
    return {};
  };
  const rides = new Map<string, Ride>();
  /**
   * The other rider, the control: he rides as the first does until the strip is shown (a rider who never comes
   * behind the stone is shown no strip: l.53, "the knight can reach it by a clear path"), then out of it by its
   * side, a body's width clear of its edge, on the side of the ring's middle.
   */
  const others = new Map<string, Ride>();
  const beside = (state: State, fight: BossFight, body: Enemy): Vec | null => {
    const lee = standingStoneOwn(fight).lee;
    if (lee === null) return aim(state, fight, body);
    const ux = Math.cos(lee.dir);
    const uy = Math.sin(lee.dir);
    const along = (state.rider.pos.x - lee.x) * ux + (state.rider.pos.y - lee.y) * uy;
    const out = lee.halfL + BODY_L + BODY_L;
    const sides = [-1, 1].map((side) => ({ x: lee.x + ux * along - uy * out * side, y: lee.y + uy * along + ux * out * side }));
    const mid = fight.ring ?? body.pos;
    return far(sides[0]!, mid) <= far(sides[1]!, mid) ? sides[0]! : sides[1]!;
  };
  beforeAll(() => {
    for (const { strong, seed, name } of FORMS) {
      shown = false;
      passed = false;
      rides.set(name, ride(BREAKER, strong, seed, STANDING_STONE_KEY, TANTRUM, aim, each));
      shown = false;
      passed = false;
      // To the strip after the TIMES he left: by then TIMES bands have passed their stones.
      others.set(name, ride(BREAKER, strong, seed, STANDING_STONE_KEY, TANTRUM, beside, each, (out) => (out.counts['strips'] ?? 0) > TIMES));
    }
  });

  for (const { name } of FORMS) {
    it(`${name}: a strip was shown, he stood in it as the band passed the stone, and the Boggart flew into its tantrum`, () => {
      const got = rides.get(name)!;
      expect(got.counts['strips'] ?? 0).toBeGreaterThan(0);
      expect(got.earned).toHaveLength(TIMES);
      // No tantrum without him inside the strip as the band passed.
      expect(got.earned.length).toBeLessThanOrEqual(got.counts['inside'] ?? 0);
    });

    it(`${name}: it stands open from the tantrum's first tick for the card's time or longer`, () => {
      const got = rides.get(name)!;
      for (const e of got.earned) expect(e.openTicks, `tick ${e.tick}`).toBeGreaterThanOrEqual(ticksOf(data.number('boggart.tantrum_open_s')));
    });
  }

  for (const { name } of FORMS) {
    it(`${name}, the other rider: strips were shown him, he stood in none as its band passed the stone, and there was no tantrum`, () => {
      const got = others.get(name)!;
      expect(got.counts['strips'] ?? 0).toBeGreaterThan(TIMES);
      expect(got.counts['bands'] ?? 0).toBeGreaterThanOrEqual(TIMES);
      expect(got.counts['inside'] ?? 0).toBe(0);
      expect(got.earned).toHaveLength(0);
    });
  }

  for (const { name } of FORMS.filter((f) => !f.strong)) {
    it(`${name}: the normal opening follows the tantrum at once, so it stands open for both`, () => {
      for (const e of rides.get(name)!.earned) expect(e.openTicks, `tick ${e.tick}`).toBeGreaterThanOrEqual(ticksOf(data.number('boggart.tantrum_open_s')) + ticksOf(data.number('boss_opening_s')));
    });
  }
});

describe('Follow Her Through on the real loop: the knight in the near arch\'s mouth comes out behind her and she is caught (l.83)', () => {
  /**
   * Where the knight rides: while the arches grow or stand, to the near arch's middle (where she stood); at
   * every other time at her, so that she falls back from him (the kit's Fall Back, M3, is asked of a knight
   * who stands near her) and the arches form.
   */
  const aim = (_state: State, fight: BossFight, body: Enemy): Vec | null => {
    const own = followOwn(fight);
    return own.arch === 'grows' || own.arch === 'stands' ? { x: own.x0, y: own.y0 } : body.pos;
  };
  /** The tick he was taken into the arch, and where he then stood; -1 while he is not in it. */
  let entered = -1;
  const each = (state: State, fight: BossFight, body: Enemy, out: Ride, said: boolean): Record<string, number | boolean> => {
    const own = followOwn(fight);
    out.counts['formed'] = own.formed;
    out.counts['plain'] = own.plain;
    out.counts['followed'] = own.followed;
    out.counts['refused'] = own.refused;
    out.counts['unused'] = own.unused;
    out.counts['aside'] = own.aside;
    if (own.arch === 'passes' && entered < 0) entered = state.clock.tick;
    if (!said) return {};
    const words = {
      // From the tick he was taken in to the tick he came out.
      passTicks: state.clock.tick - entered,
      // How far he stands from the place his exit was asked for, and from her.
      fromExitL: far(state.rider.pos, { x: own.tx, y: own.ty }),
      behindHerL: far(state.rider.pos, body.pos),
      // The ticks no hit can land on him from here (the rider's own clock of safety).
      safeTicks: state.rider.safetyUntil - state.clock.tick,
    };
    entered = -1;
    return words;
  };
  const rides = new Map<string, Ride>();
  /** The other rider, the control: he rides at her as well, and to the FAR arch while the arches grow or stand, never into the near one's mouth. */
  const others = new Map<string, Ride>();
  const past = (_state: State, fight: BossFight, body: Enemy): Vec | null => {
    const own = followOwn(fight);
    return own.arch === 'grows' || own.arch === 'stands' ? { x: own.x1, y: own.y1 } : body.pos;
  };
  beforeAll(() => {
    for (const { strong, seed, name } of FORMS) {
      entered = -1;
      rides.set(name, ride(MARKSMAN, strong, seed, FOLLOW_KEY, GASP, aim, each));
      entered = -1;
      others.set(name, ride(MARKSMAN, strong, seed, FOLLOW_KEY, GASP, past, each, (out) => (out.counts['unused'] ?? 0) > TIMES));
    }
  });

  for (const { name } of FORMS) {
    it(`${name}, the other rider: the arches formed and wilted unused, and she was never caught`, () => {
      const got = others.get(name)!;
      expect(got.counts['unused'] ?? 0).toBeGreaterThan(TIMES);
      expect(got.counts['followed']).toBe(0);
      expect(got.earned).toHaveLength(0);
    });
  }

  for (const { name } of FORMS) {
    it(`${name}: the arches formed, he rode into the near one's mouth and she was caught`, () => {
      const got = rides.get(name)!;
      expect(got.counts['formed'] ?? 0).toBeGreaterThan(0);
      expect(got.earned).toHaveLength(TIMES);
      expect(got.counts['followed']).toBe(got.earned.length);
    });

    it(`${name}: he comes out the card's time after he rode in, on the place asked for him`, () => {
      const got = rides.get(name)!;
      for (const e of got.earned) {
        expect(e.words['passTicks'], `tick ${e.tick}`).toBe(ticksOf(data.number('courtier.arch_pass_s')));
        expect(e.words['fromExitL'], `tick ${e.tick}`).toBeLessThanOrEqual(HAIR);
      }
    });

    it(`${name}: where his exit was not moved aside, he stands the card's length from her as he comes out`, () => {
      const got = rides.get(name)!;
      // `aside` counts the follows whose exit was another place than the point straight behind her (a wall or a solid there).
      if ((got.counts['aside'] ?? 0) > 0) return;
      for (const e of got.earned) expect(Math.abs(Number(e.words['behindHerL']) - data.number('courtier.arch_exit_behind_L')), `tick ${e.tick}`).toBeLessThanOrEqual(HAIR);
    });

    it(`${name}: nothing can hurt him for the card's grace after he comes out`, () => {
      const got = rides.get(name)!;
      for (const e of got.earned) expect(e.words['safeTicks'], `tick ${e.tick}`).toBeGreaterThanOrEqual(ticksOf(data.number('courtier.arch_arrival_grace_s')));
    });

    it(`${name}: she stands open for the card's time or longer`, () => {
      const got = rides.get(name)!;
      for (const e of got.earned) expect(e.openTicks, `tick ${e.tick}`).toBeGreaterThanOrEqual(ticksOf(data.number('courtier.caught_open_s')));
    });
  }
});
