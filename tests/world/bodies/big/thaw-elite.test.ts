// THAW-ELITE (Dec 13, 2026): THE THAW OF A NAMED ELITE FALLS ROUND THE BOX OF THE KEY HE STANDS IN, AND UNDER
// REDUCE MOTION THE HALF OF HIS ICE THAT STOOD OVER HIM ALONE FADES.
// WHY. Since ELITE-IN-ICE (./elite-in-ice.test.ts) a held named elite stands IN his ice: he lays the half under
// him himself, round the box of his key. At the thaw he is free (kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md
// l.24: "The body is free on the rule's tick") and the scene lists the item `thawed` right after him
// (src/scenes/level/kinds.ts, STATUS_THAWED; src/world/bodies/ice.ts, THAWED_ITEM, thawMarkOf). Until this row a
// free named elite told no box (src/world/bodies/big/elite.ts told it under the stunned bit alone), so that item
// found none and laid the thaw whole round the disc of the item's radius (thawMarkOf's PICK for "a body whose
// painter tells a held body alone").
// THE WRITTEN LINES, each held by one expect:
//  (1) src/world/bodies/ice.ts, thawMarkOf: "The body before it told its box (regular.ts tells every body's): the
//      ice falls round that box, set where the body stood at the thaw's tick."
//  (2) src/world/bodies/ice.ts, noteBody, `within`: "The thaw under Reduce Motion reads it: of such a body's ice
//      the half that stood OVER it fades and the half that stood under it is not laid (the thaw's item comes
//      after its body: what stood behind the body would step before it)"; THAW.fadeFrom: "a pop, where a plain
//      fade is asked"; addendum 025 l.27: "Under Reduce Motion the ice fades plainly and no piece flies."
// HOW. He is painted free, then the bodies' own painter of the item `thawed` (thawMarkOf) paints that item of his
// id at the same moment of the rules on the same sink. What it lays is held equal to what the bodies' layThaw
// lays round the box of the key he laid (as ./captain.test.ts reads a key's box from its picture: its middle
// and its sides, mirrored with him) for a body that stood in its ice, the half `over`.
// WHAT IT DOES NOT HOLD: the thaw's look, its pieces, their sizes and times (the bodies builder's,
// tests/world/bodies/thaw.test.ts); the scene's listing of the item (tests/world/bodies/thaw-scene.test.ts); a
// body that has walked on from where it stood (the item's two places are one here); a giant or a boss
// (./painter.ts, ./layered.ts: a row of its own); the look on a built page.
// No number of the game is typed: the boxes of the book are a test's own, every name and share of the ice is read
// from ice.ts.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldShape, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import { captainBody } from '../../../../src/world/bodies/big/captain';
import { elitePainter } from '../../../../src/world/bodies/big/elite';
import type { EliteBody } from '../../../../src/world/bodies/big/elite';
import { houndmasterBody } from '../../../../src/world/bodies/big/houndmaster';
import { GLASS, THAWED_ITEM, layThaw, noteBody, thawMarkOf } from '../../../../src/world/bodies/ice';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { withWord } from '../made';

const ELITES: readonly (readonly [string, EliteBody])[] = [['the Ironclad Captain', captainBody()], ['the Houndmaster', houndmasterBody()]];
/** The picture's tick, and his id: a test's own. */
const NOW = 40, ID = 5;
const HALF = 1 / 2;
const ICE_PART = `${GLASS.part}/`;
/** A key's box and a piece's of the ice, as ./elite-in-ice.test.ts lays its books: a test's own, in L. */
const KEY = { wL: 1, hL: 2, ax: 0.5, ay: 1 }, PIECE = { wL: 1, hL: 6, ax: 0.5, ay: 1 };
/** The books: a pack made before the ice was cut; the game's shared pack, the ice's pieces in it. */
const code: FrameBook = (name) => (name.startsWith(ICE_PART) ? null : KEY);
const glass: FrameBook = (name) => (name.startsWith(ICE_PART) ? PIECE : KEY);
const BEHIND = GLASS.behind.map((n) => `${ICE_PART}${n}`);

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
type Shape = { shape: WorldShape; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
/** A sink that writes down what is laid. */
function sink(): { pics: Pic[]; shapes: Shape[]; sink: WorldSink } {
  const pics: Pic[] = [], shapes: Shape[] = [];
  return {
    pics, shapes,
    sink: withWord({
      now: NOW,
      add: (shape, x, y, sx, sy, rot, colour, alpha) => { shapes.push({ shape, x, y, sx, sy, rot, colour, alpha }); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); },
    } as WorldSink),
  };
}

