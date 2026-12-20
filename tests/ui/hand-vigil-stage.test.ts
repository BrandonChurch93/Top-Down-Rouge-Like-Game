import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { ringOn } from '../../src/app/focus-ring';
import { handLantern, type LanternPage } from '../../src/app/hand-lantern';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { LiftChoice } from '../../src/app/lift-choice';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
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
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y &&
  a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const readable = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' &&
  i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0 && (!i.clip || inside(i.rect, i.clip));
function lines(page: Composed, id: string) {
  const card = page.controls.find(c => c.id === id)!;
  return page.items.filter(readable).filter(i => inside(i.rect, card.drawn)).map(i => clean(i.text));
}

function until(core: Core, done: () => boolean) {
  for (let n = 0; n < handLimit() && !done(); n++) core.step();
  expect(done()).toBe(true);
}

function hand(core: Core) {
  const h = core.state()!.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Expected the open hand');
  return h;
}
const keyOf = (core: Core) => [core.screen().id, core.screen().moment, hand(core).handNo].join('/');
type Owner = 'keys' | 'pad' | 'pointer';

function ride() {
  const core = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  core.setTextSize(150);
  toHand(core);
  const rest = () => until(core, () => {
    const { run } = core.state()!;
    return run.overlay?.kind === 'hand' && run.gateTick >= run.overlay.inputFrom &&
      !run.frozen && core.ui().handMoment?.name === 'rest';
  });
  const reroll = () => {
    const before = core.state()!.charges.reroll;
    expect(core.act('run.card.tool_reroll')).toBe('input');
    until(core, () => core.state()!.charges.reroll < before);
    rest();
  };
  rest();
  const offers = () => captureHandFaces(core.state()!);
  const mount = () => offers().findIndex(f => f.mount && f.partner);
  while (mount() < 0 && core.state()!.charges.reroll > 0) reroll();
  const slot = mount();
  expect(slot).toBeGreaterThanOrEqual(0);
  const face = offers()[slot]!;
  const focus = new Focus(), lifts = new LiftChoice(), reader = new PadReader();
  const pad = (button: number | null) => reader.read({ connected: true, axes: [],
    buttons: Array.from({ length: PAD.right + 1 }, (_, place) => ({ pressed: button === place })) },
  false, false, core.bindings());
  const scale = textScales().find(s => s * 100 === core.store.textSizePct())!;
  const start = core.screen(), family = core.layout().family;
  const sibling = (moment: string) => layoutFile(start.id, moment, family, scale);
  const room = roomUnderBanner(start.id, sibling(start.moment!), start.moment, core.banner(), sibling);
  const source = room.file;
  let page: Composed | null = null;
  let previous: LanternPage | null = null;
  function draw(lastDevice: Owner) {
    const screen = core.screen(), layout = core.layout(), state = core.state(), ui = core.ui();
    const file = bound(screen.id, source, state, ui, !core.fixed(), room.sibling, core.view(), core.flashing());
    const options: ComposeOptions = { words, nameOf, overScene: state !== null, deviceScale: core.window().deviceScale,
      scroll: {}, shut: core.shut, cut: part => COMMITTED.parts[part] !== undefined,
      well: (part, rect) => wellOf(COMMITTED, part, rect), iconWidth: (part, h) => iconWidth(COMMITTED, part, h) };
    const carried = compose(structuredClone(file), layout, options);
    const snapshot = () => JSON.stringify([source, file, state, ui, layout, page, focus, core.replay()?.inputs]);
    const before = snapshot();
    const controls = page?.controls ?? [];
    const view = handLantern({ core, focus, lifts, previous, file, source, lastDevice, controls, contact: null });
    expect(snapshot() === before).toBe(true);
    const key = JSON.stringify([screen, false, layout, core.store.textSizePct(), {}, core.saveStands(), view.laid.elements]);
    const seal = core.prepareHand(source, view.laid);
    page = compose(view.laid, layout, options);
    expect(page.controls).toEqual(carried.controls);
    const pieces = (p: Composed) => p.items.flatMap(i => {
      const piece = i.kind === 'text' ? i.icon?.piece : i.piece;
      const art = i.kind === 'text' ? undefined : i.art;
      const well = i.kind === 'text' ? undefined : i.well?.piece;
      if (!piece && !art && !well) return [];
      const part = lay(COMMITTED, piece, i.rect);
      return [{ piece, art, well, kind: part.kind, address: part.kind === 'stand_in' ? null : part.address }];
    });
    expect(pieces(page)).toEqual(pieces(carried));
    const frame = seal?.(page) ?? null;
    const show = view.seal?.(page);
    focus.sees(screen);
    const id = lastDevice === 'pointer' ? null : focus.on(screen, page.controls);
    const on = page.controls.find(c => c.id === id && c.enabled && !c.unseen);
    const ring = ringOn(on, layout.pxPerUnit);
    const visible = () => page !== null && core.layout() === layout && screen.id === core.screen().id &&
      !core.fading() && !core.ui().controllerLost && !core.halted();
    const shown: Composed[] = [];
    const render = (p: Composed) => { shown.push(p); return p; };
    const live = visible();
    if (frame) frame.submit(page, { visible, render });
    else render(page);
    expect(shown).toHaveLength(1);
    expect(shown[0]).toBe(page);
    previous = live && visible() ? show?.(shown[0]!) ?? null : null;
    return { page, carried, key, on, ring };
  }
  function walk(owner: 'keys' | 'pad', at: number) {
    core.setRideDevice(owner === 'keys' ? 'keys' : 'controller');
    for (let n = 0; n < page!.controls.length; n++) {
      const next = owner === 'keys' ? keyIntent('ArrowRight', 'hand', false, core.bindings()) : pad(PAD.right).intents[0];
      if (owner === 'pad') pad(null);
      expect(next?.kind).toBe('focus');
      takeIntent(core, focus, page!.controls, next!);
      const id = focus.peek(core.screen(), page!.controls);
      core.handFocus(page!.controls.find(c => c.id === id) ?? null);
      const shown = draw(owner);
      expect(shown.on?.id).toBe(id);
      if (id === 'card:' + at) return shown;
    }
    throw new Error('No focus stop for the choice');
  }
  draw('pointer');
  return { core, slot, face, focus, lifts, reader, pad, draw, walk, reroll };
}

