import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { ringOn } from '../../src/app/focus-ring';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { LiftChoice } from '../../src/app/lift-choice';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handCards } from '../../src/ui/binders/hand-parts';
import { bound } from '../../src/ui/bound';
import type { Line } from '../../src/ui/card-lines';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, lay, wellOf } from '../../src/ui/kit-register';
import { widths } from '../../src/ui/own-words';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const say = (line: Line) => clean(words(line.key, line.vars));
const within = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y &&
  a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const readable = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' &&
  i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0 && (!i.clip || within(i.rect, i.clip));

function until(core: Core, done: () => boolean) {
  for (let i = 0; i < handLimit() && !done(); i++) core.step();
  expect(done()).toBe(true);
}

function rest(core: Core) {
  until(core, () => {
    const { run } = core.state()!;
    return run.overlay?.kind === 'hand' && run.gateTick >= run.overlay.inputFrom &&
      core.ui().handMoment?.name === 'rest' && !run.frozen;
  });
}

function deal() {
  const core = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  core.setTextSize(150);
  toHand(core);
  rest(core);
  const offers = () => captureHandFaces(core.state()!);
  const choice = () => offers().findIndex(f => f.mount && f.partner);
  while (choice() < 0 && core.state()!.charges.reroll > 0) {
    const before = core.state()!.charges.reroll;
    expect(core.act('run.card.tool_reroll')).toBe('input');
    until(core, () => core.state()!.charges.reroll < before);
    rest(core);
  }
  const slot = choice();
  expect(slot).toBeGreaterThanOrEqual(0);
  return { core, slot, face: offers()[slot]! };
}

function held(core: Core) {
  const screen = core.screen(), shape = core.layout().family;
  const scale = textScales().find(s => s * 100 === core.store.textSizePct())!;
  const sibling = (moment: string) => layoutFile(screen.id, moment, shape, scale);
  return roomUnderBanner(screen.id, sibling(screen.moment!), screen.moment, core.banner(), sibling);
}

function table(core: Core) {
  return { core, room: held(core), focus: new Focus(), pad: new PadReader(), lifts: new LiftChoice(),
    page: null as Composed | null };
}
type Table = ReturnType<typeof table>;
type Owner = 'keys' | 'pad' | 'pointer';

// Compare the actual register decisions and demands, not simulated texture readiness.
function demands(page: Composed) {
  return page.items.flatMap(item => {
    const piece = item.kind === 'text' ? item.icon?.piece : item.piece;
    const art = item.kind === 'text' ? undefined : item.art;
    const well = item.kind === 'text' ? undefined : item.well?.piece;
    if (!piece && !art && !well) return [];
    const part = lay(COMMITTED, piece, item.rect);
    return [{ piece, art, well, kind: part.kind, address: part.kind === 'stand_in' ? null : part.address }];
  });
}

function picture(t: Table, owner: Owner) {
  const { core, room, focus } = t;
  const screen = core.screen(), layout = core.layout(), source = room.file;
  const state = core.state(), ui = core.ui();
  const pristine = JSON.stringify(source);
  const file = bound(screen.id, source, state, ui, !core.fixed(), room.sibling, core.view(), core.flashing());
  const options: ComposeOptions = { overScene: state !== null, words, nameOf,
    deviceScale: core.window().deviceScale, scroll: {}, shut: core.shut,
    cut: part => COMMITTED.parts[part] !== undefined, well: (part, rect) => wellOf(COMMITTED, part, rect),
    iconWidth: (part, height) => iconWidth(COMMITTED, part, height) };
  const original = compose(structuredClone(file), layout, options);
  const check = () => JSON.stringify([state, ui, layout, source, file, t.page, focus, core.replay()?.inputs]);
  const before = check();
  const laid = file;
  expect(check() === before).toBe(true);
  const key = JSON.stringify([screen, false, layout, core.store.textSizePct(), {}, core.saveStands(), laid.elements]);
  const seal = core.prepareHand(source, laid);
  const page = compose(laid, layout, options);
  expect(page.controls).toEqual(original.controls);
  expect(demands(page)).toEqual(demands(original));
  const frame = seal?.(page);
  const shown: Composed[] = [];
  const render = (p: Composed) => { shown.push(p); return p; };
  if (frame) frame.submit(page, { render, visible: () => true });
  else render(page);
  expect(shown).toHaveLength(1);
  expect(shown[0]).toBe(page);
  t.page = page;
  expect(JSON.stringify(source) === pristine).toBe(true);
  focus.sees(screen);
  const id = owner === 'pointer' ? null : focus.on(screen, page.controls);
  const on = page.controls.find(c => c.id === id && c.enabled);
  return { on, ring: ringOn(on, layout.pxPerUnit), page, laid, file, key, original, frame };
}

