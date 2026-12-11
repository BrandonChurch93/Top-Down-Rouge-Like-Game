// The three inputs: the keyboard, a controller and touch give the SAME input events of the rules for the
// same move. Each test plays one move three times, once by each device, and compares what the run recorded.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { PAD, PAD_AXES, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { KeySteer, keyIntent, steerOn } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { TouchStick, stickZoneTop } from '../../src/app/inputs/touch';
import { settingNumber, settingWord } from '../../src/data/index';
import { STEER_GRID } from '../../src/sim/index';
import type { Core } from '../../src/app/core';
import { composed, makeCore, toHand } from './helpers';
/** The screens a ride stands on with nothing over it: the HUD, and the ride's lesson on a page that has not shown it out (src/ui/flow.ts, lessonStands). */
const RIDING = ['hud', 'teach_captions'];


const PER_CENT = 100; // a unit
const pad = (buttons: number[] = [], axes: [number, number] = [0, 0]): PadLike => {
  const most = Math.max(...Object.values(PAD));
  const all = Array.from({ length: most + 1 }, (_, i) => ({ pressed: buttons.includes(i) }));
  const ax: number[] = [];
  ax[PAD_AXES.leftX] = axes[0];
  ax[PAD_AXES.leftY] = axes[1];
  return { connected: true, axes: ax, buttons: all };
};
const take = (core: Core, focus: Focus, intent: Intent | null) => (intent === null ? 'none' : takeIntent(core, focus, composed(core).controls, intent));
/** What the run recorded of the inputs: their bodies and ticks. */
const recorded = (core: Core): string => { core.step(); return JSON.stringify(core.replay()!.inputs); };
/** The centre of a control of the screen showing, where a finger taps it. */
function tap(core: Core, id: string) {
  const c = composed(core).controls.find((k) => k.id === id && k.enabled);
  if (c === undefined) throw new Error(`no control "${id}" takes a press on ${JSON.stringify(core.screen())}`);
  // The page presses the control whose hit rectangle holds the point (src/app/game.ts, pointerdown).
  const x = c.hit.x + c.hit.width / 2;
  const y = c.hit.y + c.hit.height / 2;
  const hit = composed(core).controls.filter((k) => k.enabled && x >= k.hit.x && x <= k.hit.x + k.hit.width && y >= k.hit.y && y <= k.hit.y + k.hit.height).pop();
  return core.act(hit!.id);
}

