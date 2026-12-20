// Screen 15: the lesson and the button refer to the same earned hand.
// These are real carried files; the surface models a synchronous submission, not a browser.
import { beforeAll, expect, it } from 'vitest';
import { createCore, SETTINGS, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { handPortico } from '../../src/app/hand-portico';
import { handSignet, type SignetInput } from '../../src/app/hand-signet';
import { ownButtons, PAD, PadReader, padPlace, promptsFamily } from '../../src/app/inputs/gamepad';
import { Focus, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import { underBanner } from '../../src/app/leave-banner';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { overRide } from '../../src/app/title-art';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { CONTROL, slotControl, type RemapView } from '../../src/ui/binders/remap_keys';
import { CARD_TOOLS, FIRST, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import { compose, type ComposeOptions, type Composed, type Item } from '../../src/ui/compose';
import { COMMITTED, rowOf, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLayout } from '../../src/ui/layouts';
import { unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, windowOf } from '../app/helpers';

const pct = 125, family = 'computer', forms = formsOf();
const due = [FIRST_CARD, CARD_TOOLS];
const surface = { visible: () => true, render: (p: Composed) => p };
const tools = inputs.tools.order;
const id = (row: string) => 'run.card.tool_' + row;
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => due.includes(k));
const hand = (c: Core) => {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
beforeAll(async () => {
  await forms.hold(family, pct);
  expect(forms.state(family, pct)).toBe('held');
});

function until(c: Core, done: () => boolean) {
  const limit = handLimit();
  for (let i = 0; !done() && i < limit; i++) c.step();
  expect(done()).toBe(true);
}
function ready(c: Core) {
  until(c, () => !!hand(c) && c.ui().handMoment?.name === 'rest' && !c.state()!.run.frozen
    && !c.state()!.run.pause && c.state()!.run.gateTick >= hand(c)!.inputFrom);
}
function open() {
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  c.setTextSize(pct);
  c.setAttached({ keyboard: true, controller: true });
  const focus = new Focus(), reader = new PadReader();
  const read = (button?: number, listen = false, ride = false) => reader.read({
    connected: true, axes: [], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 },
      (_, i) => ({ pressed: button === i })),
  }, ride, tabbed(c.screen().id), c.bindings(), listen);

  // Swap a face with a shoulder through the real listening row, not by editing bindings.
  const remap = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === 'remap_keys')![0];
  for (const action of [SETTINGS, 'menu.settings.group_controls', remap]) expect(c.act(action)).toBe('screen');
  if ((c.view() as RemapView).device !== 'controller') expect(c.act(CONTROL.tab.controller)).toBe('screen');
  const defaults = ownButtons(c.bindings().prompts);
  const shoulder = padPlace(defaults.hold![0]!, c.bindings().prompts)!;
  const face = padPlace(defaults.reroll![0]!, c.bindings().prompts)!;
  expect(c.act(slotControl('reroll', 0))).toBe('screen');
  const heard = read(shoulder, true).intents;
  expect(heard.map(i => i.kind)).toEqual(['heard']);
  expect(takeIntent(c, focus, composed(c).controls, heard[0]!)).toBe('screen');
  expect(read().lifted).toEqual([shoulder]);
  for (const name of ['settings', 'title']) {
    expect(takeIntent(c, focus, composed(c).controls, keyIntent('Escape', 'page', false, c.bindings())!)).toBe('screen');
    expect(c.screen().id).toBe(name);
  }
  expect(c.act('menu.title.ride')).toBe('screen');
  c.setRideDevice('controller');
  read(shoulder, false, true);
  ready(c);
  expect(read(shoulder).intents).toEqual([]);
  expect(read().lifted).toEqual([shoulder]);
  expect([hand(c)?.handNo, hand(c)?.cards.length, seen(c)]).toEqual([FIRST, 3, []]);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual(due);
  return { c, read, shoulder, face };
}

