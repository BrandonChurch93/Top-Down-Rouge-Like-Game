// THE BOLT OF SEVERAL PIECES WEARS ONE FILL AND ONE HEAD LINE, AND A CLOSED END WHERE ITS FIRST PIECES ARE
// OVER (the marks painter's R-BOLT-1 and R-BOLT-2 of MARKS 72; the lead's yes of Dec 6, 2026, 2:25 PM MT;
// the row named and his yes of 5:03 PM MT: "the reader of boltTold and boltOver (a bolts one fill and closed
// end), red first on a dev lay, BOLT_ONE.inGame left off, a sheet to me first"; the contract's words,
// src/contracts/world.ts, WorldItem.boltTold: "how far the tell of the thing's FIRST piece has run, a share
// from 0 to 1 ... The same number on every item of the thing in one picture ... With it a painter lays ONE
// fill along the whole line of boltPath and one head line, so that no edge of a fill lies on a cut between
// two pieces"; WorldItem.boltOver: "how many of the first places of boltPath lie behind pieces that are over
// ... With it a painter closes the end toward the mouth round, with its outline, as a capsule's: the line it
// lays begins at the place of boltPath that the number names").
//
// THE LAW ASKED (src/world/marks/bolt-one.ts, boltFront; numbers.ts, BOLT_ONE):
//   A painter is asked one item at a time and keeps nothing, so each piece lays ITS SHARE of the one fill,
//   as it lays its share of the one wash and of the one outline (bolt-one.test.ts). With `boltTold`:
//     - THE HEAD stands at that share of the painted length of the whole line, measured along the pieces'
//       middle lines from the painted back end of the first to the painted far end of the last, as the head
//       of one piece stands on its own length (GAME-PLAN-settings.md l.135);
//     - AT A BEND THE HEAD TURNS about the inner corner of the fill (where the two inner sides of the fill
//       meet), evenly with the way run, from square across the piece before the bend to square across the
//       piece after it: nothing of the line is passed twice and nothing is skipped, and the head never
//       jumps;
//     - behind the head the fill lies ONCE on every place of the line, ahead of it nowhere;
//     - ONE head line, on the head, and no other pale or dark line inside the line's body;
//     - the wash is of ONE strength on every piece, the thing's (the pieces' own `t` are unlike);
//     - a piece's own `t` is read no more.
//   With `boltOver` (a whole number from 1 on): the piece the number names lays its end toward the mouth
//   whole, round, with its outline and its pale line above the bodies; the thing is told (the fill whole).
//   With `boltGround` (MARKS 202, Dec 9, 2026; the contract's word of that day, WorldItem.boltGround, the
//   contract builder's 92e5f46b: "the place of boltPath at which the first piece still listed on the ground
//   begins: the count of the thing's pieces, from its first and with no piece skipped, that are listed on
//   the ground no more: over, or flying as the shot; a whole number from boltOver to the list's places less
//   one ... With it a painter of the mark on the ground lays nothing under a piece that flies: the line on
//   the ground begins at the place of boltPath that the number names ... Absent: ... a painter begins the
//   ground line at boltOver as before the number"): the piece THAT number names lays the round closed end,
//   as the piece a count of pieces over names does, part for part, and the thing is told; a number that
//   is no whole number from the count over to the pieces of the list is no word: the line begins at the
//   count over. The word is read by its name off the item: it stands in the contract of this tree once the
//   contract's sha is in a main under it; the test lays it by hand as it lays the other two.
//   PICKS, each said in the report:
//     - a share that is a number outside 0 to 1 is held to 0 or 1, as `t` is; one that is no number is no
//       word: the piece as before the number;
//     - a count that is no whole number from 0 to the pieces of the list is no word: none over;
//     - a piece BEFORE the number that is listed in its tell all the same is painted whole, as with no
//       list: a danger mark the scene lists is never left out (BUILD-57);
//     - a line that cannot be parted at one of its joints, or whose bends lie so near that two turns of the
//       head would meet on one piece, wears no one fill: every piece its own, as before the number.
//   THE LEVER IS ON (MARKS 200, Dec 9, 2026, the keeper's row O1841; PICK 85 of numbers.ts; said whole in
//   bolt-one.test.ts): a piece wears this whatever its word; the pieces of this file carry none, as the
//   rules lay a bent bolt's. The name `boltLine.one` this file asked by is gone with the lever's off.
//
// THE RED (Dec 6, 2026, on the painter of MARKS 72 with the contract's e05eb983 joined): said in the report.
// Written BEFORE the painter (red first). No picture is read. The sizes of the paint are the data's by
// name; the line's own are the test's.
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
// place; how near an outline or a joint's parting line a place is not asked; the most parts one piece of
// the line may be laid in; how fine the test walks along a line it measures.
const POINT_L = 1 / 80;
const STEP = 0.02;
const OFF_X = 0.0031;
const OFF_Y = 0.0077;
const SEAM = 0.006;
const PARTS_MOST = 500;
const WALK = 0.001;
// The line of the test: half its breadth, the first end of its middle line, its first way, and each piece's
// length with the bend before it (radians, to the left and to the right).
const R = 0.3;
const START = { x: 1.3, y: -0.9 };
const WAY = 0.35;
const PIECES = [{ len: 2.0, bend: 0 }, { len: 1.6, bend: 0.6 }, { len: 2.2, bend: -0.85 }] as const;
// A line too sharply bent for its length: two pieces shorter than the line is broad, at nearly a right angle.
const SHARP = [{ len: 0.5, bend: 0 }, { len: 0.5, bend: 1.5 }] as const;
// The pieces' own shares in one picture, unlike, the far one the least (the scene builder's words of Dec 6,
// 2026, 2:01 PM MT), and a second set, to show that none of them is read.
const OWN = [0.7, 0.55, 0.4] as const;
const OTHER = [0.1, 0.9, 0.2] as const;