describe('steering: the three devices give the same steer of the contract\'s grid', () => {
  it('full right, and a diagonal', () => {
    const keys = new KeySteer();
    keys.press('KeyD');
    const reader = new PadReader();
    const reach = settingNumber('touch_stick_zone_pct'); // a reach in px for the test: any positive length
    const stick = new TouchStick(reach);
    stick.begin(0, reach, reach, { x: 0, y: 0 });
    stick.move(reach + reach / settingNumber('touch_stick_sensitivity'), reach);
    const right = { x: STEER_GRID, y: 0 };
    expect(keys.steer()).toEqual(right);
    expect(reader.read(pad([], [1, 0]), true, false).steer).toEqual(right);
    expect(reader.read(pad([PAD.right]), true, false).steer).toEqual(right);
    if (settingWord('touch_stick_mode') === 'floating') expect(stick.steer()).toEqual(right);
    keys.press('ArrowDown');
    const d = Math.round(Math.SQRT1_2 * STEER_GRID);
    expect(keys.steer()).toEqual({ x: d, y: d });
    // The stick leaned whole on the diagonal: each part up to the grid and never down, as the pointer's is (the
    // lead's ruling of Dec 11, 2026, 11:57 AM MT, clause (d); src/app/inputs/stick-tilt.ts). The keys and the
    // d-pad round to the nearest as before; the direction is the same.
    const up = Math.ceil(Math.SQRT1_2 * STEER_GRID);
    expect(reader.read(pad([], [Math.SQRT1_2, Math.SQRT1_2]), true, false).steer).toEqual({ x: up, y: up });
    expect(reader.read(pad([PAD.right, PAD.down]), true, false).steer).toEqual({ x: d, y: d });
  });
  it('the dead zones give no steer; opposite keys follow keyboard_socd_mode', () => {
    const reader = new PadReader();
    const under = settingNumber('gamepad_deadzone') / 2;
    expect(reader.read(pad([], [under, 0]), true, false).steer).toEqual({ x: 0, y: 0 });
    const reach = settingNumber('touch_stick_zone_pct');
    const stick = new TouchStick(reach);
    stick.begin(0, 0, 0, { x: 0, y: 0 });
    stick.move((reach * settingNumber('touch_stick_deadzone')) / settingNumber('touch_stick_sensitivity') / 2, 0);
    expect(stick.steer()).toEqual({ x: 0, y: 0 });
    const keys = new KeySteer();
    keys.press('KeyA');
    keys.press('KeyD');
    expect(keys.steer().x).toBe(settingWord('keyboard_socd_mode') === 'last_input' ? STEER_GRID : 0);
    keys.release('KeyD');
    expect(keys.steer().x).toBe(-STEER_GRID);
  });
  it('the stick\'s zone is the lower touch_stick_zone_pct of the window', () => {
    const h = STEER_GRID;
    expect(h - stickZoneTop(h)).toBeCloseTo((h * settingNumber('touch_stick_zone_pct')) / PER_CENT, 9);
  });
  it('steering through the core is one input of the rules, sent when it changes', () => {
    const core = makeCore();
    core.act('menu.title.ride');
    core.steer(STEER_GRID, 0);
    core.steer(STEER_GRID, 0);
    core.step();
    core.steer(STEER_GRID, 0);
    core.step();
    const steers = core.replay()!.inputs.filter((i) => i.type === 'steer');
    expect(steers.length).toBe(1);
    expect(steers[0]).toMatchObject({ type: 'steer', x: STEER_GRID, y: 0 });
  });
});

describe('a hand: the three devices give the same input events', () => {
  const picks = (how: (core: Core, focus: Focus) => void): string => {
    const core = makeCore();
    toHand(core);
    how(core, new Focus());
    const out = recorded(core);
    expect(core.screen().id, 'the pick closes the hand').not.toBe('level_up');
    return out;
  };
  it('picking the second card: key 2, the controller\'s focus and A, a tap', () => {
    const second = 1;
    const byKey = picks((core, focus) => expect(take(core, focus, keyIntent('Digit2', 'hand'))).toBe('input'));
    const byPad = picks((core, focus) => {
      const reader = new PadReader();
      const controls = composed(core).controls;
      expect(focus.on(core.screen(), controls)).toBe('card:0');
      for (const i of reader.read(pad([PAD.right]), false, false).intents) take(core, focus, i);
      expect(focus.on(core.screen(), controls)).toBe(`card:${second}`);
      reader.read(pad(), false, false);
      const pressed = reader.read(pad([PAD.a]), false, false).intents;
      expect(pressed).toEqual([{ kind: 'confirm' }]);
      // A button held is no second press.
      expect(reader.read(pad([PAD.a]), false, false).intents).toEqual([]);
      for (const i of pressed) expect(take(core, focus, i)).toBe('input');
    });
    const byTouch = picks((core) => expect(tap(core, `card:${second}`)).toBe('input'));
    expect(byKey).toBe(byPad);
    expect(byKey).toBe(byTouch);
    expect(JSON.parse(byKey).at(-1)).toMatchObject({ type: 'pick', position: second });
  });
  it('Skip: key S, RB, a tap', () => {
    const run = (how: (core: Core, focus: Focus) => void): string => { const core = makeCore(); toHand(core); how(core, new Focus()); return recorded(core); };
    const byKey = run((core, focus) => expect(take(core, focus, keyIntent('KeyS', 'hand'))).toBe('input'));
    const byPad = run((core, focus) => { for (const i of new PadReader().read(pad([PAD.rb]), false, false).intents) expect(take(core, focus, i)).toBe('input'); });
    const byTouch = run((core) => expect(tap(core, 'run.card.tool_skip')).toBe('input'));
    expect(byKey).toBe(byPad);
    expect(byKey).toBe(byTouch);
    expect(JSON.parse(byKey).at(-1)).toMatchObject({ type: 'skip' });
  });
  it('no press is taken before the hand\'s input delay has passed', () => {
    const core = makeCore();
    core.act('menu.title.ride');
    while (core.screen().id !== 'level_up') core.step();
    expect(core.state()!.run.gateTick).toBeLessThan(core.state()!.run.overlay!.inputFrom);
    expect(core.act('card:0')).toBe('none');
  });
});

