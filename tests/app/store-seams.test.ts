// The two store seams of game-plan/STORES.md section 4 that are the screens' and the app's (the gate's M12):
//   M12.10, l.177: "Layout: `viewport-fit=cover`, safe areas that can be set from outside, and any resize or turn
//           during a run handled by the window rule (LR515)", proved "on the four shapes with safe areas forced to
//           test values";
//   M12.11, l.178: "Input: pointer events and the standard Gamepad mapping", proved "by the input test on touch and
//           on a controller".
// No number here is typed: the forced safe areas are the reference insets of the families (src/data/ui/rules.json),
// each given to every shape, and all of them added up; the windows are the four of config/showcase.json.
import '../ui/fit/limit-loop';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { PAD, PAD_AXES, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { TouchStick } from '../../src/app/inputs/touch';
import { settingNumber, settingWord } from '../../src/data/index';
import { STEER_GRID, stepHz } from '../../src/sim/index';
import { windowRestS, windowSideChangeShare } from '../../src/app/open';
import type { WindowSpec } from '../../src/core/window';
import type { Rect } from '../../src/ui/window-rule';
import { FAMILIES, changeAsksPause, layoutWindow, referenceInsets } from '../../src/ui/window-rule';

type Insets = WindowSpec['insets'];
import { SEED, WINDOW_NAMES, composed, toHand, windowOf } from './helpers';

const SHAPES = WINDOW_NAMES.filter((name) => name !== 'note');
const text = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');

/** The safe areas forced from outside: each family's reference insets, and all of them added up. */
const FORCED: [string, Insets][] = [
  ...FAMILIES.map((family): [string, Insets] => [`the insets of ${family}`, referenceInsets(family)]),
  ['all of them added up', FAMILIES.map(referenceInsets).reduce((a, b) => ({ top: a.top + b.top, right: a.right + b.right, bottom: a.bottom + b.bottom, left: a.left + b.left }))],
];
const some = (insets: Insets): boolean => Object.values(insets).some((side) => side > 0);
/**
 * A shape with safe areas of the test's own: no reference window any more. PICK, game-plan/rulings/LR515.md l.13
 * ((d) "A store build counts as touch"; (c) gives the computer no inset): a shape with a safe area is laid as the
 * store build lays it, as a touch window, the wide shape too; with none it stays what it is.
 */
const forced = (shape: string, insets: Insets): WindowSpec => { const win = windowOf(shape); return { ...win, name: null, insets, touch: win.touch || some(insets) }; };
/** The same window turned a quarter: its sides change places and its insets go round with it. */
const turned = (win: WindowSpec): WindowSpec => ({ ...win, name: null, width: win.height, height: win.width, insets: { top: win.insets.left, right: win.insets.top, bottom: win.insets.right, left: win.insets.bottom } });

/** The window less the system's insets, in device pixels: where a thing to press may stand. */
function clear(core: Core): Rect {
  const lay = core.layout();
  const i = lay.insetsPx;
  return lay.family === 'computer' ? { x: 0, y: 0, width: lay.widthPx, height: lay.heightPx } : { x: i.left, y: i.top, width: lay.widthPx - i.left - i.right, height: lay.heightPx - i.top - i.bottom };
}
const HALF = 1 / 2; // a unit: a rounding to the whole pixel moves an edge by half a pixel at most
const inside = (r: Rect, box: Rect): boolean => r.x >= box.x - HALF && r.y >= box.y - HALF && r.x + r.width <= box.x + box.width + HALF && r.y + r.height <= box.y + box.height + HALF;
/** The live things to press of the screen showing that stand outside the box, by id. */
function outside(core: Core): string[] {
  const box = clear(core);
  return composed(core).controls.filter((c) => c.enabled && !(inside(c.drawn, box) && inside(c.hit, box))).map((c) => `${core.screen().id}/${core.screen().moment ?? ''}: ${c.id}`);
}
const rest = (): number => Math.round(windowRestS() * stepHz());
const types = (core: Core): string[] => core.replay()!.inputs.map((i) => i.type);

describe('M12.10: the layout (STORES.md l.177)', () => {
  it('M12.10: the page asks for the whole screen: viewport-fit=cover', () => {
    const meta = /<meta\s+name="viewport"\s+content="([^"]*)"/.exec(text('../../index.html'));
    expect(meta, 'index.html holds a viewport line').not.toBeNull();
    expect(meta![1]!.split(',').map((part) => part.trim())).toContain('viewport-fit=cover');
  });

  for (const shape of SHAPES) {
    for (const [name, insets] of FORCED) {
      it(`M12.10: ${shape} with ${name} set from outside: the block lies in the safe box, and nothing to press stands under a safe area, on the Title, the ride, a hand and Pause`, () => {
        const core = createCore({ window: forced(shape, insets), seed: SEED });
        const lay = core.layout();
        expect(lay).toEqual(layoutWindow(forced(shape, insets)));
        expect(inside(lay.safe, clear(core)), 'the safe box lies in the window less the insets').toBe(true);
        expect(inside(lay.block, lay.safe), 'the block lies in the safe box').toBe(true);
        const out = [...outside(core)];
        toHand(core);
        out.push(...outside(core));
        core.act('card:0');
        core.step();
        out.push(...outside(core));
        core.press({ type: 'pause' });
        core.step();
        expect(core.screen().id).toBe('pause');
        out.push(...outside(core));
        expect(out).toEqual([]);
      });
    }
  }

  for (const shape of SHAPES) {
    it(`M12.10: ${shape} turned during a run: the run freezes, rests, is laid again by the window rule, and Pause shows when the rule asks it`, () => {
      const before = forced(shape, referenceInsets(layoutWindow(windowOf(shape)).family));
      const after = turned(before);
      const core = createCore({ window: before, seed: SEED });
      core.act('menu.title.ride');
      core.step();
      const was = core.layout();
      core.setWindow(after);
      core.step();
      expect(types(core).at(-1), 'the run freezes at once').toBe('freeze');
      expect(core.layout(), 'the old layout stands through the rest').toEqual(was);
      // A change during the rest starts the rest again: the turn back, and the turn once more.
      core.setWindow(before);
      core.setWindow(after);
      for (let n = 0; n <= rest(); n += 1) core.step();
      core.step();
      const now = layoutWindow(after);
      expect(core.layout()).toEqual(now);
      expect(types(core).filter((t) => t === 'freeze').length, 'one freeze for the whole change').toBe(1);
      expect(types(core)).toContain('thaw');
      const asks = changeAsksPause(was, now, windowSideChangeShare());
      expect(core.screen().id).toBe(asks ? 'pause' : 'hud');
      expect(outside(core)).toEqual([]);
    });
  }
});

