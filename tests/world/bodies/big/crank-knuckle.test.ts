// The knuckle of the Quarrelmaster's crank, said in the layers' book (the lead's word of Dec 7, 2026, 3:19 PM MT:
// "Q2: YES, the knuckles place in the layers book, red first"; the effects painter's sheet of the crank's glint,
// assets-src/fx-crank/faults/crank-glint.txt, THE ROWS IT WOULD ASK: "The bodies' painter: the knuckle's place told
// beside the bolt's mouth in its layers file (the page reckons it from the source pictures today)").
//
// THE KNUCKLE is the joint where the handle's arm meets the shaft: the handle turns about it, so it stands on one
// point of the weapon's picture in every place of the turn. The plan's glint lies "on the gear"
// (game-plan/boss-cards/LA1-borderland-keep.md l.65); no gear is painted, the knuckle is the handle's own still
// point. HERE: each layer of each form says `knuckleL` beside `mouthL` (from the shoulder as painted, in L);
// bowAt says where it lies at an aim, moved through the hand-over as the mouth is; knuckleOf says where it lies in
// the picture for an item, as the painter lays the weapon. Every number is read: the outlines' points from the
// part's own layers.json, the pictures from the part's files, the places from the painter's own draws.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { STRONGER_PICTURE } from '../../../../src/world/bodies/big/big';
import * as layered from '../../../../src/world/bodies/big/layered';
import { bowAt, layeredPainter, layersOf } from '../../../../src/world/bodies/big/layered';
import type { BowLay, BowLayer, LayeredBody, Layers } from '../../../../src/world/bodies/big/layered';
import { QUARRELMASTER_PART, quarrelmasterBody } from '../../../../src/world/bodies/big/quarrelmaster';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';
import { readPng } from '../png';
import type { Picture } from '../png';

const ROOT = resolve('.');
const P = QUARRELMASTER_PART;
const body = quarrelmasterBody();
const l = layersOf(P);
const EDGE = 'edge-';
/** The book's word for the knuckle of a layer, and bowAt's for where it lies at an aim. */
const WORD = 'knuckleL', AT = 'knuckle';
/** How near two places of the book's own rounding stand (the book keeps four places of a L). */
const NEAR = 4;

interface Frame { name: string; file: string; anchor?: number[] }
const part = wholePart(P, ROOT) as { anchor: number[]; size: { px: number; L: number }; frames: Frame[] };
const PX_L = part.size.px / part.size.L;
const source = JSON.parse(readFileSync(join(ROOT, 'assets-src', P, 'layers.json'), 'utf8')) as Record<string, { knuckle?: number[]; shift?: number[] } | undefined>;
const pictures = new Map<string, Picture>();
const pictureOf = (name: string): { p: Picture; anchor: number[] } => {
  const f = part.frames.find((g) => g.name === name);
  if (!f) throw new Error(`the part holds no frame ${name}`);
  let p = pictures.get(f.file);
  if (!p) { p = readPng(join(ROOT, 'assets-src', P, f.file)); pictures.set(f.file, p); }
  return { p, anchor: f.anchor ?? part.anchor };
};
/** The part's own book: what its part.json and further.json hold, each frame by its own file's size. */
const book: FrameBook = (name) => {
  if (name === SHADOW_FRAME) return { wL: 1, hL: 1, ax: 0.5, ay: 0.5 };
  if (!name.startsWith(`${P}/`) || !part.frames.some((g) => g.name === name.slice(P.length + 1))) return null;
  const { p, anchor } = pictureOf(name.slice(P.length + 1));
  return { wL: p.width / PX_L, hL: p.height / PX_L, ax: anchor[0]! / p.width, ay: anchor[1]! / p.height };
};

/** The four layers that hold a handle: the book's layer, the frames of its turn, and the outline's name in the part's layers.json. */
const LAYERS: { said: string; strong: boolean; steep: boolean; layer: BowLayer | undefined; turn: readonly string[] | undefined; outline: string }[] = [
  { said: 'the level layer', strong: false, steep: false, layer: l.level, turn: l.crankTurn, outline: 'crank' },
  { said: 'the layer of a steep aim down', strong: false, steep: true, layer: l.down, turn: l.downTurn, outline: 'crankDown' },
  { said: 'the stronger form\'s level layer', strong: true, steep: false, layer: l.stronger?.level, turn: l.stronger?.crankTurn, outline: 'dreadCrank' },
  { said: 'the stronger form\'s layer of a steep aim down', strong: true, steep: true, layer: l.stronger?.down, turn: l.stronger?.downTurn, outline: 'dreadCrankDown' },
];
const knuckleL = (layer: BowLayer | undefined): readonly number[] | undefined => (layer as unknown as Record<string, readonly number[] | undefined> | undefined)?.[WORD];
const knuckleAt = (lay: BowLay): readonly number[] | undefined => (lay as unknown as Record<string, readonly number[] | undefined>)[AT];
/** A point turned by `a` in a space whose y runs down. */
const turned = (p: readonly number[], a: number): [number, number] => [p[0]! * Math.cos(a) - p[1]! * Math.sin(a), p[0]! * Math.sin(a) + p[1]! * Math.cos(a)];

