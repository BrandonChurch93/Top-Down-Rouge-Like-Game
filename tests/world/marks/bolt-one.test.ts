// THE BOLT OF SEVERAL PIECES PAINTED AS ONE LINE (the lead's rulings of Dec 6, 2026, 12:29 PM MT, point 3,
// and 1:00 PM MT, point 5: a bent mark the rules lay in straight pieces, each a hazard of its own, that the
// picture may draw as one thing; src/sim/contract/types.ts, Hazard.pieceOf; the scene builder's words of Dec
// 6, 2026, 1:37 PM MT, as he lists them: "every piece of a bent bolt in its tell is a capsule item ... each
// carries boltPath (x then y in L: mouth, each joint once, far tip; n pieces, n+1 places), THE SAME ARRAY on
// every piece ... a one-piece thing carries none ... until you paint as one: n capsules with a bead of
// double paint at each joint").
//
// THE LAW ASKED (numbers.ts, BOLT_ONE; src/world/marks/bolt-one.ts):
//   A painter is asked one item at a time and "keeps no memory between askings and reads nothing but its
//   item and its sink" (src/contracts/world.ts, WorldPainter). So each piece finds its own place in its
//   list by its two ends and lays ITS SHARE of the one line alone, cut straight at each joint on the line
//   that halves the bend, as a patch lays its share of a cast (patch.test.ts). Together:
//     - the wash is laid ONCE on every place of the line: no bead of double paint at a joint;
//     - ONE outline: no dark edge and no pale edge of a piece inside the line's own body, and the outline
//       whole round the outer side of every bend and round the two outer ends;
//     - the pale line above the bodies (R123) is the one outline's too;
//     - THE FRONT STAYS EACH PIECE'S OWN, laid inside its share alone: the scene builder's words of Dec 6,
//       2026, 2:01 PM MT (STATED by him, src/scenes/level/model.ts l.4536 to l.4547): "A piece that stays
//       listed in its tell carries its OWN tell's share ... Each piece has a liveAt of its own, later along
//       the line, so in one picture the pieces of one thing carry UNLIKE t, the far one the least." One
//       item cannot know the share of the whole thing's tell, so ONE band along the whole line is not
//       built here: it waits on a word of the scene's (said in the report).
//   IN THE TELL ALONE and only of a round-ended piece ("a piece is never listed on the ground with form
//   live", the same words). A list that is no list, a piece whose ends are not on its list, and a bend too
//   sharp to part the line at: the piece as today, and never a throw.
//   KNOWN AND NOT CURED HERE: the pieces go live from the mouth, so a piece's neighbour toward the mouth
//   may be gone while it still stands in its tell; its share is then cut at that joint with nothing beside
//   it. One item cannot know it (the same words: "t does not tell you a neighbour is gone").
//   THE LEVER: nothing is wired (the lead's rule of Dec 5, 2026, 3:56 AM MT: "I look before one is wired
//   into the game"). While `BOLT_ONE.inGame` is false a piece under its plain word is painted as today,
//   list or no list; the one line is asked by its name (the sheet's page hands it by hand).
//
// THE RED (Dec 6, 2026, 2:04 PM MT, on a9b6bdc1's painter): 6 failed, 6 passed of 12. ONE EDIT AFTER THE
// RED, at the cure: the outline's test asks the tell's first frame. At half the tell the middle piece's own
// head line lay under six of the places asked on the first piece's round end, a dark part that is no edge.
// It was run again on the painter of before the cure and is red there too (said in the report).
// Written BEFORE the painter (red first). The items carry the word and the list by hand: the contract's
// item does not carry `boltPath` on this tree, so it is laid on by a cast. No picture is read. The sizes of
// the paint are the data's by name; the line's own are the test's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { hazard } from '../../../src/world/marks/paint';
import * as numbers from '../../../src/world/marks/numbers';
import { item, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L; the step of the places asked and their offset from a round
// place (so that no place asked lies on a seam of two pieces); how near an outline, a joint's parting line
// or the band's head a place is not asked; the most parts one piece of the line may be laid in.
const POINT_L = 1 / 80;
const STEP = 0.02;
const OFF_X = 0.0031;
const OFF_Y = 0.0077;
const SEAM = 0.006;
const PARTS_MOST = 400;
// The line of the test: half its breadth, the first end of its middle line, its first way, and each piece's
// length with the bend before it (radians, to the left and to the right).
const R = 0.3;
const START = { x: 1.3, y: -0.9 };
const WAY = 0.35;
const PIECES = [{ len: 2.0, bend: 0 }, { len: 1.6, bend: 0.6 }, { len: 2.2, bend: -0.85 }] as const;
// A line too sharply bent for its length: two pieces shorter than the line is broad, at nearly a right angle.
const SHARP = [{ len: 0.5, bend: 0 }, { len: 0.5, bend: 1.5 }] as const;

const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const under = n.outsetL - w.dark - w.pale / 2;

const one = (numbers as unknown as { BOLT_ONE?: { word: string; inGame: boolean } }).BOLT_ONE;
/** The word that asks the one line by name; the plain word of a Bolt line. */
const BY_NAME = `${numbers.TRACK.word}.${one?.word}`;
const PLAIN = numbers.TRACK.word;

interface Line { joints: { x: number; y: number }[]; ways: number[]; lens: number[]; path: number[]; r: number }
/** A line of pieces: the ends of its pieces' middle lines, and the list the scene hands (the mouth, each joint once, the tip). */
function lineOf(pieces: readonly { len: number; bend: number }[], r = R): Line {
  const joints = [{ ...START }];
  const ways: number[] = [];
  let way = WAY;
  for (const p of pieces) {
    way += p.bend;
    ways.push(way);
    const last = joints[joints.length - 1]!;
    joints.push({ x: last.x + Math.cos(way) * p.len, y: last.y + Math.sin(way) * p.len });
  }
  const path: number[] = [];
  joints.forEach((j, k) => {
    const out = k === 0 ? -r : k === joints.length - 1 ? r : 0;
    const a = ways[Math.min(k, ways.length - 1)]!;
    path.push(j.x + Math.cos(a) * out, j.y + Math.sin(a) * out);
  });
  return { joints, ways, lens: pieces.map((p) => p.len), path, r };
}
const LINE = lineOf(PIECES);

/** The item of the `k`th piece: a capsule along its middle line, the list laid on it by hand. */
function piece(line: Line, k: number, more: Partial<WorldItem> = {}, list: unknown = line.path): WorldItem {
  const a = line.joints[k]!;
  const b = line.joints[k + 1]!;
  return { ...item('hazard', { id: k + 1, look: 'capsule.Hit', form: 'tell', t: 0.5, x: a.x, y: a.y, x2: b.x, y2: b.y, size: line.r, mark: BY_NAME, ...more }), boltPath: list } as WorldItem;
}
/** The same piece with no list. */
function bare(line: Line, k: number, more: Partial<WorldItem> = {}): WorldItem {
  const { boltPath: _none, ...rest } = piece(line, k, more) as WorldItem & { boltPath?: unknown };
  return rest as WorldItem;
}
function paint(it: WorldItem): Part[] {
  const got = recorder(POINT_L, 0);
  hazard(it, got.sink);
  return got.parts;
}
const washes = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.fill);
const cores = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.core);
const darks = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.edge && p.alpha === 1);

