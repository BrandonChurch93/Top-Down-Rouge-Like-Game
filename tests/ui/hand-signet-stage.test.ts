// 037:5, GAME-PLAN-settings:303–309. A single earned deal, not a detached
// legend. Model the page's inputs and held forms; no browser or GPU submit.
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, SETTINGS, type Core } from '../../src/app/core';
import { restData } from '../../src/app/hand-moment/data';
import { handQuay } from '../../src/app/hand-quay';
import { ownButtons, PAD, PadReader, padPlace } from '../../src/app/inputs/gamepad';
import { Focus, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { capCode, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import { TapWatch } from '../../src/app/inputs/tap';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CONTROL, slotControl, type Keys, type RemapView } from '../../src/ui/binders/remap_keys';
import { bound } from '../../src/ui/bound';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, layoutFile, SEED, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });

const tools = ['reroll', 'hold', 'banish', 'skip'] as const;
const id = (row: string) => 'run.card.tool_' + row;
const labels = (keys: Keys) => tools.map(row => keys[row]!.find(k => k !== null)!);
const middle = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
type Point = ReturnType<typeof middle>;
const inside = (r: Rect, p: Point) => p.x >= r.x && p.x < r.x + r.width && p.y >= r.y && p.y < r.y + r.height;
const hit = (page: Composed, p: Point) =>
  [...page.controls].reverse().find(c => !c.unseen && inside(c.hit, p)) ?? null;

function open(size: number) {
  const core = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  const pad = new PadReader();
  function read(down: number[], ride = false, listen = false) {
    return pad.read({ connected: true, axes: [], buttons: Array.from(
      { length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })),
    }, ride, tabbed(core.screen().id), core.bindings(), listen);
  }
  core.setTextSize(size);
  core.setAttached({ keyboard: true, controller: true });
  const remap = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === 'remap_keys')![0];
  for (const action of [SETTINGS, 'menu.settings.group_controls', remap]) expect(core.act(action)).toBe('screen');
  const view = () => core.view() as RemapView;
  function listen(device: RemapView['device']) {
    if (view().device !== device) expect(core.act(CONTROL.tab[device])).toBe('screen');
    expect(view().device).toBe(device);
    expect(core.act(slotControl('reroll', 0))).toBe('screen');
    expect(view().listening).toEqual({ action: 'reroll', slot: 0 });
  }
  const menu = new Focus();
  listen('keyboard');
  const code = size === 150 ? 'PageDown' : 'KeyK';
  const heard = keyIntent(code, 'listen', false, core.bindings())!;
  expect(heard.kind).toBe('heard');
  expect(takeIntent(core, menu, composed(core).controls, heard)).toBe('screen');
  const keyboard = labels(core.bindings().keyboard!);
  expect(capCode(keyboard[0]!)).toBe(code);
  expect(keyboard.slice(1)).toEqual(labels(ownKeys()).slice(1));

  // A same-screen conflict swaps the two slots. Neither fixed face nor the
  // D-pad is a slot. Use the resolved family, not an invented button name.
  listen('controller');
  const family = core.bindings().prompts, defaults = ownButtons(family);
  const place = padPlace(defaults.banish![0]!, family)!;
  const capture = read([place], false, true);
  expect(capture.intents.map(i => i.kind)).toEqual(['heard']);
  expect(takeIntent(core, menu, composed(core).controls, capture.intents[0]!)).toBe('screen');
  expect(read([]).lifted).toEqual([place]);
  const controller = labels(core.bindings().controller!);
  expect(controller).toEqual(['banish', 'hold', 'reroll', 'skip'].map(k => defaults[k]![0]));
  expect(labels(core.bindings().keyboard!)).toEqual(keyboard);
  for (const screen of ['settings', 'title']) {
    const back = keyIntent('Escape', 'page', false, core.bindings())!;
    expect(takeIntent(core, menu, composed(core).controls, back)).toBe('screen');
    expect(core.screen().id).toBe(screen);
  }
  expect(core.act('menu.title.ride')).toBe('screen');
  // A tool button already down on the ride must not fire on the new hand.
  expect(read([place], true).intents).toEqual([]);
  core.setRideDevice('controller');
  for (let n = 0; n < handLimit(); n++) {
    const run = core.state()!.run;
    if (core.screen().id === HAND_STANDARD.id && run.overlay?.kind === 'hand'
      && run.gateTick >= run.overlay.inputFrom && core.ui().handMoment?.name === 'rest') break;
    core.step();
  }
  expect(core.layout().family).toBe('computer');
  expect(core.store.textSizePct()).toBe(size);
  expect(core.ui().handMoment?.name).toBe('rest');
  const hand = core.state()!.run.overlay;
  expect(hand?.kind === 'hand' && hand.cards.length).toBe(3);
  expect(hand?.kind === 'hand' && core.state()!.run.gateTick >= hand.inputFrom).toBe(true);
  expect(keyIntent(code, 'hand', false, core.bindings(), true)).toBeNull();
  expect(read([place]).intents).toEqual([]);
  expect(read([]).lifted).toEqual([place]);
  return { core, read, place, keyboard, controller };
}