it('Space keeps its original card while a moving pad cannot open a different benefit before release', () => {
  const { core, slot, face, lifts, focus, walk } = ride();
  const open = hand(core);
  const original = (slot + 1) % open.cards.length;
  const first = walk('keys', original);
  const id = focus.peek(core.screen(), first.page.controls)!;
  expect(id).toBe(first.on!.id);
  expect(keyIntent('Space', 'hand', false, core.bindings())?.kind).toBe('confirm');
  lifts.press('Space', id, keyOf(core));
  const second = walk('pad', slot);
  expect(second.ring).not.toBeNull();
  expect(second.on!.id).not.toBe(id);
  expect(lifts.holds('Space')).toBe(true);
  const said = lines(second.page, second.on!.id);
  const ordinary = lines(second.carried, second.on!.id);
  expect(ordinary).toContain(say(face.mount!.gains));
  const pick = lifts.lift('Space', keyOf(core));
  expect(pick).toBe(id);
  expect(lifts.lift('Space', keyOf(core))).toBeNull();
  const target = second.page.controls.find(c => c.id === pick && c.enabled && !c.unseen)!;
  expect(core.pressed()).toBe(true);
  focus.press(core.screen(), target.id);
  expect(core.act(target.id)).toBe('input');
  until(core, () => core.state()!.run.overlay !== open);
  expect(core.replay()!.inputs.filter(i => i.type === 'pick')).toMatchObject([{ position: original }]);
  expect(said, 'Another card must not open during a waiting Space press').toEqual(ordinary);
});