/** A place on a piece's middle line: how far along it (0 to its length, held), and how far the place lies from it. */
function onPiece(line: Line, k: number, x: number, y: number): { along: number; raw: number; off: number } {
  const a = line.joints[k]!;
  const ux = Math.cos(line.ways[k]!);
  const uy = Math.sin(line.ways[k]!);
  const raw = (x - a.x) * ux + (y - a.y) * uy;
  const along = Math.min(line.lens[k]!, Math.max(0, raw));
  return { along, raw, off: Math.hypot(x - a.x - ux * along, y - a.y - uy * along) };
}
/**
 * How far a place lies from the line's middle line, the piece whose share it stands in (the nearest; round
 * the outer side of a bend, where two are as near, the one on whose side of the line that halves the bend
 * it lies), and how far along THAT piece it stands, not held (before its first end: below 0).
 */
function onLine(line: Line, x: number, y: number): { off: number; k: number; raw: number } {
  let best = { off: Infinity, k: 0, raw: 0 };
  for (let k = 0; k < line.lens.length; k++) {
    const at = onPiece(line, k, x, y);
    let nearer = at.off < best.off - 1e-9;
    if (!nearer && k > 0 && Math.abs(at.off - best.off) <= 1e-9) {
      const j = line.joints[k]!;
      nearer = (x - j.x) * (Math.cos(line.ways[k - 1]!) + Math.cos(line.ways[k]!)) + (y - j.y) * (Math.sin(line.ways[k - 1]!) + Math.sin(line.ways[k]!)) > 0;
    }
    if (nearer) best = { off: at.off, k, raw: at.raw };
  }
  return best;
}
/** How many pieces' bodies, each grown by `g`, a place lies in. */
const piecesAt = (line: Line, x: number, y: number, g: number): number => line.lens.filter((_, k) => onPiece(line, k, x, y).off < line.r + g).length;
/** How far a place lies from the nearest line that halves a bend, the line taken whole. */
function fromParting(line: Line, x: number, y: number): number {
  let least = Infinity;
  for (let k = 1; k < line.lens.length; k++) {
    const mx = Math.cos(line.ways[k - 1]!) + Math.cos(line.ways[k]!);
    const my = Math.sin(line.ways[k - 1]!) + Math.sin(line.ways[k]!);
    const j = line.joints[k]!;
    least = Math.min(least, Math.abs(((x - j.x) * mx + (y - j.y) * my) / Math.hypot(mx, my)));
  }
  return least;
}
/** The places of a lattice over the whole painted line. */
function* field(line: Line): Generator<[number, number]> {
  const reach = line.r + n.outsetL + STEP;
  const xs = line.joints.map((j) => j.x);
  const ys = line.joints.map((j) => j.y);
  for (let py = Math.min(...ys) - reach + OFF_Y; py <= Math.max(...ys) + reach; py += STEP) {
    for (let px = Math.min(...xs) - reach + OFF_X; px <= Math.max(...xs) + reach; px += STEP) yield [px, py];
  }
}
/** Places along the outline of the `k`th piece's own capsule grown by `g`: its two sides and its two round ends. */
function* rimOf(line: Line, k: number, g: number): Generator<[number, number]> {
  const a = line.joints[k]!;
  const b = line.joints[k + 1]!;
  const way = line.ways[k]!;
  const ux = Math.cos(way);
  const uy = Math.sin(way);
  const big = line.r + g;
  for (let s = STEP / 2; s < line.lens[k]!; s += STEP) {
    for (const side of [-1, 1]) yield [a.x + ux * s - uy * big * side, a.y + uy * s + ux * big * side];
  }
  for (let i = 0; i < 180; i++) {
    const turn = (i + 0.5) * (Math.PI / 180) - Math.PI / 2;
    yield [b.x + Math.cos(way + turn) * big, b.y + Math.sin(way + turn) * big];
    yield [a.x - Math.cos(way + turn) * big, a.y - Math.sin(way + turn) * big];
  }
}
const same = (a: readonly Part[], b: readonly Part[]): boolean => a.length === b.length && a.every((p, i) => JSON.stringify(p) === JSON.stringify(b[i]));

