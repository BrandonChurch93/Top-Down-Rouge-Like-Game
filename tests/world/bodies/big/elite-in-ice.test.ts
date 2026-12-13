// A NAMED ELITE HELD STANDS IN HIS ICE: the half behind him first, then he and his rim, then the half before him.
//
// WHY: the lead's hold on the ice of a Freeze (work/lead/ledger-dec3.txt l.1173, Dec 4, 2026, 7:39 AM MT: "held:
// the foot shards do not cover the smallest bodys middle, an elites rim, a health mark and a danger mark stay
// readable through it") is built in the bodies' painter of a regular's elite (src/world/bodies/ice.ts l.14 to
// l.19: "A BODY THAT WEARS A RIM (an elite) stands IN the crystal, not under it"; src/world/bodies/regular.ts,
// `within`; held there by tests/world/bodies/frozen.test.ts l.447, HOLD 2, and tests/world/bodies/glass.test.ts l.260, A
// HELD ELITE). The painted ice says the same of every held body (ice.ts l.26 to l.28: "a cluster BEHIND the body, seen
// through; the body under the pale wash of its own shape (the veil, on every held body); one or two thin panes
// before its sides, never over the face; an uneven row of three shards before its feet"). Of a body whose key
// holds its dark edge the lead ruled on Dec 6, 2026, 6:58 AM MT (regular.ts l.383, THE VEIL OF A BAKED BODY: "the
// veil laid so that the edge stays dark"): it is drawn in the ice's colour and no wash is laid on it; over a
// danger mark it is laid once more there, added (regular.ts l.431 to l.439, THE FIFTH WAY, his orders of Dec 6,
// 2026, 7:53 AM and 8:18 AM MT).
// This folder's painter of the two named elites (src/world/bodies/big/elite.ts) laid no ice: it told his box,
// and the scene's `frozen` item after him laid the ice WHOLE over his body and his painted rim (ice.ts,
// frozenMarkOf), the cluster that stands behind a body before him, no veil and no ice's colour on him. This
// file was laid red on that and is cured in elite.ts. Of the two, the Ironclad Captain's keys hold their edge
// (assets-src/body-la1-ironclad-captain/part.json l.14, "edge": "baked") and the Houndmaster's do not, and the game's
// shared pack holds the ice's pieces: both kinds of key are held here in the painted ice.
//
// HOW: by hand, no ride: the painter of each of the two named elites on a book of one box a frame, an item of
// him that says the bit of a stun, one sink that writes down every shape and every picture in the order laid.
// The ice he should wear is asked of the bodies' own `layIce` on a second sink, WHOLE, round the box he told
// (ice.ts l.480, icedBox: "For a dev page and a test that holds where the ice lies, by the box and never by the shapes
// of its look"), and its half under him on a third: the ice's own look is the bodies builder's and is not read.
//
// WHAT IS HELD:
//  (1) the ice of code, a key with its edge beside it: the ice he lays is the ice the bodies lay round his box,
//      shape for shape; its half under (ICE.under) right after his shadow, then his key, his edge, his rim and
//      the veil and no shape among them, then the other half; his key, his edge and his rim untinted at their
//      whole strength, the veil his own shape in the veil's colour and strength;
//  (2) the painted ice (a book that holds its pieces), both kinds of key: no shape of code; the pieces are the
//      pieces the bodies lay round his box, picture for picture; those of the half under before his key, every
//      other after his rim and his veil; a key with its edge beside it untinted under the veil at the painted
//      ice's strength, a key that holds its edge in the ice's colour and no veil; his rim untinted at its whole
//      strength; the scene's `frozen` item of that book after him lays nothing more;
//  (3) over a danger mark (the sink's `markOver`), the painted ice: the pieces the bodies lay there; the veil at
//      its strength over a mark; a key that holds its edge once more, added, at that strength;
//  (4) a long hold tells its end on him as on a regular (ice.ts l.45, A LONG HOLD TELLS ITS END BEFORE IT COMES;
//      src/contracts/world.ts l.1097, l.1098, `heldSince`, `heldUntil`): in its last ordinary Freeze's length
//      his ice is the ice the bodies lay in that telling, with motion and, where his item says Reduce Motion, as
//      the still change
//      (kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.30: "Under Reduce Motion the telling is a still
//      change and no shake");
//  (5) free he wears no ice and no ice's colour; dead with the bit still on his item (src/scenes/level/model.ts,
//      layDead) he wears none either (regular.ts l.180, frozenOf: "A dead body is not frozen.").
// (5) stood green before the cure and guards it; (1) to (4) were red.
// WHAT IT DOES NOT HOLD: the ice's look, its pieces and its size on a pack's frames (the bodies builder's); the
// ice of code on a key that holds its edge, and over a mark; a hit's flash under the veil; the thaw's item, which
// finds no box of a free named elite and falls round his place (ice.ts, thawMarkOf: a row of its own); a giant
// or a boss, who wears no rim (./painter.ts, ./layered.ts: a row of its own); the scene's listing
// (./freeze-scene.test.ts).
// No number of the game is typed: the boxes of the book are a test's own, every colour, share and length of the
// ice is read from ice.ts by its name.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldShape, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import { captainBody } from '../../../../src/world/bodies/big/captain';
import { elitePainter } from '../../../../src/world/bodies/big/elite';
import type { EliteBody } from '../../../../src/world/bodies/big/elite';
import { houndmasterBody } from '../../../../src/world/bodies/big/houndmaster';
import { FROZEN_ITEM, GLASS, ICE, frozenMarkOf, holdEndAt, holdEndTimes, iceTint, iceVeil, icedBox, layIce, noteBody } from '../../../../src/world/bodies/ice';
import type { HoldEnd } from '../../../../src/world/bodies/ice';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { flashNameOf, withWord } from '../made';

