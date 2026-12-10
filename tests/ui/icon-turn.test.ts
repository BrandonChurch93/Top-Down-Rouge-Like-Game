// The turn of an icon (src/ui/layouts.ts `rotate`: "the turn of an icon, in degrees clockwise from its own
// drawing"). R118's second point (the lead, Dec 4, 2026, 2:47 PM MT): the boss's edge marker's arrow stood left
// of the skull and pointed UP, where src/ui/edge-marker.ts turns it left. No file read `rotate`: the composer
// now tells it on the icon's own item (`turn`) and the painter draws that item turned about the middle of its
// box (G3's yes of 3:18 PM MT for the painter's lines: a holder labelled `turn:<deg>`, mirrored first where the
// item carries `flip` too). The made-up boxes and pieces of this file are no number of the game.
import './fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Enemy, State } from '../../src/sim/contract/index';
import { compose, type Item } from '../../src/ui/compose';
import { bossMarker, bossMarkerForm, markerSource } from '../../src/ui/edge-marker';
import type { Side } from '../../src/ui/edge-marker';
import { readRegister, type KitRegister } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile, makeCore } from '../app/helpers';

const LOOP_MS = 240_000; // the limit of a test that rides the real loop: the build's rule, no number of the game
const QUARTER = 90; // degrees: a unit of the turn
const TURN_OF: Record<Side, number> = { top: 0, right: QUARTER, bottom: QUARTER + QUARTER, left: QUARTER + QUARTER + QUARTER };
const ARROW = 'icon.guide_arrow';
const near = (a: number, b: number): void => expect(Math.abs(a - b)).toBeLessThan(1e-9);

/** A ride with a boss standing a whole view beyond a side. */
function beyond(side: Side) {
  const core = makeCore('phoneUpright');
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const v = state.view;
  const pos = { left: { x: v.x - v.w, y: v.y }, right: { x: v.x + v.w, y: v.y }, top: { x: v.x, y: v.y - v.h }, bottom: { x: v.x, y: v.y + v.h } }[side];
  const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length;
  state.enemies.push({ ...(state.enemies[0] ?? {}), id, pos, gone: false } as unknown as Enemy);
  state.boss = { fight: 0, last: false, card: '', enemyId: id, stage: 'fight', warningUntil: state.run.gateTick, ring: null, open: false, openUntil: state.run.gateTick, own: {} };
  return { core, state: state as State };
}

