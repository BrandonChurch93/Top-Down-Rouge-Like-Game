// A PIECE OF ONE DRAWN THING (the lead's ruling of Dec 6, 2026, 12:29 PM MT, asked by the second boss roles'
// builder with the scene builder): `Hazard.pieceOf`, optional, a number: "a piece of the one drawn thing
// whose first piece has this id, laid first piece first". Additive: a hazard that says none is what it was,
// and no reader of the rules reads the word. Held here: the word's form, the three readers of pieces.ts
// (thingOf, piecesOf, pieceStrays), the sentence over the word, and that the bed asks pieceStrays of every
// ride. No number of the game is typed: the sizes and the time are settings of the plan.
// THE JOINTS (the scene builder's ask of 1:00 PM MT, for a true length along a bent bolt's path; the second
// boss roles' builder's word of 1:03 PM MT on his maker, src/sim/boss/marksman.ts): in their tell the pieces
// join, each piece's first end on the last end of the piece before it, to a rounding; from the tick a piece
// is live its maker may write its shape anew each tick, so the clause is the tell's alone.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PI, cos, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import * as contract from '../../../src/sim/contract/index';
import { addHazard, hashState, makeFixture, shapeBox } from '../../../src/sim/contract/index';
import type { Fixture, Hazard } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const BODY = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('victory_settle_s');
const ROOT = path.resolve(__dirname, '../../..');
/** The pieces of this file's drawn thing, a count of this file: a first, a middle and a last. */
const PIECES = ['first', 'middle', 'last'] as const;

/** A hazard with the word, as the contract is to say it: the key is read by name so that this file runs where it is not yet. */
type Piece = Hazard & { pieceOf?: number };
type ThingOf = (hazard: Hazard) => number;
type PiecesOf = (hazards: readonly Hazard[], thing: number) => Hazard[];
type PieceStrays = (hazards: readonly Hazard[]) => string[];
/** The three readers this file is about, taken by name for the same reason. */
const thingOf = (contract as unknown as { thingOf: ThingOf }).thingOf;
const piecesOf = (contract as unknown as { piecesOf: PiecesOf }).piecesOf;
const pieceStrays = (contract as unknown as { pieceStrays: PieceStrays }).pieceStrays;
type Ends = { x0: number; y0: number; x1: number; y1: number };
const pieceEndsOf = (contract as unknown as { pieceEndsOf: (shape: Hazard['shape']) => Ends | null }).pieceEndsOf;
/** The bearing of this file's bent line: a share of a turn that is no whole share of a quarter, so that a rounding can show. */
const BEARING = PI / (PIECES.length + PIECES.length + 1);

/** One straight piece of a mark on the ground, the `i`th of a line laid end to end from the rider's place. */
function piece(f: Fixture, i: number): Piece {
  const at = f.state.rider.pos;
  const from = at.x + BODY * i;
  return addHazard(f.state, {
    ownerId: -1, owner: 'boss', attack: 'wake', class: 'Hit', phase: 'tell',
    shape: shapeBox(from, at.y, from + BODY, at.y, BODY), liveAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S), endAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S) + f.ctx.ticks(A_WHILE_S),
    once: false, own: {},
  });
}

/** A drawn thing of this file's pieces, laid first piece first, every piece after the first saying the first's id. */
function thing(f: Fixture): Piece[] {
  const made = PIECES.map((_, i) => piece(f, i));
  const first = made[0]!;
  for (const p of made) if (p !== first) p.pieceOf = first.id;
  return made;
}

