// THE BOX IN THE PLACE OF THE CAPSULE THAT STOOD IN FOR A LORD'S LANE (the keeper's row O823).
//
// THE FAULT, as the row has it (the lords' report, Rev 23, Dec 3, 2026): "a moving front as wide as its lane
// hurts inside the card's rectangle, but at the lane's start and at its far end it reaches into the four short
// corners of the told capsule ... The paint shows it (the box holds it); the way out asks the told capsule and
// so does not know that corner. It ends with the box as what hurts, when the lead rules so."
// THE RULING (the lead, Dec 3, 2026, 6:17 PM MT, as the row has it): "the lords' corners are left until a box
// may hurt ...; it ends with the box." A box may hurt now: every reader of a hazard's shape reads a box with a
// length rightly (tests/sim/integration/box-readers.test.ts; run by the lead on main 817cc4b7, Dec 10, 2026,
// 4:41 AM MT, by the keeper's word of 5:25 AM MT).
// THE PLAN: "a band or lane by full width" (game-plan/ENEMIES-lords.md l.28): a rectangle, square at its ends.
//
// WHAT THIS FILE HOLDS, of every mark of a lord that prints a rectangle (a mark whose shape is the contract's
// box), at every tick of rides through every phase of each of the eight lords:
//  (1) what is told and what hurts is a box: no capsule stands in for a rectangle;
//  (2) nothing hurts where no mark of the same play of the card was told: every place a live shape holds lies
//      in a shape told at that play's lock (what the way out asked);
//  (3) what is told lies in the rectangle that is painted, and a lane laid whole is told as that very rectangle.
//
// No number of the game is typed here: the rides' counts and the lattice's steps are the test's.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import { inShape } from '../../../../src/sim/boss/lords/geometry';
import { enter, kit, lordFixture, rideRound, tick, toPhase } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LANDS = [1, 2, 3, 4, 5, 6, 7, 8];
/** The rides: how far from the lord the rider circles, in parts of the ring, and his turn a tick, in parts of a turn. */
const RIDES: readonly (readonly [number, number])[] = [[3 / 8, 1 / 480], [3 / 4, -1 / 300], [3 / 16, 1 / 125]];
const TICKS = 2500;
const TURN = 2 * Math.PI;
/** The lattice laid over a shape in its own frame: steps along it and across it, each way from its middle. */
const STEPS = 6;
/** How far inside its own rim the lattice's outmost places lie, in parts of the shape; and the slack of a sum of floats, in L. */
const INSIDE = 1 - 1e-9;
const EPS = 1e-6;

type Shape = Hazard['shape'];

/** Places of a shape, in its own frame: a lattice over a box, or over a capsule with its two round ends. Other shapes give none. */
function placesOf(s: Shape): Vec[] {
  const out: Vec[] = [];
  if (s.kind === 'box') {
    const half = Math.hypot(s.hx, s.hy);
    if (half === 0) return [{ x: s.x, y: s.y }];
    const nx = -s.hy / half;
    const ny = s.hx / half;
    for (let i = -STEPS; i <= STEPS; i++) {
      for (let j = -STEPS; j <= STEPS; j++) {
        const a = (i / STEPS) * INSIDE;
        const b = (j / STEPS) * INSIDE * s.w;
        out.push({ x: s.x + s.hx * a + nx * b, y: s.y + s.hy * a + ny * b });
      }
    }
  } else if (s.kind === 'capsule') {
    const long = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
    const ux = long > 0 ? (s.x1 - s.x0) / long : 1;
    const uy = long > 0 ? (s.y1 - s.y0) / long : 0;
    const r = s.r * INSIDE;
    for (let i = -STEPS; i <= STEPS; i++) {
      for (let j = -STEPS; j <= STEPS; j++) {
        // Along: from one round end's tip to the other's; across: the capsule's width at that place.
        const on = -r + ((i + STEPS) / (2 * STEPS)) * (long + r + r);
        const past = on < 0 ? -on : on > long ? on - long : 0;
        const wide = Math.sqrt(Math.max(0, r * r - past * past));
        const off = (j / STEPS) * wide;
        out.push({ x: s.x0 + ux * on - uy * off, y: s.y0 + uy * on + ux * off });
      }
    }
  }
  return out;
}

