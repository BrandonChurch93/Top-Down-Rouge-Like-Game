// An icon beside words (R58; src/ui/beside.ts and the painter) and a part mirrored (O539; `flip` on an item).
// The composer tells the icon's height, gap and side on the word (compose.ts `Beside`, read here as the files
// carry them); the painter places the two as one group by the words' drawn size. The made-up boxes, sizes and
// colours of this file are no number of the game.
import { beforeAll, describe, expect, it } from 'vitest';
import { groupOf, iconWidth, wordsRoom, type IconRoom } from '../../src/ui/beside';
import { compose, type Beside, type Item } from '../../src/ui/compose';
import { iconStrokes, STROKED_ICONS } from '../../src/ui/icon-strokes';
import { COMMITTED, NO_KIT, readRegister, type KitRegister } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutsOf, screenFolders } from './fit/walk';

/** The time a walk of every carried file may take, in ms: a test's patience, not a number of the game. */
const WALK_MS = 60_000;

const near = (a: number, b: number): void => expect(Math.abs(a - b)).toBeLessThan(1e-9);
const ROOM: Rect = { x: 100, y: 60, width: 400, height: 80 };
const ALIGNS = ['left', 'center', 'right'] as const;
const VALIGNS = ['top', 'middle', 'bottom'] as const;
const SIDES = ['left', 'right', 'top'] as const;
const ICONS: IconRoom[] = SIDES.flatMap((side) => [{ width: 24, height: 24, gap: 8, side }, { width: 50, height: 20, gap: 0, side }, { width: 30, height: 100, gap: 12.5, side }]);
const WORDS = [{ width: 120, height: 22 }, { width: 0, height: 0 }, { width: 600, height: 130 }];
/** Where a length lies in a room by a rule: 0 at its start, 1 at its end, a half about its middle. */
const lies = (from: number, room: number, at: number, length: number, how: string): void => near(at - from, (how === 'left' || how === 'top' ? 0 : how === 'right' || how === 'bottom' ? 1 : 1 / 2) * (room - length));

describe('an icon and its words as one group', () => {
  it('side by side: the icon, the gap, the words, in the side\'s order; the group lies across by the word\'s align, each of the two stands by valign', () => {
    for (const icon of ICONS.filter((one) => one.side !== 'top')) for (const size of WORDS) for (const align of ALIGNS) for (const valign of VALIGNS) {
      const at = groupOf(ROOM, icon, size, align, valign);
      expect([at.icon.width, at.icon.height]).toEqual([icon.width, icon.height]);
      const left = Math.min(at.icon.x, at.words.x);
      if (icon.side === 'left') near(at.words.x, at.icon.x + icon.width + icon.gap);
      else near(at.icon.x, at.words.x + size.width + icon.gap);
      lies(ROOM.x, ROOM.width, left, icon.width + icon.gap + size.width, align);
      lies(ROOM.y, ROOM.height, at.icon.y, icon.height, valign);
      lies(ROOM.y, ROOM.height, at.words.y, size.height, valign);
    }
  });

  it('the icon on top: the icon, the gap, the words, down; the group stands by valign, each of the two lies across by align', () => {
    for (const icon of ICONS.filter((one) => one.side === 'top')) for (const size of WORDS) for (const align of ALIGNS) for (const valign of VALIGNS) {
      const at = groupOf(ROOM, icon, size, align, valign);
      near(at.words.y, at.icon.y + icon.height + icon.gap);
      lies(ROOM.y, ROOM.height, at.icon.y, icon.height + icon.gap + size.height, valign);
      lies(ROOM.x, ROOM.width, at.icon.x, icon.width, align);
      lies(ROOM.x, ROOM.width, at.words.x, size.width, align);
    }
  });

  it('the words are fitted in the room less the icon and the gap, on the icon\'s side; never in less than nothing', () => {
    for (const icon of ICONS) {
      const room = wordsRoom(ROOM, icon);
      if (icon.side === 'top') {
        expect([room.x, room.width]).toEqual([ROOM.x, ROOM.width]);
        near(room.height, Math.max(0, ROOM.height - icon.height - icon.gap));
        near(room.y, ROOM.y + icon.height + icon.gap);
      } else {
        expect([room.y, room.height]).toEqual([ROOM.y, ROOM.height]);
        near(room.width, ROOM.width - icon.width - icon.gap);
        near(room.x, icon.side === 'left' ? ROOM.x + icon.width + icon.gap : ROOM.x);
      }
      const small = wordsRoom({ ...ROOM, width: 1, height: 1 }, icon);
      expect(Math.min(small.width, small.height)).toBeGreaterThanOrEqual(0);
    }
  });

  it('an icon is as wide as its picture\'s shape makes it at its height (less the bleed; a turned picture as read), a square where the register has no picture', () => {
    const { register, faults } = readRegister({ version: 1, fonts: {}, parts: {
      'icon.made_wide': { file: 'kit/made.wide.webp', size: [120, 40], kind: 'piece' },
      'icon.made_bled': { file: 'kit/made.bled.webp', size: [120, 40], kind: 'piece', bleed: { left: 10, top: 5, right: 10, bottom: 15 } },
      'icon.made_turned': { file: 'kit/made.turned.webp', size: [120, 40], kind: 'piece', turned: true },
    } });
    expect(faults).toEqual([]);
    near(iconWidth(register, { part: 'icon.made_wide', pt: 1 }, 30), 90);
    near(iconWidth(register, { part: 'icon.made_bled', pt: 1 }, 30), 150);
    near(iconWidth(register, { part: 'icon.made_turned', pt: 1 }, 30), 10);
    near(iconWidth(register, { part: 'icon.made_up', pt: 1 }, 30), 30);
    near(iconWidth(NO_KIT, { part: 'icon.made_wide', pt: 1 }, 30), 30);
  });
});