/** The sentence over `pieceOf` in the contract's Hazard, as one run of words: the comment's stars and line ends taken out. */
function sentenceOfPiece(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
  const at = text.indexOf('  pieceOf?: number;');
  expect(at, 'the word `pieceOf` in src/sim/contract/types.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * A drawn thing of capsules along a slanted line, laid as the marksman lays a bent bolt's pieces: each
 * piece's two ends reckoned from its own joints, out by half the breadth and in again, so that an end is on
 * its joint to a rounding and not to the bit. So that the rounding is there on every machine, the first end
 * of each later piece is moved by the last bit of its number (lastBit).
 */
function slanted(f: Fixture): Piece[] {
  const at = f.state.rider.pos;
  const ux = cos(BEARING);
  const uy = sin(BEARING);
  const half = BODY / PIECES.length;
  const joint = (i: number): { x: number; y: number } => ({ x: at.x + ux * BODY * i, y: at.y + uy * BODY * i });
  const lastBit = (v: number, i: number): number => (i > 0 ? v + Math.abs(v) * Number.EPSILON : v);
  const made = PIECES.map((_, i) => {
    const a = joint(i);
    const b = joint(i + 1);
    const p = piece(f, i);
    p.shape = { kind: 'capsule', x0: lastBit(a.x - ux * half + ux * half, i), y0: lastBit(a.y - uy * half + uy * half, i), x1: b.x + ux * half - ux * half, y1: b.y + uy * half - uy * half, r: half };
    return p;
  });
  for (const p of made) if (p !== made[0]) p.pieceOf = made[0]!.id;
  return made;
}

/** Move a piece aside by a body, both its ends: its joints no longer meet. */
function aside(p: Piece): void {
  const shape = p.shape;
  if (shape.kind === 'capsule') p.shape = { ...shape, y0: shape.y0 + BODY, y1: shape.y1 + BODY };
  else if (shape.kind === 'box') p.shape = { ...shape, y: shape.y + BODY };
}

describe('Hazard.pieceOf: a piece of the one drawn thing whose first piece has this id', () => {
  it('a hazard that says none carries no key, is a thing of one piece, and does not stray: it is what it was', () => {
    const f = makeFixture({});
    const h = piece(f, 0);
    expect('pieceOf' in h).toBe(false);
    expect(thingOf(h)).toBe(h.id);
    expect(piecesOf(f.state.hazards, h.id)).toEqual([h]);
    expect(pieceStrays(f.state.hazards)).toEqual([]);
  });

  it('the pieces of one thing say its first piece\'s id, and are read first piece first', () => {
    const f = makeFixture({});
    const other = piece(f, PIECES.length);
    const made = thing(f);
    const first = made[0]!;
    for (const p of made) expect(thingOf(p), `piece ${p.id}`).toBe(first.id);
    expect(thingOf(other)).toBe(other.id);
    expect(piecesOf(f.state.hazards, first.id)).toEqual(made);
    expect(piecesOf(f.state.hazards, other.id)).toEqual([other]);
    expect(pieceStrays(f.state.hazards)).toEqual([]);
  });

  it('the first piece may say its own id: the thing reads the same', () => {
    const f = makeFixture({});
    const made = thing(f);
    const first = made[0]!;
    first.pieceOf = first.id;
    for (const p of made) expect(thingOf(p)).toBe(first.id);
    expect(piecesOf(f.state.hazards, first.id)).toEqual(made);
    expect(pieceStrays(f.state.hazards)).toEqual([]);
  });

  it('the word is plain data of the state: the hash moves by it, and a state that says it is saved and read whole', () => {
    const f = makeFixture({});
    const made = thing(f);
    const said = hashState(f.state);
    for (const p of made) delete p.pieceOf;
    expect(hashState(f.state)).not.toBe(said);
    made[made.length - 1]!.pieceOf = made[0]!.id;
    const round = JSON.parse(JSON.stringify(f.state.hazards)) as Piece[];
    expect(round[round.length - 1]!.pieceOf).toBe(made[0]!.id);
  });

  it('when the first piece is over and taken out, the rest are still the one thing, in the order laid', () => {
    const f = makeFixture({});
    const made = thing(f);
    const first = made[0]!;
    f.state.hazards = f.state.hazards.filter((h) => h !== first);
    const rest = made.filter((p) => p !== first);
    for (const p of rest) expect(thingOf(p)).toBe(first.id);
    expect(piecesOf(f.state.hazards, first.id)).toEqual(rest);
    expect(pieceStrays(f.state.hazards)).toEqual([]);
  });

  it('a piece that names a hazard laid after it strays: the first piece is laid first', () => {
    const f = makeFixture({});
    const made = thing(f);
    const last = made[made.length - 1]!;
    made[0]!.pieceOf = last.id;
    const faults = pieceStrays(f.state.hazards);
    expect(faults.length).toBeGreaterThan(0);
    expect(faults.join('\n')).toContain(`hazard ${made[0]!.id}`);
  });

  it('a first piece that names another thing strays: a thing has one first piece', () => {
    const f = makeFixture({});
    const before = piece(f, PIECES.length);
    const made = thing(f);
    made[0]!.pieceOf = before.id;
    const faults = pieceStrays(f.state.hazards);
    expect(faults.length).toBeGreaterThan(0);
    expect(faults.join('\n')).toContain(`hazard ${made[0]!.id}`);
  });

  it('a word that is no id strays: a number that is not whole, and no number', () => {
    for (const bad of [BODY / (BODY + BODY), Number.NaN, -BODY]) {
      const f = makeFixture({});
      const made = thing(f);
      made[made.length - 1]!.pieceOf = bad;
      expect(pieceStrays(f.state.hazards).length, String(bad)).toBeGreaterThan(0);
    }
  });

  it('pieces listed out of the order laid stray: first piece first', () => {
    const f = makeFixture({});
    thing(f);
    f.state.hazards.reverse();
    expect(pieceStrays(f.state.hazards).length).toBeGreaterThan(0);
  });

  it('pieceEndsOf says the two ends of a piece that has two, a capsule\'s and a box\'s, and null of every other shape', () => {
    const f = makeFixture({});
    const at = f.state.rider.pos;
    const box = piece(f, 0).shape;
    const ends = pieceEndsOf(box)!;
    expect(ends.x0).toBeCloseTo(at.x);
    expect(ends.x1).toBeCloseTo(at.x + BODY);
    expect([ends.y0, ends.y1]).toEqual([at.y, at.y]);
    expect(pieceEndsOf({ kind: 'capsule', x0: at.x, y0: at.y, x1: at.x + BODY, y1: at.y + BODY, r: BODY })).toEqual({ x0: at.x, y0: at.y, x1: at.x + BODY, y1: at.y + BODY });
    expect(pieceEndsOf({ kind: 'circle', x: at.x, y: at.y, r: BODY })).toBeNull();
    expect(pieceEndsOf({ kind: 'ring', x: at.x, y: at.y, rInner: BODY, rOuter: BODY + BODY })).toBeNull();
    expect(pieceEndsOf({ kind: 'sector', x: at.x, y: at.y, rInner: BODY, rOuter: BODY + BODY, dir: BEARING, halfAngle: BEARING })).toBeNull();
  });

  it('in their tell the pieces join: ends that meet to a rounding break nothing, along a slanted line too', () => {
    const f = makeFixture({});
    const made = slanted(f);
    const ends = made.map((p) => pieceEndsOf(p.shape)!);
    // The fixture is no empty one: at a joint of this line the two ends are not the same to the bit.
    expect(ends.some((e, i) => i > 0 && (e.x0 !== ends[i - 1]!.x1 || e.y0 !== ends[i - 1]!.y1))).toBe(true);
    expect(pieceStrays(f.state.hazards)).toEqual([]);
  });

  it('a piece in its tell whose first end is off the last end of the piece before it strays, a capsule and a box', () => {
    for (const lay of [slanted, thing]) {
      const f = makeFixture({});
      const made = lay(f);
      aside(made[made.length - 1]!);
      const faults = pieceStrays(f.state.hazards);
      expect(faults.length, lay.name).toBe(1);
      expect(faults.join('\n')).toContain(`hazard ${made[made.length - 1]!.id}`);
    }
  });

  it('the joints are the tell\'s alone: a piece that is live, whose maker writes its shape anew each tick, is not asked, nor the piece after it', () => {
    const f = makeFixture({});
    const made = slanted(f);
    const first = made[0]!;
    first.phase = 'live';
    aside(first);
    expect(pieceStrays(f.state.hazards)).toEqual([]);
    // The two that are still told are asked as before.
    aside(made[made.length - 1]!);
    expect(pieceStrays(f.state.hazards).length).toBe(1);
  });

  it('the joints are asked of pieces laid one right after the other: with the middle piece over and out, the two left do not meet and do not stray', () => {
    const f = makeFixture({});
    const made = slanted(f);
    const middle = made[1]!;
    f.state.hazards = f.state.hazards.filter((h) => h !== middle);
    expect(pieceStrays(f.state.hazards)).toEqual([]);
  });

  it('pieces that have no two ends are not asked: three circles apart are one thing and do not stray', () => {
    const f = makeFixture({});
    const made = thing(f);
    made.forEach((p, i) => { p.shape = { kind: 'circle', x: f.state.rider.pos.x + (BODY + BODY + BODY) * i, y: f.state.rider.pos.y, r: BODY }; });
    expect(pieceStrays(f.state.hazards)).toEqual([]);
  });

  it('the contract says how the pieces join, and when', () => {
    const words = sentenceOfPiece();
    expect(words).toMatch(/the first end of each piece lies on the last end of the piece before it/);
    expect(words).toMatch(/while both are in their tell/);
    expect(words).toMatch(/pieceEndsOf/);
  });

  it('the contract says the word in the lead\'s words, and who reads it', () => {
    const words = sentenceOfPiece();
    expect(words).toMatch(/a piece of the one drawn thing whose first piece has this id/);
    expect(words).toMatch(/laid first piece first/);
    expect(words).toMatch(/No reader of the rules reads it/);
    expect(words).toMatch(/thingOf/);
  });

  it('the bed asks pieceStrays of the hazards of every ride', () => {
    const bed = fs.readFileSync(path.join(ROOT, 'tests/sim/integration/bed.ts'), 'utf8');
    expect(bed).toMatch(/pieceStrays\(state\.hazards\)/);
  });
});
