// BOSSES P2: the frame's way-out check on the shapes a role hands it (role.ts, Frame.wayOut; ENEMIES-bosses.md
// l.144; LR29; LR471): a circle, a ring, a capsule, a sector (from its middle, or a piece of a ring), and
// several shapes that lock together and are checked as one mark.
//
// The frame's check is exact: it tries the few places where the nearest way out can stand. This file reads
// the plan's words a second way, by trying places on a fine net round the rider, and holds the exact answer
// between two such trials:
//   a place of the net that counts with room to spare, his straight ride to it clear of the boss's body
//     => the exact check says yes;
//   no place of the net that counts even with the net's own fineness given away, the body not counted at all
//     => the exact check says no.
// A case between the two is decided by neither and is counted as such.
//
// No number of the game is typed here: the shapes are sized by the ring, the rider's reach and the settings.
import { describe, expect, it } from 'vitest';
import { FRAME } from '../../../src/sim/boss/index';
import type { Shape, Vec } from '../../../src/sim/contract/index';
import { at, bossFixture, enter } from './helpers';
import type { BossFixture } from './helpers';

/** The net: so many steps out from the rider and so many round him. A fineness of the test. */
const OUT = 48;
const ROUND = 192;
/** The parts a length of the test is cut in. */
const PARTS = 8;
const TURN = 2 * Math.PI;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** How far a place is from a straight piece. */
function fromPiece(p: Vec, a: Vec, b: Vec): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}

/** The turn from one angle to another, from -half a turn to half a turn. */
const turnTo = (from: number, to: number): number => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** How far a place is from a shape's damage: nothing inside it. Exact, by the shape's own edges. */
function awayFrom(s: Shape, p: Vec): number {
  switch (s.kind) {
    case 'circle':
      return Math.max(0, away(p, s) - s.r);
    case 'ring': {
      const d = away(p, s);
      return Math.max(0, s.rInner - d, d - s.rOuter);
    }
    case 'capsule':
      return Math.max(0, fromPiece(p, { x: s.x0, y: s.y0 }, { x: s.x1, y: s.y1 }) - s.r);
    case 'sector': {
      const d = away(p, s);
      const off = d === 0 ? 0 : Math.abs(turnTo(s.dir, Math.atan2(p.y - s.y, p.x - s.x)));
      const inArc = off <= s.halfAngle;
      if (inArc && d >= s.rInner && d <= s.rOuter) return 0;
      // Its two arcs, where the place lies between its sides; its two sides everywhere.
      let least = Infinity;
      if (inArc) least = Math.min(Math.abs(d - s.rOuter), Math.abs(d - s.rInner));
      for (const side of [s.dir - s.halfAngle, s.dir + s.halfAngle]) least = Math.min(least, fromPiece(p, at(s, side, s.rInner), at(s, side, s.rOuter)));
      return least;
    }
    default:
      throw new Error('a shape the frame\'s way-out check does not take');
  }
}

interface Case { what: string; rider: Vec; tellS: number; marks: Shape[] }

/** The giant's fight of the fixture's level, its ring locked: the boss's body set at a place of the test. */
function ringed(): { f: BossFixture; ring: { x: number; y: number; r: number }; body: Vec; bodyR: number } {
  const f = bossFixture();
  const b = enter(f, 0);
  const ring = f.state.boss!.ring!;
  // The body stands half way out from the ring's middle.
  b.pos = { x: ring.x + ring.r / 2, y: ring.y };
  b.prev = { ...b.pos };
  return { f, ring, body: b.pos, bodyR: b.radius };
}