// game.ts: fresh carried binding each frame, including the Text 100 help
// bay. A register check is not evidence that a texture reached the GPU.
function picture(core: Core, contact: Parameters<typeof handQuay>[0]['contact'] = null) {
  const screen = core.screen(), layout = core.layout(), state = core.state()!, ui = core.ui();
  const pct = core.store.textSizePct(), held = new Map<string, LayoutFile>();
  const sibling = (name: string) => {
    if (!held.has(name)) held.set(name, layoutFile(screen.id, name, layout.family, pct / 100));
    return held.get(name)!;
  };
  const room = roomUnderBanner(screen.id, sibling(screen.moment!), screen.moment, core.banner(), sibling);
  sibling(HAND_STANDARD.moment);
  const view = core.view(), flashing = core.flashing();
  const snapshot = () => JSON.stringify([room.file, ui, state.run.overlay, state.charges, core.bindings()]);
  const before = snapshot();
  const carried = bound(screen.id, room.file, state, ui, !core.fixed(), room.sibling, view, flashing);
  const options: ComposeOptions = { overScene: true, words, nameOf, scroll: {}, shut: core.shut,
    deviceScale: core.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const demand = ui.handDetail ?? ui.handFocus;
  const laid = pct === 100 && demand && 'tool' in demand
    ? handQuay({ core, screen, layout, room, carried, state, ui, view, flashing, held: true, contact, options })
    : carried;
  const key = JSON.stringify([screen, false, layout, pct, options.scroll, core.saveStands(),
    laid === room.file ? 0 : laid.elements]);
  const seal = core.prepareHand(room.file, laid);
  const page = compose(laid, layout, options);
  const caps = page.items.filter(i => i.alpha > 0 && i.kind !== 'text' && i.piece
    && KEY_CAPS.some(prefix => i.piece!.part.startsWith(prefix)));
  const onTools = tools.map(row => {
    const control = page.controls.find(c => c.id === id(row) && !c.unseen)!;
    const icon = page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0
      && i.piece?.part.startsWith('icon.tool.') && inside(control.drawn, middle(i.rect)) ? [i.piece.part] : []);
    expect(icon.map(part => part.replace(/\.light$/, ''))).toEqual(['icon.tool.' + row]);
    expect(COMMITTED.parts[icon[0]!]).toBeDefined();
    const pieces = caps.filter(i => inside(control.drawn, middle(i.rect)));
    for (const piece of pieces) {
      if (piece.kind !== 'text') expect(COMMITTED.parts[piece.piece!.part]).toBeDefined();
      expect(hit(page, middle(piece.rect))?.id).toBe(control.id);
    }
    const printed = pieces.flatMap(p => page.items.flatMap(i => i.kind === 'text'
      && i.alpha * i.color.alpha > 0 && inside(p.rect, middle(i.rect)) ? [i.text] : []));
    return { row, icon, hit: control.hit, caps: pieces.map(p => p.rect), printed };
  });
  expect(snapshot()).toBe(before);
  expect(key.length).toBeGreaterThan(0);
  const frame = seal?.(page);
  if (frame) expect(frame.current(room.file, page)).toBe(true);
  return { page, onTools };
}

