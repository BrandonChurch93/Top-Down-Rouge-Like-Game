// WHAT HURTS INSIDE A MARK THAT IS KEPT WHOLE (T53). Three rows, one seam:
//  - R-SWEEP-3 (kit/REQUESTS.md R198; the lead's ruling of Dec 6, 2026, 7:53 AM MT, ordered 10:16 AM MT): the
//    mark's word `sweep.beam`: the item is the WHOLE fan, `part` carries the beam's breadth from the tell's
//    first tick and its middle line in the strike; what hurts is the rules' lane.
//  - R-SWEEP-4 (R199; the same ruling and order): `sweep.head` and `sweep.against.head`: the WHOLE fan, and
//    in the strike `part` carries the head's angle and half angle, anywhere inside the fan.
//  - the front (the lead's order of 10:16 AM MT on the lords' builder's LORD 59): `cone.front` and
//    `ring.front`: the told footprint stays the mark to the last live tick, and the front that hurts travels
//    inside it.
// Held here: the words and their places, the rule as a function (frontStrays of marks.ts, which the bed asks
// of every hazard of every ride), the breadth a beam's mark carries (HazardMark.wide), the sentences, and
// that an item's `part` can say each form (by tsc). No number of the game is typed: every length is the
// knight's body, read from the data, and every angle a share of a turn.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { atan2, cos, sin, PI, TAU } from '../../../src/core/math';
import * as contract from '../../../src/sim/contract/index';
import { DANGER_MARK_KINDS, HAZARD_MARK_KINDS, addHazard, makeFixture, markFamilyOf, sweepStrays, sweepTurnOf } from '../../../src/sim/contract/index';
import type { Hazard, HazardMarkKind, State } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** The knight's body: the measure of every length of this file. */
const BODY = settingNumber('rider_body_radius_L');
/** The two sides of a thing: of a fan, of a band. */
const SIDES = [1, -1] as const;
/** The whole angle of this file's fan: a quarter turn; its half the fan's half angle. */
const FULL = PI / SIDES.length;
const HALF = FULL / SIDES.length;
/** The steps a front of this file takes across its mark. */
const STEPS = makeFixture().ctx.ticks(BODY);
/** The fan's two radii: from a body out to three, the band a body wide. */
const NEAR = BODY;
const FAR = BODY + BODY + BODY;

const DANGER = DANGER_MARK_KINDS as readonly string[];
const BEAM = 'sweep.beam';
const HEADS = ['sweep.head', 'sweep.against.head'] as const;
const CONE_FRONT = 'cone.front';
const RING_FRONT = 'ring.front';
/** The five words whose mark is kept whole while a front hurts inside it, each with what its front is. */
const FRONTS: ReadonlyArray<readonly [string, string]> = [[BEAM, 'beam'], [HEADS[0], 'head'], [HEADS[1], 'head'], [CONE_FRONT, 'band'], [RING_FRONT, 'band']];

type Sector = Extract<Hazard['shape'], { kind: 'sector' }>;
type Ring = Extract<Hazard['shape'], { kind: 'ring' }>;
type Capsule = Extract<Hazard['shape'], { kind: 'capsule' }>;
type Strays = (hazard: Hazard) => string[];
type FrontOf = (kind: string) => string | null;
/** The two readers this file is about, taken by name so that the file runs where they are not yet. */
const frontStrays = (contract as unknown as { frontStrays: Strays }).frontStrays;
const markFrontOf = (contract as unknown as { markFrontOf: FrontOf }).markFrontOf;
/** The two readers of a beam's print (the lead's principle of Dec 6, 2026, 11:54 AM MT), taken by name as the two above. */
const markPadOf = (contract as unknown as { markPadOf: (mark: Hazard['mark'] & object) => number }).markPadOf;
const inBeamPrint = (contract as unknown as { inBeamPrint: (mark: Hazard['mark'] & object, x: number, y: number) => boolean }).inBeamPrint;

