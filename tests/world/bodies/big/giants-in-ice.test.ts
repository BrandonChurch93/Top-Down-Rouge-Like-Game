// A GIANT OR A BOSS HELD IN THE PAINTED ICE STANDS IN IT: the cluster behind him first, then he, then the veil on
// his own shape, then the panes and the row before him. Row O3647 (the lead's gp244 of Dec 13, 2026).
//
// WHY: the painted ice is written for every held body (src/world/bodies/ice.ts l.22 to l.30: "a cluster BEHIND
// the body, seen through; the body under the pale wash of its own shape (the veil, on every held body); one or two
// thin panes before its sides, never over the face; an uneven row of three shards before its feet"). The bodies'
// painter of a regular lays it so (src/world/bodies/regular.ts, `within`), and since Dec 13, 2026 this folder's
// painter of the two named elites (./elite-in-ice.test.ts). The two painters of a giant and of a boss
// (src/world/bodies/big/painter.ts, bigPainter; src/world/bodies/big/layered.ts, layeredPainter) laid no ice: they
// told the box of a stunned body, and the scene's `frozen` item after it laid the painted pieces WHOLE over the
// body (ice.ts, frozenMarkOf), the cluster that stands behind a body BEFORE him and no veil on him. PROBED on Dec
// 13, 2026, 7:10 AM MT on the packs of the tree (the Giant Boar Raider, the Skull-Banner Warchief, the Fox
// Plunder-Rider, the Brigand Quarrelmaster, alike): the body lays 0 ice; the item lays 4 pictures after the body's
// last own picture, the cluster among them; no shape of its own shape is laid. The lead's gp244: "the painted ice
// laid whole over a giant or a boss, cluster before him and no veil, stands against a written ruling, and the cure
// lies on your side of the line". This file was laid red on that and is cured in painter.ts and layered.ts on
// the exports of ice.ts alone.
// THE CODE ICE STAYS (gp244: "The code ice stays as ice.ts l.20 writes it (a body with no rim wears the whole
// crystal)"): on a book that holds no piece of the ice the painter lays none and the scene's item lays the
// crystal whole over him, as built.
// WHEN HE IS HELD: his item says the bit of a stun and he lives. No rule but the weapons' Freeze writes a hold on a
// giant or a boss (READ on Dec 13, 2026: Enemy.stunUntil is written at src/sim/weapons/frame.ts l.1176 and l.1209,
// the two Freezes, and beside them on a lord's or a bombardier's HELPER alone, src/sim/boss/lords/frame.ts l.685,
// src/sim/boss/bombardier-la4.ts l.160 and l.217; no line of this folder's keys is of the form `helper`; a Wall
// Stun is a phase of the fight and writes none), so the bit on a living giant or boss is a Freeze, as the bodies'
// painter reads it of every form but `helper` (regular.ts, frozenOf, the lead's word of Dec 3, 2026, 12:48 PM MT).
// A dead body is not frozen (regular.ts, frozenOf), though the bit stays on its item.
// THE THAW (ice.ts, thawMarkOf: "The body before it told its box ... the ice falls round that box"; noteBody,
// `within`: "of such a body's ice the half that stood OVER it fades and the half that stood under it is not laid
// (the thaw's item comes after its body: what stood behind the body would step before it)"): a body whose painter
// lays the half under it must tell its box FREE too, and that it stood in its ice; else the thaw's item, which
// finds no box of a free giant, lays the whole ice round the disc of the item and, under Reduce Motion, fades the
// cluster BEFORE the body it stood behind. It is held here beside the hold, as ./thaw-elite.test.ts holds it of
// the named elites.
// UNDER THE ICE OF CODE THE THAW STAYS AS BUILT, round the disc of the item (ice.ts, thawMarkOf: "No painter told
// of that body (a stand-in of the scene's; a body whose painter tells a held body alone): PICK, as frozenMarkOf's:
// round the disc of the item's radius at the item's place", the bodies builder's; floor reader 2's line of Dec 13,
// 2026, 7:31 AM MT: the thaw under the ice of code is another seat's piece): a free body tells its box only where
// the book holds the painted pieces, and the guard (8) holds the disc on the book of code.
//
// HOW: by hand, no ride: every line of the folder's list that is a giant's or a boss's (LINES: all of
// bigPainter but the Brigand Quarrelmaster, of layeredPainter), its painter on a book of one box a frame,
// an item of it, one sink that writes down every shape and every picture in the order laid. The ice it should
// wear is asked of the bodies' own `layIce` on a second sink, WHOLE, round the box it told (ice.ts, icedBox), and
// its half under on a third: the ice's own look is the bodies builder's and is not read. Which of its pictures
// are its OWN SHAPE is asked of the painter itself: the shapes a hit lays on the same body (the bit `flash`).
//
// WHAT IS HELD:
//  (1) the painted ice, a key with its edge beside it, looking either way: the pieces are the pieces the bodies
//      lay round its box, picture for picture, and no shape of code; after its shadow the half behind, then all
//      that is its own and no ice among it, then the veil, then the half before; the veil is the shape of every
//      key a hit would whiten, in the veil's colour at the painted ice's strength; no picture of its own in the
//      ice's colour; the scene's `frozen` item after it lays nothing more;
//  (2) the painted ice, a key that holds its dark edge (regular.ts, THE VEIL OF A BAKED BODY, the lead's ruling of
//      Dec 6, 2026, 6:58 AM MT: "the veil laid so that the edge stays dark"; no giant's or boss's part is baked on
//      Dec 13, 2026, the Ironclad Captain's is: a part baked later is not to lose its edge in the ice): the keys
//      a hit would whiten are drawn in the ice's colour and no veil is laid; the pieces as in (1);
//  (3) over a danger mark (the sink's `markOver`): the bodies' ice of a body over a mark; the veil at its strength
//      there; a key that holds its edge once more, added, at that strength (regular.ts, THE FIFTH WAY);
//  (4) a long hold tells its end (ice.ts, A LONG HOLD TELLS ITS END BEFORE IT COMES; the item's `heldSince` and
//      `heldUntil`): its ice is the bodies' ice of that telling, with motion and, where its item says Reduce
//      Motion, as the still change;
//  (5) the ice of code: the painter lays no ice, no veil and no ice's colour, and the scene's `frozen` item after
//      it lays the bodies' ice WHOLE round the box it told;
//  (6) free it wears no ice, no veil and no ice's colour; dead with the bit still on its item it wears none either;
//  (7) the thaw: with motion, on either book, what the scene's `thawed` item lays after a FREE body is not the
//      thaw round the disc of the item; under Reduce Motion on the painted ice it lays some picture and no piece
//      that stood behind the body.
// (5) and (6) stood green before the cure and guard it; (1) to (4) and (7) were red.
// WHAT IT DOES NOT HOLD: the ice's look, its pieces and its size on a pack's frames (the bodies builder's); WHERE
// the box lies (./painter.test.ts, ./open-ease.test.ts and ./freeze-scene.test.ts hold the box a stunned giant
// tells; the cure moves none of its numbers); the thaw's box of a free body number for number (the free body's
// pose is its own); the telling of a long hold's end in the ice of code, which the scene's item lays (a giant's
// painter says nothing of motion to it: a row of its own); a hit's flash under the veil; what a body carries
// behind or before it under the veil (it wears none: the veil is on the body's own shape); a lord (the bodies
// builder's src/world/bodies/lord.ts); the scene's listing (./freeze-scene.test.ts).
// No number of the game is typed: the boxes of the book are a test's own, every colour, share and length of the
// ice is read from ice.ts by its name, every body from the folder's list.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldShape, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import type { BodyLine } from '../../../../src/world/bodies/index';
import { FOX_PART, GIANT_BOAR_PART, LINES, WARCHIEF_PART, saddlesOf } from '../../../../src/world/bodies/big/index';
import { partKeys } from '../../../../src/world/bodies/big/plan';
import { FLASH } from '../../../../src/world/bodies/flash';
import { FROZEN_ITEM, GLASS, THAWED_ITEM, frozenMarkOf, holdEndAt, holdEndTimes, iceTint, iceVeil, icedBox, layIce, layThaw, noteBody, thawMarkOf } from '../../../../src/world/bodies/ice';
import type { HoldEnd } from '../../../../src/world/bodies/ice';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { flashNameOf, withWord } from '../made';