function check(size: number, by: 'keyboard' | 'controller' | 'finger') {
  const { core, read, place, keyboard, controller } = open(size);
  const focus = new Focus();
  focus.sees(core.screen());
  const state = core.state()!;
  const before = structuredClone([state.run.overlay, state.charges, state.xp, state.build]);
  const page = picture(core).page;
  function move(device: 'keys' | 'controller', row: string, current: Composed) {
    const at = () => focus.peek(core.screen(), current.controls);
    for (let i = 0; i < current.controls.length && at() !== id(row); i++) {
      expect(core.pressed()).toBe(true);
      core.setRideDevice(device);
      const intent = device === 'keys' ? keyIntent('ArrowDown', 'hand', false, core.bindings())!
        : read([PAD.down]).intents[0]!;
      expect(intent.kind).toBe('focus');
      takeIntent(core, focus, current.controls, intent);
      if (device === 'controller') expect(read([]).lifted).toEqual([PAD.down]);
      core.handFocus(current.controls.find(c => c.id === at()) ?? null);
    }
    expect(at()).toBe(id(row));
    expect(core.ui().handFocus).toEqual({ tool: 'tool ' + row });
    return picture(core);
  }
  const keys = move('keys', 'reroll', page);
  const pad = move('controller', 'hold', keys.page);
  const taps = new TapWatch();
  function land(previous: Composed) {
    const control = previous.controls.find(c => c.id === id('reroll'))!;
    const p = middle(control.hit);
    expect(hit(previous, p)).toBe(control);
    expect(core.pressed(p)).toBe(true);
    // A finger has no ring. On a computer it does not change window family
    // or force the ride's touch setting (onPointerDown and tellHandFocus).
    if (core.window().touch) core.setRideDevice('touch');
    expect(core.handRest(control)).toBe(true);
    const rest = { pointer: 1, id: control.id, enabled: control.enabled };
    taps.begin({ ...p, pointer: rest.pointer, id: rest.id, screen: core.screen().id + '/' + core.screen().moment,
      along: (p.x - control.drawn.x) / control.drawn.width });
    core.handFocus(null);
    const contact = { previous, rest, tap: taps.waiting(rest.pointer) };
    const lift = (now: Composed, seconds: number) =>
      releaseHand(core, taps, rest, rest.pointer, true, seconds, q => hit(now, q), p);
    return { contact, lift };
  }
  const long = land(pad.page);
  core.handRested(restData().longPressS);
  const finger = picture(core, long.contact);
  expect(long.lift(finger.page, restData().longPressS)).toBeNull();
  expect([state.run.overlay, state.charges, state.xp, state.build]).toEqual(before);
  const fresh = picture(core).page;
  const charges = { ...state.charges };
  if (by === 'finger') {
    const press = land(fresh);
    const tap = press.lift(picture(core, press.contact).page, 0)!;
    expect(tap.id).toBe(id('reroll'));
    expect(core.act(tap.id, tap.along)).toBe('input');
    expect(taps.waits(tap.pointer)).toBe(false);
  } else {
    core.setRideDevice(by === 'keyboard' ? 'keys' : 'controller');
    const intent = by === 'keyboard' ? keyIntent(capCode(keyboard[0]!)!, 'hand', false, core.bindings())!
      : read([place]).intents[0]!;
    expect(intent.kind).toBe('reroll');
    expect(takeIntent(core, focus, fresh.controls, intent)).toBe('input');
    if (by === 'controller') expect(read([place]).intents).toEqual([]);
  }
  core.step();
  expect(core.state()!.charges).toEqual({ ...charges, reroll: charges.reroll - 1 });
  if (by === 'controller') {
    expect(read([place]).intents).toEqual([]);
    expect(read([]).lifted).toEqual([place]);
  }
  // Compare after the whole interaction so a faulty controller legend
  // cannot hide a stale touch legend or a second spend.
  const shown = (shot: ReturnType<typeof picture>) =>
    shot.onTools.map(t => [t.row, t.caps.length, t.printed]);
  const wanted = (caps: string[]) => tools.map((row, i) => [row, caps.length ? 1 : 0, caps.slice(i, i + 1)]);
  const measured = [keys, pad, finger].map(s => s.onTools);
  expect({ keys: shown(keys), pad: shown(pad), finger: shown(finger) },
    'Carried tool legends at Text ' + size + ' (hit and cap bounds in px) '
      + JSON.stringify({ keyboard, controller, measured }))
    .toEqual({ keys: wanted(keyboard), pad: wanted(controller), finger: wanted([]) });
}

it('Text 100 follows the last input on the earned hand and the new key rerolls once', () => {
  check(100, 'keyboard');
});

it('Text 125 follows the last input on the earned hand and the swapped pad button rerolls once', () => {
  check(125, 'controller');
});

it('Text 150 retires the wide key on pad and touch and only a fresh tap rerolls', () => {
  check(150, 'finger');
});
