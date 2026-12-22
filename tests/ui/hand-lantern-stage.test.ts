import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { ringOn } from '../../src/app/focus-ring';
import { handLantern, type LanternPage } from '../../src/app/hand-lantern';
import { restData } from '../../src/app/hand-moment/data';
import { fixedPlaces, PAD, PadReader, padSource } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { TapWatch } from '../../src/app/inputs/tap';
import { LiftChoice } from '../../src/app/lift-choice';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import type { Line } from '../../src/ui/card-lines';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, frameIn, lay, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { saidBy, widths, wordWidth } from '../../src/ui/own-words';
import { textScales, unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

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
    previous: null as LanternPage | null, contact: null as { id: string; pointer: number; enabled: boolean } | null,
    page: null as Composed | null };
}
type Table = ReturnType<typeof table>;
type Owner = 'keys' | 'pad' | 'pointer';

function live(t: Table, lastDevice: Owner) {
  const { core, room, focus, previous, lifts, contact } = t;
  return { core, source: room.file, focus, lastDevice, previous, lifts, contact, controls: t.page?.controls ?? [] };
}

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
  const selection = handLantern({ ...live(t, owner), file });
  const { laid } = selection;
  expect(check() === before).toBe(true);
  const key = JSON.stringify([screen, false, layout, core.store.textSizePct(), {}, core.saveStands(), laid.elements]);
  const seal = core.prepareHand(source, laid);
  const page = compose(laid, layout, options);
  expect(page.controls).toEqual(original.controls);
  expect(demands(page)).toEqual(demands(original));
  const frame = seal?.(page);
  const presented = selection.seal?.(page);
  const shown: Composed[] = [];
  const render = (p: Composed) => { shown.push(p); return p; };
  if (frame) frame.submit(page, { render, visible: () => true });
  else render(page);
  expect(shown).toHaveLength(1);
  expect(shown[0]).toBe(page);
  t.previous = presented?.(shown[0]!) ?? null;
  t.page = page;
  expect(JSON.stringify(source) === pristine).toBe(true);
  focus.sees(screen);
  const id = owner === 'pointer' ? null : focus.on(screen, page.controls);
  const on = page.controls.find(c => c.id === id && c.enabled);
  return { on, ring: ringOn(on, layout.pxPerUnit), page, laid, file, key, original, frame, presented };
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

function lit(owner: 'keys' | 'pad') {
  const d = deal(), t = table(d.core);
  picture(t, 'pointer');
  const hot = walk(t, owner, d.slot);
  expect(hot.laid).not.toBe(hot.file);
  expect(t.previous).not.toBeNull();
  return { ...d, t, hot };
}

function fresh(t: Table) {
  const { core, room } = t;
  return bound(core.screen().id, room.file, core.state(), core.ui(), !core.fixed(), room.sibling, core.view(), core.flashing());
}

function ordinary(p: ReturnType<typeof picture>) {
  expect(p.laid).toBe(p.file);
  expect(p.page.items).toEqual(p.original.items);
}

function hand(core: Core) {
  const h = core.state()!.run.overlay;
  if (h?.kind !== 'hand') throw new Error('No open hand');
  return h;
}

function screenKey(core: Core) {
  const s = core.screen();
  return s.id + '/' + s.moment;
}

const handKey = (core: Core) => screenKey(core) + '/' + hand(core).handNo;
const centre = (b: Rect) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
type Point = ReturnType<typeof centre>;

function under(t: Table, at: Point | null) {
  if (!at) return null;
  return [...t.page!.controls].reverse().find(({ hit: b, unseen }) => !unseen &&
    at.x >= b.x && at.x < b.x + b.width && at.y >= b.y && at.y < b.y + b.height) ?? null;
}

function granted(core: Core, slot: number, face: ReturnType<typeof deal>['face'], page: Composed) {
  const open = hand(core), charges = structuredClone(core.state()!.charges);
  const lessons = [FIRST_CARD, CARD_TOOLS];
  const seen = () => (core.ui().lessonsSeen ?? []).filter(k => lessons.includes(k)).sort();
  expect(seen()).toEqual([]);
  until(core, () => core.state()!.run.overlay !== open);
  const mount = face.mount!;
  expect(core.state()!.build.mutation[mount.element]).toBe(mount.stage);
  expect(core.state()!.build.weapons.some(w => w.item === face.card.item)).toBe(true);
  expect(core.state()!.charges).toEqual(charges);
  const picked = core.replay()!.inputs.filter(i => i.type === 'pick');
  expect(picked).toHaveLength(1);
  expect(picked[0]).toMatchObject({ position: slot });
  expect(seen()).toEqual(lessons.filter(k => page.items.filter(readable).some(i => clean(i.text) === clean(words(k)))).sort());
}

