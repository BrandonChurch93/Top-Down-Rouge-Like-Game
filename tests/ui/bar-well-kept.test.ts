// A RED FOR ROW O1664 of what is owed (work/OWED.md rev 245, 121eac1e, on agent/phase2-map), written on main
// 57b00891 by floor reader 4, Dec 10, 2026. The row, whole: "A bar of the HUD is to put its well together once
// and keep it: since the track's rims a bar costs more draw calls a frame, by the prober's word as the lead has
// it; for the round after T49 ... (the lead's mail of 2:26 PM MT, Dec 5, STATED): '(1) a HUD bar puts its well
// together once and keeps it (six more draw calls a frame since the rims, STATED by the prober; T50; your pick
// of the owner)'", and its cell: "a bar's well made once and kept, red first".
//
// WHAT IS HELD HERE: the row's own words, "once" and "kept", on the painter (src/ui/paint.ts `ScreenPainter`),
// with the made-up register of tests/ui/paint-rims.test.ts (its sizes and boxes are no number of the game): while
// a bar stands on the screen, the shape of its well is the one made at the bar's first drawing: it is not let go
// and no second one is made, (a) when the bar's own fill moves, (b) when another thing of the screen moves (a
// clock's word, a foe's bar), (c) over many drawings.
// ON MAIN 57b00891 (MEASURED by reading): `show` (l.1615) lets every holder go and lays every item again when
// any item of the screen differs; `wellOver` (l.2065) makes a new shape at each laying.
// HOW THE WELL IS FOUND: by the name the painter gives it today, `<track's part>:well` (paint.ts l.2073; the name
// tests/ui/paint-rims.test.ts reads the rim by is its fellow, `<part>:rim`), anywhere under the painter's root.
// A PICK OF MINE, the builder's to change with his cure if his well is no such thing.
//
// NOT HELD HERE, AND IT IS THE ROW'S REASON: the draw calls of a picture. They are counted on a page alone
// (tests/doorways/draw-cost.mjs `COUNT_SCRIPT`), and no line names the count a bar may cost. MEASURED by me on
// main's built page at a ride's first step, three pictures each, the picture standing still (nothing laid
// again): the experience bar with a fill costs 7 draw calls a picture more than empty (5 to 12 wide, 7 to 14
// ipad, phoneUpright, phoneSideways); the health bar half full costs 3 more than full (the rim cut at the fill's
// end). So a well kept and drawn as today costs the same calls: this file turning green does not say the calls
// fell. The prober's "six more" is STATED and was not read by me.
//
// NOT CONTRADICTED: tests/ui/paint-rims.test.ts l.318 ("a holder with a rim is let go with what it holds when
// the screen is drawn again") draws a screen with NO bar after: a bar that is gone is let go, which the last
// test here holds too.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { addressOf, readRegister, wellOf, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';

const RIMMED = 'made.rimmed';
const PLAIN = 'made.plain';
const FILL = 'made.fill';
const fileOf = (name: string, what: string): string => `kit/${name}.${what}.png`;
const read = readRegister({
  version: 1,
  fonts: {},
  parts: {
    // A track with a rim (the kit's health and experience bars) and one with the shape of a well alone (the kit's bar.boss.dread).
    [RIMMED]: { file: 'kit/made.rimmed.png', size: [300, 40], kind: 'plate', caps: [30, 40], well: [9, 9, 29, 11], hold: 'run', well_mask: fileOf(RIMMED, 'well'), rim: fileOf(RIMMED, 'rim'), well_under: fileOf(RIMMED, 'well.under'), under: 2 },
    [PLAIN]: { file: 'kit/made.plain.png', size: [300, 40], kind: 'plate', caps: [30, 40], well: [9, 9, 29, 11], well_mask: fileOf(PLAIN, 'well') },
  },
  by_code: { [FILL]: { kind: 'ramp', top: '#102030', bottom: '#405060', gloss: '#ffffff', gloss_strength: 0.5, gloss_h: 0.2, gloss_at: 0.3 } },
});
const MADE: KitRegister = read.register;
const BOX: Rect = { x: 100, y: 60, width: 600, height: 20 };
const track = (part: string): Piece => ({ part, pt: 1 });
/** A fill as the composer lays it: the well's box, its far end cut by its share. */
const filled = (part: string, share: number): Rect => { const well = wellOf(MADE, track(part), BOX); return { ...well, width: well.width * share }; };
const TRACKS = [RIMMED, PLAIN];