function fan(state: State, aim: number): Sector {
  const at = state.rider.pos;
  return { kind: 'sector', x: at.x, y: at.y, rInner: NEAR, rOuter: FAR, dir: aim, halfAngle: HALF };
}
/** The fan of a beam: from its point, with no inner radius, because the beam begins at the point (the lords' F1, `rInner: 0`). */
function beamFan(state: State, aim: number): Sector {
  return { ...fan(state, aim), rInner: FAR - FAR };
}
function ring(state: State): Ring {
  const at = state.rider.pos;
  return { kind: 'ring', x: at.x, y: at.y, rInner: NEAR, rOuter: FAR };
}
/** A hazard in its tell whose mark is the whole shape from this tick, of a word. */
function lay(state: State, word: string, whole: Sector | Ring, wide?: number): Hazard {
  const f = makeFixture();
  const tick = state.clock.tick;
  const h = addHazard(state, {
    ownerId: -1, owner: 'boss', attack: word, class: 'Hit', phase: 'tell', shape: whole, liveAt: tick + f.ctx.ticks(BODY), endAt: tick + f.ctx.ticks(BODY) + f.ctx.ticks(BODY),
    once: true, own: {},
  });
  h.mark = { kind: word as HazardMarkKind, shape: { ...whole }, from: tick, ...(wide === undefined ? {} : { wide }) } as Hazard['mark'] & object;
  return h;
}
/**
 * A beam a body broad from the fan's point to its rim, down a bearing, as the rules' lane lays it (the lords'
 * builder's mail of Dec 6, 2026, 11:51 AM MT; src/sim/boss/lords/geometry.ts, lane; the lead's rule of Dec 3,
 * 2026, 5:27 PM MT: "a capsule as wide as the lane, drawn in at both ends"): the capsule's two ends stand half
 * the breadth inside the stretch from the point to the rim, so that its round ends reach past neither.
 */
function beam(whole: Sector, bearing: number): Capsule {
  const r = BODY / SIDES.length;
  return { kind: 'capsule', x0: whole.x + cos(bearing) * r, y0: whole.y + sin(bearing) * r, x1: whole.x + cos(bearing) * (whole.rOuter - r), y1: whole.y + sin(bearing) * (whole.rOuter - r), r };
}
/** The aims of this file: four a quarter turn apart, each a little off the axis. */
const AIMS = [0, 1, 2, 3].map((quarter) => quarter * FULL + FULL / PI);

