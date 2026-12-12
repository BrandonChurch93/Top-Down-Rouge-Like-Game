// O132, THE SOFT SHOVE OF A LORD'S BODY, IN THE REAL LOOP (the lead's mail of Dec 4, 2026, 3:33 PM MT: "no
// lord's card changes; a lord who steps onto the knight is parted by the frame's soft shove ... a lord walked
// onto a still knight, and a knight ridden into a still lord, are parted within the card's own bounds and
// neither is thrown").
//
// game-plan/ENEMIES-lords.md l.28: "Standing in a lord's neutral silhouette does not hurt; a non-damaging soft
// shove releases overlaps without blocking an escape." kit/addenda/008-a-boss-over-the-knight.md, rule 2:
// "Soft. It stays the plan's `soft shove`: a pace, never a step in one frame"; rule 7: "A lord's body is built
// by the lords file's own lines; where they are silent, read them as here". game-plan/BALANCE-feel.md l.250:
// "Giant, Boss, and Lord bodies are solid-slide (tangent slide at full tangent speed, zero hard pin)"; l.251:
// in the grace after a hit no enemy body slows or turns him.
//
// WHO BUILDS WHAT. The shove that moves the knight is the rider's (src/sim/rider/index.ts, shoveOff: a body
// of the class Lord is solid to him; its pace is the larger of `enemy_sep_push_L_s` and the body's own speed
// toward him). The frame's part of it is three things, and each has its test here: his body SAYS the step it
// took as its speed (body.vel, which that pace reads), his Walk STOPS at the knight's rim, and where a tell
// begins with the knight over his body the way-out check READS the rider's shoveWay. No card of a lord is
// changed and none is needed: each ride here is a lord's whole fight by his own cards, `createSim` with
// `buildModules()`, none a stand-in (union-ride.ts).
//
// THE FOUR RIDES of a land, each ridden once and read by every test:
//  - still, hurt: a knight who never steers, his health set whole before every tick: the lord's own cards
//    hit him and his steps cross him, as the game does it;
//  - still, unhurt: the same knight, whom no mark can hurt (his safety raised before every tick, a test's own
//    lever), so that he is never in the grace of a hit and the shove alone bears his parting;
//  - ridden in, unhurt: a knight steered straight at the lord's middle on every tick, never in a grace;
//  - ridden in, hurt: the same, hit by the cards: in a grace he rides under the body, and stands inside it
//    when the grace ends.
// AND A FIFTH, for his Walk alone: still, unhurt, never in range. MEASURED before it was written: by his own
// cards a lord's Walk never comes to the knight's rim, for a card that asks a range is ready at that range
// from his body's middle, far outside the rim, and his Walk ends there; with the stop of his Walk at the rim
// taken out of the frame by hand, every test of tests/sim/boss/lords/ stayed green (68 files). So the stop
// was kept by no test. The lever, a test's own: for this one ride every card of his says it is not ready (a
// knight he never has in range), so he walks his whole approach at the still knight, slot after slot, and
// comes to the rim. The cards are given back as they were when the ride ends.
// PICK (the lead's "within the card's own bounds" names no measure; ENEMIES-lords.md l.28 and addendum 008,
// rule 2): the bounds are read as the card's place and the card's time. Place: the lord goes where his card
// puts him (the knight's step moves him nowhere) and both stay inside the ring. Time: a still knight his own
// step set him on is clear of him before his next tell begins. To undo: change the tests of those names.
// PICK ("neither is thrown" names no measure; addendum 008, rule 2, "a pace, never a step in one frame"): the
// lord is not moved at all; the knight is given no speed, and no step of his is more than his own stride and
// twice the shove's pace of that tick (the soft pace, or the lord's own step of the tick before where that is
// more: once straight out and once along a wall, by the rider's own words at roundBodies).
//
// No number of the game is typed here: every one is read from the data by its name. The length of a ride,
// the ticks of its gates and the hair EDGE are the tests' own.
import { describe, expect, it, vi } from 'vitest';
import { phasing } from '../../../../src/sim/rider/index';
import { lordOf } from '../../../../src/sim/boss/lords/index';
import { LANDS, data, lordRide } from './union-ride';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000): each rides the real loop. Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The hair of a place's rounding. A test's own number. */
const EDGE = 1e-9;
/** The ticks of a ride from the lord's lock. A test's own number: long enough for every phase's loop. */
const RIDE_TICKS = 9_000;
/** A hit of his whole health, to the next gate, after each so many ticks: every phase is ridden. A test's own number. */
const GATE_EVERY = 2_500;