const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const under = n.outsetL - w.dark - w.pale / 2;
const BIG = R + under;

const one = (numbers as unknown as { BOLT_ONE?: { inGame: boolean } }).BOLT_ONE;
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
const LAST = PIECES.length - 1;
// AN EVEN LINE ON A CIRCLE, its pieces shorter than its paint is broad, as the rules lay the Lure Bolt
// (bolt-one.test.ts, its second describe; MARKS 200): half the breadth, the count of pieces, the length from
// joint to joint and the bend at every joint. The test's own numbers. And the shares asked of it: in the
// round end at the mouth, along the line, and in the round end at the tip.
const EVEN_R = 0.125;
const EVEN_OF = [{ pieces: 10, chord: 0.844, bend: 0.119 }, { pieces: 10, chord: 0.383, bend: -0.234 }] as const;
const EVEN_TOLD = [0.04, 0.21, 0.5, 0.68, 0.97] as const;
// How many slices at the least a round end's band is laid in is the painter's (paint.ts, END_SLICES, 32); the test's own, coarser: a sixteenth of the fill's half breadth.
const SLICES_OF_AN_END = 16;
// How far inside the rim of a whole round end the fill is asked, in L: nearer than a slice of a sliced end would reach (a thirty-second of the fill's half breadth and more).
const RIM_IN = 0.006;
const EVEN = EVEN_OF.map((of) => lineOf(Array.from({ length: of.pieces }, (_, k) => ({ len: of.chord - (k === 0 || k === of.pieces - 1 ? EVEN_R : 0), bend: k === 0 ? 0 : of.bend })), EVEN_R));

type Words = { boltTold?: unknown; boltOver?: unknown; boltGround?: unknown };
/** The item of the `k`th piece: a capsule along its middle line, in its tell at its own share, the list and the two numbers laid on it by hand. */
function piece(line: Line, k: number, words: Words = {}, more: Partial<WorldItem> = {}, own: readonly number[] = OWN): WorldItem {
  const a = line.joints[k]!;
  const b = line.joints[k + 1]!;
  return { ...item('hazard', { id: k + 1, look: 'capsule.Hit', form: 'tell', t: own[k] ?? 0.5, x: a.x, y: a.y, x2: b.x, y2: b.y, size: line.r, ...more }), boltPath: line.path, ...words } as WorldItem;
}
function paint(it: WorldItem): Part[] {
  const got = recorder(POINT_L, 0);
  hazard(it, got.sink);
  return got.parts;
}
const washes = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.fill);
const cores = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.core);
const darks = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.edge && p.alpha === 1);
const pales = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.bright && p.alpha === 1);
const same = (a: readonly Part[], b: readonly Part[]): boolean => a.length === b.length && a.every((p, i) => JSON.stringify(p) === JSON.stringify(b[i]));

