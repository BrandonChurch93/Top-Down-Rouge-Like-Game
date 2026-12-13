// A BORDERED PLAIN PLATE IN A PANE, AS THE PAINTER DRAWS IT: what tests/ui/plate-cut-foot.test.ts and
// tests/ui/plate-cut-border-owed.test.ts both read (row O876 of the keeper's list). No test file is imported by
// another (it would run twice), so the scene the two share stands here.
//
// The scene is made up as tests/ui/compose-plate-cut.test.ts makes its own, from the window's own touch cell and
// no number of the game: a pane that cuts top and foot (`clip: "y"`), in it a plain plate with a border (no part
// of the kit) that begins a part over the pane's foot and so is cut there, and one that stands whole in the pane.
// Each is composed (src/ui/compose.ts) and then PAINTED by the screen's own painter (src/ui/paint.ts
// `ScreenPainter`), alone, under Node: what is read is the painter's own picture, the box PixiJS says the
// plate's fill and border take as drawn, and the part of it the painter's holder of a cut item shows (`Cut`).
// Nothing of the painter is copied or modelled here.
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import { designBox, layoutWindow, referenceInsets, referenceSize, touchMin } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

/** The parts a made-up box is cut by: a count, not a number of the game (tests/ui/compose-plate-cut.test.ts). */
const PARTS = 4;
const INK = '#ffffff';

export interface Sides { left: number; top: number; right: number; bottom: number }
const sidesOf = (r: Rect): Sides => ({ left: r.x, top: r.y, right: r.x + r.width, bottom: r.y + r.height });

export interface PaintedPlate {
  /** The plate's box as the composer lays it. */
  box: Sides;
  /** The border's width as the composer tells it, in px. */
  border: number;
  /** What the painter draws of it, fill and border, whole: PixiJS's own box of the picture. */
  drawn: Sides;
  /** The part the painter shows of it: the holder's window where the item is cut, else all that is drawn. */
  shown: Sides;
  /** The painter holds it in a window that cuts (`Cut`). */
  cut: boolean;
}
export interface Scene { pane: Sides; cutAtFoot: PaintedPlate; whole: PaintedPlate }

/** The scene of a family's own window, composed and painted. */
export async function plateScene(family: Family): Promise<Scene> {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (tests/ui/warning-walk.ts).
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  const { Cut, Ended, kitOf, ScreenPainter } = await import('../../src/ui/paint');
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const lay = layoutWindow(win);
  const box = designBox(family);
  const cell = touchMin(family === 'computer' ? 'ipad' : family);
  const h = cell.height * PARTS;
  const w = cell.width * PARTS;
  const part = h / PARTS;
  const edge = part / PARTS;
  const plate = (x: number, y: number, height: number): Record<string, unknown> => ({ name: 'plate', fill: INK, stroke: INK, stroke_w: edge, box: [x, y, part, height] });
  // The pane stands a part in from the window's box, so that a border has room on every side of it.
  const pane = { name: 'pane', clip: 'y', box: [box.x + part, box.y + part, w, h], children: [plate(0, h - part, h), plate(part + part, 0, part)] };
  const file = { screen: 'made up', screen_id: 'made_up', shape: family, text_scale: 1, elements: [pane] } as unknown as LayoutFile;
  const made = compose(file, lay, { overScene: true, words, nameOf, deviceScale: win.deviceScale });
  const plates = made.items.filter((item): item is Item & { kind: 'rect' } => item.kind === 'rect' && item.stroke !== null && item.strokeW > 0);
  if (plates.length !== 2) throw new Error(`${family}: the scene composes ${plates.length} plates with a border, not the two it lays.`);
  const painted = (item: Item & { kind: 'rect' }): PaintedPlate => {
    const painter = new ScreenPainter(kitOf(COMMITTED));
    painter.show({ items: [item], controls: [], scrolls: [] }, null, null);
    const [laid] = painter.root.children;
    if (laid === undefined || painter.root.children.length !== 1) throw new Error(`${family}: the painter lays ${painter.root.children.length} things for one plate.`);
    // A list cut at an end is held in the holder of its soft end (src/ui/paint.ts `Ended`, row O1740, laid Dec 10,
    // 2026): the plate's own holder is the first laid in it, its mask the last. The pane here is such a list.
    const held = laid instanceof Ended ? laid.children[0]! : laid;
    const cut = held instanceof Cut;
    // In its holder the plate's own picture is the first laid; the holder's window is the last (src/ui/paint.ts `Cut`).
    const picture = cut ? held.children[0]! : held;
    const b = picture.getLocalBounds();
    const drawn: Sides = { left: b.minX, top: b.minY, right: b.maxX, bottom: b.maxY };
    const clip = cut ? sidesOf(held.clip) : null;
    const shown: Sides = clip === null ? drawn : { left: Math.max(drawn.left, clip.left), top: Math.max(drawn.top, clip.top), right: Math.min(drawn.right, clip.right), bottom: Math.min(drawn.bottom, clip.bottom) };
    return { box: sidesOf(item.rect), border: item.strokeW, drawn, shown, cut };
  };
  const [first, second] = plates as [Item & { kind: 'rect' }, Item & { kind: 'rect' }];
  const whole = painted(second);
  // The whole plate stands at the pane's top, a part high; the pane is `PARTS` of them high.
  const pane_: Sides = { left: sidesOf(first.rect).left, top: whole.box.top, right: whole.box.right + (w - part - part - part) * lay.pxPerUnit, bottom: whole.box.top + h * lay.pxPerUnit };
  return { pane: pane_, cutAtFoot: painted(first), whole };
}