describe('the pieces of a bent bolt are painted as one line, each its share, asked by name', () => {
  it('the test\'s own line reads true: under the plain word, with no list, each piece lays its wash once on its own capsule and nowhere else', () => {
    for (let k = 0; k < PIECES.length; k++) {
      const at = reader(washes(paint(bare(LINE, k, { mark: PLAIN }))));
      let inside = 0;
      for (const [x, y] of field(LINE)) {
        const off = onPiece(LINE, k, x, y).off;
        if (Math.abs(off - (R + under)) < SEAM) continue;
        expect(at(x, y)).toBe(off < R + under ? 1 : 0);
        if (off < R + under) inside++;
      }
      expect(inside).toBeGreaterThan(2000);
    }
  });

  it('the lever: nothing is wired; under the plain word a piece with its list is painted as with none, part for part', () => {
    expect(one?.inGame).toBe(false);
    for (let k = 0; k < PIECES.length; k++) expect(same(paint(piece(LINE, k, { mark: PLAIN })), paint(bare(LINE, k, { mark: PLAIN })))).toBe(true);
  });

  it('by name a piece is round-ended, as the Bolt line it is: with no list it is painted as under the plain word, part for part', () => {
    for (let k = 0; k < PIECES.length; k++) expect(same(paint(bare(LINE, k)), paint(bare(LINE, k, { mark: PLAIN })))).toBe(true);
  });

  it('the wash is laid ONCE on every place of the line: no bead of double paint at a joint, and no place of the line left bare', () => {
    const all = PIECES.map((_, k) => reader(washes(paint(piece(LINE, k)))));
    let beads = 0;
    for (const [x, y] of field(LINE)) {
      const off = onLine(LINE, x, y).off;
      if (Math.abs(off - (R + under)) < SEAM || fromParting(LINE, x, y) < SEAM) continue;
      const laid = all.reduce((sum, at) => sum + at(x, y), 0);
      expect(laid).toBe(off < R + under ? 1 : 0);
      if (piecesAt(LINE, x, y, under) > 1) beads++;
    }
    // The places where two pieces' own capsules lie over one another: the test asked the joints.
    expect(beads).toBeGreaterThan(1000);
  });

  it('ONE outline: no dark edge of a piece inside the line\'s body, and the dark edge whole where the line ends', () => {
    // At the tell's first frame: no band's head stands yet, so every dark part asked is an edge's.
    const at = PIECES.map((_, k) => reader(darks(paint(piece(LINE, k, { t: 0 })))));
    let outline = 0;
    let inside = 0;
    for (let k = 0; k < PIECES.length; k++) {
      for (const [x, y] of rimOf(LINE, k, n.outsetL - w.dark / 2)) {
        // How deep the place lies in another piece's painted body.
        const deep = Math.max(...PIECES.map((_, j) => (j === k ? -Infinity : R + n.outsetL - onPiece(LINE, j, x, y).off)));
        // The dark line is laid on under the pale line to the pale line's middle (line-join.test.ts): a
        // place no deeper than that in another piece may lie in that piece's own outline, and is not asked.
        if (Math.abs(deep - (w.dark + w.pale / 2) / 2) < (w.dark + w.pale / 2) / 2 + SEAM) continue;
        const laid = at.reduce((sum, on) => sum + (on(x, y) > 0 ? 1 : 0), 0);
        if (deep < 0) { expect(laid).toBe(1); outline++; } else { expect(laid).toBe(0); inside++; }
      }
    }
    expect(outline).toBeGreaterThan(800);
    expect(inside).toBeGreaterThan(100);
  });

  it('the pale line above the bodies (R123) stands on the one outline alone: none of it inside another piece', () => {
    const lines = PIECES.map((_, k) => paint(piece(LINE, k, { line: true })));
    for (const parts of lines) expect(parts.every((p) => p.colour === n.palette.bright && p.alpha === 1)).toBe(true);
    const at = lines.map((p) => reader(p));
    let outline = 0;
    let inside = 0;
    for (let k = 0; k < PIECES.length; k++) {
      for (const [x, y] of rimOf(LINE, k, n.outsetL - w.dark - w.pale / 2)) {
        const deep = Math.max(...PIECES.map((_, j) => (j === k ? -Infinity : R + n.outsetL - onPiece(LINE, j, x, y).off)));
        if (Math.abs(deep - (w.dark + w.pale / 2)) < w.pale / 2 + SEAM) continue;
        const laid = at.reduce((sum, on) => sum + (on(x, y) > 0 ? 1 : 0), 0);
        if (deep < w.dark + w.pale / 2) { expect(laid).toBe(1); outline++; } else { expect(laid).toBe(0); inside++; }
      }
    }
    expect(outline).toBeGreaterThan(800);
    expect(inside).toBeGreaterThan(100);
  });

  it('the front stays each piece\'s own, inside its share alone: behind a piece\'s head its share is filled once, ahead of it not, and none of it lies in a neighbour\'s share', () => {
    const out = R + under;
    // How near a head a place is not asked: the head's own lines and the slices of a round end.
    const near = w.pale + w.surround * 2 + SEAM * 2;
    for (const t of [0.3, 0.5, 0.8]) {
      const all = PIECES.map((_, k) => reader(cores(paint(piece(LINE, k, { t })))));
      let filled = 0;
      let bare = 0;
      for (const [x, y] of field(LINE)) {
        const on = onLine(LINE, x, y);
        const head = -out + t * (LINE.lens[on.k]! + out * 2);
        if (on.off > R + under - SEAM || fromParting(LINE, x, y) < SEAM || Math.abs(on.raw - head) < near) continue;
        const laid = all.reduce((sum, at) => sum + at(x, y), 0);
        if (on.raw < head) { expect(laid).toBe(1); filled++; } else { expect(laid).toBe(0); bare++; }
      }
      expect(filled).toBeGreaterThan(1000);
      expect(bare).toBeGreaterThan(1000);
    }
  });

  it('in the strike (form live) a piece is the whole capsule, as with no list', () => {
    for (let k = 0; k < PIECES.length; k++) {
      const more = { form: 'live', t: 1 } as Partial<WorldItem>;
      expect(same(paint(piece(LINE, k, more)), paint(bare(LINE, k, more)))).toBe(true);
    }
  });

  it('a list that is no list, or that does not hold the piece\'s two ends, throws nothing and the piece is painted as with none', () => {
    const alone = paint(bare(LINE, 1));
    const moved = LINE.path.map((v, i) => (i === 2 ? v + 0.01 : v));
    for (const list of [null, 'a line', 7, [], [1, 2], LINE.path.slice(0, 5), LINE.path.map(() => Number.NaN), [...LINE.path.slice(0, 3), 'x', ...LINE.path.slice(4)], [{ x: 0, y: 0 }], moved, LINE.path.slice(0, 4)]) {
      expect(same(paint(piece(LINE, 1, {}, list)), alone)).toBe(true);
    }
  });

  it('a bend too sharp to part the line at (the pieces shorter than the line is broad there) leaves both pieces whole, as with no list', () => {
    const line = lineOf(SHARP);
    for (let k = 0; k < SHARP.length; k++) {
      expect(same(paint(piece(line, k)), paint(bare(line, k)))).toBe(true);
    }
  });

  it('a square-ended piece (a stampede\'s, by its plain word) is painted as with no list', () => {
    for (let k = 0; k < PIECES.length; k++) expect(same(paint(piece(LINE, k, { mark: 'stampede' })), paint(bare(LINE, k, { mark: 'stampede' })))).toBe(true);
  });

  it('what a piece of the line costs is bounded', () => {
    for (let k = 0; k < PIECES.length; k++) {
      const parts = paint(piece(LINE, k)).length;
      if (process.env['MARKS_BOLT_SAY']) console.log(`piece ${k} of a line of ${PIECES.length}: ${parts} parts, alone ${paint(bare(LINE, k)).length}`);
      expect(parts).toBeLessThanOrEqual(PARTS_MOST);
    }
  });
});