interface Seen {
  /** Hazards with a printed rectangle, seen told and seen live. */
  told: number;
  live: number;
  /** Of those told: the ones told as the very rectangle their mark paints. */
  whole: number;
  faults: { kind: string[]; beyond: string[]; print: string[] };
}

const KEPT = 6;
const seenOf = new Map<number, Seen>();

/** The rides of one land, ridden once for the file's three clauses. */
function ridden(land: number): Seen {
  const done = seenOf.get(land);
  if (done) return done;
  const seen: Seen = { told: 0, live: 0, whole: 0, faults: { kind: [], beyond: [], print: [] } };
  const note = (list: string[], h: Hazard, what: string): void => {
    if (list.length < KEPT) list.push(`${h.attack}, ${h.phase}, hazard ${h.id}: ${what}`);
  };
  for (const [away, turn] of RIDES) {
    const f = lordFixture({ land });
    enter(f);
    const ring = f.state.boss!.ring!;
    /** The shapes told at each play of a card: by the card's name and the tick its strike begins. */
    const lock = new Map<string, Map<number, Shape>>();
    let angle = 0;
    for (let phase = 1; phase <= kit(f).phases; phase++) {
      toPhase(f, phase);
      for (let i = 0; i < TICKS; i++) {
        angle += turn * TURN;
        rideRound(f, away * ring.r, angle);
        tick(f);
        const lanes = f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent' && h.mark?.shape.kind === 'box');
        for (const h of lanes) {
          if (h.phase !== 'tell') continue;
          const play = `${h.attack}|${h.liveAt}`;
          if (!lock.has(play)) lock.set(play, new Map());
          lock.get(play)!.set(h.id, h.shape);
        }
        for (const h of lanes) {
          const box = h.mark!.shape;
          if (h.shape.kind !== 'box') note(seen.faults.kind, h, `it is a ${h.shape.kind} under a painted rectangle`);
          if (h.phase === 'tell') {
            seen.told += 1;
            if (JSON.stringify(h.shape) === JSON.stringify(box)) seen.whole += 1;
            else if (placesOf(h.shape).some((p) => !inShape(box, p, EPS))) note(seen.faults.print, h, 'it is told beyond the rectangle that is painted');
          } else {
            seen.live += 1;
            const told = [...(lock.get(`${h.attack}|${h.liveAt}`)?.values() ?? [])];
            const out = placesOf(h.shape).find((p) => inShape(h.shape, p) && !told.some((t) => inShape(t, p, EPS)));
            if (out) note(seen.faults.beyond, h, `it hurts at (${out.x.toFixed(3)}, ${out.y.toFixed(3)}), where no mark of this play was told (${told.length} told)`);
          }
        }
      }
    }
  }
  seenOf.set(land, seen);
  return seen;
}

describe('a lord\'s lane is told and hurts as the rectangle of its card, the contract\'s box (O823)', () => {
  for (const land of LANDS) {
    describe(`land ${land}, ${RIDES.length} rides through every phase`, () => {
      it('marks that print a rectangle are seen told and seen hurting', () => {
        const seen = ridden(land);
        expect(seen.told).toBeGreaterThan(0);
        expect(seen.live).toBeGreaterThan(0);
      });

      it('(1) what is told and what hurts under a painted rectangle is a box: no capsule stands in', () => {
        expect(ridden(land).faults.kind).toEqual([]);
      });

      it('(2) nothing hurts where no mark of the same play was told: no moving front reaches past what the way out asked', () => {
        expect(ridden(land).faults.beyond).toEqual([]);
      });

      it('(3) what is told lies in the rectangle that is painted, and a lane laid whole is told as that very rectangle', () => {
        const seen = ridden(land);
        expect(seen.faults.print).toEqual([]);
        expect(seen.whole).toBeGreaterThan(0);
      });
    });
  }
});
