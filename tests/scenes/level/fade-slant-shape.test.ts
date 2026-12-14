// ROW O3598 (the lead's pr289 (1) and scene253 of Dec 13, 2026, 6:57 PM MT; the form settled with the marks'
// painter, his yes of 6:54:43 PM MT): TWO shapes made for their numbers beside `fade` and `box`, for a fade
// that goes round a bend in more runs than one (O1978 (c)).
//   fadeCut: the box as `fade` lies, the ramp of the WHOLE box unchanged under it.
//   boxCut:  its flat twin, the box as `box` lies, one strength all over.
// p0 is the NEAR end (x = -1/2), p1 the FAR end (x = +1/2): how far ONE corner of that end is drawn in toward
// the middle, along x, as a share of the length. A PLUS number draws in the corner at y = +1/2, a MINUS number
// the corner at y = -1/2; 0 is a square end. The cut only takes away: no corner lies past either end. Two
// corners of one side that would cross are held where they meet.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import type { WorldPainter, WorldShape } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { DYNAMIC_SHAPES } from '../../../src/scenes/level/table';
import type { DynamicShape } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { aspectOf, windowPx } from './run';

/** The machine's time for a test that draws the view (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const TEST_MS = 60_000;

type ViewModule = typeof import('../../../src/scenes/level/view');
type ShapesModule = typeof import('../../../src/scenes/level/shapes');
type Pixi = typeof import('pixi.js');
type Ctx = import('pixi.js').GraphicsContext;
let viewModule: ViewModule;
let shapesModule: ShapesModule;
let pixi: Pixi;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  shapesModule = await import('../../../src/scenes/level/shapes');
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
});

/** The two names, as the test asks for them: words of the row, set down before the contract holds them. */
const FADE_CUT = 'fadeCut';
const BOX_CUT = 'boxCut';
/** The test's own slants, shares of the length. No numbers of the game. */
const S = 1 / 8;
const FAR_S = 1 / 4;
const CROSS = 3 / 4;
const PAST = 2;

interface Fill { texture: import('pixi.js').Texture; matrix: import('pixi.js').Matrix | null }
/** The fills of a shape's context that wear a texture of their own. */
function ownFills(ctx: Ctx): Fill[] {
  const out: Fill[] = [];
  for (const ins of ctx.instructions) {
    if (ins.action !== 'fill') continue;
    const style = (ins.data as { style?: { texture?: import('pixi.js').Texture; matrix?: import('pixi.js').Matrix | null } }).style;
    if (style?.texture && style.texture !== pixi.Texture.WHITE) out.push({ texture: style.texture, matrix: style.matrix ?? null });
  }
  return out;
}
const fillsOf = (ctx: Ctx): number => ctx.instructions.filter((i) => i.action === 'fill').length;

/** The corners of a shape's first fill, every polygon of it, as [x, y] pairs in the order they were drawn. */
function cornersOf(ctx: Ctx): [number, number][] {
  const fill = ctx.instructions.find((i) => i.action === 'fill');
  if (!fill) return [];
  const path = (fill.data as { path: { instructions: { action: string; data: unknown[] }[] } }).path;
  const out: [number, number][] = [];
  for (const ins of path.instructions) {
    if (ins.action !== 'poly') continue;
    const flat = ins.data[0] as number[];
    for (let i = 0; i + 1 < flat.length; i += 2) out.push([flat[i]!, flat[i + 1]!]);
  }
  return out;
}
/** The four corners the form names for two numbers: near and far at y = -1/2, then far and near at y = +1/2. */
function asked(nearUp: number, nearLow: number, farLow: number, farUp: number): [number, number][] {
  return [[-1 / 2 + nearUp, -1 / 2], [1 / 2 - farUp, -1 / 2], [1 / 2 - farLow, 1 / 2], [-1 / 2 + nearLow, 1 / 2]];
}
const sorted = (c: [number, number][]): [number, number][] => [...c].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
const make = (name: string, p0: number, p1: number): Ctx => shapesModule.makeDynamicShape(name as DynamicShape, p0, p1);