/** The comment that stands over a line of a file, as one run of words. */
function sentenceOver(file: string, line: string): string {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line \`${line}\` in ${file}`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('the five words of a mark kept whole: their places, their families and what each one\'s front is', () => {
  it('`sweep.beam`, `sweep.head` and `sweep.against.head` stand right behind the two swept words, and `cone.front` behind them: the cone\'s kin together', () => {
    const at = DANGER.indexOf('sweep.against');
    expect(at).toBeGreaterThan(-1);
    expect(DANGER.slice(at + 1, at + 1 + HEADS.length + SIDES.length)).toEqual([BEAM, ...HEADS, CONE_FRONT]);
  });

  it('`ring.front` stands right behind `ring`', () => {
    const at = DANGER.indexOf('ring');
    expect(at).toBeGreaterThan(-1);
    expect(DANGER[at + 1]).toBe(RING_FRONT);
  });

  it('each is of its family by the word before its first point, and a head\'s way is the word between: none says a turn of its own', () => {
    expect([BEAM, ...HEADS].map(markFamilyOf)).toEqual(['sweep', 'sweep', 'sweep']);
    expect([CONE_FRONT, RING_FRONT].map(markFamilyOf)).toEqual(['cone', 'ring']);
    expect(HEADS[1].split('.').slice(0, SIDES.length).join('.')).toBe('sweep.against');
    // The two swept words alone say a turn to sweepTurnOf, and their own rule (sweepStrays) is asked of them alone.
    for (const [word] of FRONTS) expect([word, sweepTurnOf(word)]).toEqual([word, 0]);
  });

  it('markFrontOf says what the front of each is, and null of every other word and of a word of no list', () => {
    for (const [word, front] of FRONTS) expect([word, markFrontOf(word)]).toEqual([word, front]);
    const rest = (HAZARD_MARK_KINDS as readonly string[]).filter((w) => !FRONTS.some(([word]) => word === w));
    expect(rest.length).toBe(HAZARD_MARK_KINDS.length - FRONTS.length);
    for (const word of rest) expect([word, markFrontOf(word)]).toEqual([word, null]);
    expect(markFrontOf('lane.front')).toBeNull();
    expect(markFrontOf('')).toBeNull();
  });

  it('a hazard without a mark, and one of every other word, breaks nothing of the rule, whatever its shapes', () => {
    const { state } = makeFixture();
    const h = lay(state, BEAM, fan(state, 0), BODY);
    const disc: Hazard['shape'] = { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: BODY };
    for (const word of (HAZARD_MARK_KINDS as readonly string[]).filter((w) => markFrontOf(w) === null)) {
      h.mark = { kind: word as HazardMarkKind, shape: disc, from: state.clock.tick };
      h.shape = disc;
      h.phase = 'live';
      expect([word, frontStrays(h)]).toEqual([word, []]);
    }
    delete h.mark;
    expect(frontStrays(h)).toEqual([]);
  });

  it('the mark\'s shape is the whole of its family, a fan or a ring, in the tell and live: another shape strays', () => {
    for (const [word] of FRONTS) for (const phase of ['tell', 'live'] as const) {
      const { state } = makeFixture();
      const h = lay(state, word, word === RING_FRONT ? fan(state, 0) : ring(state), word === BEAM ? BODY : undefined);
      h.phase = phase;
      expect([word, phase, frontStrays(h).length]).toEqual([word, phase, 1]);
    }
  });

  it('in the tell the shape that will hurt is not asked: a hazard not yet live stands with its whole shape or any other', () => {
    for (const [word] of FRONTS) {
      const { state } = makeFixture();
      const h = lay(state, word, word === RING_FRONT ? ring(state) : word === BEAM ? beamFan(state, 0) : fan(state, 0), word === BEAM ? BODY : undefined);
      expect([word, frontStrays(h)]).toEqual([word, []]);
      h.shape = { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: BODY };
      expect([word, frontStrays(h)]).toEqual([word, []]);
    }
  });
});

describe('R-SWEEP-3, `sweep.beam`: the mark carries the beam\'s breadth, and the lane that hurts runs from the fan\'s point inside the fan', () => {
  it('the mark of a beam says its breadth from the lock (HazardMark.wide, over nought); a beam\'s mark without it strays, and so does another word\'s with it', () => {
    const { state } = makeFixture();
    expect(frontStrays(lay(state, BEAM, beamFan(state, 0), BODY))).toEqual([]);
    expect(frontStrays(lay(state, BEAM, beamFan(state, 0))).length).toBe(1);
    expect(frontStrays(lay(state, BEAM, beamFan(state, 0), 0)).length).toBe(1);
    // The lead's principle of 11:54 AM MT: a beam's fan begins at its point, as the beam does; a fan with an inner radius would leave the beam's first stretch unprinted.
    expect(frontStrays(lay(state, BEAM, fan(state, 0), BODY)).length).toBe(1);
    for (const word of [...HEADS, CONE_FRONT]) expect([word, frontStrays(lay(state, word, fan(state, 0), BODY)).length]).toEqual([word, 1]);
    expect(frontStrays(lay(state, RING_FRONT, ring(state), BODY)).length).toBe(1);
  });

  it('a beam\'s fan can hold its beam (the marks\' painter\'s guard, MARKS 68; the lead\'s row of Dec 6, 2026, 12:49 PM MT): a fan of a half turn or more, of no angle, or no longer than the beam is broad strays in the tell already, so no card carries the word where the paint would be the cone without it', () => {
    const { state } = makeFixture();
    const good = beamFan(state, 0);
    expect(frontStrays(lay(state, BEAM, good, BODY))).toEqual([]);
    // Under a half turn, by half a step of this file's angles: it stands.
    expect(frontStrays(lay(state, BEAM, { ...good, halfAngle: (FULL + HALF) / SIDES.length }, BODY))).toEqual([]);
    // A half turn (a half angle of a quarter turn) and more, and no angle at all.
    for (const halfAngle of [FULL, FULL + HALF, PI, FAR - FAR]) expect([halfAngle, frontStrays(lay(state, BEAM, { ...good, halfAngle }, BODY)).length]).toEqual([halfAngle, 1]);
    // A beam as broad as the fan is long, and broader: its two round ends would meet or cross.
    for (const wide of [FAR, FAR + BODY]) expect([wide, frontStrays(lay(state, BEAM, good, wide)).length]).toEqual([wide, 1]);
    // A breadth under the fan's length, by a body, stands.
    expect(frontStrays(lay(state, BEAM, good, FAR - BODY))).toEqual([]);
    // The clause is a beam's alone: a head's fan of a half turn stands as it did.
    expect(frontStrays(lay(state, HEADS[0], { ...fan(state, 0), halfAngle: FULL }))).toEqual([]);
  });

  it('the sentence at the mark\'s breadth says what fan can hold a beam', () => {
    const said = sentenceOver('src/sim/contract/types.ts', '  wide?: number;');
    for (const bound of ['under the fan\'s rOuter', 'narrower than a half turn', 'paints the cone as without the word']) expect(said, bound).toContain(bound);
  });

  it('through every tick of a strike a beam of that breadth turning from one edge of the fan to the other breaks nothing, for both ways and four aims', () => {
    expect(STEPS).toBeGreaterThan(1);
    for (const side of SIDES) for (const aim of AIMS) {
      const { state } = makeFixture();
      const h = lay(state, BEAM, beamFan(state, aim), BODY);
      const whole = h.mark!.shape as Sector;
      h.phase = 'live';
      for (let t = 0; t < STEPS; t++) {
        h.shape = beam(whole, aim + side * (HALF - (FULL * t) / (STEPS - 1)));
        expect([side, aim, t, frontStrays(h)]).toEqual([side, aim, t, []]);
      }
    }
  });

  it('a live shape that is no capsule strays; so does a beam from another point, one that begins on the fan\'s point itself (its round end hurts half a breadth behind the point), one whose middle line passes the point by, one whose middle line leaves the fan, one whose round end reaches past the rim, one of no length, and one of another breadth', () => {
    const { state } = makeFixture();
    const h = lay(state, BEAM, beamFan(state, AIMS[0]!), BODY);
    const whole = h.mark!.shape as Sector;
    h.phase = 'live';
    const good = beam(whole, AIMS[0]!);
    h.shape = { ...whole };
    expect(frontStrays(h).length).toBe(1);
    h.shape = { ...good, x0: good.x0 + BODY };
    expect(frontStrays(h).length).toBeGreaterThan(0);
    h.shape = { ...good, x0: whole.x, y0: whole.y };
    expect(frontStrays(h).length).toBe(1);
    // The start a half breadth from the point, a quarter turn off the bearing: the middle line passes the point by.
    h.shape = { ...good, x0: whole.x + cos(AIMS[0]! + FULL) * good.r, y0: whole.y + sin(AIMS[0]! + FULL) * good.r };
    expect(frontStrays(h).length).toBe(1);
    for (const side of SIDES) {
      h.shape = beam(whole, AIMS[0]! + side * FULL);
      expect([side, frontStrays(h).length]).toEqual([side, 1]);
    }
    h.shape = { ...good, x1: whole.x + cos(AIMS[0]!) * whole.rOuter, y1: whole.y + sin(AIMS[0]!) * whole.rOuter };
    expect(frontStrays(h).length).toBe(1);
    h.shape = { ...good, x1: good.x0, y1: good.y0 };
    expect(frontStrays(h).length).toBe(1);
    h.shape = { ...good, r: good.r + good.r };
    expect(frontStrays(h).length).toBe(1);
  });

  it('the breadth is state: a beam\'s mark of one breadth and of another hash two ways', () => {
    const hashes = [BODY, BODY + BODY].map((wide) => {
      const f = makeFixture();
      lay(f.state, BEAM, beamFan(f.state, 0), wide);
      return contract.hashState(f.state);
    });
    expect(hashes[0]).not.toBe(hashes[1]);
  });
});

describe('what the tell of a beam prints covers every place the live beam hurts (the lead\'s principle of Dec 6, 2026, 11:54 AM MT)', () => {
  /** The places on the rim of a live beam: along both long sides and round both ends, as many of each as a strike has steps. */
  function rimOf(c: Capsule): Array<{ x: number; y: number }> {
    const bearing = atan2(c.y1 - c.y0, c.x1 - c.x0);
    const out: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < STEPS; i++) {
      const t = i / (STEPS - 1);
      for (const side of SIDES) {
        // A long side: the middle line's place, half a breadth off it.
        out.push({ x: c.x0 + (c.x1 - c.x0) * t + cos(bearing + side * FULL) * c.r, y: c.y0 + (c.y1 - c.y0) * t + sin(bearing + side * FULL) * c.r });
        // The two round ends: the far one about x1, y1 and the near one about x0, y0, each a half turn.
        const turn = side * FULL * t;
        out.push({ x: c.x1 + cos(bearing + turn) * c.r, y: c.y1 + sin(bearing + turn) * c.r });
        out.push({ x: c.x0 + cos(bearing + PI + turn) * c.r, y: c.y0 + sin(bearing + PI + turn) * c.r });
      }
    }
    return out;
  }

  it('the print of a mark reaches past its shape by half the beam\'s breadth for `sweep.beam`, and by nothing for every other word', () => {
    const { state } = makeFixture();
    expect(markPadOf(lay(state, BEAM, beamFan(state, 0), BODY).mark!)).toBe(BODY / SIDES.length);
    for (const word of [...HEADS, CONE_FRONT]) expect([word, markPadOf(lay(state, word, fan(state, 0)).mark!)]).toEqual([word, FAR - FAR]);
    expect(markPadOf(lay(state, RING_FRONT, ring(state)).mark!)).toBe(FAR - FAR);
    expect(inBeamPrint(lay(state, CONE_FRONT, fan(state, 0)).mark!, state.rider.pos.x, state.rider.pos.y)).toBe(false);
  });

  it('through every tick of a strike, at both edges of the fan too, no place on the rim of the live beam lies outside the print, for both ways and four aims', () => {
    expect(STEPS).toBeGreaterThan(1);
    for (const side of SIDES) for (const aim of AIMS) {
      const { state } = makeFixture();
      const h = lay(state, BEAM, beamFan(state, aim), BODY);
      const whole = h.mark!.shape as Sector;
      h.phase = 'live';
      for (let t = 0; t < STEPS; t++) {
        const live = beam(whole, aim + side * (HALF - (FULL * t) / (STEPS - 1)));
        h.shape = live;
        expect([side, aim, t, frontStrays(h)]).toEqual([side, aim, t, []]);
        const out = rimOf(live).filter((p) => !inBeamPrint(h.mark!, p.x, p.y));
        expect([side, aim, t, out]).toEqual([side, aim, t, []]);
      }
    }
  });

  it('the plan\'s cone alone would not hold it: at an edge of the fan the beam\'s outer side lies outside the cone, inside the print; twice as far off it is outside the print, and so is a place past the rim or behind the point', () => {
    const { state } = makeFixture();
    const h = lay(state, BEAM, beamFan(state, AIMS[0]!), BODY);
    const whole = h.mark!.shape as Sector;
    const pad = markPadOf(h.mark!);
    for (const side of SIDES) {
      const edge = AIMS[0]! + side * HALF;
      const mid = whole.rOuter / SIDES.length;
      /** A place half way down the fan's edge, so far off it to the outside. */
      const off = (far: number): { x: number; y: number } => ({ x: whole.x + cos(edge) * mid + cos(edge + side * FULL) * far, y: whole.y + sin(edge) * mid + sin(edge + side * FULL) * far });
      const rim = off(pad);
      // Outside the cone: its bearing from the point is farther from the fan's middle than the half angle.
      const turned = atan2(rim.y - whole.y, rim.x - whole.x) - whole.dir;
      expect(Math.abs(turned - TAU * Math.round(turned / TAU))).toBeGreaterThan(whole.halfAngle);
      expect([side, inBeamPrint(h.mark!, rim.x, rim.y)]).toEqual([side, true]);
      const twice = off(pad + pad);
      expect([side, inBeamPrint(h.mark!, twice.x, twice.y)]).toEqual([side, false]);
    }
    const past = whole.rOuter + pad;
    expect(inBeamPrint(h.mark!, whole.x + cos(AIMS[0]!) * past, whole.y + sin(AIMS[0]!) * past)).toBe(false);
    expect(inBeamPrint(h.mark!, whole.x - cos(AIMS[0]!) * (pad + pad), whole.y - sin(AIMS[0]!) * (pad + pad))).toBe(false);
    expect(inBeamPrint(h.mark!, whole.x, whole.y)).toBe(true);
  });
});