const riderR = data.number('rider_body_radius_L');
const softStep = data.number('enemy_sep_push_L_s') / data.stepHz;

type Mode = 'still, hurt' | 'still, unhurt' | 'ridden in, unhurt' | 'ridden in, hurt' | 'still, unhurt, never in range';
const MODES: Mode[] = ['still, hurt', 'still, unhurt', 'ridden in, unhurt', 'ridden in, hurt'];
const STILL: Mode[] = ['still, hurt', 'still, unhurt'];
const RIDDEN: Mode[] = ['ridden in, unhurt', 'ridden in, hurt'];

/** One tick of a ride, as the two steps of it left the two bodies. Depths are of the knight's circle under the lord's rim (above 0: over the body). */
interface Tick {
  /** In the grace of a hit as his own step began. */
  grace: boolean;
  /** The depth before his own step, after it, and after the lord's step (the tick's end). */
  dBefore: number;
  dAfter: number;
  dEnd: number;
  /** How far his own step moved him, and his own stride of the tick (his riding speed over the tick's time). */
  kStep: number;
  stride: number;
  /** He has no speed after his step. */
  atRest: boolean;
  /** His own step moved the lord. */
  lordMoved: boolean;
  /** How far the lord's step moved the lord, on this tick and on the one before. */
  lordStep: number;
  lordStepBefore: number;
  /** The lord's speed after his step is that step over the tick's time. */
  saysStep: boolean;
  /** His circle is within a tick's most movement of the ring's wall. */
  atWall: boolean;
  /** Each inside the ring at the tick's end. */
  knightIn: boolean;
  lordIn: boolean;
  /** The lord's step of the frame at the tick's end, and whether a tell began on this tick. */
  step: string;
  card: string;
  tellBegan: boolean;
  /** Where a tell began with the knight over the body: whether the frame's way begins at the place the rider's shoveWay named. */
  way: 'none' | 'no way kept' | 'not from the body' | 'another place' | 'the shove\'s place';
}

interface Ride { ticks: Tick[]; lordId: number; lordR: number; contactOfLord: number }

const rides = new Map<string, Ride>();