/** The two forms: a giant's and a boss's, each read from a part of its kind. */
const FORMS: readonly string[] = [partKeys(GIANT_BOAR_PART).form, partKeys(WARCHIEF_PART).form];
/** Every line of the folder that is a giant's or a boss's. */
const BIG: readonly BodyLine[] = LINES.filter((l) => FORMS.includes(l.form));
// a list that held no giant or no boss would hold every case below of nothing
if (!FORMS.every((f) => BIG.some((l) => l.form === f))) throw new Error('giants-in-ice.test.ts: the folder\'s list holds no giant or no boss');
/** The picture's tick, and its id: a test's own. */
const NOW = 40, ID = 5;
const ICE_PART = `${GLASS.part}/`;
/** A key's box and a piece's of the ice, as ./elite-in-ice.test.ts lays its books: a test's own, in L. */
const KEY = { wL: 1, hL: 2, ax: 0.5, ay: 1 }, PIECE = { wL: 1, hL: 6, ax: 0.5, ay: 1 };
/** The books: a pack made before the ice was cut; the game's shared pack, the ice's pieces in it, its keys with the edge beside them; the same with keys that hold their edge (such a pack holds no `edge-` frame). */
const code: FrameBook = (name) => (name.startsWith(ICE_PART) ? null : KEY);
const glass: FrameBook = (name) => (name.startsWith(ICE_PART) ? PIECE : KEY);
const glassBaked: FrameBook = (name) => (name.startsWith(ICE_PART) ? PIECE : name.includes('/edge-') ? null : { ...KEY, baked: true });
const BEHIND = GLASS.behind.map((n) => `${ICE_PART}${n}`);
const isIce = (o: string): boolean => o.startsWith(ICE_PART) || o.startsWith('shape ');
/** A made shape, written down under its flash frame's name (../made.ts). */
const isShape = (o: string): boolean => o.slice(o.indexOf('/') + 1).startsWith(FLASH.prefix);

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
type Shape = { shape: WorldShape; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
/** A sink that writes down what is laid, and in `order` each call's name and colour as laid; a made shape under its flash frame's name. `word`: a word more of the sink's. */
function sink(word: Partial<WorldSink> = {}): { pics: Pic[]; shapes: Shape[]; order: (readonly [string, number])[]; sink: WorldSink } {
  const pics: Pic[] = [], shapes: Shape[] = [], order: (readonly [string, number])[] = [];
  return {
    pics, shapes, order,
    sink: withWord({
      now: NOW,
      add: (shape, x, y, sx, sy, rot, colour, alpha) => { shapes.push({ shape, x, y, sx, sy, rot, colour, alpha }); order.push([`shape ${shape}`, colour]); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); order.push([frame, tint]); },
      ...word,
    } as WorldSink),
  };
}
const item = (line: BodyLine, over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: ID, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: line.look, form: line.form, t: 0, value: 1, flags: FLAG.stunned, ...over }) as WorldItem;
const said = (line: BodyLine, facing = 1): string => `${line.look} (${line.form}), looking ${facing}`;