describe('the painter', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  // Node has no canvas to measure a word on: the word is made unmeasured and told a size; the room it was fitted in is kept.
  const SIZE = { width: 120, height: 22 };
  let rooms: Rect[] = [];
  let Painter: Paint['ScreenPainter'];

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        rooms.push(item.rect);
        const made = new pixi.Text({ text: item.text });
        made.label = item.text;
        Object.defineProperties(made, { width: { value: SIZE.width }, height: { value: SIZE.height } });
        return made;
      }
    };
  });

  const INK = { color: 0x123456, alpha: 0.8 };
  const ALPHA = 0.5;
  const H = 24;
  const GAP = 8;
  const PICTURE = 'icon.made_wide';
  const made = (): KitRegister => readRegister({ version: 1, fonts: {}, parts: { [PICTURE]: { file: 'kit/made.wide.webp', size: [120, 40], kind: 'piece' }, 'made.piece': { file: 'kit/made.piece.webp', size: [64, 64], kind: 'piece' } } }).register;
  const kitOf = (register: KitRegister): Kit => ({ register, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  const word = (icon: Beside | undefined, more: Partial<Item & { kind: 'text' }> = {}): Item => ({ kind: 'text', rect: ROOM, text: 'made up', color: INK, sizePx: 20, weight: 700, align: 'center', valign: 'middle', lines: 1, lineHeight: 1, alpha: 1, ...(icon !== undefined ? { icon } : {}), ...more });
  const beside = (part: string, side: Beside['side'] = 'left'): Beside => ({ piece: { part, pt: 1 }, h: H, gap: GAP, side, alpha: ALPHA, ink: INK });
  const shown = (register: KitRegister, items: Item[]) => {
    rooms = [];
    const painter = new Painter(kitOf(register));
    painter.show({ items, controls: [], scrolls: [] }, null, null);
    return painter;
  };
  type Drawn = { action: string; data: { style: { color: number; alpha: number; width: number } } };
  const drawnOf = (g: unknown): Drawn[] => (g as { context: { instructions: Drawn[] } }).context.instructions;

  it('lays the kit\'s picture of the icon at its own shape and the words beside it, the words fitted in the room the icon leaves, for every side and align', () => {
    for (const side of SIDES) for (const align of ALIGNS) for (const valign of VALIGNS) {
      const painter = shown(made(), [word(beside(PICTURE, side), { align, valign })]);
      const room: IconRoom = { width: iconWidth(made(), { part: PICTURE, pt: 1 }, H), height: H, gap: GAP, side };
      expect(rooms).toEqual([wordsRoom(ROOM, room)]);
      const at = groupOf(ROOM, room, SIZE, align, valign);
      const [icon, text] = painter.root.children as unknown as [{ constructor: unknown; label: string; x: number; y: number; width: number; height: number; alpha: number }, { constructor: unknown; x: number; y: number }];
      expect(painter.root.children.length).toBe(2);
      expect([icon.constructor, icon.label, icon.alpha]).toEqual([pixi.Sprite, PICTURE, ALPHA]);
      near(icon.x, at.icon.x);
      near(icon.y, at.icon.y);
      near(icon.width, at.icon.width);
      near(icon.height, at.icon.height);
      expect([text.constructor, text.x, text.y]).toEqual([pixi.Text, Math.round(at.words.x), Math.round(at.words.y)]);
      painter.destroy();
    }
  });

  it('an icon the kit has no picture of: its strokes in its ink where it is drawn by strokes, else a ring in its ink (the stand-in), on the group\'s box', () => {
    const room: IconRoom = { width: H, height: H, gap: GAP, side: 'left' };
    const at = groupOf(ROOM, room, SIZE, 'center', 'middle');
    for (const part of STROKED_ICONS) {
      const painter = shown(NO_KIT, [word(beside(part))]);
      const strokes = iconStrokes(part, at.icon)!;
      expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Graphics, pixi.Text]);
      expect(painter.root.children[0]!.label).toBe(part);
      expect(drawnOf(painter.root.children[0]).map((d) => [d.action, d.data.style.color, d.data.style.alpha, d.data.style.width])).toEqual(strokes.map((s) => ['stroke', INK.color, INK.alpha * ALPHA, s.width]));
      painter.destroy();
    }
    const painter = shown(NO_KIT, [word(beside('icon.made_up'))]);
    expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Graphics, pixi.Text]);
    expect(painter.root.children[0]!.label).not.toBe('icon.made_up');
    const ring = drawnOf(painter.root.children[0]);
    expect(ring.map((d) => [d.action, d.data.style.color, d.data.style.alpha])).toEqual([['stroke', INK.color, INK.alpha * ALPHA]]);
    const b = (painter.root.children[0] as unknown as { bounds: { minX: number; maxX: number; minY: number; maxY: number } }).bounds;
    // The ring lies on the icon's box (its line half outside it).
    near((b.minX + b.maxX) / 2, at.icon.x + at.icon.width / 2);
    near((b.minY + b.maxY) / 2, at.icon.y + at.icon.height / 2);
    painter.destroy();
  });

  it('a word with no icon is laid as before; a word with a clip is cut with its icon under one mask', () => {
    const plain = shown(made(), [word(undefined)]);
    expect(rooms).toEqual([ROOM]);
    expect(plain.root.children.map((kid) => kid.constructor)).toEqual([pixi.Text]);
    plain.destroy();
    const clip: Rect = { x: 100, y: 60, width: 200, height: 40 };
    const cut = shown(made(), [word(beside(PICTURE), { clip })]);
    expect(cut.root.children.length).toBe(1);
    const only = cut.root.children[0] as InstanceType<Paint['Cut']>;
    expect(only).toBeInstanceOf(paint.Cut);
    expect(only.clip).toEqual(clip);
    expect(only.children.filter((kid) => kid !== only.window).map((kid) => kid.constructor)).toEqual([pixi.Sprite, pixi.Text]);
    cut.destroy();
  });

  it('a part whose item carries `flip` is mirrored in its own box: left to right for h, top to bottom for v; cut after where it carries a clip', () => {
    const BOX: Rect = { x: 100, y: 60, width: 48, height: 30 };
    const part = (flip: 'h' | 'v' | undefined, clip?: Rect): Item => ({ kind: 'rect', rect: BOX, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece: { part: 'made.piece', pt: 1 }, ...(flip !== undefined ? { flip } : {}), ...(clip !== undefined ? { clip } : {}) });
    type Holder = { constructor: unknown; children: { label: string; constructor: unknown }[]; updateLocalTransform(): void; localTransform: { apply(p: { x: number; y: number }): { x: number; y: number } } };
    const POINTS = [{ x: BOX.x, y: BOX.y }, { x: BOX.x + BOX.width, y: BOX.y + BOX.height }, { x: BOX.x + 10, y: BOX.y + 7 }];
    for (const flip of ['h', 'v'] as const) {
      const painter = shown(made(), [part(flip)]);
      expect(painter.root.children.length).toBe(1);
      const holder = painter.root.children[0] as unknown as Holder;
      expect(holder.constructor).toBe(pixi.Container);
      expect(holder.children.map((kid) => [kid.constructor, kid.label])).toEqual([[pixi.Sprite, 'made.piece']]);
      holder.updateLocalTransform();
      for (const p of POINTS) {
        const at = holder.localTransform.apply(p);
        near(at.x, flip === 'h' ? BOX.x + BOX.x + BOX.width - p.x : p.x);
        near(at.y, flip === 'v' ? BOX.y + BOX.y + BOX.height - p.y : p.y);
      }
      painter.destroy();
    }
    const plain = shown(made(), [part(undefined)]);
    expect(plain.root.children.map((kid) => [kid.constructor, kid.label])).toEqual([[pixi.Sprite, 'made.piece']]);
    plain.destroy();
    const clip: Rect = { x: 100, y: 60, width: 20, height: 30 };
    const cut = shown(made(), [part('h', clip)]);
    const only = cut.root.children[0] as InstanceType<Paint['Cut']>;
    expect(only).toBeInstanceOf(paint.Cut);
    const inside = only.children.filter((kid) => kid !== only.window);
    expect(inside.map((kid) => kid.constructor)).toEqual([pixi.Container]);
    expect((inside[0] as unknown as Holder).children.map((kid) => kid.label)).toEqual(['made.piece']);
    cut.destroy();
  });

  it('in the carried files: every word that carries an icon is laid as a group, the icon first; how each icon\'s name is drawn today', () => {
    const byName = new Map<string, number>();
    let groups = 0;
    let flips = 0;
    const kit = kitOf(COMMITTED);
    for (const folder of screenFolders()) for (const { file } of layoutsOf(folder)) {
      const family = file.shape as Family;
      const ref = referenceSize(family);
      const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
      const composed = compose(file as LayoutFile, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale });
      flips += composed.items.filter((item) => item.kind !== 'text' && item.flip !== undefined).length;
      const carried = composed.items.filter((item): item is Item & { kind: 'text'; icon: Beside } => item.kind === 'text' && item.icon !== undefined);
      if (carried.length === 0) continue;
      groups += carried.length;
      for (const item of carried) byName.set(item.icon.piece.part, (byName.get(item.icon.piece.part) ?? 0) + 1);
    }
    const how = (part: string): string => (kit.register.parts[part] !== undefined ? 'picture' : STROKED_ICONS.includes(part) ? 'strokes' : 'ring');
    const tally: Record<string, { names: number; words: number }> = {};
    for (const [part, n] of byName) {
      const mine = (tally[how(part)] ??= { names: 0, words: 0 });
      mine.names += 1;
      mine.words += n;
    }
    console.log(`icon beside words: ${groups} words carry an icon in the carried files, ${byName.size} names: ${Object.entries(tally).map(([k, t]) => `${k} ${t.names} names, ${t.words} words`).join('; ')}; ${flips} parts carry a flip`);
    console.log(`icon beside words: names drawn as a ring (the stand-in): ${[...byName.keys()].filter((part) => how(part) === 'ring').sort().join(', ')}`);
    expect(groups).toBeGreaterThan(0);
  }, WALK_MS);
});