/** The two trials of a case on the net: a place that counts with room to spare, and a place that counts with the net's fineness given away. */
function tried(f: BossFixture, ring: { x: number; y: number; r: number }, body: Vec, bodyR: number, c: Case): { sure: boolean; may: boolean } {
  const n = f.data.number;
  const reach = Math.max(0, c.tellS - n('boss_reach_margin_s')) * n('knight_ride_speed_L_s');
  const clear = n('way_out_clear_L') / 2;
  const gap = n('boss_safe_gap_L') / 2;
  const knight = n('rider_body_radius_L');
  const far = reach + clear;
  // No place of the ground is farther from a place of the net than the net's two steps together.
  const fine = far / OUT + (far * TURN) / ROUND;
  let sure = false;
  let may = false;
  for (let i = 0; i <= OUT && !sure; i++) {
    for (let k = 0; k < (i === 0 ? 1 : ROUND) && !sure; k++) {
      const p = at(c.rider, (k * TURN) / ROUND, (far * i) / OUT);
      const fromMarks = Math.min(...c.marks.map((mark) => awayFrom(mark, p)));
      const inRing = ring.r - clear - away(p, ring);
      if (fromMarks >= gap - fine && inRing >= -fine) may = true;
      if (fromMarks < gap + fine || inRing < fine || away(p, c.rider) > far - fine) continue;
      if (away(p, body) < bodyR + clear + fine || fromPiece(body, c.rider, p) < bodyR + knight + fine) continue;
      sure = true;
    }
  }
  return { sure, may: may || sure };
}

/** The cases of a kind of mark: riders at a few places of the ring, tells of a few lengths. */
function casesOf(f: BossFixture, ring: { x: number; y: number; r: number }, body: Vec, marksOf: (rider: Vec, part: number) => { what: string; marks: Shape[] }): Case[] {
  const out: Case[] = [];
  const margin = f.data.number('boss_reach_margin_s');
  // Riders: near the ring's middle, at the wall away from the body, beside the body, at the wall behind it.
  const riders: Vec[] = [
    at(ring, TURN / PARTS, ring.r / PARTS),
    at(ring, TURN / 2 + TURN / PARTS, ring.r - f.data.number('rider_body_radius_L')),
    at(body, TURN / 4, ring.r / 4),
    at(ring, -TURN / (2 * PARTS), ring.r - f.data.number('rider_body_radius_L')),
  ];
  // Tells: from one that leaves a short ride to one that crosses the ring, in whole reach margins.
  for (const tells of [2, 3, 5, PARTS]) for (const rider of riders) for (let part = 1; part <= PARTS; part++) {
    const made = marksOf(rider, part);
    out.push({ what: `${made.what}, rider at (${(rider.x - ring.x).toFixed(2)}, ${(rider.y - ring.y).toFixed(2)}) from the ring's middle, a tell of ${tells} reach margins`, rider, tellS: margin * tells, marks: made.marks });
  }
  return out;
}