/**
 * The body painted on `book`, then the scene's `frozen` item of it on the same sink, and beside them the ice the
 * bodies lay round the box the ice lies round after both: whole on a sink of its own and its half under on
 * another (`end`: the telling it is laid in; `word`: a word more of all three sinks). Before it a body of another
 * id is told, so that the box read after it is its painter's and not one left by a case before.
 * `box`: the box that wears ice after its own painter (ice.ts, icedBox). `order`: what its painter laid, each as
 * `shadow`, `ice` (a shape of code or a piece of the ice), `veil` (a made shape in the veil's colour) or `own`.
 * `ice`: the shapes of code and the pieces its painter laid. `veil`: its veils, each as [frame, strength, added].
 * `own`: the rest but the shadow, each as [frame, colour, strength, added]. `bodies`: the bodies' ice round the
 * box; `behind`, `all`: how many shapes and pieces its half under is and the whole. `mark`: the shapes and the
 * pictures the scene's item laid after it. `disc`: the same of the bodies' ice whole round the disc of that
 * item's radius (frozenMarkOf's lay where no painter told of the body).
 */
function held(line: BodyLine, book: FrameBook, over: Partial<WorldItem> = {}, end: HoldEnd | null = null, word: Partial<WorldSink> = {}) {
  const s = sink(word), whole = sink(word), under = sink(word), disc = sink(word), it = item(line, over);
  noteBody(s.sink, ID + 1, 0, 0, 0, 0, 0);
  line.painter(book)(it, s.sink);
  const box = icedBox(), back = it.facing < 0 ? 1 : -1;
  const pics = [...s.pics], shapes = [...s.shapes], order = [...s.order];
  frozenMarkOf(book)({ ...it, kind: FROZEN_ITEM.kind, look: FROZEN_ITEM.look, form: FROZEN_ITEM.form, size: KEY.wL } as WorldItem, s.sink);
  const mark = [s.shapes.slice(shapes.length), s.pics.slice(pics.length)] as const;
  const round = icedBox();
  if (round !== null) {
    layIce(whole.sink, round.cx, round.cy, round.w, round.h, round.id, round.alpha, 'whole', book, back, end);
    layIce(under.sink, round.cx, round.cy, round.w, round.h, round.id, round.alpha, 'under', book, back, end);
  }
  layIce(disc.sink, it.x, it.y, 2 * KEY.wL, 2 * KEY.wL, ID, 1, 'whole', book, back, end);
  // the veil's colour is one over a mark and clear of one (ice.ts, iceVeil: its strength alone moves)
  const wash = iceVeil(book).rgb;
  const isVeil = (frame: string, tint: number): boolean => isShape(frame) && tint === wash;
  return {
    box, mark, round,
    order: order.map(([o, tint]) => (o === SHADOW_FRAME ? 'shadow' : isIce(o) ? 'ice' : isVeil(o, tint) ? 'veil' : 'own')),
    ice: [shapes, pics.filter((p) => isIce(p.frame))] as const,
    veil: pics.filter((p) => isVeil(p.frame, p.tint)).map((p) => [p.frame, p.alpha, p.add] as const),
    own: pics.filter((p) => p.frame !== SHADOW_FRAME && !isIce(p.frame) && !isVeil(p.frame, p.tint)).map((p) => [p.frame, p.tint, p.alpha, p.add] as const),
    bodies: [whole.shapes, whole.pics] as const, behind: under.order.length, all: whole.order.length,
    disc: [disc.shapes, disc.pics] as const,
  };
}