/** A place on a piece's middle line: how far along it (0 to its length, held), not held, and how far the place lies from it. */
function onPiece(line: Line, k: number, x: number, y: number): { along: number; raw: number; off: number } {
  const a = line.joints[k]!;
  const ux = Math.cos(line.ways[k]!);
  const uy = Math.sin(line.ways[k]!);
  const raw = (x - a.x) * ux + (y - a.y) * uy;
  const along = Math.min(line.lens[k]!, Math.max(0, raw));
  return { along, raw, off: Math.hypot(x - a.x - ux * along, y - a.y - uy * along) };
}
/** The piece in whose share a place stands (the nearest; where two are as near, by the line that halves the bend), from the piece `from` on. */
function onLine(line: Line, x: number, y: number, from = 0): { off: number; k: number; raw: number } {
  let best = { off: Infinity, k: from, raw: 0 };
  for (let k = from; k < line.lens.length; k++) {
    const at = onPiece(line, k, x, y);
    let nearer = at.off < best.off - 1e-9;
    if (!nearer && k > from && Math.abs(at.off - best.off) <= 1e-9) {
      const j = line.joints[k]!;
      nearer = (x - j.x) * (Math.cos(line.ways[k - 1]!) + Math.cos(line.ways[k]!)) + (y - j.y) * (Math.sin(line.ways[k - 1]!) + Math.sin(line.ways[k]!)) > 0;
    }
    if (nearer) best = { off: at.off, k, raw: at.raw };
  }
  return best;
}
/** How far a place lies from the nearest line that halves a bend, the line taken whole, from the joint `from` on. */
function fromParting(line: Line, x: number, y: number, from = 1): number {
  let least = Infinity;
  for (let k = from; k < line.lens.length; k++) {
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

// THE LAW, said by the test in its own words.
/** A bend of the line, at the joint before the piece `j`: how far the head's turn reaches along each of the two pieces, and the inner corner of the fill it turns about. */
function bendAt(line: Line, j: number): { z: number; px: number; py: number; by: number } {
  const by = line.ways[j]! - line.ways[j - 1]!;
  const half = Math.abs(by) / 2;
  const mean = (line.ways[j]! + line.ways[j - 1]!) / 2;
  const side = by >= 0 ? 1 : -1;
  const reach = (line.r + under) / Math.cos(half);
  const at = line.joints[j]!;
  return { z: (line.r + under) * Math.tan(half), px: at.x - Math.sin(mean) * side * reach, py: at.y + Math.cos(mean) * side * reach, by };
}
/** The whole length of the pieces' middle lines. */
const wholeOf = (line: Line): number => line.lens.reduce((sum, l) => sum + l, 0);
/** The share at which the head stands so far along the middle lines from the first piece's first end. */
const toldFor = (line: Line, h: number): number => (h + line.r + under) / (wholeOf(line) + (line.r + under) * 2);
/** Where the head stands at a share: square across a piece, so far along it; or turning at the joint before a piece, so much of the turn done. */
function headOf(line: Line, told: number): { piece: number; at: number } | { joint: number; done: number } {
  const big = line.r + under;
  let h = -big + told * (wholeOf(line) + big * 2);
  for (let j = 0; j < line.lens.length; j++) {
    const far = j < line.lens.length - 1 ? bendAt(line, j + 1) : null;
    if (!far || h <= line.lens[j]! - far.z) return { piece: j, at: h };
    if (h < line.lens[j]! + far.z) return { joint: j + 1, done: (h - (line.lens[j]! - far.z)) / (far.z * 2) };
    h -= line.lens[j]!;
  }
  throw new Error('the test\'s own line has no last piece');
}
/** Of a place of the line: whether it lies behind the head, and how far it lies from the head's line taken whole. */
function behind(line: Line, told: number, x: number, y: number): { is: boolean; off: number } {
  const head = headOf(line, told);
  const on = onLine(line, x, y);
  if ('piece' in head) {
    const off = Math.abs(onPiece(line, head.piece, x, y).raw - head.at);
    return { is: on.k === head.piece ? on.raw < head.at : on.k < head.piece, off };
  }
  const b = bendAt(line, head.joint);
  const way = line.ways[head.joint - 1]! + b.by * head.done;
  const ahead = (x - b.px) * Math.cos(way) + (y - b.py) * Math.sin(way);
  return { is: on.k < head.joint - 1 || (on.k <= head.joint && ahead < 0), off: Math.abs(ahead) };
}
/** Places on the head's line, laid back by half a pale line (its middle), a margin in from each of its ends. */
function* onHead(line: Line, told: number): Generator<[number, number]> {
  const head = headOf(line, told);
  const margin = w.pale + w.surround + SEAM * 2;
  const big = line.r + under;
  if ('piece' in head) {
    const a = line.joints[head.piece]!;
    const ux = Math.cos(line.ways[head.piece]!);
    const uy = Math.sin(line.ways[head.piece]!);
    const at = head.at - w.pale / 2;
    // Inside a round end the head's line is as long as the fill is broad there: its shorter side is asked.
    const len = line.lens[head.piece]!;
    const past = Math.max(0, w.pale - head.at, head.at - len);
    const half = Math.sqrt(Math.max(0, big * big - past * past));
    for (let o = -half + margin; o <= half - margin; o += STEP / 2) yield [a.x + ux * at - uy * o, a.y + uy * at + ux * o];
    return;
  }
  const b = bendAt(line, head.joint);
  const way = line.ways[head.joint - 1]! + b.by * head.done;
  const side = b.by >= 0 ? 1 : -1;
  // From the inner corner out across the line: square to the head's way, away from the inner side.
  const dx = Math.sin(way) * side;
  const dy = -Math.cos(way) * side;
  let far = 0;
  for (let t = 0; t < big * 4; t += WALK) {
    const x = b.px + dx * t;
    const y = b.py + dy * t;
    if (Math.min(onPiece(line, head.joint - 1, x, y).off, onPiece(line, head.joint, x, y).off) <= big + 1e-9) far = t;
  }
  for (let t = margin; t <= far - margin; t += STEP / 2) yield [b.px + dx * t - Math.cos(way) * (w.pale / 2), b.py + dy * t - Math.sin(way) * (w.pale / 2)];
}
/** Places along the dark edge of a piece's round end toward the mouth. */
function* nearEnd(line: Line, k: number, g: number): Generator<[number, number]> {
  const a = line.joints[k]!;
  const way = line.ways[k]!;
  for (let i = 0; i < 180; i++) {
    const turn = (i + 0.5) * (Math.PI / 180) - Math.PI / 2;
    yield [a.x - Math.cos(way + turn) * (line.r + g), a.y - Math.sin(way + turn) * (line.r + g)];
  }
}

// The shares asked: the head square across each piece, in each half of each turn, and inside the last round end.
const Z1 = bendAt(LINE, 1).z;
const Z2 = bendAt(LINE, 2).z;
const ACROSS = [toldFor(LINE, 0.9), toldFor(LINE, PIECES[0].len + 0.8), toldFor(LINE, PIECES[0].len + PIECES[1].len + 1.1)];
const TURNING = [
  toldFor(LINE, PIECES[0].len - Z1 * 0.4), toldFor(LINE, PIECES[0].len + Z1 * 0.5),
  toldFor(LINE, PIECES[0].len + PIECES[1].len - Z2 * 0.5), toldFor(LINE, PIECES[0].len + PIECES[1].len + Z2 * 0.4),
];
const IN_END = toldFor(LINE, wholeOf(LINE) + BIG * 0.5);

describe('a bent bolt that says how far its tell has run wears ONE fill and ONE head line; one that says its first pieces are over closes its end', () => {
  it('the test\'s own law reads true: the shares asked stand where the test says, and the turns are no longer than the pieces', () => {
    for (const t of ACROSS) expect('piece' in headOf(LINE, t)).toBe(true);
    const done = TURNING.map((t) => { const h = headOf(LINE, t); return 'joint' in h ? h.done : -1; });
    expect(done[0]).toBeGreaterThan(0);
    expect(done[0]).toBeLessThan(0.5);
    expect(done[1]).toBeGreaterThan(0.5);
    expect(done[1]).toBeLessThan(1);
    expect(done[2]).toBeGreaterThan(0);
    expect(done[2]).toBeLessThan(0.5);
    expect(done[3]).toBeGreaterThan(0.5);
    expect(done[3]).toBeLessThan(1);
    expect(Z1 + Z2).toBeLessThan(PIECES[1].len);
    expect(IN_END).toBeLessThan(1);
    expect(one?.inGame).toBe(true);
  });

  it('ONE fill: behind the head it lies once on every place of the line, ahead of it nowhere, the head square across each piece in turn', () => {
    const near = w.pale + w.surround * 2 + SEAM * 2;
    for (const told of [...ACROSS, IN_END]) {
      const all = PIECES.map((_, k) => reader(cores(paint(piece(LINE, k, { boltTold: told, boltOver: 0 })))));
      let filled = 0;
      let bare = 0;
      for (const [x, y] of field(LINE)) {
        const on = onLine(LINE, x, y);
        const b = behind(LINE, told, x, y);
        if (on.off > BIG - SEAM || fromParting(LINE, x, y) < SEAM || b.off < near) continue;
        const laid = all.reduce((sum, at) => sum + at(x, y), 0);
        if (b.is) { expect(laid).toBe(1); filled++; } else { expect(laid).toBe(0); bare++; }
      }
      expect(filled).toBeGreaterThan(1000);
      if (told !== IN_END) expect(bare).toBeGreaterThan(1000);
    }
  });

  it('AT A BEND the head turns about the inner corner of the fill: behind it the fill lies once, ahead of it nowhere, in both halves of each turn', () => {
    const near = w.pale + w.surround * 2 + SEAM * 2;
    for (const told of TURNING) {
      const head = headOf(LINE, told);
      if (!('joint' in head)) throw new Error('the test asked a share that is no turn');
      const joint = LINE.joints[head.joint]!;
      const all = PIECES.map((_, k) => reader(cores(paint(piece(LINE, k, { boltTold: told, boltOver: 0 })))));
      let filled = 0;
      let bare = 0;
      for (const [x, y] of field(LINE)) {
        const on = onLine(LINE, x, y);
        const b = behind(LINE, told, x, y);
        if (on.off > BIG - SEAM || fromParting(LINE, x, y) < SEAM || b.off < near) continue;
        const laid = all.reduce((sum, at) => sum + at(x, y), 0);
        // The places of the turn itself: no farther from the joint than the line is broad.
        const inTurn = Math.hypot(x - joint.x, y - joint.y) < BIG * 2;
        if (b.is) { expect(laid).toBe(1); if (inTurn) filled++; } else { expect(laid).toBe(0); if (inTurn) bare++; }
      }
      expect(filled).toBeGreaterThan(100);
      expect(bare).toBeGreaterThan(100);
    }
  });

  it('ON AN EVEN LINE OF SHORT PIECES (the Lure Bolt\'s arc): ONE fill, behind the head once on every place and ahead of it nowhere; ONE head line, its pale line once along it', () => {
    const near = w.pale + w.surround * 2 + SEAM * 2;
    EVEN.forEach((line, i) => {
      // The first rule of bolt-one.test.ts parts no joint of the second: a piece of it is shorter than the painted half breadth.
      expect(EVEN_OF[i]!.chord < EVEN_R + n.outsetL).toBe(i === 1);
      const big = line.r + under;
      for (const told of EVEN_TOLD) {
        const parts = line.lens.map((_, k) => paint(piece(line, k, { boltTold: told, boltOver: 0 }, { t: 0.5 })));
        const all = parts.map((p) => reader(cores(p)));
        // Inside a round end every lane's band is laid in slices that end inside the round (paint.ts,
        // laneFront): while the head stands in one, the places within a slice of the outline are not asked.
        const head = headOf(line, told);
        const rim = 'piece' in head && (head.at < 0 || head.at > line.lens[head.piece]!) ? big / SLICES_OF_AN_END : SEAM;
        let filled = 0;
        let bare = 0;
        for (const [x, y] of field(line)) {
          const on = onLine(line, x, y);
          const b = behind(line, told, x, y);
          if (on.off > big - rim || fromParting(line, x, y) < SEAM || b.off < near) continue;
          const laid = all.reduce((sum, at) => sum + at(x, y), 0);
          if (b.is) { expect(laid).toBe(1); filled++; } else { expect(laid).toBe(0); bare++; }
        }
        expect(filled + bare).toBeGreaterThan(5000);
        expect(told > 0.1 ? filled : bare).toBeGreaterThan(500);
        expect(told < 0.9 ? bare : filled).toBeGreaterThan(500);
        // The head's pale line: once along the head.
        const pale = parts.map((p) => reader(pales(p)));
        let onLineOfHead = 0;
        for (const [x, y] of onHead(line, told)) {
          expect(pale.reduce((sum, at) => sum + (at(x, y) > 0 ? 1 : 0), 0)).toBe(1);
          onLineOfHead++;
        }
        if (told > 0.1 && told < 0.9) expect(onLineOfHead).toBeGreaterThan(20);
      }
    });
  });

  it('ONE head line, on the head: its pale line and its dark surround lie once along it, and no other pale or dark line lies inside the line\'s body', () => {
    const near = w.pale + w.surround * 2 + SEAM * 2;
    for (const told of [...ACROSS, ...TURNING]) {
      const parts = PIECES.map((_, k) => paint(piece(LINE, k, { boltTold: told, boltOver: 0 })));
      const pale = parts.map((p) => reader(pales(p)));
      const dark = parts.map((p) => reader(darks(p)));
      let on = 0;
      for (const [x, y] of onHead(LINE, told)) {
        if (fromParting(LINE, x, y) < SEAM) continue;
        expect(pale.reduce((sum, at) => sum + at(x, y), 0)).toBe(1);
        expect(dark.reduce((sum, at) => sum + at(x, y), 0)).toBe(1);
        on++;
      }
      expect(on).toBeGreaterThan(20);
      let inside = 0;
      for (const [x, y] of field(LINE)) {
        if (onLine(LINE, x, y).off > BIG - w.pale / 2 - SEAM || behind(LINE, told, x, y).off < near) continue;
        expect(pale.reduce((sum, at) => sum + at(x, y), 0)).toBe(0);
        expect(dark.reduce((sum, at) => sum + at(x, y), 0)).toBe(0);
        inside++;
      }
      expect(inside).toBeGreaterThan(5000);
    }
  });

  it('the wash is of ONE strength on every piece, the thing\'s, and a piece\'s own share is read no more: with another it is painted the same, part for part', () => {
    const told = ACROSS[1]!;
    const strength = n.washFrom + n.washClimb * told;
    for (let k = 0; k < PIECES.length; k++) {
      const parts = paint(piece(LINE, k, { boltTold: told, boltOver: 0 }));
      const wash = washes(parts);
      expect(wash.length).toBeGreaterThan(0);
      for (const p of wash) expect(p.alpha).toBeCloseTo(strength, 9);
      expect(same(parts, paint(piece(LINE, k, { boltTold: told, boltOver: 0 }, {}, OTHER)))).toBe(true);
    }
  });

  it('told whole (1): the fill lies once on every place of the line and no head line is laid', () => {
    const parts = PIECES.map((_, k) => paint(piece(LINE, k, { boltTold: 1, boltOver: 0 })));
    const core = parts.map((p) => reader(cores(p)));
    const pale = parts.map((p) => reader(pales(p)));
    const dark = parts.map((p) => reader(darks(p)));
    let inside = 0;
    for (const [x, y] of field(LINE)) {
      const off = onLine(LINE, x, y).off;
      if (off > BIG - w.pale / 2 - SEAM || fromParting(LINE, x, y) < SEAM) continue;
      expect(core.reduce((sum, at) => sum + at(x, y), 0)).toBe(1);
      expect(pale.reduce((sum, at) => sum + at(x, y), 0)).toBe(0);
      expect(dark.reduce((sum, at) => sum + at(x, y), 0)).toBe(0);
      inside++;
    }
    expect(inside).toBeGreaterThan(5000);
    // The far round end is a whole half round, laid in no slices (a head worked out by sums stands a
    // rounding short of the far end, and a sliced end leaves its rim bare): the fill lies on every place
    // just inside its rim. On the line of three pieces and on the even lines.
    for (const line of [LINE, ...EVEN]) {
      const last = line.lens.length - 1;
      const all = line.lens.map((_, k) => reader(cores(paint(piece(line, k, { boltTold: 1, boltOver: 0 })))));
      const tip = line.joints[last + 1]!;
      const way = line.ways[last]!;
      for (let i = 0; i < 160; i++) {
        const turn = way + ((i + 0.5) / 160 - 0.5) * (Math.PI - 0.2);
        const far = line.r + under - RIM_IN;
        expect(all.reduce((sum, at) => sum + at(tip.x + Math.cos(turn) * far, tip.y + Math.sin(turn) * far), 0), `place ${i}`).toBe(1);
      }
    }
  });

  it('a share outside 0 to 1 is held, as an item\'s own; one that is no number is no word: the piece as before the number, part for part', () => {
    for (let k = 0; k < PIECES.length; k++) {
      expect(same(paint(piece(LINE, k, { boltTold: 1.7 })), paint(piece(LINE, k, { boltTold: 1 })))).toBe(true);
      expect(same(paint(piece(LINE, k, { boltTold: -0.4 })), paint(piece(LINE, k, { boltTold: 0 })))).toBe(true);
      const before = paint(piece(LINE, k));
      for (const no of [Number.NaN, Infinity, 'half', null, {}, [0.5]]) expect(same(paint(piece(LINE, k, { boltTold: no })), before)).toBe(true);
      // And the one fill is no picture of the piece's own: the number is read.
      expect(same(paint(piece(LINE, k, { boltTold: ACROSS[1]! })), before)).toBe(false);
    }
  });

  it('THE CLOSED END: with one piece over, the next lays its end toward the mouth whole and round, its dark edge, its wash and its fill, and the joint after it stays parted', () => {
    const words = { boltTold: 1, boltOver: 1 };
    const parts = [1, 2].map((k) => paint(piece(LINE, k, words)));
    const dark = parts.map((p) => reader(darks(p)));
    const wash = parts.map((p) => reader(washes(p)));
    const core = parts.map((p) => reader(cores(p)));
    let edge = 0;
    for (const [x, y] of nearEnd(LINE, 1, n.outsetL - w.dark / 2)) {
      expect(dark[0]!(x, y)).toBeGreaterThan(0);
      expect(dark[1]!(x, y)).toBe(0);
      edge++;
    }
    expect(edge).toBe(180);
    let inEnd = 0;
    let inside = 0;
    for (const [x, y] of field(LINE)) {
      const on = onLine(LINE, x, y, 1);
      if (Math.abs(on.off - BIG) < SEAM || fromParting(LINE, x, y, 2) < SEAM) continue;
      const is = on.off < BIG ? 1 : 0;
      expect(wash.reduce((sum, at) => sum + at(x, y), 0)).toBe(is);
      if (on.off < BIG - w.pale / 2 - SEAM) {
        expect(core.reduce((sum, at) => sum + at(x, y), 0)).toBe(1);
        inside++;
        // The places of the closed end: behind the piece's own first end.
        if (on.k === 1 && on.raw < 0) inEnd++;
      }
    }
    expect(inside).toBeGreaterThan(3000);
    expect(inEnd).toBeGreaterThan(200);
    // With none over the same end is parted at the joint: what lies behind the line that halves the bend is not laid.
    const open = reader(washes(paint(piece(LINE, 1, { boltTold: 1, boltOver: 0 }))));
    let cut = 0;
    for (const [x, y] of field(LINE)) {
      const at = onPiece(LINE, 1, x, y);
      if (at.off < BIG - SEAM && onLine(LINE, x, y).k === 0 && fromParting(LINE, x, y) > SEAM) { expect(open(x, y)).toBe(0); cut++; }
    }
    expect(cut).toBeGreaterThan(200);
  });

  it('THE CLOSED END wears the pale line above the bodies (R123) whole round it; and with the pieces over the thing is told: a lesser share is read as whole', () => {
    const line = reader(paint(piece(LINE, 1, { boltTold: 1, boltOver: 1 }, { line: true })));
    let edge = 0;
    for (const [x, y] of nearEnd(LINE, 1, n.outsetL - w.dark - w.pale / 2)) { expect(line(x, y)).toBeGreaterThan(0); edge++; }
    expect(edge).toBe(180);
    for (const k of [1, 2]) expect(same(paint(piece(LINE, k, { boltTold: 0.3, boltOver: 1 })), paint(piece(LINE, k, { boltTold: 1, boltOver: 1 })))).toBe(true);
    // Two over: the last piece alone stands, a whole capsule: as with no list, but for the fill, which is whole.
    const alone = paint(piece(LINE, LAST, { boltTold: 1, boltOver: 2 }));
    const { boltPath: _none, ...bare } = piece(LINE, LAST, {}, { t: 1, mark: PLAIN }) as WorldItem & { boltPath?: unknown };
    const whole = paint(bare as WorldItem);
    expect(same(washes(alone), washes(whole))).toBe(true);
    // Its dark edge the same, the head's own surround left out of both: a tell that is run lays one of no length, or none, by the rounding of a sum.
    const edges = (parts: readonly Part[]): Part[] => darks(parts).filter((p) => p.shape !== 'box' || Math.abs(p.sx - (w.pale + w.surround * 2)) > 1e-12);
    expect(edges(alone).length).toBeGreaterThan(0);
    expect(same(edges(alone), edges(whole))).toBe(true);
  });

  it('a count that is no whole number from 0 to the list\'s pieces is no word: none over; and a piece before the number, listed all the same, is painted whole, as with no list', () => {
    for (let k = 0; k < PIECES.length; k++) {
      const none = paint(piece(LINE, k, { boltTold: 0.5 }));
      expect(same(paint(piece(LINE, k, { boltTold: 0.5, boltOver: 0 })), none)).toBe(true);
      for (const no of [Number.NaN, Infinity, -1, 1.5, PIECES.length + 1, 'one', null, {}]) expect(same(paint(piece(LINE, k, { boltTold: 0.5, boltOver: no })), none)).toBe(true);
    }
    const { boltPath: _none, ...bare } = piece(LINE, 0, {}, { mark: PLAIN }) as WorldItem & { boltPath?: unknown };
    expect(same(paint(piece(LINE, 0, { boltTold: 1, boltOver: 1 })), paint(bare as WorldItem))).toBe(true);
    // The count alone, with no share: the end is closed all the same, and the fill stays the piece's own.
    const closed = reader(darks(paint(piece(LINE, 1, { boltOver: 1 }, { t: 0 }))));
    for (const [x, y] of nearEnd(LINE, 1, n.outsetL - w.dark / 2)) expect(closed(x, y)).toBeGreaterThan(0);
  });

  it('THE GROUND LINE BEGINS WHERE boltGround SAYS (a piece that flies as the shot is on the ground no more and is not over): the piece it names lays its end toward the mouth whole and round, as the piece a count of pieces over names, part for part; the thing is told', () => {
    // The first piece flies: none is over, and the line on the ground begins at the second.
    const flying = { boltTold: 1, boltOver: 0, boltGround: 1 };
    for (const k of [1, 2]) expect(same(paint(piece(LINE, k, flying)), paint(piece(LINE, k, { boltTold: 1, boltOver: 1 })))).toBe(true);
    // It is not the piece as before the number, parted straight at its joint toward the mouth.
    expect(same(paint(piece(LINE, 1, flying)), paint(piece(LINE, 1, { boltTold: 1, boltOver: 0 })))).toBe(false);
    const dark = reader(darks(paint(piece(LINE, 1, flying))));
    const pale = reader(paint(piece(LINE, 1, flying, { line: true })));
    let edge = 0;
    for (const [x, y] of nearEnd(LINE, 1, n.outsetL - w.dark / 2)) { expect(dark(x, y)).toBeGreaterThan(0); edge++; }
    for (const [x, y] of nearEnd(LINE, 1, n.outsetL - w.dark - w.pale / 2)) expect(pale(x, y)).toBeGreaterThan(0);
    expect(edge).toBe(180);
    // One over and the next flying: the last piece alone stands, as with two over.
    expect(same(paint(piece(LINE, LAST, { boltTold: 1, boltOver: 1, boltGround: 2 })), paint(piece(LINE, LAST, { boltTold: 1, boltOver: 2 })))).toBe(true);
    // With a piece flying the thing is told: a lesser share is read as whole.
    for (const k of [1, 2]) expect(same(paint(piece(LINE, k, { ...flying, boltTold: 0.3 })), paint(piece(LINE, k, flying)))).toBe(true);
    // The number alone, with no share and no count: the end is closed all the same, and the fill stays the piece's own.
    const closed = reader(darks(paint(piece(LINE, 1, { boltGround: 1 }, { t: 0 }))));
    for (const [x, y] of nearEnd(LINE, 1, n.outsetL - w.dark / 2)) expect(closed(x, y)).toBeGreaterThan(0);
  });

  it('boltGround equal to the count over, or absent, is the piece as before the number; one that is no whole number from the count over to the list\'s pieces is no word: the line begins at the count over; a piece before the number, listed all the same, is painted whole', () => {
    for (let k = 0; k < PIECES.length; k++) {
      expect(same(paint(piece(LINE, k, { boltTold: 0.5, boltOver: 0, boltGround: 0 })), paint(piece(LINE, k, { boltTold: 0.5, boltOver: 0 })))).toBe(true);
      expect(same(paint(piece(LINE, k, { boltTold: 0.5, boltGround: 0 })), paint(piece(LINE, k, { boltTold: 0.5 })))).toBe(true);
      const over = paint(piece(LINE, k, { boltTold: 1, boltOver: 1 }));
      expect(same(paint(piece(LINE, k, { boltTold: 1, boltOver: 1, boltGround: 1 })), over)).toBe(true);
      // No word: no number, no whole number, one past the list's pieces, one below the count over.
      for (const no of [Number.NaN, Infinity, -1, 1.5, PIECES.length + 1, 'one', null, {}, 0]) expect(same(paint(piece(LINE, k, { boltTold: 1, boltOver: 1, boltGround: no })), over)).toBe(true);
    }
    // The red control of this clause: a word that IS one is read (the last piece alone, not the second's neighbour).
    expect(same(paint(piece(LINE, LAST, { boltTold: 1, boltOver: 1, boltGround: 2 })), paint(piece(LINE, LAST, { boltTold: 1, boltOver: 1 })))).toBe(false);
    const { boltPath: _none, ...bare } = piece(LINE, 0, {}, { mark: PLAIN }) as WorldItem & { boltPath?: unknown };
    expect(same(paint(piece(LINE, 0, { boltTold: 1, boltOver: 0, boltGround: 1 })), paint(bare as WorldItem))).toBe(true);
  });

  it('THE LEVER IS ON: with no word (as the rules lay it) and under the plain word of a Bolt line a piece wears the two numbers alike, part for part, and not as with no list', () => {
    expect(one?.inGame).toBe(true);
    for (let k = 0; k < PIECES.length; k++) {
      for (const words of [{ boltTold: 0.5 }, { boltTold: 0.5, boltOver: 1 }]) {
        expect(same(paint(piece(LINE, k, words)), paint(piece(LINE, k, words, { mark: PLAIN })))).toBe(true);
      }
      const { boltPath: _none, ...bare } = piece(LINE, k, { boltTold: 0.5 }, { mark: PLAIN }) as WorldItem & { boltPath?: unknown };
      expect(same(paint(piece(LINE, k, { boltTold: 0.5 })), paint(bare as WorldItem))).toBe(false);
    }
  });

  it('a line that cannot be parted at a joint, and one whose two turns would meet on one piece, wear no one fill: every piece as before the number, part for part', () => {
    const sharp = lineOf(SHARP);
    for (let k = 0; k < SHARP.length; k++) expect(same(paint(piece(sharp, k, { boltTold: 0.5, boltOver: 0 })), paint(piece(sharp, k)))).toBe(true);
    // Two bends of a quarter turn about a middle piece long enough to be parted at both and too short for two turns.
    const quarter = Math.PI / 2;
    const least = (R + n.outsetL) / Math.cos(quarter / 2);
    const most = BIG * Math.tan(quarter / 2) * 2;
    expect(least).toBeLessThan(most);
    const near = lineOf([{ len: 2, bend: 0 }, { len: (least + most) / 2, bend: quarter }, { len: 2, bend: -quarter }]);
    const cut = paint(piece(near, 1));
    const { boltPath: _none, ...bare } = piece(near, 1, {}, { mark: PLAIN }) as WorldItem & { boltPath?: unknown };
    // The line is parted there (the test's own line reads true) ...
    expect(same(cut, paint(bare as WorldItem))).toBe(false);
    // ... and wears no one fill.
    for (let k = 0; k < 3; k++) expect(same(paint(piece(near, k, { boltTold: 0.5, boltOver: 0 })), paint(piece(near, k)))).toBe(true);
  });

  it('in the strike (form live) a piece is the whole capsule, as with no list and no number; and nothing throws', () => {
    for (let k = 0; k < PIECES.length; k++) {
      const more = { form: 'live', t: 1 } as Partial<WorldItem>;
      const { boltPath: _none, ...bare } = piece(LINE, k, {}, { ...more, mark: PLAIN }) as WorldItem & { boltPath?: unknown };
      expect(same(paint(piece(LINE, k, { boltTold: 0.5, boltOver: 1 }, more)), paint(bare as WorldItem))).toBe(true);
    }
  });

  it('what a piece of the line costs is bounded, in every state asked', () => {
    let most = 0;
    for (const told of [0, ...ACROSS, ...TURNING, IN_END, 1]) {
      for (let k = 0; k < PIECES.length; k++) most = Math.max(most, paint(piece(LINE, k, { boltTold: told, boltOver: 0 })).length);
    }
    for (const k of [1, 2]) most = Math.max(most, paint(piece(LINE, k, { boltTold: 1, boltOver: 1 })).length);
    if (process.env['MARKS_BOLT_SAY']) console.log(`the most parts of a piece of a line of ${PIECES.length}: ${most}`);
    expect(most).toBeLessThanOrEqual(PARTS_MOST);
  });
});