it('Expanded words fit the actual frame without later ink covering them or losing other choices', () => {
  const { core, face, hot, slot } = lit('keys');
  const { laid, file, on, page, original } = hot;
  const row = handCards(laid.elements)[slot]!;
  const gap = inputs.rule.rows_clear_pt * unitsPerPt(laid.shape);
  const guard = (frameIn(COMMITTED, row.part!, row.slice_pt)!.band + gap) * core.layout().pxPerUnit;
  const b = on!.drawn;
  const room = { x: b.x + guard, y: b.y + guard, width: b.width - guard * 2, height: b.height - guard * 2 };
  const m = face.mount!;
  const allWords = (p: Composed) => p.items.filter(readable).map(i => clean(i.text));
  expect(allWords(page).sort()).toEqual([...allWords(original), say(m.stageWord), say(m.benefit)].sort());
  const lines = [...face.body, m.stageWord, m.gains, m.benefit, face.partner!];
  let bottom = room.y;
  for (const line of lines) {
    const word = page.items.filter(readable).find(i => within(i.rect, b) && clean(i.text) === say(line))!;
    const el = row.children!.find(k => !k.hidden && k.text_key === line.key && clean(saidBy(k)) === say(line))!;
    expect(within(word.rect, room)).toBe(true);
    expect(word.rect.y).toBeGreaterThanOrEqual(bottom);
    bottom = word.rect.y + word.rect.height;
    expect(word.fit ?? 1).toBe(1);
    expect(word.told).toHaveLength(el.lines!);
    expect(word.lines * word.lineHeight * word.sizePx).toBeLessThanOrEqual(word.rect.height + 1e-6);
    const icon = word.icon;
    const used = icon ? iconWidth(COMMITTED, icon.piece, icon.h) + icon.gap : 0;
    for (const s of word.told!) {
      expect((wordWidth(el, laid, s) ?? Infinity) * core.layout().pxPerUnit + used).toBeLessThanOrEqual(word.rect.width + 1e-6);
    }
    const a = word.rect;
    const covers = page.items.slice(page.items.indexOf(word) + 1).filter(i => {
      if (i.alpha <= 0 || (i.kind === 'text' ? !i.icon && (!i.text.trim() || i.color.alpha <= 0) :
        !i.piece && !i.art && !i.glow && !i.wash && !(i.fill?.alpha || i.stroke?.alpha))) return false;
      const r = i.rect, c = i.clip ?? r;
      return Math.max(r.x, a.x, c.x) < Math.min(a.x + a.width, r.x + r.width, c.x + c.width) &&
        Math.max(r.y, a.y, c.y) < Math.min(a.y + a.height, r.y + r.height, c.y + c.height);
    });
    expect(covers, say(line)).toEqual([]);
    if (line === m.gains) expect(icon).toBeDefined();
  }
  const fallback = structuredClone(file);
  expect(laid.elements.every(e => !file.elements.includes(e))).toBe(true);
  row.children!.pop();
  expect(file).toEqual(fallback);
});

it('Walking away restores the old choice and mouse rest differs from a pointer owner or exit', () => {
  const { core, slot, hot, t } = lit('keys');
  const before = account(core);
  const other = t.page!.controls.find(c => c.id === 'card:' + ((slot + 1) % 3))!;
  core.restOn(other.id, 'mouse');
  expect(tell(t)).toBe(hot.on!.id);
  expect(picture(t, 'keys').key).toBe(hot.key);
  move(t, 'pad');
  // The ring has left, but tellHandFocus has not run yet.
  const file = fresh(t);
  expect(t.focus.peek(core.screen(), t.page!.controls)).not.toBe(hot.on!.id);
  expect(core.ui().handFocus).toEqual({ card: slot });
  expect(handLantern({ ...live(t, 'pad'), file }).laid).toBe(file);
  tell(t);
  const moved = picture(t, 'pad');
  expect(handCards(moved.laid.elements)[slot]).toEqual(handCards(moved.file.elements)[slot]);
  expect(moved.ring).not.toEqual(hot.ring);
  const returned = walk(t, 'keys', slot);
  expect(returned.key).toBe(hot.key);
  const hovered = under(t, centre(returned.on!.hit));
  expect(hovered).toBe(returned.on);
  core.handFocus(hovered);
  expect(core.ui().handFocus).toEqual({ card: slot });
  const mouse = picture(t, 'pointer');
  ordinary(mouse);
  expect(mouse.ring).toBeNull();
  core.handFocus(under(t, null));
  ordinary(picture(t, 'pointer'));
  expect(core.ui().handFocus).toBeNull();
  expect(account(core)).toBe(before);
});

