// THE RUNE STONES' STONE LIES UNDER THE KNIGHT AND HIS BAR (row O2865 of work/OWED.md, found by the effects'
// painter on Dec 10, 2026: "the trace of a stone runs across the tip of the knight's bar (the order of the
// layers is the scene's, not mine)", "the stone's trace lies over the knight's bar"; floor reader 3, lot ADU:
// "the order of the layers so that the trace lies under the bar's tip ... code, no take").
// The stone is ONE item, the rules' circle in flight (src/sim/weapons/rune_stones.ts, `stone<n>`), and its
// painter lays the trace behind the stone inside that item (src/world/effects/stones.ts), so the scene cannot
// order the trace apart from the stone. The scene listed it with the shapes over the knight
// (src/scenes/level/model.ts, SHAPE_LAYER.over), after his item and after his bar, which is listed right
// after his item (tests/scenes/level/bar-over-knight.test.ts holds that place, with the pack it reads).
// PICK (Rule 24; no plan line orders a stone among the layers): the pair of the look `rune_stones` with the
// kind circle joins the shapes under the knight (kinds.ts, SHAPES_UNDER_THE_KNIGHT), as the Flail's and the
// Comet's balls lie: under the knight and so under his bar, over every enemy and its marks, live and kept
// alike. To undo: drop the row.
// This file reads no pack: it holds the stone under the knight's own item, and the bar's place over him is
// the other file's. The state is the scene's demo state with the stone laid by hand as the weapon lays it
// (src/sim/weapons/frame.ts, show). No number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { RUNE_STONES_LOOK, isKnight, isShapeUnderTheKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts } from './run';

/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
/** What a shape of the row stays over: every body and the marks a body carries (under-knight-shapes.test.ts). */
const UNDER_THEM: readonly ItemKind[] = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health'];
const R = riderRadius();
/** The look of a shape that stays over the knight: the pulse's capsule (under-knight-shapes.test.ts). */
const STEEL = 'mutation_steel';
/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const ORDER_TEST_MS = 60_000;

/** The ids of the shapes laid here, by what each is. */
const ID = { stone: 1, bundle: 2 } as const;
/** The other kinds of shape: the look in one of them is not of the row by this file. */
const OTHER_KINDS: readonly AnyShape['kind'][] = ['box', 'capsule', 'sector'];

/** A shape as a weapon shows it (frame.ts, show): from this tick, live; a stone says `flight`. */
function shown(state: State, id: number, weapon: string, shape: AnyShape, flight: boolean): void {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick, phase: 'live', ...(flight ? { flight: true as const, sinceTurn: R } : {}), shape };
  state.shapes.push(sh);
}

/** The demo scene with a stone in flight on the knight's own place, a foe up the screen from him, and a shape that is not of the row. */
function begin(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name));
  const state = dev.state;
  const { x, y } = state.rider.pos;
  const [a] = state.enemies.filter((e) => !e.gone && e.hp > 0);
  expect(a).toBeDefined();
  // Up the screen from him, on his own column.
  a!.pos = { x, y: y - R * 4 };
  state.shapes = [];
  // The stone flies across him: its hit is on his place, and its trace behind it crosses his bar.
  shown(state, ID.stone, RUNE_STONES_LOOK, { kind: 'circle', x, y, r: R / 2 }, true);
  shown(state, ID.bundle, STEEL, { kind: 'capsule', x0: x, y0: y, x1: x + R * 2, y1: y, r: R }, false);
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, model };
}

const shapeAt = (list: DrawItem[], id: number): number => list.findIndex((it) => it.kind === 'shape' && it.id === id);

describe('a stone of the Rune Stones is listed under the knight, and so under his bar (row O2865)', () => {
  it('the pair of the stones\' look and circle is of the row, and the look with no other kind', () => {
    expect(isShapeUnderTheKnight(RUNE_STONES_LOOK, 'circle')).toBe(true);
    for (const other of OTHER_KINDS) expect(isShapeUnderTheKnight(RUNE_STONES_LOOK, other), other).toBe(false);
  });

  it('a stone in flight on his place is listed under his item and over every enemy and its marks; another look\'s capsule stays over him (RED CONTROL), in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      for (const alpha of ALPHAS) {
        const where = `${name}, alpha ${alpha}`;
        const list = firsts(copy(model.list(state, alpha)));
        const knight = list.findIndex(isKnight);
        expect(knight, where).toBeGreaterThanOrEqual(0);
        expect(list.some((it) => it.kind === 'enemy'), where).toBe(true);
        const at = shapeAt(list, ID.stone);
        expect(at, `${where}: the stone is listed`).toBeGreaterThanOrEqual(0);
        // RED CONTROL: what is not of the row stays over him.
        expect(shapeAt(list, ID.bundle), `${where}: the bundle over the knight`).toBeGreaterThan(knight);
        expect(at, `${where}: the stone under the knight`).toBeLessThan(knight);
        for (const kind of UNDER_THEM) for (const it of list.filter((i) => i.kind === kind)) {
          // The striking part of a body that winds up is laid over the knight (model.ts): it is no body under him.
          if (it.windPart === true) continue;
          expect(list.indexOf(it), `${where}: the stone over ${kind} ${it.id}`).toBeLessThan(at);
        }
      }
    }
  }, ORDER_TEST_MS);

  it('the stone the scene keeps, on the tick after it left the rules\' list, is listed under him too', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      state.shapes = [];
      state.clock.tick++;
      state.run.gateTick++;
      model.tick(state, []);
      for (const alpha of ALPHAS) {
        const where = `${name}, kept, alpha ${alpha}`;
        const list = firsts(copy(model.list(state, alpha)));
        const knight = list.findIndex(isKnight);
        const at = shapeAt(list, ID.stone);
        expect(at, `${where}: the stone is listed`).toBeGreaterThanOrEqual(0);
        expect(at, `${where}: the stone under the knight`).toBeLessThan(knight);
      }
    }
  }, ORDER_TEST_MS);
});