/**
 * WHAT A BODY CARRIES BEHIND IT and a hit whitens with it: the Fox Plunder-Rider's coins (../../../../src/world/
 * bodies/big/fox.ts, coinsBehind, layCoins: the one frame its saddles name). PICK of the cure (painter.ts, where
 * the veil lies; ice.ts names "the body under the pale wash of its own shape" and no line says what a carried
 * thing wears): the veil is on the shape of the body's keys alone; what it carries behind or before it wears
 * none and stands in the ice with it. A working look until the look sample.
 */
const CARRIED: readonly string[] = [saddlesOf(FOX_PART).coins?.frame].flatMap((f) => (f === undefined ? [] : [`${FOX_PART}/${f}`]));

/**
 * ITS OWN SHAPE, asked of its painter: the frames of the keys a hit whitens on the same body, held on the same
 * tick (the bit `flash` beside the bit of the stun; a held body reads no hit for its key, ../../../../src/world/
 * bodies/big/big.ts, `alive`, and wears the hit's shape all the same), but what it carries (CARRIED). Each as
 * the plain frame's name.
 */
function shaped(line: BodyLine, book: FrameBook, over: Partial<WorldItem> = {}): string[] {
  const s = sink(), wash = iceVeil(book).rgb;
  line.painter(book)(item(line, { ...over, flags: FLAG.stunned | FLAG.flash }), s.sink);
  const keys = [...new Set(s.pics.filter((p) => !isIce(p.frame) && !isShape(p.frame)).map((p) => p.frame))];
  return keys.filter((k) => !CARRIED.includes(k) && s.pics.some((p) => p.frame === flashNameOf(k) && p.tint !== wash));
}
const blocks = (order: readonly string[]): string => order.filter((o, i) => o !== order[i - 1]).join(', ');

