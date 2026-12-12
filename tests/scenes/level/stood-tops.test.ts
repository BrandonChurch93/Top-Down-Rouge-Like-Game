// THE LINE OF A DANGER MARK ENDS AT THE STONE, NOT IN THE AIR (the keeper's row O1620: "The pale line of a
// danger mark, cut where a raised solid stands, is cut at the solid's picture's trim box and not at its
// stones: it ends short of the stone, in the air"). The cut of src/scenes/level/stood-cut.ts took the whole
// box of a standing solid's picture. A frame that says where its paint begins, strip by strip
// (src/contracts/world.ts, FrameStand.top), is cut by those strips: the line lies where a strip holds no
// paint that hides, and is cut where it does.
//
// Everything is read back from the DRAWN picture (the view's own nodes after `draw`), as
// tests/scenes/level/stood-cut.test.ts reads it: where a place lies in the frame is read from the node that
// holds it, and where the line lies is where the picture with the line holds one shape more than without.
// No number of the game is typed: every length is a solid's own size or a count of the test's own.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Container, Sprite, Texture } from 'pixi.js';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SOLID_CLASSES } from '../../../src/scenes/level/kinds';
import type { ItemKind } from '../../../src/scenes/level/kinds';
import { ANY, register, unregister } from '../../../src/world/index';
import { PACKER, drop, hold } from '../../../src/world/sheets/pack';
import type { FrameInfo, PackJson } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

/** This file's own time limit, in milliseconds: it builds the scene's view. */
const TEST_MS = 120_000;

type ViewModule = typeof import('../../../src/scenes/level/view');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let pixi: Pixi;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  viewModule = await import('../../../src/scenes/level/view');
}, TEST_MS);

/** The test's own sheet and the frame in it, in pixels, a trimmed frame: no number of the game. */
const SHEET = { w: 256, h: 256 };
const WHOLE = { w: 120, h: 160 };
const TRIM = { x: 12, y: 24, w: 96, h: 128 };
const FRAME = 'tops-test/solid';
const WHITE = 0xffffff;
/** The test's own picture of a solid: this many of its radius wide and high over its foot. */
const WIDE = 3;
const HIGH = 5;
/** How long the lines are, in the solid's radius; how many places the test asks along a line, and how many lines it lays: counts of the test's own. */
const LONG = 8;
const PLACES = 400;
const ROWS = 15;
/** The turn of the test's own turned picture. */
const TURN = Math.PI / 7;
/**
 * Where the paint that hides begins in each strip of the frame as packed, left to right (FrameStand.top): a
 * strip at each side that holds none, a slope up, a flat top, a step down. Not the same from the right, so
 * a mirrored picture is told from an upright one.
 */
const TOPS = [1, 3 / 4, 1 / 2, 1 / 4, 0, 0, 1 / 2, 1];

const frame = (more: Partial<FrameInfo>): FrameInfo => ({ sheet: 0, x: 0, y: 0, w: TRIM.w, h: TRIM.h, wL: 1, hL: 1, ax: 0.5, ay: 1, ...more });
const PACK = {
  pack: 'tops-test', packer: PACKER, format: 'png', pxPerL: 1,
  sheets: [{ file: 'none.png', width: SHEET.w, height: SHEET.h, bytes: 0, sha256: '' }],
  parts: {}, looks: [], sources: {}, originals: {}, memoryBytes: 0,
  frames: { [FRAME]: frame({ lies: 'stands', top: TOPS }) },
} as unknown as PackJson;

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, look: string, painter: WorldPainter): void {
  register(kind, look, ANY, painter);
  lines.push([kind, look, ANY]);
}
function unpaint(): void {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
}
beforeEach(() => hold(PACK));
afterEach(() => {
  unpaint();
  viewModule.setFrameSource(null);
  drop(PACK);
});

interface Place { x: number; y: number }

/** Whether a node of the picture holds a place of the ground (the box's own frame, in L). */
function holds(node: Container, p: Place): boolean {
  node.updateLocalTransform();
  const q = node.localTransform.applyInverse(p);
  return (node as unknown as { containsPoint(at: Place): boolean }).containsPoint(q);
}

/** The nodes the picture shows: the children of the scene's box that are seen. */
function shown(scene: { root: Container }): Container[] {
  return ((scene.root.children[0] as Container).children as Container[]).filter((c) => c.visible && c.alpha > 0);
}