/** A lord's fight of a land in the real loop, from his lock, with the knight of `mode`. Ridden once. */
function ride(land: number, mode: Mode): Ride {
  const key = `${land} ${mode}`;
  const had = rides.get(key);
  if (had) return had;
  const r = lordRide(land, 1);
  const m = r.sim.modules;
  const lordId = r.body().id;
  const lordR = r.body().radius;
  const lord = () => r.state.enemies.find((e) => e.id === lordId && !e.gone);
  const depth = (): number => {
    const b = lord()!;
    const p = r.state.rider.pos;
    return riderR + b.radius - Math.hypot(p.x - b.pos.x, p.y - b.pos.y);
  };
  const ticks: Tick[] = [];
  let now: Partial<Tick> | null = null;
  let named: { x: number; y: number } | null = null;
  // Every sim is handed the same module objects: the watch of a ride is taken off at the ride's end, below.
  const riderHad = m.rider.move;
  const bossHad = m.boss.move;
  const riderMove = riderHad.bind(m.rider);
  m.rider.move = (state, ctx) => {
    const b = lord();
    if (!b || state.boss === null) return riderMove(state, ctx);
    const at = { x: b.pos.x, y: b.pos.y };
    const from = { x: state.rider.pos.x, y: state.rider.pos.y };
    now = { grace: phasing(state), dBefore: depth(), stride: state.build.derived.mountSpeed / data.stepHz };
    riderMove(state, ctx);
    now.dAfter = depth();
    now.kStep = Math.hypot(state.rider.pos.x - from.x, state.rider.pos.y - from.y);
    now.atRest = state.rider.vel.x === 0 && state.rider.vel.y === 0;
    now.lordMoved = b.pos.x !== at.x || b.pos.y !== at.y;
  };
  const bossMove = bossHad.bind(m.boss);
  m.boss.move = (state, ctx) => {
    const b = lord();
    if (!b || state.boss === null || now === null) return bossMove(state, ctx);
    const at = { x: b.pos.x, y: b.pos.y };
    const way = m.rider.shoveWay!(state, ctx, b);
    named = way === null ? null : { x: way.at.x, y: way.at.y };
    bossMove(state, ctx);
    now.lordStep = Math.hypot(b.pos.x - at.x, b.pos.y - at.y);
    now.saysStep = Math.abs(b.vel.x - (b.pos.x - at.x) * data.stepHz) <= EDGE && Math.abs(b.vel.y - (b.pos.y - at.y) * data.stepHz) <= EDGE;
  };
  let phase = 1;
  let last = '';
  let lastLordStep = 0;
  // The lever of the fifth ride: no card of his is ready. Given back below.
  const cards = Object.values(lordOf(r.ctx, land).cards);
  const readies = cards.map((card) => card.ready);
  if (mode === 'still, unhurt, never in range') for (const card of cards) card.ready = () => false;
  try {
  for (let t = 0; t < RIDE_TICKS; t++) {
    const b = lord();
    if (!b || r.state.boss === null) break;
    // A test's own lever: no mark hurts him, so no grace of a hit begins.
    if (mode.includes('unhurt')) r.state.rider.safetyUntil = r.state.clock.tick + data.stepHz;
    now = null;
    r.step(mode.startsWith('still') ? 'still' : { x: b.pos.x, y: b.pos.y });
    // A tick an overlay held has no step of either.
    const tick = now as Partial<Tick> | null;
    const said = named as { x: number; y: number } | null;
    const after = lord();
    if (tick === null || tick.lordStep === undefined || !after || r.state.boss === null) continue;
    const own = r.own();
    const ring = r.state.boss.ring!;
    const p = r.state.rider.pos;
    const out = Math.hypot(p.x - ring.x, p.y - ring.y);
    const tellBegan = own.step === 'tell' && last !== 'tell';
    let way: Tick['way'] = 'none';
    if (tellBegan && tick.dAfter! > EDGE) {
      const kept = own.way;
      if (kept === null) way = 'no way kept';
      else if (kept.clear === null) way = 'not from the body';
      else if (said !== null && Math.hypot(kept.clear.at.x - said.x, kept.clear.at.y - said.y) <= EDGE) way = 'the shove\'s place';
      else way = 'another place';
    }
    ticks.push({
      ...(tick as Tick),
      dEnd: riderR + after.radius - Math.hypot(p.x - after.pos.x, p.y - after.pos.y),
      lordStepBefore: lastLordStep,
      atWall: out > ring.r - riderR - tick.stride! - 2 * Math.max(softStep, lastLordStep),
      knightIn: out <= ring.r - riderR + EDGE,
      lordIn: Math.hypot(after.pos.x - ring.x, after.pos.y - ring.y) <= ring.r - after.radius + EDGE,
      step: own.step,
      card: own.card,
      tellBegan,
      way,
    });
    last = own.step;
    lastLordStep = tick.lordStep;
    if (t > 0 && t % GATE_EVERY === 0 && phase < r.phases) {
      r.strike();
      phase += 1;
    }
  }
  } finally {
    cards.forEach((card, i) => { card.ready = readies[i]!; });
    m.rider.move = riderHad;
    m.boss.move = bossHad;
  }
  const contactOfLord = r.events.filter((e) => e.type === 'riderHit' && e.attack === 'contact' && e.from === lordId).length;
  const made: Ride = { ticks, lordId, lordR, contactOfLord };
  rides.set(key, made);
  return made;
}