it('A held key cannot promote a card under the moving pad and only its original lift can choose', () => {
  const { core, slot, face, hot, t } = lit('keys');
  const key = 'Enter', before = account(core);
  expect(keyIntent(key, 'hand', false, core.bindings())?.kind).toBe('confirm');
  t.lifts.press(key, hot.on!.id, handKey(core));
  const down = picture(t, 'keys');
  ordinary(down);
  expect(down.ring).toEqual(hot.ring);
  expect(down.page.controls).toEqual(hot.page.controls);
  expect(t.lifts.holds(key)).toBe(true);
  move(t, 'pad');
  expect(tell(t)).not.toBe(hot.on!.id);
  ordinary(picture(t, 'pad'));
  expect(account(core)).toBe(before);
  const pick = t.lifts.lift(key, handKey(core))!;
  expect(pick).toBe(hot.on!.id);
  expect(t.lifts.lift(key, handKey(core))).toBeNull();
  const target = t.page!.controls.find(c => c.id === pick && c.enabled && !c.unseen)!;
  expect(core.pressed()).toBe(true);
  core.handFocus(target);
  expect(core.ui().handFocus).toEqual({ card: slot });
  t.focus.press(core.screen(), target.id);
  expect(core.act(target.id)).toBe('input');
  granted(core, slot, face, hot.page);
});

it('Touch inspection survives mixed input and cancellation or sliding off leaves a fresh tap available', () => {
  const { core, t, hot, slot, face } = lit('pad');
  const before = account(core), taps = new TapWatch(), pointer = 1;
  const start = centre(hot.on!.hit);
  function down() {
    const target = under(t, start)!;
    expect(target.id).toBe(hot.on!.id);
    core.handFocus(null);
    expect(core.handRest(target)).toBe(true);
    taps.begin({ pointer, id: target.id, screen: screenKey(core), ...start, along: undefined });
    t.contact = { pointer, id: target.id, enabled: target.enabled };
  }
  function up(end: Point | null) {
    const held = t.contact;
    t.contact = null;
    return releaseHand(core, taps, held, pointer, !!end, undefined, p => under(t, p), end);
  }
  down();
  const pressed = walk(t, 'keys', slot);
  ordinary(pressed);
  expect(pressed.ring).toEqual(hot.ring);
  expect(up(null)).toBeNull();
  down();
  expect(up(centre(t.page!.controls.find(c => c.id === 'card:' + ((slot + 1) % 3))!.hit))).toBeNull();
  down();
  core.handRested(restData().longPressS);
  expect(core.ui().handDetail).toEqual({ card: slot });
  const read = picture(t, 'pointer');
  ordinary(read);
  expect(read.page.controls.find(c => c.id === hot.on!.id)?.hit).toEqual(hot.on!.hit);
  expect(core.ui().handDetail).toEqual({ card: slot });
  expect(up(start)).toBeNull();
  expect(core.ui().handDetail).toBeNull();
  ordinary(picture(t, 'pointer'));
  expect(account(core)).toBe(before);
  down();
  const tap = up(start)!;
  expect(tap.id).toBe(hot.on!.id);
  t.focus.press(core.screen(), tap.id);
  expect(core.act(tap.id, tap.along)).toBe('input');
  granted(core, slot, face, hot.page);
});