/** How a fill of a shape's own texture lies: whether it is the ramp of `fade` itself, and its matrix. */
interface Ramp { ofFade: boolean; lies: number[] | null }
/** What a made shape is, for ONE whole compare: its fills, the outlines of its first, its corners, its ramps. */
interface Seen { fills: number; outlines: string[]; corners: [number, number][]; ramps: Ramp[] }
/** The one ramp fill of `fade`, the unit shape (fade-shape.test.ts holds what it is). */
function fadeFill(): Fill {
  const fills = ownFills((shapesModule.makeStaticShapes() as Record<string, Ctx>)['fade']!);
  if (fills.length !== 1 || !fills[0]!.matrix) throw new Error('`fade` is not ONE ramp fill with a matrix: this test has no bed');
  return fills[0]!;
}
function seen(ctx: Ctx, fade: Fill): Seen {
  const fill = ctx.instructions.find((i) => i.action === 'fill');
  const path = fill ? (fill.data as { path: { instructions: { action: string }[] } }).path : null;
  return {
    fills: fillsOf(ctx),
    outlines: path ? path.instructions.map((i) => i.action) : [],
    corners: sorted(cornersOf(ctx)),
    ramps: ownFills(ctx).map((f) => ({ ofFade: f.texture === fade.texture, lies: f.matrix ? [...f.matrix.toArray()] : null })),
  };
}
/** The same, as the form asks it: ONE fill, ONE polygon of the four corners, the ramp of `fade` as on `fade` or none. */
function formed(corners: [number, number][], fade: Fill | null): Seen {
  return { fills: 1, outlines: ['poly'], corners: sorted(corners), ramps: fade ? [{ ofFade: true, lies: [...fade.matrix!.toArray()] }] : [] };
}

