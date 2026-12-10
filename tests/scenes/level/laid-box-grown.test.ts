// THE BOX'S ENDS (the lead's ruling of Dec 4, 2026, 11:03 PM MT, point 1; work/OWED.md O1347; MARKS 23: the
// line's ends come and go as the maker's frame changes while it stands still): "For the maker of a mark that
// stands, laidBox answers the box about every picture laid for that body since its mark first stood, kept
// about the body's place, grown and never shrunk, forgotten when the mark is gone and at a level's end."
// Held here on the view's own sink, in every window of Phase 1:
//  - a narrower picture of the maker leaves the box as wide as it grew; a taller one grows it;
//  - the box goes with the body: it is kept about the body's place, not about the ground;
//  - it grows at every picture, asked or not (the line's switch off: nobody asks at a line);
//  - a maker that laid nothing in a picture has null there (the contract's null) and its box again after;
//  - the mark gone, or the level ended, the box is the picture's own again;
//  - a body that made no standing mark has the box of this picture alone, and so has the view's own door
//    (LevelView.laidBox) of every body.
// No number of the game is typed: every length is a setting, a body's own size or a count of the test's own.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, HazardShape, State } from '../../../src/sim/contract/index';
import type { LaidBox, WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { ItemKind } from '../../../src/scenes/level/kinds';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

/** This file's own time limit, in milliseconds: it builds the scene's view (the lead's rule of Dec 4, 1:22 AM MT). */
const TEST_MS = 60_000;

type ViewModule = typeof import('../../../src/scenes/level/view');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let pixi: Pixi;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  viewModule = await import('../../../src/scenes/level/view');
}, TEST_MS);

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  unregister(kind, ANY, ANY);
  register(kind, ANY, ANY, painter);
  if (!lines.some((l) => l[0] === kind)) lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
  viewModule.setFrameSource(null);
});

/** A length of the plan to size the test's marks by: a boss's ring. */
const R = settingNumber('boss_arena_radius_L');

function mark(state: State, shape: HazardShape, maker: number): Hazard {
  const tick = state.clock.tick;
  return addHazard(state, {
    ownerId: maker, owner: 'enemies', attack: 'a test mark', class: 'Hit', phase: 'tell',
    shape: shape as unknown as Hazard['shape'], liveAt: tick + 1, endAt: tick + 2, once: false, raw: R, own: {},
  });
}

/** The test's own sheet and the frame in it, in pixels, a trimmed frame: no number of the game. */
const SHEET = { w: 256, h: 256 };
const WHOLE = { w: 120, h: 160 };
const TRIM = { x: 12, y: 24, w: 90, h: 130 };
const FRAME = 'test/body';
const WHITE = 0xffffff;
/** The test's own pictures, in the body's radii across and high over its feet: wide, narrow, tall. */
const WIDE = { w: 6, h: 8 };
const NARROW = { w: 3, h: 4 };
const TALL = { w: 3, h: 16 };

/** The box of the test's frame laid with its feet at (x, y), `sx` across and `sy` high: what the frame holds of it. */
function boxAt(x: number, y: number, sx: number, sy: number): LaidBox {
  const xa = x + ((TRIM.x - WHOLE.w / 2) * sx) / WHOLE.w;
  const xb = x + ((TRIM.x + TRIM.w - WHOLE.w / 2) * sx) / WHOLE.w;
  const ya = y + ((TRIM.y - WHOLE.h) * sy) / WHOLE.h;
  const yb = y + ((TRIM.y + TRIM.h - WHOLE.h) * sy) / WHOLE.h;
  return { x0: Math.min(xa, xb), y0: Math.min(ya, yb), x1: Math.max(xa, xb), y1: Math.max(ya, yb) };
}
const about = (b: LaidBox, x: number, y: number): LaidBox => ({ x0: b.x0 - x, y0: b.y0 - y, x1: b.x1 - x, y1: b.y1 - y });
const moved = (b: LaidBox, x: number, y: number): LaidBox => ({ x0: b.x0 + x, y0: b.y0 + y, x1: b.x1 + x, y1: b.y1 + y });
const both = (a: LaidBox, b: LaidBox): LaidBox => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) });

