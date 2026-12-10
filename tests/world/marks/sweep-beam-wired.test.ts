// THE BEAM OF F1 BOREAL SWEEP ON THE GROUND, IN A RIDE OF THE RULES (the lead's order of Dec 6, 2026, 7:53 AM
// MT, on the marks' finding of 7:24 AM MT: "YOUR FINDING IS A FAULT OF THE GAME ...: today the sweep's strike
// is a missile over bare ground ... THE CURE IS ORDERED, red first: a test that at every step of F1's strike
// the scene draws a ground mark of the rules' breadth and no missile. You write the red and the picture; the
// scene builder wires it"; "WHOSE IS THE STRIKE'S GROUND BEAM: YOURS. A thing on the ground that hurts is a
// danger mark; its breadth is the rules' own hazard and nothing else. The scene builder wires the rules'
// hazard to it; the missile at the beam's middle goes out the step your mark is drawn"; "Request R-SWEEP-3:
// YES").
//
// THE PLAN (game-plan/ENEMIES-lords.md l.387, F1: "Tell: 80-degree Cone to 6.5 L, 1.45 s. A 0.75 L bright
// preview stripe turns from the start edge to the stop edge inside the fan"; l.389: "Strike: 0.75 s, Heavy.
// A 0.75 L wide fixed-length beam sweeps the marked angle at steady pace; only the beam hurts").
//
// THE REQUEST (R-SWEEP-3, the marks' line of 7:24 AM MT): "of F1 Boreal Sweep the rules say the mark's word
// `sweep.beam` and the scene's item is the WHOLE fan the tell laid, through the tell and the strike; `part`
// carries `wide` (the beam's breadth in L) from the tell's first tick and in the strike `angle` beside it
// (the beam's middle line, radians); what hurts stays the rules' lane."
//
// THE LAW, on the Winter Sovereign's own fight by the rules' own loop (src/sim/boss/lords/sovereign.ts,
// borealSweep), the scene's model ticked beside it and nothing handed by hand:
//   - AT EVERY TICK OF THE STRIKE the scene lists NO item of the kind `shot` for the card's hazard, and ONE
//     item of the kind `hazard` for it: live, with the word of the sweep's beam, its places and sizes the
//     fan's the tell laid (the whole fan, unmoved), and beside it `part`: `wide`, the breadth of the rules'
//     own shape that hurts on that tick (twice its capsule's radius), and `angle`, that shape's own way;
//   - the game's painter lays on that item the core ONCE (at what strength: sweep-beam.test.ts) on every place the rules'
//     shape hurts at on that tick and on no place it does not (but for a hair's breadth about its outline,
//     which is not asked): a ground mark of the rules' breadth;
//   - the beam turns with the state's growing angle, a step every tick (a guard against a green for nothing);
//   - AT EVERY TICK OF THE TELL the scene lists one item of the kind `hazard` for it, in its tell, with the
//     same word and `part.wide` of that same breadth, and no `shot`.
//
// Written BEFORE the wiring (red first): today the rules lay no printed footprint on F1 and the scene reads
// its live capsule as a missile (src/scenes/level/footprint.ts, isShot). The wiring is the scene builder's
// and the word's writer the rules' (the lords builder), the word's name the contract's; this test reads the
// scene's list and the painter alone and is green by whichever of them holds the fan through the strike.
// No picture is read. No number of the game is typed: the breadth is read off the rules' live shape.
import { describe, expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { Hazard } from '../../../src/sim/contract/index';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { SWEEP, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { hazards, inside, lordFixture, own, tick, warn } from '../../sim/boss/lords/helpers';
import type { LordFixture } from '../../sim/boss/lords/helpers';
import { count, recorder, type Part } from './raster';
import { RIDE_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** The Winter Sovereign's land (src/sim/boss/lords/sovereign.ts, SOVEREIGN_LAND) and his first card's code. */
const LAND = 5;
const CARD = 'F1';
/** The word asked: the sweep's, the beam's; F1 turns with the state's growing angle (sovereign.ts, strike). */
const BEAM = `${SWEEP.word}.${SWEEP.asBeam}`;
/** The test's own: the length of a point in L, how near two numbers are one, how near an outline a place is not asked (L). */
const POINT_L = 1 / 96;
const EPS = 1e-6;
const AWAY = 0.004;
/** The test's own: the most ticks it waits for the ring to lock (a limit of the test, no number of the game). */
const ENTRANCE_LIMIT = 100_000;
/** The parts of a picture between two ticks the list is asked at. */
const ALPHAS = [0, 0.5];

type Loose = WorldItem & { part?: { angle?: number; arc?: number; wide?: number } };
interface Seen {
  /** The step of the card and the tick's count within it. */
  step: 'tell' | 'strike';
  t: number;
  /** The rules' hazard as it stands on the tick, copied. */
  rule: Hazard;
  /** The scene's items of that hazard at each alpha, copied. */
  items: Loose[][];
}

const n = paintNumbers();
const isCore = (p: Part): boolean => p.colour === n.palette.core;

function copy(it: unknown): Loose {
  const row = it as Loose;
  return { ...row, ...(row.part ? { part: { ...row.part } } : {}) } as Loose;
}

/** The fight from the warning to the end of F1's strike, the scene's model ticked beside the rules' loop; what was listed at every tick of the card. */
function ride(): Seen[] {
  const f: LordFixture = lordFixture({ land: LAND });
  const model = new SceneModel();
  const step = (): void => {
    tick(f);
    model.tick(f.state, []);
  };
  warn(f);
  model.tick(f.state, []);
  for (let i = 0; f.state.boss!.stage !== 'fight'; i++) {
    if (i > ENTRANCE_LIMIT) throw new Error('the ring never locked');
    step();
  }
  const seen: Seen[] = [];
  const counts = { tell: 0, strike: 0 };
  for (let i = 0; i < ENTRANCE_LIMIT; i++) {
    const o = own(f);
    if (o.card !== CARD || (o.step !== 'tell' && o.step !== 'strike')) break;
    const marks = hazards(f);
    expect(marks, `${o.step} ${counts[o.step]}: the card's one hazard`).toHaveLength(1);
    const rule = marks[0]!;
    // Less the mark's listing once more as its EDGES over the weapons' shapes (the scene's flip of
    // MARK_EDGES_LISTED, src/scenes/level/kinds.ts, DrawItem.edges; the lead's order of Dec 6, 2026, 10:03 PM
    // MT): this test reads how the mark is listed ON THE GROUND; its edges are held by edges.test.ts.
    const items = ALPHAS.map((alpha) => model.list(f.state, alpha).filter((it) => it.id === rule.id && it.edges !== true && (it.kind === 'hazard' || it.kind === 'shot')).map(copy));
    seen.push({ step: o.step, t: counts[o.step]++, rule: structuredClone(rule), items });
    step();
  }
  return seen;
}

/** The core the game's painter lays on an item. */
function coreOf(it: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  hazard(it, sink);
  return rec.parts.filter(isCore);
}

/** The rules' shape that hurts, a capsule: its two ends, its radius, its way. */
function beamOf(h: Hazard): { x0: number; y0: number; x1: number; y1: number; r: number; way: number } {
  const s = h.shape;
  if (s.kind !== 'capsule') throw new Error(`the rules' beam is no capsule but a ${s.kind}`);
  return { x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, r: s.r, way: Math.atan2(s.y1 - s.y0, s.x1 - s.x0) };
}

/** Places about a capsule, a little past it every way, each with how far it lies from its middle stretch. */
function* about(b: ReturnType<typeof beamOf>): Generator<{ x: number; y: number; d: number }> {
  const long = Math.hypot(b.x1 - b.x0, b.y1 - b.y0);
  const ux = Math.cos(b.way);
  const uy = Math.sin(b.way);
  const nA = 47;
  const nB = 19;
  const past = b.r + 0.3;
  for (let i = 0; i <= nA; i++) {
    const a = -past + ((long + 2 * past) * i) / nA;
    for (let j = 0; j <= nB; j++) {
      const c = -past + (2 * past * j) / nB;
      const along = Math.min(long, Math.max(0, a));
      yield { x: b.x0 + ux * a - uy * c, y: b.y0 + uy * a + ux * c, d: Math.hypot(a - along, c) };
    }
  }
}

const turned = (a: number, b: number): number => Math.atan2(Math.sin(b - a), Math.cos(b - a));

describe("F1 Boreal Sweep in a ride of the rules: the beam is a mark on the ground", () => {
  it('a guard against a green for nothing: the card has a tell and a strike of more than one tick, and in the strike the rules hurt in a capsule that turns with the growing angle, a step every tick', () => {
    const seen = ride();
    const tell = seen.filter((s) => s.step === 'tell');
    const strike = seen.filter((s) => s.step === 'strike');
    expect(tell.length).toBeGreaterThan(1);
    expect(strike.length).toBeGreaterThan(1);
    for (const s of tell) expect(s.rule.phase).toBe('tell');
    for (const s of strike) expect(s.rule.phase).toBe('live');
    const ways = strike.map((s) => beamOf(s.rule).way);
    for (let i = 1; i < ways.length; i++) expect(turned(ways[i - 1]!, ways[i]!), `tick ${i} of the strike`).toBeGreaterThan(0);
    const breadths = strike.map((s) => 2 * beamOf(s.rule).r);
    for (const b of breadths) expect(Math.abs(b - breadths[0]!)).toBeLessThan(EPS);
    expect(breadths[0]!).toBeGreaterThan(0);
  });

  it('at every tick of the strike the scene lists no missile for the beam', () => {
    const strike = ride().filter((s) => s.step === 'strike');
    expect(strike.length).toBeGreaterThan(1);
    for (const s of strike) {
      for (const [k, items] of s.items.entries()) {
        expect(items.filter((it) => it.kind === 'shot'), `tick ${s.t} of the strike, the picture at ${ALPHAS[k]}: a missile`).toHaveLength(0);
      }
    }
  });

  it("at every tick of the strike the scene lists one mark on the ground: live, the word of the sweep's beam, the whole fan the tell laid, and beside it the rules' breadth and the beam's own way", () => {
    const seen = ride();
    const tell = seen.filter((s) => s.step === 'tell');
    const strike = seen.filter((s) => s.step === 'strike');
    expect(strike.length).toBeGreaterThan(1);
    const fan = tell[0]!.items[0]!.find((it) => it.kind === 'hazard');
    expect(fan, "the tell's first item").toBeDefined();
    for (const s of strike) {
      const b = beamOf(s.rule);
      for (const [k, items] of s.items.entries()) {
        const what = `tick ${s.t} of the strike, the picture at ${ALPHAS[k]}`;
        const ground = items.filter((it) => it.kind === 'hazard');
        expect(ground, `${what}: the marks on the ground`).toHaveLength(1);
        const it = ground[0]!;
        expect(it.form, what).toBe('live');
        expect(it.mark, `${what}: the word`).toBe(BEAM);
        for (const key of ['x', 'y', 'size', 'size2', 'angle', 'arc'] as const) expect(it[key], `${what}: the fan's ${key}`).toBe(fan![key]);
        expect(it.part, `${what}: the part`).toBeDefined();
        expect(Math.abs((it.part?.wide ?? NaN) - 2 * b.r), `${what}: the breadth ${it.part?.wide}, the rules' ${2 * b.r}`).toBeLessThan(EPS);
        expect(Math.abs(turned(it.part?.angle ?? NaN, b.way)), `${what}: the way ${it.part?.angle}, the rules' ${b.way}`).toBeLessThan(EPS);
      }
    }
  });

  it("at every tick of the strike the painter lays the core once on every place the rules' beam hurts at, and on none it does not: a ground mark of the rules' breadth", () => {
    const strike = ride().filter((s) => s.step === 'strike');
    expect(strike.length).toBeGreaterThan(1);
    for (const s of strike) {
      const b = beamOf(s.rule);
      const ground = s.items[0]!.filter((it) => it.kind === 'hazard');
      expect(ground, `tick ${s.t} of the strike: the marks on the ground`).toHaveLength(1);
      const core = coreOf(ground[0]!);
      let hurt = 0;
      for (const q of about(b)) {
        if (Math.abs(q.d - b.r) <= AWAY) continue;
        const hurts = inside(s.rule.shape, { x: q.x, y: q.y });
        expect(hurts, `tick ${s.t}: the test's own read of the capsule at ${q.x.toFixed(3)}, ${q.y.toFixed(3)}`).toBe(q.d < b.r);
        if (hurts) hurt++;
        expect(count(core, q.x, q.y), `tick ${s.t} of the strike, the core at ${q.x.toFixed(3)}, ${q.y.toFixed(3)} (${hurts ? 'it hurts here' : 'it does not hurt here'})`).toBe(hurts ? 1 : 0);
      }
      expect(hurt, `tick ${s.t}: places asked inside the beam`).toBeGreaterThan(0);
    }
  });

  it("at every tick of the tell the scene lists one mark on the ground, in its tell, with the word of the sweep's beam and the breadth the rules' beam will hurt in, and no missile", () => {
    const seen = ride();
    const tell = seen.filter((s) => s.step === 'tell');
    const strike = seen.filter((s) => s.step === 'strike');
    expect(tell.length).toBeGreaterThan(1);
    expect(strike.length).toBeGreaterThan(1);
    const breadth = 2 * beamOf(strike[0]!.rule).r;
    for (const s of tell) {
      for (const [k, items] of s.items.entries()) {
        const what = `tick ${s.t} of the tell, the picture at ${ALPHAS[k]}`;
        expect(items.filter((it) => it.kind === 'shot'), `${what}: a missile`).toHaveLength(0);
        const ground = items.filter((it) => it.kind === 'hazard');
        expect(ground, `${what}: the marks on the ground`).toHaveLength(1);
        const it = ground[0]!;
        expect(it.form, what).toBe('tell');
        expect(it.mark, `${what}: the word`).toBe(BEAM);
        expect(Math.abs((it.part?.wide ?? NaN) - breadth), `${what}: the breadth ${it.part?.wide}, the rules' ${breadth}`).toBeLessThan(EPS);
      }
    }
  });
});