const item = (over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: 0, speed: 0, ...over } as WorldItem);
interface Draw { frame: string; x: number; y: number; w: number; h: number; rot: number }
/** What the painter lays for an item: every picture with its place, its breadth (below 0: mirrored) and its turn. */
function drawsOf(now: number, it: WorldItem): Draw[] {
  const out: Draw[] = [];
  const sink = {
    now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, shapeOf: () => undefined,
    picture: (frame: string, x: number, y: number, w: number, h: number, rot: number) => { out.push({ frame: frame === SHADOW_FRAME ? 'shadow' : frame.slice(P.length + 1), x, y, w, h, rot }); },
  } as unknown as WorldSink;
  layeredPainter(body as LayeredBody, book)(it, sink);
  return out;
}

describe('the knuckle of the crank in the layers\' book', () => {
  it('is said for each layer of each form, from the shoulder as painted, by the outline\'s own point of the part\'s layers.json', () => {
    for (const row of LAYERS) {
      expect(row.layer, row.said).toBeDefined();
      const k = knuckleL(row.layer);
      expect(k, `${row.said}: the book says no ${WORD}`).toBeDefined();
      const spec = source[row.outline];
      expect(spec?.knuckle, row.outline).toBeDefined();
      const anchor = pictureOf(row.turn![0]!).anchor;
      // the handle of a down layer was lifted off the whole man and moved by `shift` to meet the layer: its knuckle moved with it
      const px = [spec!.knuckle![0]! + (spec!.shift?.[0] ?? 0), spec!.knuckle![1]! + (spec!.shift?.[1] ?? 0)];
      expect(k![0]).toBeCloseTo((px[0]! - anchor[0]!) / PX_L, NEAR);
      expect(k![1]).toBeCloseTo((px[1]! - anchor[1]!) / PX_L, NEAR);
    }
  });

  it('lies on paint in every place of the turn and inside the box of what the turn moves, on the pictures as they are cut', () => {
    for (const row of LAYERS) {
      const k = knuckleL(row.layer);
      expect(k, `${row.said}: the book says no ${WORD}`).toBeDefined();
      const names = [...new Set(row.turn!)];
      expect(names.length).toBeGreaterThan(1);
      const first = pictureOf(names[0]!);
      const x = Math.round(first.anchor[0]! + k![0]! * PX_L), y = Math.round(first.anchor[1]! + k![1]! * PX_L);
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const name of names) {
        const { p, anchor } = pictureOf(name);
        expect([p.width, p.height, anchor]).toEqual([first.p.width, first.p.height, first.anchor]);
        // more paint than not at the knuckle, in every place
        expect(p.rgba[(y * p.width + x) * 4 + 3]!, `${name}: clear at the knuckle (${x}, ${y})`).toBeGreaterThan(127);
        // what the eye can tell this place from the first by: a pixel's clearness, or its colour where either is painted
        for (let i = 0; i < p.width * p.height; i++) {
          const a = p.rgba[i * 4 + 3]!, b = first.p.rgba[i * 4 + 3]!;
          if (a === b && (a === 0 || (p.rgba[i * 4] === first.p.rgba[i * 4] && p.rgba[i * 4 + 1] === first.p.rgba[i * 4 + 1] && p.rgba[i * 4 + 2] === first.p.rgba[i * 4 + 2]))) continue;
          const px = i % p.width, py = (i - px) / p.width;
          x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
        }
      }
      expect(x1, `${row.said}: the places of the turn do not differ`).toBeGreaterThan(x0);
      expect(x >= x0 && x <= x1 && y >= y0 && y <= y1, `${row.said}: the knuckle (${x}, ${y}) lies outside what the turn moves (${x0}..${x1}, ${y0}..${y1})`).toBe(true);
      // the turn moves the handle alone: its box is a small share of the weapon's picture
      expect((x1 - x0 + 1) * (y1 - y0 + 1)).toBeLessThan(first.p.width * first.p.height / 4);
    }
  });

  it('is told by bowAt at every aim: turned with the layer about the shoulder, moved through the hand-over as the mouth is, the same in every place of the turn', () => {
    const down = (l.handOverRad + Math.PI / 2) / 2;
    for (const row of LAYERS) {
      const k = knuckleL(row.layer);
      expect(k, `${row.said}: the book says no ${WORD}`).toBeDefined();
      const aims = row.steep ? [l.handOverRad + l.easeRad / 1000, l.handOverRad + l.easeRad / 2, down, Math.PI / 2] : [row.layer!.paintedRad, -Math.PI / 2, -l.restRad, 0, l.handOverRad];
      for (const rad of aims) {
        const lay = bowAt(l, rad, 0, rad, row.strong);
        expect(lay.steep).toBe(row.steep);
        const at = knuckleAt(lay);
        expect(at, `${row.said} at ${rad}: bowAt says no ${AT}`).toBeDefined();
        const [tx, ty] = turned(k!, lay.rot);
        expect(at![0]).toBeCloseTo(tx + lay.dx, 9);
        expect(at![1]).toBeCloseTo(ty + lay.dy, 9);
        // it rides the layer as the mouth rides it: the two stand as far apart at every aim as they were painted
        const far = Math.hypot(lay.mouth[0] - at![0]!, lay.mouth[1] - at![1]!);
        expect(far).toBeCloseTo(Math.hypot(row.layer!.mouthL[0]! - k![0]!, row.layer!.mouthL[1]! - k![1]!), 9);
        for (const turn of [0.2, 0.4, 0.6, 0.8, 3.5]) expect(knuckleAt(bowAt(l, rad, turn, rad, row.strong))).toEqual(at);
      }
      // as painted it is the book's own point
      if (!row.steep) expect(knuckleAt(bowAt(l, row.layer!.paintedRad, 0, row.layer!.paintedRad, row.strong))!.map((v) => Number(v.toFixed(9)))).toEqual(k!.map((v) => Number(v.toFixed(9))));
    }
  });

  it('is told for an item where the painter lays the weapon: on the weapon\'s own draw, mirrored and turned with it, at any size; and not told where no weapon is laid', () => {
    const knuckleOf = (layered as unknown as Record<string, ((b: LayeredBody, it: WorldItem, now: number, frames: FrameBook) => readonly number[] | undefined) | undefined>)['knuckleOf'];
    expect(knuckleOf, 'layered.ts tells no knuckleOf').toBeDefined();
    const down = (l.handOverRad + Math.PI / 2) / 2;
    for (const row of LAYERS) {
      let told = 0;
      const k = knuckleL(row.layer);
      expect(k, `${row.said}: the book says no ${WORD}`).toBeDefined();
      const names = new Set(row.turn!);
      for (const facing of [1, -1]) {
        for (const size of [0, body.radiusL, body.radiusL * 1.5]) {
          for (const state of ['tell', 'recovery', undefined]) {
            // a steep layer is asked past the hand-over's ease and in the middle of it (the layer is laid moved there)
            for (const [now, steep] of [[0, down], [7, l.handOverRad + l.easeRad / 2], [23, down], [23, l.handOverRad + l.easeRad / 2]] as const) {
              // the aim of the world: toward his facing and, on a steep layer, down the screen
              const aim = row.steep ? (facing > 0 ? steep : Math.PI - steep) : (facing > 0 ? 0 : Math.PI);
              const it = item({ facing, size, angle: aim, ...(state ? { state, stateSince: 0, until: 60 } : {}), ...(row.strong ? { picture: STRONGER_PICTURE } : {}) });
              const draws = drawsOf(now, it);
              const bow = draws.find((d) => !d.frame.startsWith(EDGE) && [...LAYERS].some((r) => r.turn!.includes(d.frame)));
              const got = knuckleOf!(body as LayeredBody, it, now, book);
              if (!bow) { expect(got, `${row.said}: a knuckle told where no weapon is laid`).toBeUndefined(); continue; }
              expect(got, `${row.said}, facing ${facing}, size ${size}, ${state}, tick ${now}: no knuckle told under ${bow.frame}`).toBeDefined();
              // which layer the painter chose (at rest the bow is held low whatever the aim): that layer's knuckle
              const of = LAYERS.find((r) => r.turn!.includes(bow.frame))!;
              const kk = knuckleL(of.layer)!;
              const scale = size > 0 ? size / body.radiusL : 1;
              // the draw's own word: mirrored where its breadth is below 0, then turned by its turn about its anchor
              const f = Math.sign(bow.w);
              expect(f).toBe(facing);
              const [dx, dy] = turned([kk[0]! * scale * f, kk[1]! * scale], bow.rot);
              expect(got![0]).toBeCloseTo(bow.x + dx, 9);
              expect(got![1]).toBeCloseTo(bow.y + dy, 9);
              if (names.has(bow.frame)) told++;
            }
          }
        }
      }
      // the layer itself was laid and told
      expect(told, `${row.said}: never laid by the painter here`).toBeGreaterThan(0);
    }
    // a whole key (the death holds the weapon itself): nothing told
    const dead = item({ state: 'dead', stateSince: 0, flags: 0 });
    if (!drawsOf(200, dead).some((d) => LAYERS.some((r) => r.turn!.includes(d.frame)))) expect(knuckleOf!(body as LayeredBody, dead, 200, book)).toBeUndefined();
  });
});