describe('R-SWEEP-4, `sweep.head` and `sweep.against.head`: the head that hurts is a wedge of the fan, anywhere inside it', () => {
  it('through every tick of a strike a narrow head crossing the fan from either edge breaks nothing, and its own rule is not the swept part\'s', () => {
    for (const word of HEADS) for (const side of SIDES) for (const aim of AIMS) {
      const { state } = makeFixture();
      const h = lay(state, word, fan(state, aim));
      const whole = h.mark!.shape as Sector;
      const narrow = HALF / STEPS;
      h.phase = 'live';
      for (let t = 0; t < STEPS; t++) {
        h.shape = { ...whole, dir: aim + side * (HALF - narrow - ((FULL - narrow - narrow) * t) / (STEPS - 1)), halfAngle: narrow };
        expect([word, side, aim, t, frontStrays(h)]).toEqual([word, side, aim, t, []]);
        expect(sweepStrays(h)).toEqual([]);
      }
    }
  });

  it('a head that is no sector, from another point, between other radii than the fan\'s, of no width, or past a side of the fan strays', () => {
    for (const word of HEADS) {
      const { state } = makeFixture();
      const h = lay(state, word, fan(state, AIMS[0]!));
      const whole = h.mark!.shape as Sector;
      const head: Sector = { ...whole, halfAngle: HALF / SIDES.length };
      h.phase = 'live';
      h.shape = ring(state);
      expect([word, frontStrays(h).length]).toEqual([word, 1]);
      for (const key of ['x', 'y', 'rInner', 'rOuter'] as const) {
        h.shape = { ...head, [key]: head[key] + BODY / SIDES.length };
        expect([word, key, frontStrays(h).length]).toEqual([word, key, 1]);
      }
      h.shape = { ...head, halfAngle: 0 };
      expect([word, frontStrays(h).length]).toEqual([word, 1]);
      for (const side of SIDES) {
        h.shape = { ...head, dir: head.dir + side * HALF };
        expect([word, side, frontStrays(h).length]).toEqual([word, side, 1]);
      }
    }
  });
});