describe('a giant or a boss held in the painted ice stands IN it (ice.ts l.22 to l.30; the lead\'s gp244 of Dec 13, 2026)', () => {
  it('(1) the painted ice, a key with its edge beside it: the half behind after its shadow, then all of its own, then the veil on its own shape, then the half before; the scene\'s item after it lays nothing more', () => {
    const { alpha } = iceVeil(glass);
    for (const line of BIG) for (const facing of [1, -1] as const) {
      const { box, mark, order, ice, veil, own, bodies, behind, all } = held(line, glass, { facing });
      expect([mark[0].length, mark[1].length], said(line, facing)).toEqual([0, 0]);
      expect([box?.id, ice, behind > 0, all > behind], said(line, facing)).toEqual([ID, [[], bodies[1]], true, true]);
      expect(blocks(order), said(line, facing)).toBe('shadow, ice, own, veil, ice');
      expect([veil.length > 0, veil], said(line, facing)).toEqual([true, shaped(line, glass, { facing }).map((key) => [flashNameOf(key), alpha, false])]);
      expect(own.some(([, tint]) => tint === iceTint()), said(line, facing)).toBe(false);
    }
  });

  it('(2) the painted ice, a key that holds its dark edge: every key of its own shape in the ice\'s colour and no veil; the pieces as before; the scene\'s item lays nothing more', () => {
    for (const line of BIG) for (const facing of [1, -1] as const) {
      const { box, mark, order, ice, veil, own, bodies } = held(line, glassBaked, { facing });
      expect([mark[0].length, mark[1].length], said(line, facing)).toEqual([0, 0]);
      expect([box?.id, ice], said(line, facing)).toEqual([ID, [[], bodies[1]]]);
      expect(blocks(order), said(line, facing)).toBe('shadow, ice, own, ice');
      const tinted = own.filter(([, tint]) => tint === iceTint());
      expect([veil, tinted.length > 0, tinted], said(line, facing)).toEqual([[], true, shaped(line, glassBaked, { facing }).map((key) => [key, iceTint(), 1, false])]);
    }
  });

  it('(3) over a danger mark, the painted ice: the bodies\' ice of a body over a mark; the veil at its strength there; a key that holds its edge once more, added, at that strength', () => {
    const mark = { markOver: () => true };
    for (const line of BIG) for (const book of [glass, glassBaked]) {
      const { box, ice, veil, own, bodies } = held(line, book, {}, null, mark);
      const { alpha } = iceVeil(book, true), keys = shaped(line, book);
      expect([box?.id, ice], said(line)).toEqual([ID, [[], bodies[1]]]);
      if (book === glass) expect([veil.length > 0, veil], said(line)).toEqual([true, keys.map((key) => [flashNameOf(key), alpha, false])]);
      else expect([veil, keys.length > 0, own.filter(([, tint]) => tint === iceTint())], said(line)).toEqual([[], true, [...keys.map((key) => [key, iceTint(), 1, false]), ...keys.map((key) => [key, iceTint(), alpha, true])]]);
    }
  });

  it('(4) a long hold tells its end: in its last ordinary Freeze\'s length its ice is the bodies\' ice of that telling, with motion and, under Reduce Motion, as the still change', () => {
    const { tellTicks } = holdEndTimes();
    // a hold longer than an ordinary Freeze, an eighth of its telling spent
    const hold = { heldSince: NOW - tellTicks, heldUntil: NOW + tellTicks - tellTicks / 8 };
    for (const line of BIG) {
      const plain = held(line, glass);
      const moving = held(line, glass, hold, holdEndAt(hold.heldSince, hold.heldUntil, NOW, false));
      expect([moving.box?.id, moving.ice, JSON.stringify(moving.ice) === JSON.stringify(plain.ice)], said(line)).toEqual([ID, [[], moving.bodies[1]], false]);
      const still = held(line, glass, { ...hold, flags: FLAG.stunned | FLAG.reduceMotion }, holdEndAt(hold.heldSince, hold.heldUntil, NOW, true));
      expect([still.box?.id, still.ice, JSON.stringify(still.ice) === JSON.stringify(moving.ice)], said(line)).toEqual([ID, [[], still.bodies[1]], false]);
    }
  });

  it('(5) the ice of code stays: its painter lays no ice, no veil and no ice\'s colour, and the scene\'s item after it lays the bodies\' ice whole round the box it told', () => {
    for (const line of BIG) for (const facing of [1, -1] as const) {
      const { box, mark, round, order, own, bodies, disc } = held(line, code, { facing });
      expect([box, blocks(order), own.some(([, tint]) => tint === iceTint())], said(line, facing)).toEqual([null, 'shadow, own', false]);
      // round the box it told and not round the item's disc (the lay of a body no painter told of: ice.ts, frozenMarkOf)
      expect([round?.id, mark, mark[0].length > 0, JSON.stringify(mark) === JSON.stringify(disc)], said(line, facing)).toEqual([ID, [bodies[0], []], true, false]);
    }
  });

  it('(6) free it wears no ice, no veil and no ice\'s colour; dead with the bit on its item it wears none either', () => {
    for (const line of BIG) for (const book of [code, glass, glassBaked]) {
      const free = held(line, book, { flags: 0 });
      expect([free.box, free.order.includes('ice'), free.order.includes('veil'), free.own.some(([, tint]) => tint === iceTint())], said(line)).toEqual([null, false, false, false]);
      const dead = held(line, book, { deadAt: NOW });
      expect([dead.box, dead.order.includes('ice'), dead.order.includes('veil'), dead.own.some(([, tint]) => tint === iceTint())], said(line)).toEqual([null, false, false, false]);
    }
  });
});