describe('the composer tells an icon\'s turn', () => {
  it('the boss\'s edge marker: the arrow\'s item carries the side\'s turn (none at the top, the icon\'s own drawing), on the outer side of the skull; no other item is turned', () => {
    for (const side of Object.keys(TURN_OF) as Side[]) {
      const { core, state } = beyond(side);
      const lay = core.layout();
      const source = markerSource(state)!;
      const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
      // The composed marker of the right side: its arrow is the icon turned a quarter (it points right).
      expect(form.children!.find((c) => c.icon === ARROW)!.rotate).toBe(TURN_OF.right);
      const marker = bossMarker(form, state, lay)!;
      expect(marker.name).toBe(`boss edge marker, ${side}`);
      const file = layoutFile('boss_bar', 'bar_giant', lay.family);
      const done = compose({ ...file, elements: [marker] }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
      const pieces = done.items.filter((item): item is Item & { kind: 'rect' } => item.kind === 'rect' && item.piece !== undefined);
      const arrow = pieces.find((item) => item.piece!.part === ARROW)!;
      const skull = pieces.find((item) => item.piece!.part !== ARROW)!;
      expect(arrow, side).toBeDefined();
      expect(skull, side).toBeDefined();
      expect(arrow.turn ?? 0, side).toBe(TURN_OF[side]);
      if (TURN_OF[side] === 0) expect('turn' in arrow, side).toBe(false);
      for (const item of done.items) if (item !== arrow) expect((item as { turn?: number }).turn, side).toBeUndefined();
      // The arrow stands on the side it points to, the skull behind it.
      const mid = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
      const [a, s] = [mid(arrow.rect), mid(skull.rect)];
      if (side === 'left') expect(a.x).toBeLessThan(s.x);
      if (side === 'right') expect(a.x).toBeGreaterThan(s.x);
      if (side === 'top') expect(a.y).toBeLessThan(s.y);
      if (side === 'bottom') expect(a.y).toBeGreaterThan(s.y);
    }
  }, LOOP_MS);
});

describe('the painter draws a turned item turned about the middle of its box', () => {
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

  const BOX: Rect = { x: 100, y: 60, width: 48, height: 30 };
  const MID = { x: BOX.x + BOX.width / 2, y: BOX.y + BOX.height / 2 };
  const POINTS = [{ x: BOX.x, y: BOX.y }, { x: BOX.x + BOX.width, y: BOX.y + BOX.height }, { x: BOX.x + 10, y: BOX.y + 7 }, MID];
  const made = (): KitRegister => readRegister({ version: 1, fonts: {}, parts: { 'made.piece': { file: 'kit/made.piece.webp', size: [64, 64], kind: 'piece' } } }).register;
  const kitOf = (register: KitRegister): Kit => ({ register, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  const part = (more: Partial<Item & { kind: 'rect' }>): Item => ({ kind: 'rect', rect: BOX, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece: { part: 'made.piece', pt: 1 }, ...more });
  const shown = (items: Item[]) => {
    const painter = new paint.ScreenPainter(kitOf(made()));
    painter.show({ items, controls: [], scrolls: [] }, null, null);
    return painter;
  };
  type Holder = { constructor: unknown; label: string; children: Holder[]; updateLocalTransform(): void; localTransform: { apply(p: { x: number; y: number }): { x: number; y: number } } };
  /** A point turned clockwise on the screen (y down) about the box's middle, by quarters: exact, no sine. */
  const turnedBy = (p: { x: number; y: number }, quarters: number): { x: number; y: number } => {
    let [dx, dy] = [p.x - MID.x, p.y - MID.y];
    for (let i = 0; i < quarters; i += 1) [dx, dy] = [-dy, dx];
    return { x: MID.x + dx, y: MID.y + dy };
  };

  it('a quarter, a half and three quarters: a holder labelled with the turn, every point of the box gone round its middle; an item with no turn is laid bare', () => {
    for (const quarters of [1, 2, 3]) {
      const painter = shown([part({ turn: quarters * QUARTER })]);
      expect(painter.root.children.length).toBe(1);
      const holder = painter.root.children[0] as unknown as Holder;
      expect([holder.constructor, holder.label]).toEqual([pixi.Container, `turn:${quarters * QUARTER}`]);
      expect(holder.children.map((kid) => [kid.constructor, kid.label])).toEqual([[pixi.Sprite, 'made.piece']]);
      holder.updateLocalTransform();
      for (const p of POINTS) {
        const at = holder.localTransform.apply(p);
        const want = turnedBy(p, quarters);
        near(at.x, want.x);
        near(at.y, want.y);
      }
      painter.destroy();
    }
    const plain = shown([part({})]);
    expect(plain.root.children.map((kid) => [kid.constructor, kid.label])).toEqual([[pixi.Sprite, 'made.piece']]);
    plain.destroy();
  });

  it('an item mirrored and turned is mirrored first, and the mirrored holder turned; a clip cuts after both', () => {
    const both = shown([part({ flip: 'h', turn: QUARTER })]);
    const outer = both.root.children[0] as unknown as Holder;
    expect(outer.label).toBe(`turn:${QUARTER}`);
    expect(outer.children.map((kid) => kid.label)).toEqual(['flip:h']);
    expect(outer.children[0]!.children.map((kid) => kid.label)).toEqual(['made.piece']);
    both.destroy();
    const clip: Rect = { x: 100, y: 60, width: 20, height: 30 };
    const cut = shown([part({ turn: QUARTER, clip })]);
    const only = cut.root.children[0] as InstanceType<Paint['Cut']>;
    expect(only).toBeInstanceOf(paint.Cut);
    const inside = only.children.filter((kid) => kid !== only.window);
    expect(inside.map((kid) => kid.label)).toEqual([`turn:${QUARTER}`]);
    cut.destroy();
  });
});