describe('the box of a mark\'s maker: every picture since its mark first stood, about the body\'s place, grown and never shrunk', () => {
  it('holds in every window of Phase 1, on the view\'s own sink', () => {
    for (const name of PHASE_1_WINDOWS) {
      const px = windowPx(name);
      const dev = demoScene(aspectOf(name));
      const state = dev.state;
      state.hazards.length = 0;
      const source = new pixi.TextureSource({ width: SHEET.w, height: SHEET.h });
      const texture = new pixi.Texture({
        source,
        frame: new pixi.Rectangle(0, 0, TRIM.w, TRIM.h),
        orig: new pixi.Rectangle(0, 0, WHOLE.w, WHOLE.h),
        trim: new pixi.Rectangle(TRIM.x, TRIM.y, TRIM.w, TRIM.h),
      });
      viewModule.setFrameSource((frame) => (frame === FRAME ? texture : null));
      const living = state.enemies.filter((e) => !e.gone);
      const body = living[0]!;
      const other = living[1]!;
      expect(other, name).toBeDefined();

      // The picture every body lays, this many of its radius across and high; the test changes it between draws.
      let lay = WIDE;
      // What was laid in the last picture, by the body's id: the box of this picture alone, and the body's place.
      const plain = new Map<number, LaidBox>();
      const place = new Map<number, { x: number; y: number }>();
      const bodies: WorldPainter = (item, sink) => {
        sink.picture(FRAME, item.x, item.y, lay.w * item.size, lay.h * item.size, 0, WHITE, 1, 1 / 2, 1);
        plain.set(item.id, boxAt(item.x, item.y, lay.w * item.size, lay.h * item.size));
        place.set(item.id, { x: item.x, y: item.y });
      };
      paint('enemy', bodies);
      // What a mark's painter is answered at its line: of its maker, and of a body that made no mark.
      let atLine: { maker: LaidBox | null; other: LaidBox | null }[] = [];
      paint('hazard', (item, sink) => {
        if (item.line !== true || item.maker === undefined) return;
        const maker = sink.laidBox!(item.maker);
        const own = maker ? { ...maker } : null;
        const second = sink.laidBox!(other.id);
        atLine.push({ maker: own, other: second ? { ...second } : null });
      });

      const scene = new viewModule.LevelView();
      scene.markLine = true;
      // The line's asking alone: the edges, a third listing that asks the same box, are laid off by name
      // (mark-edges-view.test.ts holds what the sink answers them).
      scene.markEdges = false;
      scene.resize(px.width, px.height);
      scene.tick(state, dev.events);
      const spot = state.rider.pos;
      let made = mark(state, { kind: 'circle', x: spot.x, y: spot.y, r: R / 3 }, body.id);

      const close = (got: LaidBox | null, to: LaidBox, what: string): void => {
        expect(got, `${name}: ${what}`).not.toBeNull();
        expect(got!.x0, `${name}: ${what}, x0`).toBeCloseTo(to.x0, 9);
        expect(got!.y0, `${name}: ${what}, y0`).toBeCloseTo(to.y0, 9);
        expect(got!.x1, `${name}: ${what}, x1`).toBeCloseTo(to.x1, 9);
        expect(got!.y1, `${name}: ${what}, y1`).toBeCloseTo(to.y1, 9);
      };
      /** One picture; what the one line of the picture was answered. */
      const draw = (lines = 1): { maker: LaidBox | null; other: LaidBox | null } | undefined => {
        atLine = [];
        plain.clear();
        place.clear();
        scene.draw(state, 1);
        expect(atLine.length, `${name}: the lines of the picture`).toBe(lines);
        return atLine[0];
      };
      const at = (): { x: number; y: number } => place.get(body.id)!;
      /** The kept box grown by the maker's pictures of the last picture (a smaller picture's feet may still reach past it). */
      const grownBy = (had: LaidBox): LaidBox => both(had, about(plain.get(body.id)!, at().x, at().y));

      // 1. The first picture with the mark standing: the box is the picture's own.
      let got = draw()!;
      const first = plain.get(body.id)!;
      close(got.maker, first, 'the first picture');
      // The box about the body's place: what is kept.
      let kept = about(first, at().x, at().y);

      // 2. A narrower picture: the maker's box is as it grew; the body with no mark, and the view's own door, shrink.
      lay = NARROW;
      got = draw()!;
      expect(plain.get(body.id)!.x1 - plain.get(body.id)!.x0).toBeLessThan(first.x1 - first.x0);
      kept = grownBy(kept);
      close(got.maker, moved(kept, at().x, at().y), 'a narrower picture leaves the box as wide as it grew');
      expect(got.maker!.x1 - got.maker!.x0, name).toBeCloseTo(first.x1 - first.x0, 9);
      expect(got.maker!.y0, name).toBeCloseTo(first.y0, 9);
      close(got.other, plain.get(other.id)!, 'a body with no mark has the box of this picture alone');
      close(scene.laidBox(body.id), plain.get(body.id)!, 'the view\'s own door says the picture\'s own box of the maker');
      close(scene.laidBox(other.id), plain.get(other.id)!, 'the view\'s own door says the picture\'s own box of another');

      // 3. The body moves: the box goes with it.
      const before = at();
      const step = R / 4;
      body.pos.x += step; body.prev.x += step;
      body.pos.y -= step / 2; body.prev.y -= step / 2;
      got = draw()!;
      expect(at().x - before.x, name).toBeCloseTo(step, 9);
      expect(at().y - before.y, name).toBeCloseTo(-step / 2, 9);
      kept = grownBy(kept);
      close(got.maker, moved(kept, at().x, at().y), 'the box is kept about the body\'s place');
      expect(got.maker!.x1 - got.maker!.x0, name).toBeCloseTo(first.x1 - first.x0, 9);

      // 4. A taller picture: the box grows by it and keeps what it had.
      lay = TALL;
      got = draw()!;
      kept = grownBy(kept);
      close(got.maker, moved(kept, at().x, at().y), 'a taller picture grows the box');
      expect(got.maker!.y1 - got.maker!.y0).toBeGreaterThan(first.y1 - first.y0);
      expect(got.maker!.x1 - got.maker!.x0).toBeCloseTo(first.x1 - first.x0, 9);

      // 5. A picture in which the maker lays nothing: null there, as the contract has it; and its box again after.
      unregister('enemy', ANY, ANY);
      got = draw()!;
      expect(got.maker, `${name}: a maker that laid nothing`).toBeNull();
      paint('enemy', bodies);
      lay = NARROW;
      got = draw()!;
      kept = grownBy(kept);
      close(got.maker, moved(kept, at().x, at().y), 'the box stands while the mark stands, a picture without the body between');
      expect(got.maker!.y1 - got.maker!.y0, name).toBeGreaterThan(first.y1 - first.y0);

      // 6. It grows at every picture, asked or not: with the line's switch off nobody asks at a line.
      scene.markLine = false;
      const wider = { w: WIDE.w + WIDE.w, h: NARROW.h };
      lay = wider;
      expect(draw(0)).toBeUndefined();
      kept = grownBy(kept);
      scene.markLine = true;
      lay = NARROW;
      got = draw()!;
      kept = grownBy(kept);
      close(got.maker, moved(kept, at().x, at().y), 'a picture nobody asked at is in the box');
      expect(got.maker!.x1 - got.maker!.x0).toBeGreaterThan(first.x1 - first.x0);

      // 7. The mark gone: forgotten. A new mark of the same body begins with the picture's own box.
      state.hazards.splice(state.hazards.indexOf(made), 1);
      expect(draw(0)).toBeUndefined();
      made = mark(state, { kind: 'circle', x: spot.x, y: spot.y, r: R / 3 }, body.id);
      got = draw()!;
      close(got.maker, plain.get(body.id)!, 'a new mark after the old is gone begins anew');
      kept = about(plain.get(body.id)!, at().x, at().y);

      // 8. A level's end: forgotten, though the mark's record stands in the state the next level is ticked with.
      lay = WIDE;
      got = draw()!;
      kept = grownBy(kept);
      close(got.maker, moved(kept, at().x, at().y), 'the wide picture before the level\'s end');
      scene.reset();
      scene.tick(state, dev.events);
      lay = NARROW;
      got = draw()!;
      close(got.maker, plain.get(body.id)!, 'after a level\'s end the box begins anew');
      expect(got.maker!.x1 - got.maker!.x0, name).toBeLessThan(kept.x1 - kept.x0);
      scene.destroy();
    }
  }, TEST_MS);
});