describe('Pause: the three devices give the same input events', () => {
  it('Esc, Menu and the Pause button; then resume by Esc, B and RESUME', () => {
    const run = (open: (core: Core, focus: Focus) => void, close: (core: Core, focus: Focus) => void): string => {
      const core = makeCore();
      core.act('menu.title.ride');
      core.step();
      const focus = new Focus();
      open(core, focus);
      core.step();
      expect(core.screen()).toEqual({ id: 'pause', moment: 'pause_build' });
      close(core, focus);
      const out = recorded(core);
      expect(RIDING).toContain(core.screen().id);
      return out;
    };
    const key = run((c, f) => take(c, f, keyIntent('Escape', 'ride')), (c, f) => take(c, f, keyIntent('Escape', 'page')));
    const reader = new PadReader();
    const byPad = run(
      (c, f) => { for (const i of reader.read(pad([PAD.menu]), true, false).intents) take(c, f, i); reader.read(pad(), false, true); },
      (c, f) => { for (const i of reader.read(pad([PAD.b]), false, true).intents) take(c, f, i); },
    );
    const touch = run((c) => tap(c, 'pause'), (c) => tap(c, 'run.pause.resume'));
    expect(key).toBe(byPad);
    expect(key).toBe(touch);
    expect(JSON.parse(key).map((i: { type: string }) => i.type)).toEqual(['pause', 'resume']);
  });
  it('a stick held from the ride into a hand moves no focus; after it has been at rest a new lean moves it one place (neutral-reset)', () => {
    const reader = new PadReader();
    const lean: [number, number] = [1, 0];
    const focusRight: Intent[] = [{ kind: 'focus', step: 1, across: true }];
    // The ride: the stick steers and is no intent.
    expect(reader.read(pad([], lean), true, false).intents).toEqual([]);
    // A hand opens under the leaning stick: step after step, no focus.
    for (const _ of Object.keys(PAD)) expect(reader.read(pad([], lean), false, false).intents).toEqual([]);
    // At rest, then a new lean: one focus, and none while it is held.
    expect(reader.read(pad(), false, false).intents).toEqual([]);
    expect(reader.read(pad([], lean), false, false).intents).toEqual(focusRight);
    expect(reader.read(pad([], lean), false, false).intents).toEqual([]);
    // The same from a hand into the ride and into the next hand: the lean held through the ride is not a new one.
    expect(reader.read(pad([], lean), true, false).intents).toEqual([]);
    expect(reader.read(pad([], lean), false, false).intents).toEqual([]);
    // A lean that came to rest on the ride is at rest when the screen opens: the next lean is a new one.
    expect(reader.read(pad(), true, false).intents).toEqual([]);
    expect(reader.read(pad([], [-1, 0]), false, false).intents).toEqual([{ kind: 'focus', step: -1, across: true }]);
    // Under the dead zone the stick is at rest.
    const under = settingNumber('gamepad_deadzone') / 2;
    expect(reader.read(pad([], [under, 0]), false, false).intents).toEqual([]);
    expect(reader.read(pad([], lean), false, false).intents).toEqual(focusRight);
  });
  it('the D-pad and the buttons as before: held from the ride they are no press on the screen that opens; a fresh press is one', () => {
    const reader = new PadReader();
    const focusRight: Intent[] = [{ kind: 'focus', step: 1, across: true }];
    // The D-pad steers the ride; held into a hand it moves no focus; let go and pressed, it moves one place.
    expect(reader.read(pad([PAD.right]), true, false).intents).toEqual([]);
    expect(reader.read(pad([PAD.right]), false, false).intents).toEqual([]);
    expect(reader.read(pad(), false, false).intents).toEqual([]);
    expect(reader.read(pad([PAD.right]), false, false).intents).toEqual(focusRight);
    expect(reader.read(pad([PAD.right]), false, false).intents).toEqual([]);
    // A, X, Y, LB and RB held from the ride are no press in the hand.
    const held = [PAD.a, PAD.x, PAD.y, PAD.lb, PAD.rb];
    expect(reader.read(pad(held), true, false).intents).toEqual([]);
    expect(reader.read(pad(held), false, false).intents).toEqual([]);
    reader.read(pad(), false, false);
    expect(reader.read(pad([PAD.a]), false, false).intents).toEqual([{ kind: 'confirm' }]);
  });
  it('a controller that comes back: a button or a lean held at that moment is held, not fresh, until it has been at rest', () => {
    const reader = new PadReader();
    const focusRight: Intent[] = [{ kind: 'focus', step: 1, across: true }];
    const held = [PAD.a, PAD.b, PAD.menu, PAD.x, PAD.y, PAD.lb, PAD.rb];
    // A controller seen for the first time: its press is a press (the page sees a controller only when it is pressed).
    expect(reader.read(pad([PAD.a]), false, false).intents).toEqual([{ kind: 'confirm' }]);
    // It goes, and comes back with every button down and the stick leaning: no press, no focus step, however long.
    reader.forget();
    for (const _ of held) expect(reader.read(pad(held, [1, 0]), false, false).intents).toEqual([]);
    // Let go and pressed again, each is one press; the stick at rest and leaning again is one step.
    expect(reader.read(pad(), false, false).intents).toEqual([]);
    expect(reader.read(pad([PAD.a], [1, 0]), false, false).intents).toEqual([{ kind: 'confirm' }, ...focusRight]);
    // It goes and comes back with the D-pad held: no focus step; let go and pressed, one.
    reader.forget();
    expect(reader.read(pad([PAD.right]), false, false).intents).toEqual([]);
    expect(reader.read(pad(), false, false).intents).toEqual([]);
    expect(reader.read(pad([PAD.right]), false, false).intents).toEqual(focusRight);
    // On the ride, what is held at its coming back steers at once (a hold is a hold) and pauses nothing.
    reader.forget();
    const back = reader.read(pad([PAD.menu, PAD.b], [1, 0]), true, false);
    expect(back.intents).toEqual([]);
    expect(back.steer).toEqual({ x: STEER_GRID, y: 0 });
    expect(back.active).toBe(true);
    reader.read(pad(), true, false);
    expect(reader.read(pad([PAD.menu]), true, false).intents).toEqual([{ kind: 'pause' }]);
    // It comes back with nothing held: the next press is fresh.
    reader.forget();
    expect(reader.read(pad(), false, false).intents).toEqual([]);
    expect(reader.read(pad([PAD.a]), false, false).intents).toEqual([{ kind: 'confirm' }]);
  });
  it('the held steering keys are kept on every screen and sent only on the ride', () => {
    const grounds: KeyGround[] = ['hand', 'page'];
    const rest = { x: 0, y: 0 };
    const right = { x: STEER_GRID, y: 0 };
    const down = { x: 0, y: STEER_GRID };
    for (const off of grounds) {
      const keys = new KeySteer();
      // A key that goes down while a hand, a chest or a menu shows is held; it sends nothing there.
      expect(keys.press('KeyD')).toBe(true);
      expect(steerOn(off, keys.steer())).toEqual(rest);
      // Held on, it steers when the ride comes back, with no new press.
      expect(steerOn('ride', keys.steer())).toEqual(right);
      // Let go while the next screen shows, it steers nothing after it.
      keys.release('KeyD');
      expect(steerOn('ride', keys.steer())).toEqual(rest);
    }
    // The key that is also the hand's own key: it is the hand's Skip once and, still down on the ride, it steers.
    const keys = new KeySteer();
    expect(keyIntent('KeyS', 'hand')).toEqual({ kind: 'skip' });
    expect(keys.press('KeyS')).toBe(true);
    expect(steerOn('hand', keys.steer())).toEqual(rest);
    expect(steerOn('ride', keys.steer())).toEqual(down);
    // A key that steers nothing is not held.
    expect(keys.press('Enter')).toBe(false);
    expect(steerOn('ride', keys.steer())).toEqual(down);
  });
  it('the held keys are cleared when the window loses the keyboard: no key steers until it is pressed again', () => {
    const keys = new KeySteer();
    keys.press('KeyD');
    keys.press('KeyS');
    expect(steerOn('ride', keys.steer())).not.toEqual({ x: 0, y: 0 });
    keys.clear();
    expect(steerOn('ride', keys.steer())).toEqual({ x: 0, y: 0 });
    // The keyup that comes late, for a key no longer held, changes nothing; a new press steers.
    keys.release('KeyD');
    expect(keys.steer()).toEqual({ x: 0, y: 0 });
    keys.press('KeyD');
    expect(steerOn('ride', keys.steer())).toEqual({ x: STEER_GRID, y: 0 });
  });
  it('no steer leaves the app off the ride: the finger on the stick, the keys and the controller alike', () => {
    const reach = settingNumber('touch_stick_zone_pct'); // a reach in px for the test: any positive length
    const stick = new TouchStick(reach);
    stick.begin(0, reach, reach, { x: reach, y: reach });
    stick.move(reach + reach / settingNumber('touch_stick_sensitivity'), reach);
    const leaning = stick.steer();
    expect(leaning).toEqual({ x: STEER_GRID, y: 0 });
    const keys = new KeySteer();
    keys.press('ArrowRight');
    const byPad = new PadReader().read(pad([], [1, 0]), false, false).steer;
    for (const steer of [leaning, keys.steer(), byPad]) {
      expect(steer).toEqual({ x: STEER_GRID, y: 0 });
      for (const off of ['hand', 'page'] as KeyGround[]) expect(steerOn(off, steer)).toEqual({ x: 0, y: 0 });
      expect(steerOn('ride', steer)).toEqual(steer);
    }
    // The finger still down when the ride comes back steers as it leans; lifted, nothing.
    expect(steerOn('ride', stick.steer())).toEqual(leaning);
    stick.end();
    expect(stick.pointer).toBeNull();
    expect(steerOn('ride', stick.steer())).toEqual({ x: 0, y: 0 });
  });
  it('the focus is read without moving it: peek answers what on() would, and stores nothing', () => {
    const core = makeCore();
    toHand(core);
    const focus = new Focus();
    const hand = composed(core).controls;
    const screen = core.screen();
    // Before any picture or press: the first control that takes a press, and still nothing stored.
    const first = hand.find((c) => c.enabled && c.id !== 'pause')!.id;
    expect(focus.peek(screen, hand)).toBe(first);
    expect(focus.peek(screen, hand)).toBe(first);
    // Moved one place, peek and on() agree.
    expect(focus.move(screen, hand, 1)).toBe(true);
    const second = focus.peek(screen, hand);
    expect(second).not.toBe(first);
    expect(focus.on(screen, hand)).toBe(second);
    // Asked of another screen, peek answers that screen's first control and leaves the focus of this one where it stands.
    const other = { id: 'pause', moment: 'pause' };
    const others = [{ id: 'pause', enabled: true }, { id: 'run.pause.resume', enabled: true }, { id: 'run.pause.restart', enabled: true }];
    expect(focus.peek(other, others)).toBe('run.pause.resume');
    expect(focus.peek(screen, hand)).toBe(second);
    expect(focus.on(screen, hand)).toBe(second);
    // A control that no longer takes a press is not answered.
    const gone = hand.map((c) => (c.id === second ? { ...c, enabled: false } : c));
    expect(focus.peek(screen, gone)).toBe(first);
    expect(focus.peek(screen, [])).toBeNull();
  });
  it('a key that steers is no intent in live play, and a held key is not read twice by the page\'s rule', () => {
    expect(keyIntent('KeyS', 'ride')).toBeNull();
    expect(keyIntent('KeyS', 'hand')).toEqual({ kind: 'skip' });
    expect(keyIntent('KeyP', 'ride')).toEqual({ kind: 'pause' });
  });
});