const pad = (buttons: number[] = [], axes: [number, number] = [0, 0]): PadLike => {
  const most = Math.max(...Object.values(PAD));
  const all = Array.from({ length: most + 1 }, (_, i) => ({ pressed: buttons.includes(i) }));
  const ax: number[] = [];
  ax[PAD_AXES.leftX] = axes[0];
  ax[PAD_AXES.leftY] = axes[1];
  return { connected: true, axes: ax, buttons: all };
};
/** A finger on a thing to press: the page presses the control whose hit rectangle holds the point (src/app/game.ts, pointerdown). */
function tap(core: Core, id: string): string {
  const controls = composed(core).controls;
  const c = controls.find((k) => k.id === id && k.enabled);
  if (c === undefined) throw new Error(`no control "${id}" takes a press on ${JSON.stringify(core.screen())}`);
  const x = c.hit.x + c.hit.width / 2;
  const y = c.hit.y + c.hit.height / 2;
  const hit = controls.filter((k) => k.enabled && x >= k.hit.x && x <= k.hit.x + k.hit.width && y >= k.hit.y && y <= k.hit.y + k.hit.height).pop();
  return core.act(hit!.id);
}
const recorded = (core: Core): string => { core.step(); return JSON.stringify(core.replay()!.inputs); };
const TOUCH_SHAPES = SHAPES.filter((shape) => windowOf(shape).touch);

describe('M12.11: the input (STORES.md l.178)', () => {
  it('M12.11: the page listens to pointer events, and to no touch event and no mouse event', () => {
    const files = (dir: string): string[] => readdirSync(new URL(dir, import.meta.url), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}${e.name}/`) : e.name.endsWith('.ts') ? [`${dir}${e.name}`] : []));
    const heard = files('../../src/app/').flatMap((path) => [...text(path).matchAll(/addEventListener\('([a-z]+)'/g)].map((m) => m[1]!));
    for (const event of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) expect(heard).toContain(event);
    expect(heard.filter((event) => event.startsWith('touch') || event.startsWith('mouse') || event === 'click')).toEqual([]);
  });

  it('M12.11: the stick under a finger and the controller\'s stick give the same steer of the rules\' grid', () => {
    const reach = settingNumber('touch_stick_zone_pct'); // a reach in px for the test: any positive length
    const stick = new TouchStick(reach);
    stick.begin(0, reach, reach, { x: reach, y: reach });
    stick.move(reach + reach / settingNumber('touch_stick_sensitivity'), reach);
    const right = { x: STEER_GRID, y: 0 };
    expect(stick.steer()).toEqual(right);
    expect(new PadReader().read(pad([], [1, 0]), true, false).steer).toEqual(right);
    expect(new PadReader().read(pad([PAD.right]), true, false).steer).toEqual(right);
    expect(settingWord('touch_stick_mode').length).toBeGreaterThan(0);
  });

  for (const shape of TOUCH_SHAPES) {
    it(`M12.11: ${shape}: a card picked by a tap and by the controller's focus and A, Pause by its button and by Menu, give the same inputs of the rules`, () => {
      const second = 1; // the second place of the hand
      const byTouch = (() => { const core = createCore({ window: windowOf(shape), seed: SEED }); toHand(core); expect(tap(core, `card:${second}`)).toBe('input'); core.step(); expect(tap(core, 'pause')).toBe('input'); return recorded(core); })();
      const byPad = (() => {
        const core = createCore({ window: windowOf(shape), seed: SEED });
        toHand(core);
        const focus = new Focus();
        const reader = new PadReader();
        const controls = composed(core).controls;
        expect(focus.on(core.screen(), controls)).toBe('card:0');
        for (const i of reader.read(pad([PAD.right]), false, false).intents) takeIntent(core, focus, controls, i);
        expect(focus.on(core.screen(), controls)).toBe(`card:${second}`);
        reader.read(pad(), false, false);
        for (const i of reader.read(pad([PAD.a]), false, false).intents) expect(takeIntent(core, focus, controls, i)).toBe('input');
        core.step();
        reader.read(pad(), true, false);
        for (const i of reader.read(pad([PAD.menu]), true, false).intents) expect(takeIntent(core, focus, composed(core).controls, i)).toBe('input');
        return recorded(core);
      })();
      expect(byTouch).toBe(byPad);
      expect((JSON.parse(byTouch) as { type: string }[]).map((i) => i.type).slice(-2)).toEqual(['pick', 'pause']);
    });
  }
});
