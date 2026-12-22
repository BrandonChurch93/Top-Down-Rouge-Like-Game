// 037:5. The game's ride already holds the Remap lists. Exercise the drawing
// seam, not a second list of button parts or a new request during the hand.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, SETTINGS, type Core } from '../../src/app/core';
import { formsOf, rideForms } from '../../src/app/forms';
import { restData } from '../../src/app/hand-moment/data';
import { handQuay } from '../../src/app/hand-quay';
import { handSignet, type SignetInput } from '../../src/app/hand-signet';
import { ownButtons, PAD, PadReader, padPlace, promptsFamily } from '../../src/app/inputs/gamepad';
import { Focus, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { capCode, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import { TapWatch } from '../../src/app/inputs/tap';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { promptsOn, rowsOn, slotControl, type Keys } from '../../src/ui/binders/remap_keys';
import { CARD_TOOLS, FIRST, FIRST_CARD, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { addressOf, COMMITTED, heldIn, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLayout, type LayoutElement } from '../../src/ui/layouts';
import { blockRect, unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, stepTo, windowOf } from '../app/helpers';

let asks = 0, atRide = 0;
const forms = formsOf({ asked: () => { asks++; } });
const runParts = new Set(heldIn(COMMITTED, 'run', 'computer'));
const lessons = [FIRST_CARD, CARD_TOOLS];
const rows = inputs.tools.order;
const reroll = 'run.card.tool_reroll';
const midpoint = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const inside = (r: Rect, p: ReturnType<typeof midpoint>) =>
  p.x >= r.x && p.x < r.x + r.width && p.y >= r.y && p.y < r.y + r.height;
const hit = (page: Composed, p: ReturnType<typeof midpoint>) =>
  [...page.controls].reverse().find(c => !c.unseen && inside(c.hit, p)) ?? null;
const targets = (page: Composed) => page.controls.map(c =>
  [c.id, c.name, c.enabled, c.unseen, c.drawn, c.hit, c.over.map(o => o.rect)]);
const labels = (keys: Keys) => rows.map(row => keys[row]!.find(key => key !== null) ?? null);
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => lessons.includes(k)) ?? [];
const surface = { visible: () => true, render: (p: Composed) => p };

beforeAll(async () => {
  // Same stock pre-ride hold as game.ts, with the real dynamic maps.
  const list = rideForms('computer', 100);
  for (const moment of ['controller_caps', 'controller_caps_playstation', 'controller_caps_nintendo']) {
    expect(list).toContainEqual(['remap_keys', moment]);
  }
  await forms.hold('computer', 100, true);
  expect(forms.state('computer', 100)).toBe('held');
  expect(forms.tally('computer', 100)).toEqual({ asked: list.length + 1, come: list.length + 1 });
  atRide = asks;
});

function deal(remap?: string) {
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  c.setAttached({ keyboard: true, controller: true });
  if (remap) {
    const door = Object.entries(SETTINGS_OPENS).find(([, id]) => id === 'remap_keys')![0];
    for (const action of [SETTINGS, 'menu.settings.group_controls', door]) expect(c.act(action)).toBe('screen');
    const menu = new Focus();
    const listen = (row: string, slot: number, code: string) => {
      expect(c.act(slotControl(row, slot))).toBe('screen');
      const intent = keyIntent(code, 'listen', false, c.bindings())!;
      expect(intent.kind).toBe('heard');
      expect(takeIntent(c, menu, composed(c).controls, intent)).toBe('screen');
    };
    listen('reroll', 0, remap);
    // Swap an empty second slot with Hold, through the actual listener.
    listen('skip', 1, capCode(ownKeys().hold![0]!)!);
    expect(c.bindings().keyboard!.hold).toEqual([null, null]);
    expect(keyIntent('KeyH', 'hand', false, c.bindings())?.kind).toBe('skip');
    for (const page of ['settings', 'title']) {
      takeIntent(c, menu, composed(c).controls, keyIntent('Escape', 'page', false, c.bindings())!);
      expect(c.screen().id).toBe(page);
    }
  }
  expect(c.act('menu.title.ride')).toBe('screen');
  stepTo(c, HAND_STANDARD.id);
  expect(c.ui().handMoment?.name).not.toBe('rest');
  const entering = bind(c);
  expect(handSignet(entering, evidence(c, 'pad'))).toBe(entering.carried);
  settle(c);
  const h = c.state()!.run.overlay;
  expect(h?.kind === 'hand' && [h.handNo, h.cards.length]).toEqual([FIRST, 3]);
  expect(seen(c)).toEqual([]);
  return c;
}

function settle(c: Core) {
  for (let n = 0; n < handLimit(); n++) {
    const { overlay, gateTick, frozen } = c.state()!.run;
    if (!frozen && overlay?.kind === 'hand' && gateTick >= overlay.inputFrom && c.ui().handMoment?.name === 'rest') return;
    c.step();
  }
  throw new Error('No settled hand');
}

type Device = SignetInput['lastDevice'];
type Contact = Parameters<typeof handQuay>[0]['contact'];
function evidence(c: Core, by: Device): SignetInput {
  const bindings = c.bindings();
  const family = bindings.prompts;
  const suffix = family === promptsFamily('auto') ? '' : '_' + family;
  const template = family ? loadedLayout('remap_keys', 'controller_caps' + suffix, c.layout().family, c.store.textSizePct()) : null;
  expect(template && promptsOn(template.elements)).toBe(family);
  return { lastDevice: by, fingerLast: by === 'pointer', bindings, template };
}

function bind(core: Core, contact: Contact = null) {
  const screen = core.screen(), state = core.state()!, ui = core.ui(), layout = core.layout();
  const view = core.view(), flashing = core.flashing(), pct = core.store.textSizePct();
  expect([layout.family, pct]).toEqual(['computer', 100]);
  const sibling = (moment: string) => loadedLayout(screen.id, moment, layout.family, pct);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const carried = bound(screen.id, room.file, state, ui, !core.fixed(), room.sibling, view, flashing);
  const options: ComposeOptions = { overScene: true, words, nameOf, scroll: {}, shut: core.shut,
    deviceScale: core.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const held = forms.state(layout.family, pct) === 'held';
  return { core, screen, state, ui, layout, room, view, flashing, carried, contact, options, held };
}

function picture(c: Core, by: Device, contact: Contact = null) {
  const reading = bind(c, contact), input = evidence(c, by);
  const { screen, state, ui, layout, room, carried, options } = reading;
  const snapshot = () => JSON.stringify([input, room.file, carried, ui, layout, state.run.overlay, state.build,
    state.xp, state.charges, state.run.gateTick, contact]);
  const before = snapshot();
  const original = handQuay(reading);
  const laid = handSignet(reading, input);
  expect(snapshot()).toBe(before);
  expect(laid.elements.filter(e => e.kind !== 'tool')).toEqual(original.elements.filter(e => e.kind !== 'tool'));
  const prior = compose(original, layout, options);
  const key = JSON.stringify([screen, false, layout, c.store.textSizePct(), options.scroll, c.saveStands(), laid.elements]);
  expect(key).not.toContain('carried hand lesson/');
  const seal = c.prepareHand(room.file, laid);
  const page = compose(laid, layout, options);
  expect(targets(page)).toEqual(targets(prior));
  expect(page.controls.filter(k => /^card:[0-2]$/.test(k.id) && !k.unseen)).toHaveLength(3);
  const caps = page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece
    && KEY_CAPS.some(p => i.piece!.part.startsWith(p)) ? [{ part: i.piece.part, rect: i.rect }] : []);
  const printed = rows.map(row => {
    const control = page.controls.find(k => k.id === 'run.card.tool_' + row && !k.unseen)!;
    const pieces = caps.filter(x => inside(control.drawn, midpoint(x.rect)));
    const wordsOnCap = pieces.flatMap(({ rect, part }) => {
      expect(runParts.has(addressOf(COMMITTED.parts[part]!.file))).toBe(true);
      for (const x of [rect.x + .01, rect.x + rect.width - .01]) {
        for (const y of [rect.y + .01, rect.y + rect.height - .01]) expect(hit(page, { x, y })?.id).toBe(control.id);
      }
      if (by === 'pad') {
        const slot = rowsOn(input.template!.elements).find(r => r.action === row)!.slots[0]!;
        expect(part).toBe(slot.children![0]!.part);
      }
      return page.items.flatMap(i => {
        if (i.kind !== 'text' || !(i.alpha * i.color.alpha > 0) || !inside(rect, midpoint(i.rect))) return [];
        expect([i.fit ?? 1, i.lines]).toEqual([1, 1]);
        return [i.text];
      });
    });
    expect(wordsOnCap).toHaveLength(pieces.length);
    return wordsOnCap;
  });
  const expected = by === 'pad' ? labels(ownButtons(input.bindings.prompts))
    : by === 'keys' ? labels(input.bindings.keyboard ?? ownKeys()) : rows.map(() => null);
  expect(printed).toEqual(expected.map(k => k === null ? [] : [k]));
  expect(asks).toBe(atRide);
  // This verifies the run register, not a live texture upload. Only explicit
  // calls below model returning a visible page to the synchronous submit.
  const frame = seal?.(page);
  expect(frame?.current(room.file, page)).toBe(true);
  return { page, frame: frame!, key, printed, input, laid, reading };
}

function clearance(shot: ReturnType<typeof picture>) {
  const { page, laid, reading: { layout } } = shot;
  const box = (e: LayoutElement) => blockRect(layout, { x: e.box![0]!, y: e.box![1]!, width: e.box![2]!, height: e.box![3]! });
  const panel = box(laid.elements.find(e => e.part === 'tooltip' && e.name === 'detail tool reroll')!);
  const gap = inputs.rule.rows_clear_pt * unitsPerPt(layout.family) * layout.pxPerUnit;
  const plates = platesOf(laid.elements).filter(p => !p.plate.hidden);
  expect(plates.flatMap(p => p.lines.filter(l => !l.hidden).map(l => l.text_key))).toEqual(lessons);
  for (const p of plates) {
    const a = box(p.plate);
    expect(panel.y - a.y - a.height).toBeGreaterThanOrEqual(gap);
  }
  for (const k of [...lessons, 'run.card.help_reroll']) {
    expect(page.items.filter(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
      && i.text.replace(/\s+/g, ' ').trim() === words(k))).toHaveLength(1);
  }
  for (const ctl of page.controls) for (const r of [ctl.hit, ctl.drawn, ...ctl.over.map(o => o.rect)]) {
    expect(r.x < panel.x + panel.width && panel.x < r.x + r.width
      && r.y < panel.y + panel.height && panel.y < r.y + r.height).toBe(false);
  }
}

function close(c: Core) {
  expect(seen(c)).toEqual([]);
  expect(c.act('card:0')).toBe('input');
  for (let n = 0; n < handLimit(); n++) {
    c.step();
    const overlay = c.state()!.run.overlay;
    if (overlay?.kind !== 'hand' || overlay.handNo !== FIRST) return seen(c);
  }
  throw new Error('Hand did not close');
}

it('The first settled deal borrows each actual pad list and keeps its focused tool through family changes', () => {
  const c = deal();
  const keys = picture(c, 'keys');
  const ring = new Focus(), pad = new PadReader();
  ring.sees(c.screen());
  const press = (button?: number) => pad.read({ connected: true, axes: [], buttons: Array.from(
    { length: PAD.right + 1 }, (_, i) => ({ pressed: i === button })) }, false, tabbed(c.screen().id), c.bindings());
  const at = () => ring.peek(c.screen(), keys.page.controls);
  for (let n = 0; n < keys.page.controls.length && at() !== reroll; n++) {
    c.setRideDevice('controller');
    takeIntent(c, ring, keys.page.controls, press(PAD.down).intents[0]!);
    expect(press().lifted).toEqual([PAD.down]);
  }
  expect(at()).toBe(reroll);
  c.handFocus(keys.page.controls.find(k => k.id === at())!);
  const first = picture(c, 'pad');
  clearance(first);
  for (const [pad, family] of [['DualSense', 'playstation'], ['Nintendo', 'nintendo']] as const) {
    c.setAttached({ controller: true, pad });
    expect(c.bindings().prompts).toBe(family);
    const shot = picture(c, 'pad');
    clearance(shot);
    expect(shot.key).not.toBe(first.key);
    expect(shot.printed).not.toEqual(first.printed);
    expect(targets(shot.page)).toEqual(targets(first.page));
    expect(ring.peek(c.screen(), shot.page.controls)).toBe(reroll);
    expect(c.ui().handFocus).toEqual({ tool: 'tool reroll' });
    expect(padPlace(shot.printed[0]![0]!, family)).toBe(PAD.x);
  }
  const current = picture(c, 'pad');
  const charges = { ...c.state()!.charges };
  const down = press(PAD.x);
  expect(down.intents.map(i => i.kind)).toEqual(['reroll']);
  expect(takeIntent(c, ring, current.page.controls, down.intents[0]!)).toBe('input');
  expect(press(PAD.x).intents).toEqual([]);
  c.step();
  expect(c.state()!.charges).toEqual({ ...charges, reroll: charges.reroll - 1 });
  expect(press().lifted).toEqual([PAD.x]);
});

it('A wide number pad key and an empty Hold slot follow the real Remap swap and only a fresh key spends', () => {
  const c = deal('Numpad0');
  const keys = picture(c, 'keys');
  expect(capCode(keys.printed[0]![0]!)).toBe('Numpad0');
  expect(keys.printed[1]).toEqual([]);
  const pad = picture(c, 'pad');
  expect(pad.printed[1]).toHaveLength(1);
  expect(targets(pad.page)).toEqual(targets(keys.page));
  const charge = c.state()!.charges.reroll;
  expect(keyIntent('Numpad0', 'hand', false, c.bindings(), true)).toBeNull();
  const intent = keyIntent('Numpad0', 'hand', false, c.bindings())!;
  expect(intent.kind).toBe('reroll');
  expect(takeIntent(c, new Focus(), keys.page.controls, intent)).toBe('input');
  c.step();
  expect(c.state()!.charges.reroll).toBe(charge - 1);
});

it('Missing or stale Remap evidence never replaces independent help and a current visible reading earns both lessons', () => {
  const c = deal('Delete');
  const first = picture(c, 'keys');
  expect(first.printed[0]).toEqual(['Delete']);
  c.handFocus(first.page.controls.find(k => k.id === reroll)!);
  c.setAttached({ controller: true, pad: 'DualSense' });
  const reading = bind(c);
  const live = evidence(c, 'pad');
  const fallback = handQuay(reading);
  expect(fallback).not.toBe(reading.carried);
  for (const attempt of [null, first.input, { ...live, template: null }, { ...live, template: first.input.template }]) {
    expect(handSignet(reading, attempt)).toEqual(fallback);
  }
  expect(handSignet({ ...reading, held: false }, live)).toBe(reading.carried);
  const shot = picture(c, 'pad');
  clearance(shot);
  shot.frame.submit(shot.page, surface);
  expect(close(c)).toEqual(lessons);
});

it('A bare finger reads without spending and slide off and cancel leave only the next tap eligible', () => {
  const c = deal();
  const prior = picture(c, 'pad');
  const state = c.state()!;
  const facts = () => JSON.stringify([state.run.overlay, state.charges, state.build, state.xp]);
  const before = facts();
  function land() {
    const previous = picture(c, 'pointer').page;
    expect(targets(previous)).toEqual(targets(prior.page));
    const control = previous.controls.find(k => k.id === reroll)!;
    const p = midpoint(control.hit), taps = new TapWatch();
    const rest = { pointer: 1, id: control.id, enabled: control.enabled };
    expect(c.handRest(control)).toBe(true);
    taps.begin({ ...p, pointer: rest.pointer, id: rest.id, screen: c.screen().id + '/' + c.screen().moment, along: undefined });
    const contact = { previous, rest, tap: taps.waiting(rest.pointer) };
    const lift = (page: Composed, seconds: number, end: typeof p | null = p) =>
      releaseHand(c, taps, rest, rest.pointer, end !== null, seconds, q => hit(page, q), end);
    return { contact, lift, previous };
  }
  const long = land(), seconds = restData().longPressS;
  c.handRested(seconds);
  const reading = picture(c, 'pointer', long.contact);
  clearance(reading);
  expect(targets(reading.page)).toEqual(targets(long.previous));
  expect(long.lift(reading.page, seconds)).toBeNull();
  const slide = land();
  expect(slide.lift(slide.previous, 0, midpoint(slide.previous.controls.find(k => k.id === 'card:0')!.hit))).toBeNull();
  const cancel = land();
  expect(cancel.lift(cancel.previous, 0, null)).toBeNull();
  expect(facts()).toBe(before);
  const fresh = land();
  const tap = fresh.lift(fresh.previous, 0)!;
  expect(tap.id).toBe(reroll);
  const charge = state.charges.reroll;
  expect(c.act(tap.id)).toBe('input');
  c.step();
  expect(c.state()!.charges.reroll).toBe(charge - 1);
});

it('A hidden submission and an old picture after relayout cannot credit the captions', () => {
  const c = deal();
  const shot = picture(c, 'keys');
  shot.frame.submit(shot.page, { ...surface, visible: () => false });
  c.setWindow(windowOf('wide'));
  shot.frame.submit(shot.page, surface);
  for (let n = 0; n < handLimit() && (c.layout() === shot.reading.layout || c.state()!.run.frozen); n++) c.step();
  settle(c);
  expect(shot.frame.current(shot.reading.room.file, shot.page)).toBe(false);
  expect(close(c)).toEqual([]);
});

it('A key wider than the round face keeps its complete legend and the original action geometry', () => {
  const c = deal('PageDown');
  const reading = bind(c);
  const original = compose(reading.carried, reading.layout, reading.options);
  const laid = handSignet(reading, evidence(c, 'keys'));
  const page = compose(laid, reading.layout, reading.options);
  expect(targets(page)).toEqual(targets(original));
  const key = page.items.filter(i => i.kind === 'text' && i.text === 'PageDown'
    && i.alpha * i.color.alpha > 0 && (i.fit ?? 1) === 1 && i.lines === 1);
  expect(key).toHaveLength(1);
  expect(hit(page, midpoint(key[0]!.rect))?.id).toBe(reroll);
  expect(keyIntent('PageDown', 'hand', false, c.bindings())?.kind).toBe('reroll');
  expect(asks).toBe(atRide);
});

it('Controller loss during submission and a pause before return cannot spend or mark the lessons', () => {
  const c = deal();
  const charges = { ...c.state()!.charges };
  const shot = picture(c, 'pad');
  shot.frame.submit(shot.page, { ...surface, render(p) { c.setControllerLost(true); return p; } });
  expect(c.screen().id).toBe('controller_lost');
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  expect(c.act('pause')).not.toBe('none');
  c.step();
  expect(c.screen().id).toBe('pause');
  shot.frame.submit(shot.page, surface);
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  settle(c);
  expect(c.state()!.charges).toEqual(charges);
  expect(close(c)).toEqual([]);
});