/**
 * The body painted FREE on `book` (`reduce`: the bit of Reduce Motion on its item and on the thaw's), then the
 * item `thawed` of it on the same sink, on the thaw's own tick, its two places the body's. Before it a body of
 * another id is told. `laid`: the shapes and the pictures the thaw's item laid. `disc`: the same of the bodies'
 * thaw round the disc of the item's radius, whole (thawMarkOf's lay where no painter told of the body).
 */
function thawed(line: BodyLine, book: FrameBook, reduce: boolean, facing: 1 | -1) {
  const s = sink(), disc = sink(), it = item(line, { facing, flags: reduce ? FLAG.reduceMotion : 0 });
  noteBody(s.sink, ID + 1, 0, 0, 0, 0, 0);
  line.painter(book)(it, s.sink);
  const pics = s.pics.length, shapes = s.shapes.length;
  const mark = { ...it, kind: THAWED_ITEM.kind, look: THAWED_ITEM.look, form: THAWED_ITEM.form, x2: it.x, y2: it.y, size: KEY.wL, t: 0 } as WorldItem;
  thawMarkOf(book)(mark, s.sink);
  layThaw(disc.sink, book, mark.x, mark.y, 2 * mark.size, 2 * mark.size, ID, 1, 0, reduce, facing < 0 ? 1 : -1, 'whole');
  return { laid: [s.shapes.slice(shapes), s.pics.slice(pics)] as const, disc: [disc.shapes, disc.pics] as const };
}

describe('the thaw of a giant or a boss (ice.ts, thawMarkOf: "the ice falls round that box"; noteBody, `within`)', () => {
  it('(7) on the painted ice the thaw\'s item after a free body does not lay the thaw round the disc of the item with motion, and under Reduce Motion lays some picture and no piece that stood behind the body', () => {
    for (const line of BIG) for (const facing of [1, -1] as const) {
      const moving = thawed(line, glass, false, facing);
      expect([moving.laid[0].length + moving.laid[1].length > 0, JSON.stringify(moving.laid) === JSON.stringify(moving.disc)], said(line, facing)).toEqual([true, false]);
      const { laid } = thawed(line, glass, true, facing);
      expect([laid[1].length > 0, laid[1].some((p) => BEHIND.includes(p.frame))], said(line, facing)).toEqual([true, false]);
    }
  });

  it('(8) the guard, green before the cure and after it: on the book of code the thaw\'s item after a free body lays the thaw round the disc of the item, with motion and under Reduce Motion, as built', () => {
    for (const line of BIG) for (const facing of [1, -1] as const) for (const reduce of [false, true]) {
      const { laid, disc } = thawed(line, code, reduce, facing);
      expect([laid[0].length + laid[1].length > 0, JSON.stringify(laid) === JSON.stringify(disc)], said(line, facing)).toEqual([true, true]);
    }
  });
});