it('The lost controller drops a waiting button and the restored ring needs a fresh hand page', () => {
  const { t, hot, core, slot } = lit('pad');
  const before = account(core);
  const button = fixedPlaces(core.bindings().prompts).confirm;
  const read = pad(t, button);
  const at = read.intents.findIndex(i => i.kind === 'confirm');
  expect(read.by[at]).toBe(button);
  const source = padSource(read.by[at]!);
  t.lifts.press(source, hot.on!.id, handKey(core));
  const pressed = picture(t, 'pad');
  ordinary(pressed);
  expect(t.lifts.holds(source)).toBe(true);
  const prior = fresh(t);
  core.setControllerLost(true);
  t.pad.forget();
  t.lifts.clear();
  expect(core.screen().id).toBe('controller_lost');
  expect(pressed.presented!(pressed.page)).toBeNull();
  expect(handLantern({ ...live(t, 'pad'), file: prior }).laid).toBe(prior);
  t.previous = null;
  t.page = composed(core);
  t.focus.sees(core.screen());
  t.focus.on(core.screen(), t.page.controls);
  expect(takeIntent(core, t.focus, t.page.controls, keyIntent('Enter', 'page')!)).toBe('screen');
  expect(core.ui().controllerLost).toBe(false);
  const back = picture(t, 'keys');
  ordinary(back);
  expect(back.on?.id).toBe(hot.on!.id);
  expect(t.lifts.lift(source, handKey(core))).toBeNull();
  expect(tell(t)).toBe('card:' + slot);
  expect(picture(t, 'keys').key).toBe(hot.key);
  expect(account(core)).toBe(before);
});

it('Pause and the new input guard preserve the choices without promoting the old page', () => {
  const { t, hot, core, slot } = lit('keys');
  const assets = () => JSON.stringify([hand(core).cards, core.state()!.charges, core.state()!.build]);
  const before = assets(), file = fresh(t);
  expect(core.act('pause')).toBe('input');
  core.step();
  expect(core.screen().id).toBe('pause');
  expect(hot.presented!(hot.page)).toBeNull();
  expect(handLantern({ ...live(t, 'keys'), file }).laid).toBe(file);
  t.previous = null;
  t.page = composed(core);
  t.focus.on(core.screen(), t.page.controls);
  expect(core.act('run.pause.resume')).toBe('input');
  core.step();
  expect(core.state()!.run.gateTick).toBeLessThan(hand(core).inputFrom);
  ordinary(picture(t, 'keys'));
  expect(t.previous).toBeNull();
  tell(t);
  ordinary(picture(t, 'keys'));
  expect(core.act(hot.on!.id)).toBe('none');
  expect(core.handRest(hot.on!)).toBe(false);
  rest(core);
  expect(hot.presented!(hot.page)).toBeNull();
  ordinary(picture(t, 'keys'));
  const back = walk(t, 'keys', slot);
  expect(back.laid).not.toBe(back.file);
  expect(back.on?.hit).toEqual(hot.on!.hit);
  expect(assets()).toBe(before);
});

it('Banish targeting and cancelling its real prompt leave the mount and charge untouched', () => {
  const { core, t, slot, hot } = lit('keys');
  const standard = t.room;
  const assets = () => JSON.stringify([hand(core).cards, core.state()!.charges, core.state()!.build]);
  const before = assets();
  const tool = hot.page.controls.find(c => c.id === 'run.card.tool_banish' && c.enabled)!;
  expect(core.act(tool.id)).toBe('screen');
  expect(core.ui().handMode).toBe('banish');
  t.room = held(core);
  const armed = picture(t, 'keys');
  ordinary(armed);
  expect(t.previous).toBeNull();
  const target = armed.page.controls.find(c => c.id === hot.on!.id && c.enabled)!;
  expect(core.act(target.id)).toBe('input');
  until(core, () => core.screen().id === 'banish_confirm');
  expect(hand(core).banishAsk).toBe(slot);
  expect(hot.presented!(hot.page)).toBeNull();
  t.page = composed(core);
  t.focus.on(core.screen(), t.page.controls);
  const cancel = t.page.controls.find(c => c.id === 'run.card.cancel' && c.enabled)!;
  expect(core.act(cancel.id)).toBe('input');
  until(core, () => hand(core).banishAsk === null);
  rest(core);
  t.room = standard;
  ordinary(picture(t, 'keys'));
  const back = walk(t, 'keys', slot);
  expect(back.laid).not.toBe(back.file);
  expect(back.on!.hit).toEqual(hot.on!.hit);
  expect(assets()).toBe(before);
});