const ELITES: readonly (readonly [string, EliteBody])[] = [['the Ironclad Captain', captainBody()], ['the Houndmaster', houndmasterBody()]];
const WHITE = 0xffffff;
/** The picture's tick, and his id: a test's own. */
const NOW = 40, ID = 5;
const ICE_PART = `${GLASS.part}/`;
/** A key's box and a piece's of the ice, as tests/world/bodies/glass.test.ts lays its books: a test's own, in L. */
const KEY = { wL: 1, hL: 2, ax: 0.5, ay: 1 }, PIECE = { wL: 1, hL: 6, ax: 0.5, ay: 1 };
/** The books: a pack made before the ice was cut, its keys with the edge beside them; the game's shared pack, the ice's pieces in it, with such keys and with keys that hold their edge. */
const code: FrameBook = (name) => (name.startsWith(ICE_PART) ? null : KEY);
const glass: FrameBook = (name) => (name.startsWith(ICE_PART) ? PIECE : KEY);
const glassBaked: FrameBook = (name) => (name.startsWith(ICE_PART) ? PIECE : { ...KEY, baked: true });
const isIce = (o: string): boolean => o.startsWith(ICE_PART) || o.startsWith('shape ');

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
type Shape = { shape: WorldShape; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
/** A sink that writes down what is laid, in the order laid; a made shape under its flash frame's name (../made.ts). `word`: a word more of the sink's. */
function sink(word: Partial<WorldSink> = {}): { pics: Pic[]; shapes: Shape[]; order: string[]; sink: WorldSink } {
  const pics: Pic[] = [], shapes: Shape[] = [], order: string[] = [];
  return {
    pics, shapes, order,
    sink: withWord({
      now: NOW,
      add: (shape, x, y, sx, sy, rot, colour, alpha) => { shapes.push({ shape, x, y, sx, sy, rot, colour, alpha }); order.push(`shape ${shape}`); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); order.push(frame); },
      ...word,
    } as WorldSink),
  };
}
const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: ID, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: 'x', form: 'namedElite', t: 0, value: 1, flags: FLAG.stunned, ...over }) as WorldItem;

/** The scene's `frozen` item of him, right after his own: his id, his place, his facing, a radius of a test's own. */
const frozen = (of: WorldItem): WorldItem => ({ ...of, kind: FROZEN_ITEM.kind, look: FROZEN_ITEM.look, form: FROZEN_ITEM.form, size: KEY.wL }) as WorldItem;

/**
 * He painted on `book`, then the scene's `frozen` item of him on the same sink, and beside them the ice the
 * bodies lay round the box he told: whole on a sink of its own and its half under on another (`end`: the
 * telling it is laid in; `more`: a word more of all three sinks). Before him a body of another id is told, so
 * that the box read after him is his painter's and not one left by a case before.
 * `box`: the box that wears ice after his own painter (ice.ts, icedBox). `own`: what he laid that is no ice and
 * not his shadow, each as [frame, colour, strength, added]. `key`, `edge`, `rim`, `veil`: the names of his key's
 * frame, of the two frames laid beside it and of his made shape. `more`: how many pictures and shapes the
 * scene's item laid after him.
 */
function held(body: EliteBody, book: FrameBook, over: Partial<WorldItem> = {}, end: HoldEnd | null = null, word: Partial<WorldSink> = {}) {
  const s = sink(word), whole = sink(word), under = sink(word), it = item(over);
  noteBody(s.sink, ID + 1, 0, 0, 0, 0, 0);
  elitePainter(body, book)(it, s.sink);
  const box = icedBox(), back = it.facing < 0 ? 1 : -1;
  const pics = [...s.pics], shapes = [...s.shapes], order = [...s.order];
  frozenMarkOf(book)(frozen(it), s.sink);
  const more = s.order.length - order.length;
  if (box !== null) {
    layIce(whole.sink, box.cx, box.cy, box.w, box.h, box.id, box.alpha, 'whole', book, back, end);
    layIce(under.sink, box.cx, box.cy, box.w, box.h, box.id, box.alpha, 'under', book, back, end);
  }
  const own = pics.filter((p) => p.frame !== SHADOW_FRAME && !isIce(p.frame));
  const key = own[0]!.frame, name = key.slice(key.indexOf('/') + 1);
  return {
    box, more, key, edge: `${body.part}/edge-${name}`, rim: `${body.part}/rim-${name}`, veil: flashNameOf(key),
    own: own.map((p) => [p.frame, p.tint, p.alpha, p.add] as const),
    // what he laid, in its order, a shape of code or a piece of the ice written `ice`; and the ice alone
    order: order.map((o) => (isIce(o) ? 'ice' : o)), ice: [shapes, pics.filter((p) => isIce(p.frame))] as const,
    // the bodies' ice round his box, and how many shapes and pieces its half under is and the whole
    bodies: [whole.shapes, whole.pics] as const, behind: under.order.length, all: whole.order.length,
  };
}
const times = (n: number): string[] => Array.from({ length: n }, () => 'ice');

