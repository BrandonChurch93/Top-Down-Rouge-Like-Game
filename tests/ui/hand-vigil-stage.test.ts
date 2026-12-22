import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { ringOn } from '../../src/app/focus-ring';
import { handLantern, type LanternPage } from '../../src/app/hand-lantern';
import type { HandFrame } from '../../src/app/hand-submit';
import { fixedPlaces, PAD, PAD_SOURCES, PadReader, padSource } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { LiftChoice } from '../../src/app/lift-choice';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import type { Line } from '../../src/ui/card-lines';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, lay, wellOf } from '../../src/ui/kit-register';
import { widths } from '../../src/ui/own-words';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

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
  let cachedKey = '', frame: HandFrame | null = null;
  let show: ((submitted: Composed | null) => LanternPage | null) | undefined;
  function draw(lastDevice: Owner, during?: () => void) {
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
    const different = handLantern({ core, focus, lifts, previous, file, source, lastDevice,
      controls: carried.controls, contact: null });
    expect(different.laid).toBe(file);
    expect(snapshot() === before).toBe(true);
    const key = JSON.stringify([screen, false, layout, core.store.textSizePct(), {}, core.saveStands(), view.laid.elements]);
    const seal = core.prepareHand(source, view.laid);
    // As in refresh, only a cache miss gets new seals; never give an older
    // picture the receipt of this binding, even with a byte-identical key.
    const reused = key === cachedKey && page !== null && (seal ? frame?.current(source, page) : frame === null)
      && (!view.seal || !!show?.(page));
    if (!reused || !page) {
      page = compose(view.laid, layout, options);
      frame = seal?.(page) ?? null;
      show = view.seal?.(page);
      cachedKey = key;
    }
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
    const picture = page;
    const original = show;
    focus.sees(screen);
    const id = lastDevice === 'pointer' ? null : focus.on(screen, page.controls);
    const on = page.controls.find(c => c.id === id && c.enabled && !c.unseen);
    const ring = ringOn(on, layout.pxPerUnit);
    const visible = () => page === picture && core.layout() === layout && screen.id === core.screen().id &&
      !core.fading() && !core.ui().controllerLost && !core.halted();
    const shown: Composed[] = [];
    const render = (p: Composed) => { shown.push(p); during?.(); return p; };
    previous = null;
    const live = visible();
    if (frame) frame.submit(page, { visible, render });
    else render(page);
    expect(shown).toHaveLength(1);
    expect(shown[0]).toBe(page);
    if (live && visible() && original === show) previous = original?.(shown[0]!) ?? null;
    else show = undefined;
    return { page, carried, key, on, ring, reused, original, previous, hasFrame: !!frame };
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
  function lost() {
    reader.forget();
    core.setAttached({ controller: false });
    for (const source of PAD_SOURCES) lifts.drop(source);
    core.setControllerLost(true);
    expect(core.screen().id).toBe('controller_lost');
    lifts.clear();
  }
  function resume() {
    page = composed(core);
    cachedKey = '';
    frame = null;
    focus.sees(core.screen());
    focus.on(core.screen(), page.controls);
    expect(takeIntent(core, focus, page.controls, keyIntent('Enter', 'page')!)).toBe('screen');
    expect(core.ui().controllerLost).toBe(false);
  }
  return { core, slot, face, focus, lifts, pad, draw, walk, reroll, lost, resume, rest };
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

it('A cached reading survives a normal submit but a lost controller needs another page and a new press', () => {
  const { core, slot, face, focus, lifts, pad, walk, draw, lost, resume } = ride();
  core.setAttached({ controller: true });
  const open = hand(core), charges = structuredClone(core.state()!.charges);
  const lessons = [FIRST_CARD, CARD_TOOLS];
  const seen = () => (core.ui().lessonsSeen ?? []).filter(k => lessons.includes(k)).sort();
  const account = () => JSON.stringify([open, core.state()!.build, core.state()!.charges, core.replay()!.inputs, seen()]);
  const before = account();
  const hot = walk('pad', slot);
  const id = hot.on!.id, m = face.mount!;
  expect(hot.on!.name).toBe('card ' + face.card.item);
  expect(hot.ring).not.toBeNull();
  const cached = draw('pad');
  expect(cached.reused).toBe(true);
  expect(cached.page).toBe(hot.page);
  expect(cached.original).toBe(hot.original);
  expect(cached.previous).toBe(hot.previous);
  expect(cached.previous).not.toBeNull();
  expect(cached.original!(cached.carried)).toBeNull();
  expect(cached.original!(null)).toBeNull();
  const read = lines(cached.page, id);
  for (const line of [...face.body, m.stageWord, m.gains, m.benefit, face.partner!]) {
    expect(read.filter(s => s === say(line))).toHaveLength(1);
  }
  const cards = cached.page.controls.filter(c => c.id.startsWith('card:'));
  expect(cards).toHaveLength(3);
  for (const card of cards) {
    const text = lines(cached.page, card.id);
    expect(text.length).toBeGreaterThan(0);
    if (card.id !== id) expect(text).toEqual(lines(cached.carried, card.id));
  }
  const visible = cached.page.items.filter(readable);
  const all = (page: Composed) => page.items.filter(readable).map(i => clean(i.text));
  expect(all(cached.page).sort()).toEqual([...all(cached.carried), say(m.stageWord), say(m.benefit)].sort());
  const cardWords = visible.filter(i => cards.some(c => inside(i.rect, c.drawn)));
  const overlaps = cardWords.flatMap(word => {
    const a = word.rect;
    return cached.page.items.slice(cached.page.items.indexOf(word) + 1).flatMap(i => {
      if (i.alpha <= 0 || (i.kind === 'text' ? !i.icon && (!i.text.trim() || i.color.alpha <= 0) :
        !i.piece && !i.art && !i.glow && !i.wash && !(i.fill?.alpha || i.stroke?.alpha))) return [];
      const r = i.rect, c = i.clip ?? r;
      return Math.max(r.x, a.x, c.x) < Math.min(a.x + a.width, r.x + r.width, c.x + c.width) &&
        Math.max(r.y, a.y, c.y) < Math.min(a.y + a.height, r.y + r.height, c.y + c.height)
        ? [[clean(word.text), i.kind === 'text' ? i.text : i.piece, r]] : [];
    });
  });
  console.info('Vigil', JSON.stringify({ slot, frame: cached.hasFrame, ring: hot.ring,
    overlaps, art: cached.page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.art ? [[i.art, i.rect]] : []),
    cards: cards.map(c => [c.id, c.name, c.drawn, c.hit, lines(cached.carried, c.id), lines(cached.page, c.id)]),
    controls: cached.page.controls.filter(c => !cards.includes(c)).map(c => [c.id, c.hit]),
    text: visible.map(i => [clean(i.text), i.rect, i.sizePx, i.fit ?? 1, i.icon?.piece]),
    lessons: lessons.map(k => [words(k), visible.some(i => clean(i.text) === clean(words(k)))]) }));
  const button = fixedPlaces(core.bindings().prompts).confirm;
  function press(page: Composed) {
    const down = pad(button);
    const at = down.intents.findIndex(i => i.kind === 'confirm');
    expect(down.by[at]).toBe(button);
    const source = padSource(down.by[at]!);
    const target = focus.peek(core.screen(), page.controls);
    expect(target).toBe(id);
    lifts.press(source, target!, keyOf(core));
    return source;
  }
  const source = press(cached.page);
  const gone = draw('pad', lost);
  expect(gone.previous).toBeNull();
  expect(gone.original!(gone.page)).toBeNull();
  expect(gone.page.items).toEqual(gone.carried.items);
  expect(lifts.holds(source)).toBe(false);
  resume();
  const back = draw('keys');
  expect(back.page.items).toEqual(back.carried.items);
  expect(back.on?.id).toBe(id);
  core.setAttached({ controller: true });
  expect(pad(button).intents).toEqual([]);
  core.setRideDevice('controller');
  const release = pad(null).lifted;
  expect(release).toEqual([button]);
  expect(lifts.lift(padSource(release[0]!), keyOf(core))).toBeNull();
  core.handFocus(back.on!);
  const again = draw('pad');
  expect(again.key).toBe(hot.key);
  expect(lines(again.page, id)).toEqual(read);
  expect(account()).toBe(before);
  expect(press(again.page)).toBe(source);
  const down = draw('pad');
  expect(down.page.controls).toEqual(hot.page.controls);
  expect(down.page.items).toEqual(down.carried.items);
  const up = pad(null).lifted;
  expect(up).toEqual([button]);
  const pick = lifts.lift(padSource(up[0]!), keyOf(core));
  expect(pick).toBe(id);
  expect(lifts.lift(source, keyOf(core))).toBeNull();
  const target = down.page.controls.find(c => c.id === pick && c.enabled && !c.unseen)!;
  expect(core.pressed()).toBe(true);
  focus.press(core.screen(), target.id);
  expect(core.act(target.id)).toBe('input');
  until(core, () => core.state()!.run.overlay !== open);
  expect(core.replay()!.inputs.filter(i => i.type === 'pick')).toMatchObject([{ position: slot }]);
  expect(core.state()!.build.mutation[m.element]).toBe(m.stage);
  expect(core.state()!.build.weapons.some(w => w.item === face.card.item)).toBe(true);
  expect(core.state()!.charges).toEqual(charges);
  expect(seen()).toEqual(lessons.filter(k => visible.some(i => clean(i.text) === clean(words(k)))).sort());
});

it('Same size reflow and a real reroll invalidate a cached reading despite matching targets', () => {
  const { core, slot, walk, draw, rest, reroll } = ride();
  const old = walk('keys', slot);
  const prior = core.layout();
  core.setWindow(windowOf('wide'));
  until(core, () => core.layout() !== prior && !core.state()!.run.frozen);
  rest();
  expect(old.original!(old.page)).toBeNull();
  const fresh = draw('keys');
  expect(fresh.page.items).toEqual(fresh.carried.items);
  core.handFocus(fresh.on!);
  const ready = draw('keys');
  expect(ready.on!.hit).toEqual(old.on!.hit);
  expect(lines(ready.page, ready.on!.id)).toEqual(lines(old.page, old.on!.id));
  const { handNo, op } = hand(core);
  const count = core.state()!.charges.reroll;
  reroll();
  expect(hand(core).handNo).toBe(handNo);
  expect(hand(core).op).not.toBe(op);
  expect(core.state()!.charges.reroll).toBe(count - 1);
  expect(ready.original!(ready.page)).toBeNull();
  const next = draw('keys');
  expect(next.page.items).toEqual(next.carried.items);
  expect(next.on!.hit).toEqual(ready.on!.hit);
  expect(core.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(0);
});