function tell(t: Table) {
  const controls = t.page!.controls;
  const id = t.focus.peek(t.core.screen(), controls);
  t.core.handFocus(controls.find(c => c.id === id) ?? null);
  return id;
}

function pad(t: Table, button: number | null) {
  return t.pad.read({ connected: true, axes: [], buttons: Array.from({ length: PAD.right + 1 },
    (_, place) => ({ pressed: button === place })) }, false, false, t.core.bindings());
}

function move(t: Table, owner: 'keys' | 'pad') {
  const { core, focus } = t;
  core.setRideDevice(owner === 'keys' ? 'keys' : 'controller');
  const intent = owner === 'keys' ? keyIntent('ArrowRight', 'hand', false, core.bindings()) : pad(t, PAD.right).intents[0];
  if (owner === 'pad') pad(t, null);
  expect(intent?.kind).toBe('focus');
  takeIntent(core, focus, t.page!.controls, intent!);
}

// Rebind and present each stop, including controls between the cards.
function walk(t: Table, owner: 'keys' | 'pad', slot: number) {
  for (let i = 0; i < t.page!.controls.length; i++) {
    move(t, owner);
    const id = tell(t);
    const next = picture(t, owner);
    expect(next.on?.id).toBe(id);
    if (id === 'card:' + slot) return next;
  }
  throw new Error('Choice not reachable through the live controls');
}

function account(core: Core) {
  const state = core.state()!;
  return JSON.stringify([state.run.overlay, state.build, state.xp, state.charges, core.replay()!.inputs, core.ui().lessonsSeen]);
}

it('Moving the keyboard and controller ring reveals the effect and mount benefit before a choice', () => {
  const { core, slot, face } = deal();
  const t = table(core);
  const before = account(core);
  picture(t, 'pointer');
  const missing = [];
  for (const owner of ['keys', 'pad'] as const) {
    const { on, ring, page, laid, file } = walk(t, owner, slot);
    expect(core.ui().handFocus).toEqual({ card: slot });
    expect(on!.name).toBe('card ' + face.card.item);
    expect(ring).not.toBeNull();
    const cards = handCards(laid.elements), carried = handCards(file.elements);
    expect(cards).toHaveLength(3);
    expect(cards[slot]!.box).toEqual(carried[slot]!.box);
    expect(laid.elements.filter(e => e !== cards[slot])).toEqual(file.elements.filter(e => e !== carried[slot]));
    const visible = page.items.filter(readable).filter(i => within(i.rect, on!.drawn)).map(i => clean(i.text));
    const mount = face.mount!;
    const due = [...face.body, mount.stageWord, mount.gains, mount.benefit, face.partner!].map(say);
    const absent = due.filter(line => visible.filter(s => s === line).length !== 1);
    if (absent.length) missing.push({ owner, absent, visible, drawn: on!.drawn, hit: on!.hit, ring });
    expect(account(core) === before).toBe(true);
  }
  expect(missing, 'Words absent inside the focused card before confirmation').toEqual([]);
});