describe('`cone.front` and `ring.front`: the told footprint stays the mark, and the front that hurts travels inside it', () => {
  it('a band of a fan moving inward and outward, and a wedge crossing it, break nothing through every tick', () => {
    for (const aim of AIMS) {
      const { state } = makeFixture();
      const h = lay(state, CONE_FRONT, fan(state, aim));
      const whole = h.mark!.shape as Sector;
      const deep = (FAR - NEAR) / SIDES.length;
      h.phase = 'live';
      for (let t = 0; t < STEPS; t++) {
        const inner = NEAR + ((FAR - NEAR - deep) * t) / (STEPS - 1);
        for (const band of [{ rInner: inner, rOuter: inner + deep }, { rInner: FAR - inner + NEAR - deep, rOuter: FAR - inner + NEAR }]) {
          h.shape = { ...whole, ...band };
          expect([aim, t, band, frontStrays(h)]).toEqual([aim, t, band, []]);
        }
        const narrow = HALF / STEPS;
        h.shape = { ...whole, dir: aim - HALF + narrow + ((FULL - narrow - narrow) * t) / (STEPS - 1), halfAngle: narrow };
        expect([aim, t, frontStrays(h)]).toEqual([aim, t, []]);
      }
      // The whole footprint is a front too: a card that hurts whole on a tick says the mark's own shape.
      h.shape = { ...whole };
      expect(frontStrays(h)).toEqual([]);
    }
  });

  it('a band of a ring moving inward breaks nothing through every tick', () => {
    const { state } = makeFixture();
    const h = lay(state, RING_FRONT, ring(state));
    const whole = h.mark!.shape as Ring;
    const deep = (FAR - NEAR) / SIDES.length;
    h.phase = 'live';
    for (let t = 0; t < STEPS; t++) {
      const outer = FAR - ((FAR - NEAR - deep) * t) / (STEPS - 1);
      h.shape = { ...whole, rInner: outer - deep, rOuter: outer };
      expect([t, frontStrays(h)]).toEqual([t, []]);
    }
  });

  it('a front of another form than its mark, about another point, past a rim, of no depth, or (a fan\'s) past a side or of no width strays', () => {
    const { state } = makeFixture();
    const cone = lay(state, CONE_FRONT, fan(state, AIMS[0]!));
    const round = lay(state, RING_FRONT, ring(state));
    cone.phase = 'live';
    round.phase = 'live';
    cone.shape = ring(state);
    round.shape = fan(state, 0);
    expect([frontStrays(cone).length, frontStrays(round).length]).toEqual([1, 1]);
    for (const [h, whole] of [[cone, cone.mark!.shape as Sector], [round, round.mark!.shape as Ring]] as const) {
      for (const key of ['x', 'y'] as const) {
        h.shape = { ...whole, [key]: whole[key] + BODY };
        expect([whole.kind, key, frontStrays(h).length]).toEqual([whole.kind, key, 1]);
      }
      h.shape = { ...whole, rInner: whole.rInner - BODY / SIDES.length };
      expect([whole.kind, frontStrays(h).length]).toEqual([whole.kind, 1]);
      h.shape = { ...whole, rOuter: whole.rOuter + BODY };
      expect([whole.kind, frontStrays(h).length]).toEqual([whole.kind, 1]);
      h.shape = { ...whole, rInner: whole.rOuter };
      expect([whole.kind, frontStrays(h).length]).toEqual([whole.kind, 1]);
    }
    const whole = cone.mark!.shape as Sector;
    cone.shape = { ...whole, halfAngle: 0 };
    expect(frontStrays(cone).length).toBe(1);
    for (const side of SIDES) {
      cone.shape = { ...whole, dir: whole.dir + side * HALF };
      expect([side, frontStrays(cone).length]).toEqual([side, 1]);
    }
  });
});