/** How many shapes of the picture hold a place. */
const shapesAt = (nodes: Container[], p: Place): number => nodes.reduce((n, c) => n + (c instanceof pixi.Graphics && holds(c, p) ? 1 : 0), 0);

/** How many neighbours of a place the test asks, all round it, and how many pixels of the window away: counts of the test's own (a turned picture's sides run aslant). */
const ROUND = 8;
const AWAY_PX = 2;
/** The place and its neighbours all round it, a slack away. */
const about = (p: Place, slack: number): Place[] => [p, ...Array.from({ length: ROUND }, (_, k) => ({ x: p.x + slack * Math.cos((k * 2 * Math.PI) / ROUND), y: p.y + slack * Math.sin((k * 2 * Math.PI) / ROUND) }))];

function mark(state: State, x: number, y: number, r: number): Hazard {
  const tick = state.clock.tick;
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Hit', phase: 'tell',
    shape: { kind: 'circle', x, y, r }, liveAt: tick + 1, endAt: tick + 2, once: false, raw: r, own: {},
  });
}

/**
 * Where a place lies in the frame as packed of a node of the solid's picture: 'paint' in paint that hides,
 * by the frame's own strips; 'bare' in the frame over or beside that paint; null outside the frame. The
 * place is read from the node (the whole picture: about its anchor, in the pixels of the whole, of which
 * the frame is the stretch TRIM; a piece: from its own corner, which its own texture's frame says).
 */
function inFrame(node: Sprite, whole: Texture, p: Place): 'paint' | 'bare' | null {
  if (!holds(node, p)) return null;
  const q = node.localTransform.applyInverse(p);
  const isWhole = node.texture === whole;
  const u = isWhole ? q.x + node.anchor.x * WHOLE.w - TRIM.x : q.x + node.texture.frame.x;
  const v = isWhole ? q.y + node.anchor.y * WHOLE.h - TRIM.y : q.y + node.texture.frame.y;
  if (!(u >= 0 && u < TRIM.w && v >= 0 && v < TRIM.h)) return null;
  const top = TOPS[Math.floor((u * TOPS.length) / TRIM.w)]!;
  return top < 1 && v >= top * TRIM.h ? 'paint' : 'bare';
}

/** What each picture held, for the one who reads the run (STOOD_COUNTS=1 prints it). */
const counts: string[] = [];
afterAll(() => {
  if (process.env.STOOD_COUNTS) console.log(counts.join('\n'));
});

type Form = 'upright' | 'mirrored' | 'turned';
type Bed = 'the mark aside' | 'the mark under it';