/**
 * He painted FREE on `book` (looking to `facing`; `reduce`: the bit of Reduce Motion on his item and on the
 * thaw's), then the item `thawed` of him on the same sink, on the thaw's own tick, its two places his. Before
 * him a body of another id is told, so that the box the thaw reads is his painter's and not one left by a case
 * before.
 * `laid`: the shapes and the pictures the thaw's item laid. `box`: the same of the bodies' thaw round the box of
 * the key he laid, for a body that stood in its ice. `disc`: the same round the disc of the item's radius, whole
 * (thawMarkOf's lay where no painter told of the body).
 */
function thawed(body: EliteBody, book: FrameBook, reduce: boolean, facing: 1 | -1 = 1) {
  const s = sink(), box = sink(), disc = sink();
  const flags = reduce ? FLAG.reduceMotion : 0, back = facing < 0 ? 1 : -1;
  const it = { kind: 'enemy', id: ID, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing, look: 'x', form: 'namedElite', t: 0, value: 1, flags } as WorldItem;
  noteBody(s.sink, ID + 1, 0, 0, 0, 0, 0);
  elitePainter(body, book)(it, s.sink);
  // his key: the first picture of his own part
  const key = s.pics.find((p) => p.frame.startsWith(`${body.part}/`))!;
  const pics = s.pics.length, shapes = s.shapes.length;
  const mark = { ...it, kind: THAWED_ITEM.kind, look: THAWED_ITEM.look, form: THAWED_ITEM.form, x2: it.x, y2: it.y, size: KEY.wL, t: 0 } as WorldItem;
  thawMarkOf(book)(mark, s.sink);
  const w = Math.abs(key.sx), h = Math.abs(key.sy);
  layThaw(box.sink, book, it.x + (HALF - KEY.ax) * w * facing, it.y + (HALF - KEY.ay) * h, w, h, ID, key.alpha, 0, reduce, back, 'over');
  layThaw(disc.sink, book, mark.x, mark.y, 2 * mark.size, 2 * mark.size, ID, 1, 0, reduce, back, 'whole');
  return { laid: [s.shapes.slice(shapes), s.pics.slice(pics)] as const, box: [box.shapes, box.pics] as const, disc: [disc.shapes, disc.pics] as const };
}

describe('the thaw of a named elite (ice.ts, thawMarkOf: "the ice falls round that box"; noteBody, `within`)', () => {
  it('(1) with motion, the ice of code and the painted ice: the thaw\'s item lays the bodies\' thaw round the box of the key he stands in, not round the disc of the item', () => {
    for (const [what, body] of ELITES) for (const book of [code, glass]) for (const facing of [1, -1] as const) {
      const { laid, box, disc } = thawed(body, book, false, facing);
      expect([laid, laid[0].length + laid[1].length > 0, JSON.stringify(box) === JSON.stringify(disc)], `${what}, looking ${facing}`).toEqual([box, true, false]);
    }
  });

  it('(2) under Reduce Motion, the painted ice: the half of his ice that stood over him fades round that box; no piece that stood behind him is laid', () => {
    for (const [what, body] of ELITES) for (const facing of [1, -1] as const) {
      const { laid, box } = thawed(body, glass, true, facing);
      expect([laid, laid[1].length > 0, laid[1].some((p) => BEHIND.includes(p.frame))], `${what}, looking ${facing}`).toEqual([box, true, false]);
    }
  });
});