describe('the two cut boxes, shapes made for their numbers (`fadeCut`, `boxCut`)', () => {
  it('are named among the shapes the scene makes for their numbers', () => {
    expect([FADE_CUT, BOX_CUT].filter((n) => (DYNAMIC_SHAPES as readonly string[]).includes(n))).toEqual([FADE_CUT, BOX_CUT]);
  });

  it('with both numbers 0 are the box whole: `fadeCut` wears the ramp of `fade` as `fade` wears it, `boxCut` none', () => {
    const fade = fadeFill();
    const whole = asked(0, 0, 0, 0);
    expect({ fadeCut: seen(make(FADE_CUT, 0, 0), fade), boxCut: seen(make(BOX_CUT, 0, 0), fade) })
      .toEqual({ fadeCut: formed(whole, fade), boxCut: formed(whole, null) });
  });

  it('draw in ONE corner of an end by its number: plus at y = +1/2, minus at y = -1/2', () => {
    const fade = fadeFill();
    // Both ends, the side at y = -1/2 keeping the whole length (a middle run of a bend); its mirror; one end
    // alone (a first run, a last run); the two ends by opposite signs, each on its own side.
    const cases: [number, number, [number, number][]][] = [
      [S, FAR_S, asked(0, S, FAR_S, 0)], [-S, -FAR_S, asked(S, 0, 0, FAR_S)],
      [0, FAR_S, asked(0, 0, FAR_S, 0)], [S, 0, asked(0, S, 0, 0)], [S, -FAR_S, asked(0, S, 0, FAR_S)],
    ];
    const got: Record<string, Seen> = {};
    const want: Record<string, Seen> = {};
    for (const name of [FADE_CUT, BOX_CUT]) for (const [p0, p1, corners] of cases) {
      got[`${name} ${p0} ${p1}`] = seen(make(name, p0, p1), fade);
      want[`${name} ${p0} ${p1}`] = formed(corners, name === FADE_CUT ? fade : null);
    }
    expect(got).toEqual(want);
  });

  it('only take away: no corner past an end, and two corners that would cross are held where they meet', () => {
    const fade = fadeFill();
    // Both drawn in by three quarters on one side: they meet in the middle of it. A number past the whole
    // length is the whole length, on either side and on both at once.
    const cases: [number, number, [number, number][]][] = [
      [CROSS, CROSS, asked(0, 1 / 2, 1 / 2, 0)], [PAST, 0, asked(0, 1, 0, 0)], [0, -PAST, asked(0, 0, 0, 1)],
      [PAST, -PAST, asked(0, 1, 0, 1)],
    ];
    const got: Record<string, Seen> = {};
    const want: Record<string, Seen> = {};
    for (const name of [FADE_CUT, BOX_CUT]) for (const [p0, p1, corners] of cases) {
      got[`${name} ${p0} ${p1}`] = seen(make(name, p0, p1), fade);
      want[`${name} ${p0} ${p1}`] = formed(corners, name === FADE_CUT ? fade : null);
    }
    expect(got).toEqual(want);
  });

  it('keep the ramp of the WHOLE box under a cut: `fadeCut` cut wears it as `fade` does, `boxCut` none', () => {
    const fade = fadeFill();
    const got: Record<string, [number, Ramp[], number, Ramp[]]> = {};
    const want: Record<string, [number, Ramp[], number, Ramp[]]> = {};
    for (const [p0, p1] of [[S, FAR_S], [-S, 0], [CROSS, CROSS]] as const) {
      const cut = seen(make(FADE_CUT, p0, p1), fade);
      const flat = seen(make(BOX_CUT, p0, p1), fade);
      got[`${p0} ${p1}`] = [cut.fills, cut.ramps, flat.fills, flat.ramps];
      want[`${p0} ${p1}`] = [1, formed([], fade).ramps, 1, []];
    }
    expect(got).toEqual(want);
  });

  it('are laid by the view as ONE part each, by their numbers, a minus length mirroring x alone', () => {
    const R = riderRadius();
    const LONG = R * 3;
    const WIDE = R / 2;
    const TURN = Math.PI / 6;
    const COLOUR = 0x40c0ff;
    const STRONG = 3 / 4;
    const WINDOW = 'wide';
    const px = windowPx(WINDOW);
    const dev = demoScene(aspectOf(WINDOW), undefined, ZOOM_NONE);
    const state: State = dev.state;
    state.hazards = [];
    state.shapes = [];
    const { x, y } = state.rider.pos;
    let lay: 'nothing' | 'fadeCut' | 'boxCut' | 'turned' | 'twice' = 'nothing';
    let called = 0;
    // Laid once a picture, with the knight's first item, into the picture's own sink (fade-shape.test.ts).
    paint('rider', (_item, sink) => {
      if (typeof sink.laidBox !== 'function' || called++ > 0) return;
      if (lay === 'fadeCut') sink.add(FADE_CUT, x, y, LONG, WIDE, TURN, COLOUR, STRONG, S, FAR_S);
      if (lay === 'boxCut') sink.add(BOX_CUT, x, y, LONG, WIDE, TURN, COLOUR, STRONG, S, FAR_S);
      if (lay === 'turned') sink.add(FADE_CUT, x, y, -LONG, WIDE, TURN, COLOUR, STRONG, S, FAR_S);
      if (lay === 'twice') {
        sink.add(FADE_CUT, x, y, LONG, WIDE, TURN, COLOUR, STRONG, S, FAR_S);
        sink.add(FADE_CUT, x + LONG, y, LONG, WIDE, TURN, COLOUR, STRONG, S, FAR_S);
      }
    });
    const scene = new viewModule.LevelView();
    scene.resize(px.width, px.height);
    scene.tick(state, dev.events);
    const parts = (what: typeof lay): number => { lay = what; called = 0; scene.draw(state, 1); return scene.counts().parts; };
    /** The parts shown whose outline is the cut asked for (S at the near end, FAR_S at the far end, both plus). */
    const want = JSON.stringify(sorted(asked(0, S, FAR_S, 0)));
    const shown = (): import('pixi.js').Graphics[] => {
      const out: import('pixi.js').Graphics[] = [];
      const walk = (node: import('pixi.js').Container): void => {
        if (!node.visible) return;
        if (node instanceof pixi.Graphics && node.tint === COLOUR && fillsOf(node.context) === 1) {
          const path = (node.context.instructions.find((i) => i.action === 'fill')!.data as { path: { instructions: { action: string }[] } }).path;
          if (path.instructions.length === 1 && path.instructions[0]!.action === 'poly' && JSON.stringify(sorted(cornersOf(node.context))) === want) out.push(node);
        }
        for (const child of node.children) walk(child as import('pixi.js').Container);
      };
      walk(scene.root);
      return out;
    };
    const bare = parts('nothing');
    if (called === 0) throw new Error('the painter was not called: this test has no bed');
    const before = shown().length;
    /** One part as the view laid it: where, how long and wide, how turned, how strong, how many ramps it wears. */
    const laid = (g: import('pixi.js').Graphics | undefined): unknown =>
      g ? { where: [g.position.x, g.position.y], scale: [g.scale.x, g.scale.y], turn: g.rotation, strong: g.alpha, ramps: ownFills(g.context).length } : null;
    // ONE part more for each name, wearing the cut outline, where and as it was asked; the ramp on the fade alone.
    const gotBy: Record<string, unknown> = {};
    const wantBy: Record<string, unknown> = {};
    for (const name of ['fadeCut', 'boxCut'] as const) {
      const more = parts(name) - bare;
      const now = shown();
      gotBy[name] = { more, shown: now.length, part: laid(now[0]) };
      wantBy[name] = { more: 1, shown: 1, part: { where: [x, y], scale: [LONG, WIDE], turn: TURN, strong: STRONG, ramps: name === 'fadeCut' ? 1 : 0 } };
    }
    expect(gotBy).toEqual(wantBy);
    // A minus length: the same outline, mirrored by the part's own scale in x alone.
    const turnedMore = parts('turned') - bare;
    const turned = shown();
    expect({ more: turnedMore, shown: turned.length, scale: turned[0] ? [turned[0].scale.x, turned[0].scale.y] : null })
      .toEqual({ more: 1, shown: 1, scale: [-LONG, WIDE] });
    // The same two numbers asked twice in a picture: two parts, ONE outline made.
    const twiceMore = parts('twice') - bare;
    const two = shown();
    expect({ more: twiceMore, shown: two.length, oneOutline: two.length === 2 && two[0]!.context === two[1]!.context })
      .toEqual({ more: 2, shown: 2, oneOutline: true });
    // None before, and gone again in the picture after.
    const afterMore = parts('nothing') - bare;
    expect({ before, afterMore, after: shown().length }).toEqual({ before: 0, afterMore: 0, after: 0 });
  }, TEST_MS);

  it('are measured as `box` is: half as wide over the place and half under it', async () => {
    const { topOver, lowUnder } = await import('../../../src/scenes/level/measure');
    const WIDE = 3;
    const got: Record<string, number[]> = {};
    const want: Record<string, number[]> = {};
    for (const name of [FADE_CUT, BOX_CUT, 'box']) {
      const painter: WorldPainter = (_item, sink) => { sink.add(name as WorldShape, 0, 0, 5, WIDE, 0, 0xffffff, 1, S, FAR_S); };
      got[name] = [topOver(painter, {} as DrawItem), lowUnder(painter, {} as DrawItem)];
      want[name] = [WIDE / 2, WIDE / 2];
    }
    expect(got).toEqual(want);
  }, TEST_MS);
});