it('Missing or changed inputs and even an equal copy of the controls cannot vouch for focus', () => {
  const { core, t, hot, slot } = lit('keys');
  const before = account(core), file = fresh(t);
  const input = { ...live(t, 'keys'), file };
  expect(Object.isFrozen(t.previous)).toBe(true);
  expect(handLantern(input).laid).not.toBe(file);
  expect(hot.presented!(structuredClone(hot.page))).toBeNull();
  expect(hot.presented!(null)).toBeNull();
  expect(handLantern({ ...input, previous: null }).laid).toBe(file);
  expect(handLantern({ ...input, source: null }).laid).toBe(file);
  expect(handLantern({ ...input, source: structuredClone(input.source) }).laid).toBe(file);
  expect(handLantern({ ...input, controls: [] }).laid).toBe(file);
  expect(handLantern({ ...input, controls: [...input.controls] }).laid).toBe(file);
  const damaged = structuredClone(file);
  handCards(damaged.elements)[slot]!.children!.pop();
  const copy = structuredClone(damaged);
  expect(handLantern({ ...input, file: damaged }).laid).toBe(damaged);
  expect(damaged).toEqual(copy);
  const quick = 'Digit1';
  expect(keyIntent(quick, 'hand', false, core.bindings())?.kind).toBe('quick');
  t.lifts.press(quick, t.page!.controls.find(c => c.id === 'card:0')!.id, handKey(core));
  expect(handLantern(input).laid).toBe(file);
  t.lifts.drop(quick);
  expect(t.lifts.lift(quick, handKey(core))).toBeNull();
  // The order and geometry are part of the seal, not just the active id.
  const other = input.controls.find(c => c.id !== hot.on!.id)!;
  other.hit.x += other.hit.width;
  expect(handLantern(input).laid).toBe(file);
  expect(hot.presented!(hot.page)).toBeNull();
  expect(account(core)).toBe(before);
});

it('A same size reflow and a changed window require new control lists before promotion', () => {
  const { t, core, slot } = lit('keys');
  const wide = windowOf('wide');
  for (const spec of [wide, { ...wide, width: wide.width + 2 * wide.deviceScale }]) {
    const prior = core.layout();
    core.setWindow(spec);
    until(core, () => core.layout() !== prior && !core.state()!.run.frozen);
    rest(core);
    const file = fresh(t);
    expect(handLantern({ ...live(t, 'keys'), file }).laid).toBe(file);
    const first = picture(t, 'keys');
    ordinary(first);
    expect(tell(t)).toBe('card:' + slot);
    const next = picture(t, 'keys');
    expect(next.laid).not.toBe(next.file);
    expect(next.page.controls).toEqual(first.page.controls);
  }
});

it('A real reroll reuses the numbered hand and its target rectangles but invalidates the earlier seal', () => {
  const core = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  core.setTextSize(150);
  toHand(core);
  rest(core);
  const t = table(core);
  picture(t, 'pointer');
  const old = walk(t, 'keys', 0);
  const { handNo, op } = hand(core);
  const n = core.state()!.charges.reroll;
  const reroll = old.page.controls.find(c => c.id === 'run.card.tool_reroll' && c.enabled)!;
  expect(core.act(reroll.id)).toBe('input');
  until(core, () => hand(core).op !== op);
  rest(core);
  expect(hand(core).handNo).toBe(handNo);
  expect(core.state()!.charges.reroll).toBe(n - 1);
  expect(old.presented!(old.page)).toBeNull();
  tell(t);
  const next = picture(t, 'keys');
  ordinary(next);
  expect(next.on!.id).toBe(old.on!.id);
  expect(next.on!.drawn).toEqual(old.on!.drawn);
  expect(next.on!.hit).toEqual(old.on!.hit);
  expect(core.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(0);
});

it('An independently earned identical deal cannot inherit a receipt with the same card name and targets', () => {
  const { t, hot, slot } = lit('pad');
  const next = deal();
  const again = table(next.core);
  again.room = t.room;
  picture(again, 'pointer');
  const now = walk(again, 'pad', slot);
  expect(now.on).toEqual(hot.on);
  expect(now.page.controls).toEqual(hot.page.controls);
  const file = fresh(again), input = live(again, 'pad');
  expect(handLantern({ ...input, file, previous: t.previous, controls: hot.page.controls }).laid).toBe(file);
  expect(handLantern({ ...input, file }).laid).not.toBe(file);
});