describe('the sentences of the three rows, and an item that says each form of `part`', () => {
  it('the list\'s sentence names the five words, what each keeps whole and what hurts', () => {
    const said = sentenceOver('src/sim/contract/types.ts', 'export const DANGER_MARK_KINDS = ');
    for (const bound of [
      'T53 (kit/REQUESTS.md R198 and R199, the marks\' painter\'s R-SWEEP-3 and R-SWEEP-4, ruled by the lead Dec 6, 2026, 7:53 AM MT and ordered 10:16 AM MT',
      '\'sweep.beam\': a cone whose strike is a beam turning across it',
      'mark.wide the beam\'s whole breadth in L',
      'the rules\' own lane from the fan\'s point',
      'a capsule drawn in at both ends by half of mark.wide',
      '\'sweep.head\' and \'sweep.against.head\': a cone across which a narrow head turns',
      'a sector from the fan\'s point between its two radii, anywhere inside the fan',
      '\'cone.front\' and \'ring.front\': a footprint that stays marked whole to its last live tick while the front that hurts travels inside it',
      'game-plan/ENEMIES-lords.md l.31, "Every card marks its exact reachable danger"',
      'frontStrays of marks.ts',
      'markFrontOf',
      'he does not move mark.shape',
    ]) expect(said, bound).toContain(bound);
  });

  it('the sentence at the mark\'s breadth says whose it is and where it is absent', () => {
    const said = sentenceOver('src/sim/contract/types.ts', '  wide?: number;');
    for (const bound of ['on a mark that says \'sweep.beam\' alone', 'the beam\'s whole breadth in L', 'Absent on every other mark']) expect(said, bound).toContain(bound);
  });

  it('the sentence at WorldItem.part says, word by word, what the item is and which keys the part carries', () => {
    const said = sentenceOver('src/contracts/world.ts', '  readonly part?: {');
    for (const bound of [
      'sweep and sweep.against: on a LIVE item',
      'sweep.beam (kit/REQUESTS.md R198): wide, the beam\'s whole breadth in L, from the tell\'s first tick; on a LIVE item angle beside it',
      'sweep.head and sweep.against.head (R199): on a LIVE item angle and arc',
      'the beam\'s MIDDLE line and no side of it',
      'the head\'s MIDDLE way and its half angle, as angle and arc of a sector are',
      'cone.front: on a LIVE item angle, arc, inner and outer',
      'ring.front: on a LIVE item inner and outer',
      'The item is the WHOLE mark in every phase',
      'A key that is not named for a word is absent on it',
      'read it, do not keep it',
    ]) expect(said, bound).toContain(bound);
  });

  it('an item\'s part says each of the five forms, and the old one, by tsc', () => {
    const base = { kind: 'hazard', id: 0, x: 0, y: 0, size: FAR, size2: NEAR, shape: 'sector' } as unknown as WorldItem;
    const parts: Array<NonNullable<WorldItem['part']>> = [
      { angle: 0, arc: HALF },
      { wide: BODY },
      { wide: BODY, angle: 0 },
      { angle: 0, arc: HALF, inner: NEAR, outer: FAR },
      { inner: NEAR, outer: FAR },
    ];
    const items: WorldItem[] = parts.map((part) => ({ ...base, part }));
    expect(items.map((it) => Object.keys(it.part!).length)).toEqual(parts.map((part) => Object.keys(part).length));
  });
});