describe('the frame\'s way-out check on a role\'s shapes, held between two trials of places (role.ts, Frame.wayOut)', () => {
  const { f, ring, body, bodyR } = ringed();
  const fight = f.state.boss!;
  const gap = f.data.number('boss_safe_gap_L');
  const kinds: { name: string; marksOf: (rider: Vec, part: number) => { what: string; marks: Shape[] } }[] = [
    {
      name: 'a circle',
      marksOf: (rider, part) => ({ what: `a circle on the rider, ${part}/${PARTS} of the ring wide`, marks: [{ kind: 'circle', x: rider.x, y: rider.y, r: (ring.r * part) / PARTS }] }),
    },
    {
      name: 'a ring',
      marksOf: (rider, part) => {
        const d = away(rider, body);
        return { what: `a ring about the body through the rider, ${part}/${PARTS} of the ring wide`, marks: [{ kind: 'ring', x: body.x, y: body.y, rInner: Math.max(0, d - (ring.r * part) / (2 * PARTS)), rOuter: d + (ring.r * part) / (2 * PARTS) }] };
      },
    },
    {
      name: 'a capsule',
      marksOf: (rider, part) => {
        const dir = (TURN * part) / PARTS + Math.atan2(rider.y - body.y, rider.x - body.x);
        const a = at(rider, dir, ring.r);
        const b = at(rider, dir + TURN / 2, ring.r);
        return { what: `a lane through the rider, ${part}/${PARTS} of the ring in half width`, marks: [{ kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r: (ring.r * part) / PARTS }] };
      },
    },
    {
      name: 'two capsules with an aisle',
      marksOf: (rider, part) => {
        // Two long lanes with an aisle between them, the rider in one lane's edge: the aisle from under
        // boss_safe_gap_L wide to over it.
        const aisle = (gap * 2 * part) / PARTS;
        const half = ring.r / PARTS;
        const dir = Math.atan2(rider.y - ring.y, rider.x - ring.x) + TURN / 4;
        const lane = (off: number): Shape => {
          const mid = at(rider, dir + TURN / 4, off);
          const a = at(mid, dir, 2 * ring.r);
          const b = at(mid, dir + TURN / 2, 2 * ring.r);
          return { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r: half };
        };
        return { what: `two lanes, the aisle ${part}/${PARTS} of twice boss_safe_gap_L wide`, marks: [lane(0), lane(2 * half + aisle)] };
      },
    },
    {
      name: 'a sector from its middle',
      marksOf: (rider, part) => {
        const dir = Math.atan2(rider.y - body.y, rider.x - body.x);
        // From a narrow cone to a fan wider than a half turn.
        return { what: `a fan from the body at the rider, ${part}/${PARTS + 1} of a half turn each side`, marks: [{ kind: 'sector', x: body.x, y: body.y, dir, halfAngle: (TURN * part) / (2 * (PARTS + 1)), rInner: 0, rOuter: away(rider, body) + ring.r / 4 }] };
      },
    },
    {
      name: 'a piece of a ring',
      marksOf: (rider, part) => {
        const dir = Math.atan2(rider.y - body.y, rider.x - body.x);
        const d = away(rider, body);
        return { what: `a piece of a ring about the body over the rider, ${part}/${PARTS + 1} of a half turn each side`, marks: [{ kind: 'sector', x: body.x, y: body.y, dir, halfAngle: (TURN * part) / (2 * (PARTS + 1)), rInner: d / 2, rOuter: d + ring.r / PARTS }] };
      },
    },
    {
      name: 'several shapes',
      marksOf: (rider, part) => {
        const dir = Math.atan2(rider.y - ring.y, rider.x - ring.x);
        const a = at(rider, dir + TURN / 4, ring.r);
        const b = at(rider, dir - TURN / 4, ring.r);
        const size = (ring.r * part) / (2 * PARTS);
        const side = at(rider, dir + TURN / 2, size + gap);
        return {
          what: `a lane, a circle and a fan together, sized ${part}/${2 * PARTS} of the ring`,
          marks: [
            { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r: size / 2 },
            { kind: 'circle', x: side.x, y: side.y, r: size },
            { kind: 'sector', x: ring.x, y: ring.y, dir: dir + TURN / PARTS, halfAngle: TURN / (2 * PARTS), rInner: 0, rOuter: ring.r },
          ],
        };
      },
    },
  ];

  const counts: string[] = [];
  for (const kind of kinds) {
    it(`${kind.name}: yes wherever a place counts with room to spare, no wherever none counts at all`, () => {
      let yes = 0;
      let no = 0;
      let between = 0;
      const wrong: string[] = [];
      for (const c of casesOf(f, ring, body, kind.marksOf)) {
        // No case of this file has the knight over the body: that is the rider's own way (over.test.ts).
        expect(away(c.rider, body)).toBeGreaterThan(bodyR + f.data.number('rider_body_radius_L'));
        const t = tried(f, ring, body, bodyR, c);
        const answer = FRAME.wayOut(f.state, f.ctx, fight, c.rider, c.tellS, c.marks);
        if (t.sure) {
          yes += 1;
          if (!answer) wrong.push(`no, and a place counts with room to spare: ${c.what}`);
        } else if (!t.may) {
          no += 1;
          if (answer) wrong.push(`yes, and no place counts: ${c.what}`);
        } else between += 1;
      }
      counts.push(`${kind.name}: ${yes} yes, ${no} no, ${between} between the two trials`);
      expect(wrong).toEqual([]);
      // The kind is tried on both sides.
      expect(yes).toBeGreaterThan(0);
      expect(no).toBeGreaterThan(0);
    });
  }

  it('a mark of no shape leaves the rider where he stands: yes in the open ring', () => {
    expect(FRAME.wayOut(f.state, f.ctx, fight, at(ring, TURN / 2, ring.r / 2), f.data.number('boss_reach_margin_s') * 2, [])).toBe(true);
    console.log(`BOSSES P2 way out, exact against two trials: ${counts.join('; ')}`);
  });
});