describe('a named elite held stands IN his ice (the lead\'s hold of Dec 4, 2026, 7:39 AM MT: an elite\'s rim stays readable through it)', () => {
  it('(1) the ice of code: the half under first, then his key, his edge, his rim and the veil on his own shape, then the half over', () => {
    for (const [what, body] of ELITES) {
      const { box, key, edge, rim, veil, own, order, ice, bodies } = held(body, code);
      expect([box?.id, ice], what).toEqual([ID, bodies]);
      expect(order, what).toEqual([SHADOW_FRAME, ...times(ICE.under), key, edge, rim, veil, ...times(ICE.parts - ICE.under)]);
      expect(own, what).toEqual([[key, WHITE, 1, false], [edge, WHITE, 1, false], [rim, WHITE, 1, false], [veil, iceVeil(code).rgb, iceVeil(code).alpha, false]]);
    }
  });

  it('(2) the painted ice: the pieces behind him before his key, the others after his rim; a key with its edge beside it under the veil, a key that holds its edge in the ice\'s colour; the scene\'s item after him lays nothing more', () => {
    for (const [what, body] of ELITES) for (const book of [glass, glassBaked]) {
      const { box, more, key, edge, rim, veil, own, order, ice, bodies, behind, all } = held(body, book);
      expect([box?.id, ice, behind > 0, all > behind], what).toEqual([ID, [[], bodies[1]], true, true]);
      const his = book === glass ? [key, edge, rim, veil] : [key, rim];
      expect(order, what).toEqual([SHADOW_FRAME, ...times(behind), ...his, ...times(all - behind)]);
      expect(own, what).toEqual(book === glass
        ? [[key, WHITE, 1, false], [edge, WHITE, 1, false], [rim, WHITE, 1, false], [veil, iceVeil(glass).rgb, iceVeil(glass).alpha, false]]
        : [[key, iceTint(), 1, false], [rim, WHITE, 1, false]]);
      expect(more, what).toBe(0);
    }
  });

  it('(3) over a danger mark, the painted ice: the bodies\' ice of a body over a mark; the veil at its strength there; a key that holds its edge once more, added, at that strength', () => {
    const mark = { markOver: () => true };
    for (const [what, body] of ELITES) for (const book of [glass, glassBaked]) {
      const { box, key, edge, rim, veil, own, ice, bodies } = held(body, book, {}, null, mark);
      const { rgb, alpha } = iceVeil(book, true);
      expect([box?.id, ice, own], what).toEqual([ID, [[], bodies[1]], book === glass
        ? [[key, WHITE, 1, false], [edge, WHITE, 1, false], [rim, WHITE, 1, false], [veil, rgb, alpha, false]]
        : [[key, iceTint(), 1, false], [rim, WHITE, 1, false], [key, iceTint(), alpha, true]]]);
    }
  });

  it('(4) a long hold tells its end on him: in its last ordinary Freeze\'s length his ice is the bodies\' ice of that telling, with motion and, under Reduce Motion, as the still change', () => {
    const { tellTicks } = holdEndTimes();
    // a hold longer than an ordinary Freeze, an eighth of its telling spent
    const said = { heldSince: NOW - tellTicks, heldUntil: NOW + tellTicks - tellTicks / 8 };
    for (const [what, body] of ELITES) {
      const moving = held(body, code, said, holdEndAt(said.heldSince, said.heldUntil, NOW, false));
      expect([moving.box?.id, moving.ice], what).toEqual([ID, moving.bodies]);
      const still = held(body, code, { ...said, flags: FLAG.stunned | FLAG.reduceMotion }, holdEndAt(said.heldSince, said.heldUntil, NOW, true));
      expect([still.box?.id, still.ice], what).toEqual([ID, still.bodies]);
    }
  });

  it('(5) free he wears no ice and no ice\'s colour; dead with the bit on his item he wears none either', () => {
    for (const [what, body] of ELITES) for (const book of [code, glass, glassBaked]) {
      const free = held(body, book, { flags: 0 });
      expect([free.box, free.order.includes('ice'), free.own.some(([, tint]) => tint === iceTint())], what).toEqual([null, false, false]);
      const dead = held(body, book, { deadAt: NOW });
      expect([dead.box, dead.order.includes('ice'), dead.own.some(([, tint]) => tint === iceTint())], what).toEqual([null, false, false]);
    }
  });
});