type Device = SignetInput['lastDevice'];
type Contact = Parameters<typeof handPortico>[0]['contact'];
function bind(core: Core, lastDevice: Device, contact: Contact = null) {
  const screen = core.screen(), layout = core.layout(), ui = core.ui(), state = core.state()!;
  const get = (s: string, m: string) => loadedLayout(s, m, layout.family, core.store.textSizePct());
  const sibling = (m: string) => get(screen.id, m);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const view = core.view(), flashing = core.flashing();
  const host = bound(screen.id, room.file, state, ui, !core.fixed(), room.sibling, view, flashing);
  const carried = overRide(underBanner(screen.id, core.saveStands(), host, get)!);
  const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: core.window().deviceScale,
    scroll: {}, cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h), shut: core.shut };
  const held = forms.state(layout.family, core.store.textSizePct()) === 'held';
  const reading = { core, screen, layout, room, state, ui, view, flashing, options, carried, contact, held };
  const bindings = core.bindings();
  const suffix = bindings.prompts === promptsFamily('auto') ? '' : '_' + bindings.prompts;
  const template = get('remap_keys', 'controller_caps' + suffix);
  return { reading, input: { bindings, template, lastDevice, fingerLast: lastDevice === 'pointer' } };
}
function draw(c: Core, by: Device, contact: Contact = null) {
  const { reading, input } = bind(c, by, contact);
  const { room, state, ui, layout, screen, carried, options } = reading;
  const snapshot = () => JSON.stringify([room.file, state, ui, layout, input, contact, options.scroll]);
  const before = snapshot(), original = JSON.stringify(carried);
  const signed = handSignet(reading, input);
  const taught = handPortico(reading);
  const laid = handPortico({ ...reading, carried: signed });
  expect(JSON.stringify(carried) === original && before === snapshot()).toBe(true);
  const key = JSON.stringify([screen, false, layout, pct, options.scroll, c.saveStands(), laid.elements]);
  expect(key).not.toContain('carried hand lesson/');
  const prior = compose(carried, layout, options);
  const seal = c.prepareHand(room.file, laid);
  const page = compose(laid, layout, options);
  for (const item of page.items) if (item.kind !== 'text' && item.piece
      && (item.piece.part === 'plate.lesson' || KEY_CAPS.some(p => item.piece!.part.startsWith(p)))) {
    expect(rowOf(COMMITTED, item.piece)).not.toBeNull();
  }
  const frame = seal?.(page);
  expect(before === snapshot()).toBe(true);
  return { page, prior, frame, key, reading, input, signed, taught, laid };
}
type Shot = ReturnType<typeof draw>;
const lit = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha * i.color.alpha > 0;
const shown = (p: Composed, key: string) => p.items.filter(lit).filter(i => i.text.replace(/\s+/g, ' ').trim() === words(key));
const centre = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const inside = (r: Rect, p: { x: number; y: number }) =>
  p.x >= r.x && p.x < r.x + r.width && p.y >= r.y && p.y < r.y + r.height;
const apart = (a: Rect, b: Rect, g: number) => a.x + a.width + g <= b.x || b.x + b.width + g <= a.x
  || a.y + a.height + g <= b.y || b.y + b.height + g <= a.y;
const targets = (page: Composed) => page.controls.map(t => [t.id, t.name, t.enabled, t.unseen, t.hit, t.drawn, t.over.map(i => i.rect)]);
function inspect(shot: Shot, help?: string) {
  const { page, prior, input, reading, frame } = shot;
  const { room, layout, carried } = reading;
  const caps = tools.map(row => {
    const tool = page.controls.find(c => c.id === id(row) && !c.unseen)!;
    const pieces = page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece
      && KEY_CAPS.some(p => i.piece!.part.startsWith(p)) && inside(tool.drawn, centre(i.rect)));
    return pieces.flatMap(piece => page.items.filter(lit).filter(i => inside(piece.rect, centre(i.rect))).map(i => i.text));
  });
  const slots = input.lastDevice === 'pad' ? input.bindings.controller! : input.bindings.keyboard ?? ownKeys();
  const expected = tools.map(row => input.lastDevice === 'pointer' ? [] : [slots[row]![0]]);
  const printed = due.flatMap(k => shown(page, k).map(() => words(k)));
  console.log('Herald', JSON.stringify({ held: forms.tally(family, pct), device: input.lastDevice, maker: input.bindings.prompts,
    caps, expected, printed, help, safe: layout.safe, signed: shot.signed !== carried, taught: shot.taught !== carried,
    offers: captureHandFaces(reading.state).map(o => [o.card.item, o.card.rank, o.badges, o.partners, o.mount?.id]),
    plates: page.items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'plate.lesson' ? [i.rect] : []),
    controls: targets(page), words: page.items.filter(lit).map(i => [i.text, i.rect, i.fit ?? 1]) }));
  expect(printed, 'Both instructions must survive the live remapped legend').toEqual(due.map(k => words(k)));
  expect(caps).toEqual(expected);
  expect(targets(page)).toEqual(targets(prior));
  expect(frame?.current(room.file, page)).toBe(true);
  for (const k of [...due, ...(help ? ['run.card.help_' + help] : [])]) {
    const line = shown(page, k);
    expect(line).toHaveLength(1);
    expect(line[0]!.fit ?? 1).toBe(1);
    expect(page.items.slice(page.items.indexOf(line[0]!) + 1).filter(i => i.alpha > 0 && !apart(i.rect, line[0]!.rect, 0))).toEqual([]);
  }
  const gap = inputs.rule.rows_clear_pt * unitsPerPt(layout.family) * layout.pxPerUnit;
  const plate = page.items.filter(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson').at(-1)!.rect;
  for (const t of page.controls) for (const r of [t.hit, t.drawn, ...t.over.map(i => i.rect)]) expect(apart(plate, r, gap)).toBe(true);
  for (const item of prior.items.filter(lit)) expect(apart(plate, item.rect, gap)).toBe(true);
}