describe('the line of a danger mark is cut by the strips of a standing frame, not by its box (O1620)', () => {
  for (const bedOf of ['the mark aside', 'the mark under it'] as Bed[]) {
    for (const form of ['upright', 'mirrored', 'turned'] as Form[]) {
      it(`${bedOf}, a picture ${form}: the line lies over every strip above its paint and beside it, and nowhere in its paint`, () => {
        for (const name of [PHASE_1_WINDOWS[0]!, PHASE_1_WINDOWS[PHASE_1_WINDOWS.length - 1]!]) {
          for (const cls of ['small', 'long'] as const) {
            const label = `${name}, ${cls}, ${form}, ${bedOf}`;
            const dev = demoScene(aspectOf(name));
            dev.state.hazards.length = 0;
            // No living body in the bed either: a solid gives way to a body hidden behind its picture as it does to a
            // mark under it (src/scenes/level/model.ts, decideGives, (b)), and the demo lays its bodies by shares of the
            // view. At the narrowest view (the upright phone at the start view 0.67; row O3283) one of them stands
            // behind the tall picture of this file, and a solid of "the mark aside" is whole no more.
            dev.state.enemies.length = 0;
            const so = dev.state.field.solids!.find((s) => s.class === cls)!;
            const r = so.shape.r;
            const sx = so.shape.x;
            const sy = so.shape.y;
            const source = new pixi.TextureSource({ width: SHEET.w, height: SHEET.h });
            const texture = new pixi.Texture({
              source,
              frame: new pixi.Rectangle(0, 0, TRIM.w, TRIM.h),
              orig: new pixi.Rectangle(0, 0, WHOLE.w, WHOLE.h),
              trim: new pixi.Rectangle(TRIM.x, TRIM.y, TRIM.w, TRIM.h),
            });
            viewModule.setFrameSource((f) => (f === FRAME ? texture : null));
            for (const c of SOLID_CLASSES) {
              paint('solid', c, (item, sink) => {
                // A long one's picture is turned along its spine, as a wall's is.
                const rot = (item.x2 !== 0 || item.y2 !== 0 ? Math.atan2(item.y2, item.x2) : 0) + (form === 'turned' ? TURN : 0);
                sink.picture(FRAME, item.x, item.y, (form === 'mirrored' ? -1 : 1) * WIDE * item.size, HIGH * item.size, rot, WHITE, 1, 1 / 2, 1);
              });
            }
            // The mark under the whole picture (the solid gives way to it), or a small one at the knight, far from the lines.
            if (bedOf === 'the mark under it') mark(dev.state, sx, sy, HIGH * r * 2);
            else mark(dev.state, dev.state.rider.pos.x, dev.state.rider.pos.y, r / ROWS);
            const long = LONG * r * 2;
            const thin = r / ROWS;
            // From under the solid's foot to over its top, whichever way it is turned.
            const rows = Array.from({ length: ROWS }, (_, k) => sy + HIGH * r - (2 * HIGH * r * (k + 1 / 2)) / ROWS);
            paint('hazard', ANY, (item, sink) => {
              if (item.line !== true) return;
              for (const y of rows) sink.add('box', sx, y, long, thin, 0, WHITE, 1);
            });
            const places: Place[] = [];
            for (const y of rows) for (let i = 0; i < PLACES; i++) places.push({ x: sx - long / 2 + (long * (i + 1 / 2)) / PLACES, y });

            const px = windowPx(name);
            const scene = new viewModule.LevelView();
            scene.resize(px.width, px.height);
            scene.markLine = false;
            scene.tick(dev.state, dev.events);
            scene.draw(dev.state, 1);
            const off = places.map((p) => shapesAt(shown(scene), p));
            scene.markLine = true;
            scene.draw(dev.state, 1);
            const nodes = shown(scene);
            const added = places.map((p, i) => shapesAt(nodes, p) - off[i]!);
            const slack = scene.pixelL() * AWAY_PX;
            const pics = nodes.filter((c) => c instanceof pixi.Sprite && (c as Sprite).texture.source === source && c.alpha >= 1) as Sprite[];
            // The bed is what it says: the solid whole in one picture, or giving way in pieces.
            if (bedOf === 'the mark aside') expect(pics.every((c) => c.texture === texture), `${label}: every solid stands whole`).toBe(true);
            else expect(pics.some((c) => c.texture !== texture), `${label}: a solid gives way in pieces`).toBe(true);

            const seen = { deep: 0, bare: 0, clear: 0 };
            let bareAt: Place | null = null;
            places.forEach((p, i) => {
              const near = about(p, slack);
              const inBox = near.map((q) => pics.some((c) => inFrame(c, texture, q) !== null));
              const stands = near.map((q) => pics.some((c) => inFrame(c, texture, q) === 'paint'));
              if (stands.every((s) => s)) {
                seen.deep++;
                expect(added[i], `${label}: a line at (${p.x}, ${p.y}), in the paint of a solid`).toBe(0);
              } else if (stands.every((s) => !s) && inBox.every((b) => b)) {
                seen.bare++;
                bareAt ??= p;
                expect(added[i], `${label}: no line at (${p.x}, ${p.y}), in the frame of a solid's picture where its strip holds no paint`).toBeGreaterThan(0);
              } else if (inBox.every((b) => !b)) {
                seen.clear++;
                expect(added[i], `${label}: no line at (${p.x}, ${p.y}), clear of every solid`).toBeGreaterThan(0);
              }
            });
            // The picture held all three.
            expect(seen.deep, label).toBeGreaterThan(0);
            expect(seen.bare, label).toBeGreaterThan(0);
            expect(seen.clear, label).toBeGreaterThan(0);
            counts.push(`${label}: ${seen.deep} in paint, ${seen.bare} in the frame over or beside the paint, ${seen.clear} clear`);

            // The switch of the strips off (view.ts, lineTops; the cure's undo): the cut is the picture's box again.
            const switched = scene as unknown as { lineTops?: boolean };
            expect(switched.lineTops, `${label}: the switch`).toBe(true);
            const withLine = shapesAt(nodes, bareAt!);
            switched.lineTops = false;
            scene.draw(dev.state, 1);
            expect(shapesAt(shown(scene), bareAt!), `${label}: the switch off`).toBeLessThan(withLine);
            scene.destroy();
            unpaint();
          }
        }
      }, TEST_MS);
    }
  }
});