describe('row O1664: a bar puts its well together once and keeps it', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  const kit = (): Kit => ({ register: MADE, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  const fill = (part: string, share: number): Item => ({ kind: 'rect', rect: filled(part, share), fill: { color: 0, alpha: 1 }, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece: { part: FILL, pt: 1 }, well: { piece: track(part), rect: BOX } } as Item);
  /** Another thing of the screen, off the bar: a plain box at `x`. */
  const other = (x: number): Item => ({ kind: 'rect', rect: { x, y: 300, width: 40, height: 10 }, fill: { color: 0xffffff, alpha: 1 }, stroke: null, strokeW: 0, radius: 0, alpha: 1 } as Item);
  type Node = { label: string; destroyed: boolean; children?: Node[] };
  type Painter = InstanceType<Paint['ScreenPainter']>;
  const draw = (painter: Painter, items: Item[]): void => painter.show({ items, controls: [], scrolls: [] }, null, null);
  /** Every well under the painter's root, by the name the painter gives one. */
  const wells = (painter: Painter, part: string): Node[] => {
    const found: Node[] = [];
    const walk = (node: Node): void => { if (node.label === `${part}:well`) found.push(node); for (const kid of node.children ?? []) walk(kid); };
    walk((painter as unknown as { root: Node }).root);
    return found;
  };

  it('the made-up register reads without a fault, and a bar with a fill has one well on the screen', () => {
    expect(read.faults).toEqual([]);
    for (const part of TRACKS) {
      const painter = new paint.ScreenPainter(kit());
      draw(painter, [fill(part, 0.4)]);
      expect(wells(painter, part).length, part).toBe(1);
      painter.destroy();
    }
    expect(addressOf(fileOf(PLAIN, 'well')).length).toBeGreaterThan(0);
  });

  it('(a) the bar\'s fill moves: the well is the one made at the first drawing, not let go', () => {
    for (const part of TRACKS) {
      const painter = new paint.ScreenPainter(kit());
      draw(painter, [fill(part, 0.4)]);
      const [first] = wells(painter, part);
      draw(painter, [fill(part, 0.6)]);
      expect(first!.destroyed, `${part}: the first well is let go`).toBe(false);
      expect(wells(painter, part), `${part}: one well, the first`).toEqual([first]);
      expect(wells(painter, part)[0] === first, `${part}: the well on the screen is another than the first`).toBe(true);
      painter.destroy();
    }
  });

  it('(b) another thing of the screen moves and the bar does not: the well is the one made at the first drawing, not let go', () => {
    for (const part of TRACKS) {
      const painter = new paint.ScreenPainter(kit());
      draw(painter, [fill(part, 0.4), other(10)]);
      const [first] = wells(painter, part);
      draw(painter, [fill(part, 0.4), other(11)]);
      expect(first!.destroyed, `${part}: the first well is let go`).toBe(false);
      expect(wells(painter, part)[0] === first, `${part}: the well on the screen is another than the first`).toBe(true);
      painter.destroy();
    }
  });

  it('(c) sixty drawings of a bar that fills: one well made, the first', () => {
    for (const part of TRACKS) {
      const painter = new paint.ScreenPainter(kit());
      draw(painter, [fill(part, 0.2)]);
      const [first] = wells(painter, part);
      const made = new Set<Node>([first!]);
      for (let n = 1; n <= 60; n++) { draw(painter, [fill(part, 0.2 + n / 100), other(n)]); for (const well of wells(painter, part)) made.add(well); }
      expect(made.size, `${part}: wells made over 61 drawings`).toBe(1);
      expect(first!.destroyed, `${part}: the first well is let go`).toBe(false);
      painter.destroy();
    }
  });

  it('two bars on one track\'s part (the rider\'s and a foe\'s): each keeps its own well', () => {
    const lower: Rect = { ...BOX, y: BOX.y + 100 };
    const second = (share: number): Item => { const well = wellOf(MADE, track(RIMMED), lower); return { ...fill(RIMMED, share), rect: { ...well, width: well.width * share }, well: { piece: track(RIMMED), rect: lower } } as Item; };
    const painter = new paint.ScreenPainter(kit());
    draw(painter, [fill(RIMMED, 0.4), second(0.5)]);
    const first = wells(painter, RIMMED);
    expect(first.length).toBe(2);
    draw(painter, [fill(RIMMED, 0.5), second(0.5)]);
    const then = wells(painter, RIMMED);
    expect(then.length).toBe(2);
    for (const well of first) expect(well.destroyed, 'a first well is let go').toBe(false);
    expect(then.every((well) => first.includes(well)), 'a well on the screen is none of the first two').toBe(true);
    painter.destroy();
  });

  it('GREEN ON MAIN, and to stay: a bar that is gone from the screen has its well let go', () => {
    for (const part of TRACKS) {
      const painter = new paint.ScreenPainter(kit());
      draw(painter, [fill(part, 0.4)]);
      const [first] = wells(painter, part);
      draw(painter, [other(10)]);
      expect(wells(painter, part), part).toEqual([]);
      expect(first!.destroyed, part).toBe(true);
      painter.destroy();
    }
  });
});