/** The most ticks the soft pace takes to put him out from the body's very middle. */
const outIn = (made: Ride): number => Math.ceil((riderR + made.lordR) / softStep);

describe('O132, a lord walked onto a still knight', () => {
  for (const land of LANDS) {
    it(`land ${land}: his body says the step it took as its speed, the pace the shove reads`, () => {
      for (const mode of MODES) {
        const t = ride(land, mode).ticks;
        expect(t.length, mode).toBeGreaterThan(GATE_EVERY);
        expect(t.filter((x) => !x.saysStep).length, mode).toBe(0);
      }
    });

    it(`land ${land}: his Walk stops at the still knight's rim: he stands there, lays himself over him on no tick and moves him nowhere`, () => {
      const t = ride(land, 'still, unhurt, never in range').ticks.filter((x) => x.step === 'approach');
      // The case is met: he stood at the rim itself on a tick of his approach, with time of it left to walk.
      expect(t.filter((x) => x.lordStep === 0 && Math.abs(x.dEnd) <= EDGE).length).toBeGreaterThan(0);
      expect(t.filter((x) => x.dEnd > Math.max(0, x.dAfter) + EDGE).length).toBe(0);
      expect(t.filter((x) => x.dBefore <= EDGE && x.kStep > 0).length).toBe(0);
    });

    it(`land ${land}: outside the grace of a hit, on open floor, the still knight's step never leaves him deeper under the body: the overlap shrinks by the soft step, or ends`, () => {
      for (const mode of STILL) {
        const bad = ride(land, mode).ticks.filter((x) => !x.grace && !x.atWall && x.dAfter > Math.max(0, x.dBefore - softStep) + EDGE);
        expect(bad.length, mode).toBe(0);
      }
    });

    it(`land ${land}: no tell of his begins with the still knight under his body: his own step is parted within the card`, () => {
      for (const mode of STILL) {
        const t = ride(land, mode).ticks;
        expect(t.filter((x) => x.tellBegan).length, mode).toBeGreaterThan(0);
        expect(t.filter((x) => x.tellBegan && x.dAfter > EDGE).length, mode).toBe(0);
      }
    });

    it(`land ${land}: his body's touch hurts nothing: no hit of the knight is the lord's own contact`, () => {
      for (const mode of ['still, hurt', 'ridden in, hurt'] as Mode[]) expect(ride(land, mode).contactOfLord, mode).toBe(0);
    });
  }

  it('the rides hold the case: on some land his Walk brought him up to the still knight\'s rim (on the others a card\'s own step had set him there)', () => {
    const walked = LANDS.filter((land) => {
      const t = ride(land, 'still, unhurt, never in range').ticks;
      return t.some((x, i) => x.step === 'approach' && x.lordStep === 0 && Math.abs(x.dEnd) <= EDGE && i > 0 && t[i - 1]!.step === 'approach' && t[i - 1]!.lordStep > 0);
    });
    expect(walked.length).toBeGreaterThan(0);
  });

  it('the rides hold the case: on some land his own step lay him over the still knight, in the grace of a hit and outside it', () => {
    const over = (mode: Mode, grace: boolean): number[] =>
      LANDS.filter((land) => ride(land, mode).ticks.some((x) => x.grace === grace && x.dEnd > EDGE && x.lordStep > 0));
    expect(over('still, hurt', true).length).toBeGreaterThan(0);
    expect(over('still, unhurt', false).length).toBeGreaterThan(0);
    // The unhurt knight is in no grace on any tick.
    expect(LANDS.filter((land) => ride(land, 'still, unhurt').ticks.some((x) => x.grace))).toEqual([]);
  });
});

