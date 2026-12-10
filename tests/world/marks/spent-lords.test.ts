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
//   - A PIECE OF A BENT BOLT: spent, in its tell or in its strike, it lays its own outline as its tell lays
//     it and nothing inside it, whatever the contract's words of the bolt beside it say (boltPath,
//     boltTold, boltOver). Until MARKS 200 each piece was a lane with round ends of its own and that
//     outline the whole capsule's; since MARKS 200 (bolt-one.ts, the lever BOLT_ONE.inGame on, PICK 85 (d))
//     a piece's tell lays its share of the one line, and so does its print: the pieces of a spent bolt
//     wear ONE outline (the lead's look of MARKS 84, Dec 6, 2026, 9:50 PM MT: "(b) the seam of a listless
//     spent bolt waits for BOLT_ONE: YES"). The clause below is as it was written: it asks the tell the
//     game lays. That the tells' outlines together are one outline is bolt-one.test.ts's.
//   - Each of them: the line above the bodies as the mark's with no word of being seen.
// THE LOOK IS RULED (the lead, Dec 6, 2026, 5:56 PM MT: "THE LOOK IS shell ... cold and dark are DROPPED ...
// shell ALONE on the beam of a lord and on the bent bolt"): the first writing of this file asked the three
// looks by name; what it asked of the two dropped is taken out (said in the report).
// WIRED (the lead's order of Dec 6, 2026, 9:50 PM MT): the game's row `hazard` is asked, and nothing by hand.
// Laid BEFORE the painter on the main of round T54 with MARKS 85 and 86 (red first); what was red is said in
// the report. No picture is read. The sizes of the paint are the data's by name; the
// marks' own are the test's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers } from '../../../src/world/marks/index';
import * as painter from '../../../src/world/marks/paint';
import * as numbers from '../../../src/world/marks/numbers';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L.
const POINT_L = 1 / 80;

const n = paintNumbers();
const { SWEEP, TRACK, STRIP } = numbers;

const SPENT = 'spent';

function game(it: WorldItem): Part[] {
  const got = recorder(POINT_L, 0);
  painter.hazard(it, got.sink);
  return got.parts;
}
/** The item with the contract's word of a spent strike, through the game's row. */
function hand(it: WorldItem): Part[] {
  return game({ ...it, seen: SPENT } as WorldItem);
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
  ({ ...item('hazard', { id: k + 1, look: 'capsule.Hit', form: 'tell', t: 0.5, x: joints[k]!.x, y: joints[k]!.y, x2: joints[k + 1]!.x, y2: joints[k + 1]!.y, size: R, mark: TRACK.word, ...more } as Partial<WorldItem>), boltPath: PATH, ...words }) as WorldItem;
describe('the look of a spent strike on the lords\' marks (numbers.ts, SPENT; paint.ts, paintSpent)', () => {
  it('A SWEPT CONE, the whole fan with the part crossed beside it: the same parts whatever part is handed, and the parts of the fan with no word', () => {
    const plain = hand(fan({ form: 'live', t: 1 })).map(key);
    expect(plain.length).toBeGreaterThan(0);
    for (const part of PARTS) expect(hand(fan({ form: 'live', t: 1, mark: SWEPT, part })).map(key), `the part at ${part.angle}`).toEqual(plain);
    expect(hand(fan({ form: 'tell', t: 0.6, mark: SWEPT })).map(key), 'in its tell').toEqual(plain);
  });

  it('A BEAM\'S FAN: the print\'s outline as its tell wore it, the same wherever the beam stands, and nothing of the beam', () => {
    const tellAt = (t: number): Part[] => game(fan({ form: 'tell', t, mark: BEAM, part: { wide: WIDE } }));
    const print = alike(tellAt(0), tellAt(0.5)).filter((p) => p.alpha === 1);
    expect(print.length).toBeGreaterThan(0);
    // The print is not the cone's: the outline of the same fan with no word lies elsewhere.
    expect(print.map(key)).not.toEqual(alike(game(fan({ form: 'tell', t: 0 })), game(fan({ form: 'tell', t: 0.5 }))).map(key));
    for (const line of LINES_AT) {
      const got = hand(fan({ form: 'live', t: 1, mark: BEAM, part: { wide: WIDE, angle: line } }));
      expect(got.map(key), `the beam at ${line}`).toEqual(print.map(key));
    }
    expect(hand(fan({ form: 'tell', t: 0.3, mark: BEAM, part: { wide: WIDE } })).map(key), 'in its tell').toEqual(print.map(key));
  });

  it('A BEAM\'S FAN whose beam is not handed a line, or stands outside the fan: the spent outline is the print\'s still', () => {
    const tellAt = (t: number): Part[] => game(fan({ form: 'tell', t, mark: BEAM, part: { wide: WIDE } }));
    const print = alike(tellAt(0), tellAt(0.5)).filter((p) => p.alpha === 1).map(key);
    expect(hand(fan({ form: 'live', t: 1, mark: BEAM, part: { wide: WIDE, angle: OUTSIDE } })).map(key), 'the line outside the fan').toEqual(print);
    expect(hand(fan({ form: 'live', t: 1, mark: BEAM, part: { wide: WIDE } })).map(key), 'no line handed').toEqual(print);
    // Its line above the bodies with it.
    const lineOf = (more: Record<string, unknown>): string[] => hand(fan({ form: 'live', t: 1, mark: BEAM, line: true, ...more })).map(key);
    expect(lineOf({ part: { wide: WIDE, angle: OUTSIDE } })).toEqual(lineOf({ part: { wide: WIDE, angle: FAN.angle } }));
  });

  it('A PIECE OF A BENT BOLT, in its tell and in its strike: its own outline whole as its tell lays it, no fill, whatever the words of the bolt beside it say', () => {
    for (let k = 0; k < PIECES.length; k++) {
      const outline = alike(game(piece(k, {}, { t: 0.2 })), game(piece(k, {}, { t: 0.9 }))).filter((p) => p.alpha === 1);
      expect(outline.length, `piece ${k + 1}`).toBeGreaterThan(0);
      for (const words of [{}, { boltTold: 0 }, { boltTold: 0.6 }, { boltTold: 1, boltOver: 1 }]) {
        expect(hand(piece(k, words)).map(key), `piece ${k + 1} in its tell, ${JSON.stringify(words)}`).toEqual(outline.map(key));
        expect(hand(piece(k, words, { form: 'live', t: 1 })).map(key), `piece ${k + 1} in its strike, ${JSON.stringify(words)}`).toEqual(outline.map(key));
      }
      expect(of(hand(piece(k)), n.palette.fill, n.palette.core), `piece ${k + 1}: wash or fill`).toEqual([]);
    }
  });

  it('the line above the bodies of each: as the mark\'s with no word of being seen', () => {
    const marks: WorldItem[] = [fan({ form: 'live', t: 1, mark: SWEPT, part: PARTS[1], line: true }), fan({ form: 'live', t: 1, mark: BEAM, part: { wide: WIDE, angle: FAN.angle }, line: true }), piece(1, { boltTold: 0.5 }, { line: true })];
    for (const mark of marks) {
      const plain = game(mark).map(key);
      expect(plain.length).toBeGreaterThan(0);
      expect(hand(mark).map(key)).toEqual(plain);
    }
  });
});
