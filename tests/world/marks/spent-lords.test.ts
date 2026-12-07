// THE LOOK OF A SPENT STRIKE ON THE LORDS' MARKS: a swept cone, a beam's fan, a bent bolt's pieces (the
// marks painter's row named in the mail of MARKS 83, Dec 6, 2026, 5:46 PM MT: "the same three looks on a
// lord's beam and bent bolt (dev lay, held, red first), a sheet to you first"; numbers.ts, SPENT; paint.ts,
// paintSpent; src/sim/contract/README.md, `Hazard.seen`: "the fan of V1 Gate Sweep and the beam of F1 leave
// the floor bare for the rest of the strike, while the lord goes on sweeping ... Its phase, id, mark and
// place in the list stay; its maker goes on writing its shape"; src/sim/contract/seen.ts: "a mark laid under
// a spent group is 'spent' in its tell").
//
// THE LAW ASKED (game-plan/LEAD-RULINGS.md l.366, LR279: "A mark's outline stays whole and fixed from its
// first tell frame until its own strike ends"):
//   - A SWEPT CONE whose strike is handed as the whole fan with the part crossed beside it (sweep.ts,
//     sweepPart): spent, it lays the whole fan's outline and nothing that turns with the blade: the same
//     parts whatever part is handed, and the parts of the same fan with no word of a sweep.
//   - A BEAM'S FAN (sweep.ts, the print): spent, it lays the PRINT's outline, as its tell wore it from its
//     first tick, the same parts wherever the beam's middle line stands, and nothing of the beam: no stripe,
//     no core, no line of the beam's own. WHERE THE BEAM'S LINE IS NOT HANDED OR LIES OUTSIDE THE FAN the
//     strike that hurts falls back to the cone without the word (sweep.ts, beamHolds); a spent mark must
//     not: its outline stays the print's (a line that jumps between two shapes is no fixed outline).
//   - A PIECE OF A BENT BOLT in its tell under a spent group, asked to be painted as its share of the one
//     line (bolt-one.ts): spent, it lays its share of the ONE outline, the tell's own, whatever the thing's
//     two numbers say but the closed end (boltOver), and no fill and no head line; under `cold` and `dark`
//     the wash lies once on every place of the line.
//   - Each of them: the line above the bodies as the mark's with no word of being seen (under `dark`: none).
// Written BEFORE any change of the painter for it (red first); what was red and what stood green at the
// writing is said in the report. No picture is read. The sizes of the paint are the data's by name; the
// marks' own are the test's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import * as painter from '../../../src/world/marks/paint';
import * as numbers from '../../../src/world/marks/numbers';
import { count, item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L; the step of the places asked and their offset from a round place.
const POINT_L = 1 / 80;
const STEP = 0.05;
const OFF_X = 0.0031;
const OFF_Y = 0.0077;

const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const { SWEEP, TRACK, BOLT_ONE, STRIP } = numbers;

type Look = 'shell' | 'cold' | 'dark';
const LOOKS: readonly Look[] = ['shell', 'cold', 'dark'];
const byHand = (painter as unknown as { spentByHand?: (it: WorldItem, sink: WorldSink, look: Look) => void }).spentByHand;
const SPENT = 'spent';

function game(it: WorldItem): Part[] {
  const got = recorder(POINT_L, 0);
  painter.hazard(it, got.sink);
  return got.parts;
}
function hand(it: WorldItem, look: Look): Part[] {
  if (!byHand) throw new Error('src/world/marks/paint.ts says no spentByHand');
  const got = recorder(POINT_L, 0);
  byHand({ ...it, seen: SPENT } as WorldItem, got.sink, look);
  return got.parts;
}
const key = (p: Part): string => JSON.stringify(p);
const of = (parts: readonly Part[], ...colours: number[]): Part[] => parts.filter((p) => colours.includes(p.colour));
const LINES = [n.edge, n.palette.bright, STRIP.line];
/** The parts in the lines' colours that two paintings of one mark lay alike: its outline (a front stands elsewhere in each). */
const alike = (a: readonly Part[], b: readonly Part[]): Part[] => { const keys = new Set(b.map(key)); return of(a, ...LINES).filter((p) => keys.has(key(p))); };

// The fan of the test: a cone as a lord's, its point, its reach, its middle way and half its angle.
const FAN = { x: 4.2, y: -1.3, size: 7.5, angle: 0.4, arc: 0.7 } as const;
const fan = (more: Record<string, unknown>): WorldItem => item('hazard', { look: 'sector.Heavy', ...FAN, size2: 0, ...more } as Partial<WorldItem>);
// The parts its blade has crossed: early and late in the strike (middle way, half angle).
const PARTS = [{ angle: FAN.angle - FAN.arc + 0.1, arc: 0.1 }, { angle: FAN.angle - 0.2, arc: FAN.arc - 0.2 }] as const;
const SWEPT = `${SWEEP.word}.${SWEEP.asFilled}.${SWEEP.asKept}`;
// The beam: its breadth, and the middle lines it stands at in its strike: inside the fan, and one outside it.
const WIDE = 1.2;
const BEAM = `${SWEEP.word}.${SWEEP.asBeam}`;
const LINES_AT = [FAN.angle - FAN.arc + 0.05, FAN.angle, FAN.angle + FAN.arc - 0.05] as const;
const OUTSIDE = FAN.angle + FAN.arc + 0.4;

// The bolt of the test: half its breadth, its first end, its first way, each piece's length with the bend before it.
const R = 0.3;
const START = { x: 1.3, y: -0.9 };
const WAY = 0.35;
const PIECES = [{ len: 2.0, bend: 0 }, { len: 1.6, bend: 0.6 }, { len: 2.2, bend: -0.85 }] as const;
const ONE = `${TRACK.word}.${BOLT_ONE.word}`;
const joints = [{ ...START }];
const ways: number[] = [];
{
  let way = WAY;
  for (const p of PIECES) {
    way += p.bend;
    ways.push(way);
    const last = joints[joints.length - 1]!;
    joints.push({ x: last.x + Math.cos(way) * p.len, y: last.y + Math.sin(way) * p.len });
  }
}
const PATH: number[] = joints.flatMap((j, k) => {
  const out = k === 0 ? -R : k === joints.length - 1 ? R : 0;
  const a = ways[Math.min(k, ways.length - 1)]!;
  return [j.x + Math.cos(a) * out, j.y + Math.sin(a) * out];
});
const piece = (k: number, words: Record<string, unknown> = {}, more: Record<string, unknown> = {}): WorldItem =>
  ({ ...item('hazard', { id: k + 1, look: 'capsule.Hit', form: 'tell', t: 0.5, x: joints[k]!.x, y: joints[k]!.y, x2: joints[k + 1]!.x, y2: joints[k + 1]!.y, size: R, mark: ONE, ...more } as Partial<WorldItem>), boltPath: PATH, ...words }) as WorldItem;
/** How far a place lies from the middle line of the piece `k`. */
function off(k: number, x: number, y: number): number {
  const a = joints[k]!;
  const ux = Math.cos(ways[k]!);
  const uy = Math.sin(ways[k]!);
  const along = Math.min(PIECES[k]!.len, Math.max(0, (x - a.x) * ux + (y - a.y) * uy));
  return Math.hypot(x - a.x - ux * along, y - a.y - uy * along);
}

describe('the look of a spent strike on the lords\' marks (numbers.ts, SPENT; paint.ts, paintSpent)', () => {
  it('A SWEPT CONE, the whole fan with the part crossed beside it: the same parts whatever part is handed, and the parts of the fan with no word', () => {
    for (const look of LOOKS) {
      const plain = hand(fan({ form: 'live', t: 1 }), look).map(key);
      expect(plain.length, look).toBeGreaterThan(0);
      for (const part of PARTS) expect(hand(fan({ form: 'live', t: 1, mark: SWEPT, part }), look).map(key), `${look}, the part at ${part.angle}`).toEqual(plain);
      expect(hand(fan({ form: 'tell', t: 0.6, mark: SWEPT }), look).map(key), `${look}, in its tell`).toEqual(plain);
    }
  });

  it('A BEAM\'S FAN: the print\'s outline as its tell wore it, the same wherever the beam stands, and nothing of the beam', () => {
    const tellAt = (t: number): Part[] => game(fan({ form: 'tell', t, mark: BEAM, part: { wide: WIDE } }));
    const print = alike(tellAt(0), tellAt(0.5)).filter((p) => p.alpha === 1);
    expect(print.length).toBeGreaterThan(0);
    // The print is not the cone's: the outline of the same fan with no word lies elsewhere.
    expect(print.map(key)).not.toEqual(alike(game(fan({ form: 'tell', t: 0 })), game(fan({ form: 'tell', t: 0.5 }))).map(key));
    for (const line of LINES_AT) {
      const got = hand(fan({ form: 'live', t: 1, mark: BEAM, part: { wide: WIDE, angle: line } }), 'shell');
      expect(got.map(key), `the beam at ${line}`).toEqual(print.map(key));
      const cold = hand(fan({ form: 'live', t: 1, mark: BEAM, part: { wide: WIDE, angle: line } }), 'cold');
      expect(of(cold, ...LINES).map(key), `cold, the beam at ${line}`).toEqual(print.map(key));
      expect(of(cold, n.palette.core), `cold, the beam at ${line}: a core`).toEqual([]);
      for (const p of of(cold, n.palette.fill)) expect(p.alpha, 'the wash\'s strength').toBeCloseTo(n.washFrom, 12);
    }
    expect(hand(fan({ form: 'tell', t: 0.3, mark: BEAM, part: { wide: WIDE } }), 'shell').map(key), 'in its tell').toEqual(print.map(key));
  });

  it('A BEAM\'S FAN whose beam is not handed a line, or stands outside the fan: the spent outline is the print\'s still', () => {
    const tellAt = (t: number): Part[] => game(fan({ form: 'tell', t, mark: BEAM, part: { wide: WIDE } }));
    const print = alike(tellAt(0), tellAt(0.5)).filter((p) => p.alpha === 1).map(key);
    expect(hand(fan({ form: 'live', t: 1, mark: BEAM, part: { wide: WIDE, angle: OUTSIDE } }), 'shell').map(key), 'the line outside the fan').toEqual(print);
    expect(hand(fan({ form: 'live', t: 1, mark: BEAM, part: { wide: WIDE } }), 'shell').map(key), 'no line handed').toEqual(print);
    // Its line above the bodies with it.
    const lineOf = (more: Record<string, unknown>): string[] => hand(fan({ form: 'live', t: 1, mark: BEAM, line: true, ...more }), 'shell').map(key);
    expect(lineOf({ part: { wide: WIDE, angle: OUTSIDE } })).toEqual(lineOf({ part: { wide: WIDE, angle: FAN.angle } }));
  });

  it('A PIECE OF A BENT BOLT in its tell: its share of the ONE outline as the tell lays it, no fill, no head line, whatever boltTold says', () => {
    for (let k = 0; k < PIECES.length; k++) {
      const outline = alike(game(piece(k, { boltTold: 0.2 })), game(piece(k, { boltTold: 0.9 }))).filter((p) => p.alpha === 1);
      expect(outline.length, `piece ${k + 1}`).toBeGreaterThan(0);
      for (const told of [0, 0.2, 0.9, 1]) {
        const got = hand(piece(k, { boltTold: told }), 'shell');
        expect(got.map(key), `piece ${k + 1} at ${told}`).toEqual(outline.map(key));
      }
      // With no number of the thing the share of the outline is the same.
      expect(hand(piece(k), 'shell').map(key), `piece ${k + 1}, no number`).toEqual(outline.map(key));
    }
  });

  it('A BENT BOLT, spent: the wash of `cold` and of `dark` lies once on every place of the line, and no outline of one piece lies inside another', () => {
    const big = R + n.outsetL;
    for (const look of LOOKS) {
      const all = PIECES.map((_, k) => hand(piece(k, { boltTold: 0.5 }), look));
      const wash = all.flatMap((parts) => of(parts, n.palette.fill));
      const edges = all.flatMap((parts) => of(parts, ...LINES));
      let asked = 0;
      for (let x = START.x - 1 + OFF_X; x < START.x + 7; x += STEP) {
        for (let y = START.y - 1 + OFF_Y; y < START.y + 5; y += STEP) {
          const offs = PIECES.map((_, k) => off(k, x, y));
          const deep = Math.min(...offs);
          // Well inside the line's body: clear of the outline's two lines.
          if (deep < big - w.dark - w.pale * 2) {
            asked++;
            expect(count(edges, x, y), `${look}: an edge line inside the body at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(0);
            expect(count(wash, x, y), `${look}: the wash at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(look === 'shell' ? 0 : 1);
          }
        }
      }
      expect(asked, look).toBeGreaterThan(200);
    }
  });

  it('A BENT BOLT whose first piece is over (boltOver): the piece the number names lays its end toward the mouth closed, as its tell does', () => {
    const closed = alike(game(piece(1, { boltTold: 1, boltOver: 1 })), game(piece(1, { boltTold: 1, boltOver: 1 }, { t: 0.9 }))).filter((p) => p.alpha === 1);
    const open = hand(piece(1, { boltTold: 1 }), 'shell').map(key);
    const got = hand(piece(1, { boltTold: 1, boltOver: 1 }), 'shell').map(key);
    expect(got).not.toEqual(open);
    // Every part of the spent piece is one the tell lays, and the tell's outline holds no fewer.
    const keys = new Set(closed.map(key));
    for (const p of got) expect(keys.has(p), 'a part the tell does not lay').toBe(true);
  });

  it('the line above the bodies of each: as the mark\'s with no word of being seen; under `dark` none', () => {
    const marks: WorldItem[] = [fan({ form: 'live', t: 1, mark: SWEPT, part: PARTS[1], line: true }), fan({ form: 'live', t: 1, mark: BEAM, part: { wide: WIDE, angle: FAN.angle }, line: true }), piece(1, { boltTold: 0.5 }, { line: true })];
    for (const mark of marks) {
      const plain = game(mark).map(key);
      expect(plain.length).toBeGreaterThan(0);
      expect(hand(mark, 'shell').map(key)).toEqual(plain);
      expect(hand(mark, 'cold').map(key)).toEqual(plain);
      expect(hand(mark, 'dark')).toEqual([]);
    }
  });
});