describe('O132, a knight ridden into a still lord', () => {
  for (const land of LANDS) {
    it(`land ${land}: he reaches the standing lord and is held at the rim: a tick he began clear of the body, in no grace, he ends clear of it`, () => {
      const t = ride(land, 'ridden in, unhurt').ticks;
      // He reached him: ticks on the rim itself, the lord standing.
      expect(t.filter((x) => x.lordStepBefore === 0 && Math.abs(x.dAfter) <= EDGE).length).toBeGreaterThan(0);
      for (const mode of RIDDEN) {
        const bad = ride(land, mode).ticks.filter((x) => !x.grace && x.dBefore <= EDGE && x.dAfter > EDGE);
        expect(bad.length, mode).toBe(0);
      }
    });

    it(`land ${land}: outside the grace of a hit, on open floor, an overlap only shrinks, by the soft step a tick, whatever he steers`, () => {
      for (const mode of RIDDEN) {
        const bad = ride(land, mode).ticks.filter((x) => !x.grace && !x.atWall && x.dAfter > Math.max(0, x.dBefore - softStep) + EDGE);
        expect(bad.length, mode).toBe(0);
      }
    });

    it(`land ${land}: where the grace of a hit ends with him inside the standing lord he is put out at the soft pace, in no more ticks than the way from the body's middle takes`, () => {
      const made = ride(land, 'ridden in, hurt');
      const t = made.ticks;
      // The case is met: a tick in no grace that he began deeper than one soft step under a lord who stood.
      expect(t.filter((x) => !x.grace && x.lordStepBefore === 0 && x.dBefore > softStep).length).toBeGreaterThan(0);
      let run = 0;
      let longest = 0;
      for (const x of t) {
        run = !x.grace && x.lordStepBefore === 0 && x.dAfter > EDGE ? run + 1 : 0;
        longest = Math.max(longest, run);
      }
      expect(longest).toBeGreaterThan(0);
      expect(longest).toBeLessThanOrEqual(outIn(made));
    });

    it(`land ${land}: where a tell begins with him over the body, the frame's way begins at the place the rider's shoveWay names`, () => {
      for (const mode of MODES) {
        const met = ride(land, mode).ticks.filter((x) => x.way !== 'none');
        expect(met.filter((x) => x.way !== 'the shove\'s place' && x.way !== 'no way kept').map((x) => `${x.card}: ${x.way}`), mode).toEqual([]);
      }
    });
  }

  it('the rides hold the case: on some land a tell began with the knight over the body and the frame kept a way from the shove\'s place', () => {
    const met = LANDS.flatMap((land) => MODES.flatMap((mode) => ride(land, mode).ticks.filter((x) => x.way === 'the shove\'s place')));
    expect(met.length).toBeGreaterThan(0);
  });
});

describe('O132, neither is thrown', () => {
  for (const land of LANDS) {
    it(`land ${land}: the lord goes where his card puts him: the knight's step moves him nowhere, and both stay inside the ring`, () => {
      for (const mode of MODES) {
        const t = ride(land, mode).ticks;
        expect(t.filter((x) => x.lordMoved).length, mode).toBe(0);
        expect(t.filter((x) => !x.lordIn).length, mode).toBe(0);
        expect(t.filter((x) => !x.knightIn).length, mode).toBe(0);
      }
    });

    it(`land ${land}: the still knight is given no speed: after every step of his he is at rest`, () => {
      for (const mode of STILL) expect(ride(land, mode).ticks.filter((x) => !x.atRest).length, mode).toBe(0);
    });

    it(`land ${land}: no step of the knight is more than his own stride and twice the shove's pace of the tick; in the grace of a hit, than his own stride`, () => {
      for (const mode of MODES) {
        const own = (x: Tick): number => (mode.startsWith('still') ? 0 : x.stride);
        const bad = ride(land, mode).ticks.filter((x) => x.kStep > own(x) + (x.grace ? 0 : 2 * Math.max(softStep, x.lordStepBefore)) + EDGE);
        expect(bad.length, mode).toBe(0);
      }
    });
  }
});