it('The opening deal keeps both instructions while a swapped shoulder and face explain and operate different tools', () => {
  const { c, read, face, shoulder } = open();
  const before = structuredClone([hand(c), c.state()!.charges, c.state()!.xp, c.state()!.build]);
  const first = draw(c, 'pad');
  inspect(first);
  const focus = new Focus();
  focus.sees(c.screen());
  function move(row: string, current: Composed, by: 'keys' | 'pad') {
    const at = () => focus.peek(c.screen(), current.controls);
    for (let i = 0; i < current.controls.length && at() !== id(row); i++) {
      expect(c.pressed()).toBe(true);
      c.setRideDevice(by === 'keys' ? 'keys' : 'controller');
      const intent = by === 'keys' ? keyIntent('ArrowDown', 'hand', false, c.bindings())! : read(PAD.down).intents[0]!;
      expect(intent.kind).toBe('focus');
      takeIntent(c, focus, current.controls, intent);
      if (by === 'pad') expect(read().lifted).toEqual([PAD.down]);
      c.handFocus(current.controls.find(t => t.id === at()) ?? null);
    }
    expect(at()).toBe(id(row));
    const shot = draw(c, by);
    inspect(shot, row);
    expect(targets(shot.page)).toEqual(targets(first.page));
    return shot;
  }
  const keys = move('reroll', first.page, 'keys');
  c.setAttached({ controller: true, pad: 'DualSense' });
  const pad = move('hold', keys.page, 'pad');
  const b = c.bindings();
  expect(b.prompts).toBe('playstation');
  expect([b.controller!.hold, b.controller!.reroll].map(v => padPlace(v![0]!, b.prompts))).toEqual([face, shoulder]);
  expect([hand(c), c.state()!.charges, c.state()!.xp, c.state()!.build]).toEqual(before);
  const press = (place: number, what: string, page: Composed) => {
    const intents = read(place).intents;
    expect(intents.map(i => i.kind)).toEqual([what]);
    const result = takeIntent(c, focus, page.controls, intents[0]!);
    expect(read(place).intents).toEqual([]);
    expect(read().lifted).toEqual([place]);
    return result;
  };
  const charges = { ...c.state()!.charges };
  expect(press(face, 'hold', pad.page)).toBe('screen');
  expect(c.state()!.charges).toEqual(charges);
  expect(c.act(id('hold'))).toBe('screen');
  const fresh = draw(c, 'pad');
  inspect(fresh);
  fresh.frame!.submit(fresh.page, surface);
  expect(seen(c)).toEqual([]);
  expect(press(shoulder, 'reroll', fresh.page)).toBe('input');
  c.step();
  expect(c.state()!.charges).toEqual({ ...charges, reroll: charges.reroll - 1 });
  ready(c);
  expect(c.act('card:0')).toBe('input');
  until(c, () => hand(c)?.handNo !== FIRST);
  expect(seen(c)).toEqual(due);
});
