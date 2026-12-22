// Earn the deal on the actual loop. Model only the held files and the display;
// binding or composing a control for a test never submits a picture.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { releaseHand } from '../../src/app/core';
import { handQuay } from '../../src/app/hand-quay';
import { restData } from '../../src/app/hand-moment/data';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import { Focus, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { toolTold, type ToolTold } from '../../src/sim/cards/told';
import { REASON } from '../../src/ui/binders/hand-detail';
import { HAND_STANDARD } from '../../src/ui/flow';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { lineMeasure } from '../../src/ui/own-words';
import { unitsPerPt } from '../../src/ui/window-rule';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST, FIRST_CARD, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });

function hand(c: Core) {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
}
function until(c: Core, done: () => boolean) {
  for (let n = 0; n < handLimit() && !done(); n++) c.step();
  expect(done()).toBe(true);
}
function open() {
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  toHand(c);
  until(c, () => c.ui().handMoment?.name === 'rest');
  expect(hand(c)?.handNo).toBe(FIRST);
  expect(c.store.textSizePct()).toBe(100);
  expect(c.layout().family).toBe('computer');
  return c;
}
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
function close(c: Core) {
  expect(seen(c)).toEqual([]);
  expect(c.act('card:0')).toBe('input');
  until(c, () => hand(c)?.handNo !== FIRST);
  expect(c.state()!.run.end).toBeNull();
  return seen(c);
}
function bind(c: Core) {
  const screen = c.screen(), layout = c.layout(), state = c.state()!, ui = c.ui();
  const held = new Map<string, LayoutFile>();
  const sibling = (name: string) => {
    if (!held.has(name)) held.set(name, layoutFile(screen.id, name, layout.family, c.store.textSizePct() / 100));
    return held.get(name)!;
  };
  const room = roomUnderBanner(screen.id, sibling(screen.moment!), screen.moment, c.banner(), sibling);
  if (screen.id === HAND_STANDARD.id) sibling(HAND_STANDARD.moment);
  const view = c.view(), flashing = c.flashing();
  const carried = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing);
  const options: ComposeOptions = {
    overScene: c.state() !== null, words, nameOf, deviceScale: c.window().deviceScale, scroll: {},
    cut: part => COMMITTED.parts[part] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h), shut: c.shut,
  };
  return { core: c, screen, layout, room, state, ui, view, flashing, carried, options };
}
type Input = ReturnType<typeof bind>;
type Contact = Parameters<typeof handQuay>[0]['contact'];
const select = (input: Input, contact: Contact = null) => handQuay({ ...input, held: true, contact });
const panel = (e: LayoutElement) => e.part === 'tooltip' && e.name.startsWith('detail tool ');
function at(c: Core, e: LayoutElement) {
  const [x, y, width, height] = e.box!;
  return blockRect(c.layout(), { x: x!, y: y!, width: width!, height: height! });
}
const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;
function picture(c: Core) {
  const input = bind(c);
  const { room, carried, options, layout, state, ui } = input;
  const before = () => JSON.stringify([room.file, carried, ui, layout, state.charges, state.build, state.run.overlay]);
  const previous = before();
  const original = compose(carried, layout, options);
  const laid = select(input);
  expect(before()).toBe(previous);
  expect(laid.elements.filter(e => !panel(e))).toEqual(carried.elements.filter(e => !panel(e)));
  const key = JSON.stringify(laid.elements);
  expect(key).not.toContain('carried hand lesson/');
  const seal = c.prepareHand(room.file, laid);
  const page = compose(laid, layout, options);
  expect(page.controls).toEqual(original.controls);
  const frame = seal?.(page);
  return { input, original, laid, page, frame };
}
function reading() {
  const c = open();
  c.handFocus(composed(c).controls.find(t => t.id === 'run.card.tool_reroll')!);
  const shot = picture(c);
  expect(shot.frame).toBeDefined();
  return { c, ...shot };
}
const surface = { visible: () => true, render: (p: Composed) => p };

it('Reroll help clears both complete first deal captions on the carried computer page', () => {
  const { c, page, laid, input } = reading();
  const panels = laid.elements.filter(panel);
  expect(panels).toHaveLength(1);
  expect(panels[0]!.name).toBe('detail tool reroll');
  const help = at(c, panels[0]!);
  const plates = platesOf(laid.elements).filter(p => !p.plate.hidden);
  expect(plates.flatMap(p => p.lines.filter(l => !l.hidden).map(l => l.text_key))).toEqual([FIRST_CARD, CARD_TOOLS]);
  for (const key of [FIRST_CARD, CARD_TOOLS]) {
    const line = page.items.filter(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0
      && t.text.replace(/\s+/g, ' ').trim() === words(key));
    expect(line).toHaveLength(1);
    const plate = at(c, plates.find(p => p.lines.some(l => l.text_key === key))!.plate);
    const carriedHelp = at(c, input.carried.elements.find(panel)!);
    expect(meets(help, plate) || meets(help, line[0]!.rect),
      'Tool clearance ' + JSON.stringify({ key, carriedHelp, help, plate, text: line[0]!.rect })).toBe(false);
  }
});

it('Only closing after the sole visible Reroll reading credits both lessons', () => {
  const { c, page, frame } = reading();
  frame!.submit(page, surface);
  expect(close(c), 'Visible lessons on close').toEqual([FIRST_CARD, CARD_TOOLS]);
});

it('An unseen Reroll reading earns neither lesson on close', () => {
  const { c, page, frame } = reading();
  frame!.submit(page, { ...surface, visible: () => false });
  expect(close(c)).toEqual([]);
});

type Tool = keyof ToolTold;
const tools: Tool[] = ['reroll', 'hold', 'banish', 'skip'];
const toolId = (key: Tool) => 'run.card.tool_' + key;
const middle = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const contains = (a: Rect, b: Rect) => b.x >= a.x && b.y >= a.y
  && b.x + b.width <= a.x + a.width && b.y + b.height <= a.y + a.height;
function hit(page: Composed, p: { x: number; y: number }) {
  return [...page.controls].reverse().find(c => !c.unseen && p.x >= c.hit.x && p.y >= c.hit.y
    && p.x < c.hit.x + c.hit.width && p.y < c.hit.y + c.hit.height) ?? null;
}
function route(c: Core, key: Tool, by: 'mouse' | 'keys' | 'controller') {
  if (by !== 'mouse') {
    c.setAttached(by === 'keys' ? { keyboard: true } : { controller: true });
    c.setRideDevice(by);
  }
  const page = picture(c).page;
  const tool = page.controls.find(t => t.id === toolId(key))!;
  if (by === 'mouse') {
    const under = hit(page, middle(tool.hit));
    expect(under).toBe(tool);
    c.handFocus(under);
  } else {
    const ring = new Focus(), pad = new PadReader();
    const down = (pressed: boolean) => pad.read({ connected: true, axes: [],
      buttons: Array.from({ length: PAD.down + 1 }, (_, i) => ({ pressed: pressed && i === PAD.down })),
    }, false, tabbed(c.screen().id), c.bindings());
    ring.sees(c.screen());
    for (let n = 0; n < page.controls.length && ring.peek(c.screen(), page.controls) !== tool.id; n++) {
      down(false);
      const intent = by === 'keys' ? keyIntent('ArrowDown', 'hand', false, c.bindings()) : down(true).intents[0];
      expect(intent?.kind).toBe('focus');
      takeIntent(c, ring, page.controls, intent!);
    }
    const id = ring.peek(c.screen(), page.controls);
    expect(id).toBe(tool.id);
    c.handFocus(page.controls.find(t => t.id === id)!);
  }
  expect(c.ui().handFocus).toEqual({ tool: tool.name });
  return page;
}
function inspect(c: Core, key: Tool, contact: Contact = null) {
  const input = bind(c);
  const { carried, state, options, layout } = input;
  const snapshot = () => JSON.stringify([input.room.file, carried, input.ui, state.charges, state.xp,
    state.run.overlay, state.run.gateTick, state.build, layout, options.scroll]);
  const prior = snapshot();
  const laid = select(input, contact);
  expect(snapshot()).toBe(prior);
  expect(laid !== carried, 'Measured ' + key + ' bay on ' + carried.screen).toBe(true);
  for (const [i, e] of carried.elements.entries()) if (!panel(e)) expect(laid.elements[i]).toBe(e);
  const page = compose(laid, layout, options);
  expect(page.controls).toEqual(compose(carried, layout, options).controls);
  const help = laid.elements.filter(panel);
  expect(help).toHaveLength(1);
  const box = at(c, help[0]!);
  expect(contains(layout.safe, box)).toBe(true);
  const gap = inputs.rule.rows_clear_pt * unitsPerPt(layout.family) * layout.pxPerUnit;
  for (const { plate, lines } of platesOf(laid.elements)) {
    if (plate.hidden) continue;
    const r = at(c, plate);
    expect(box.y - (r.y + r.height)).toBeGreaterThanOrEqual(gap);
    for (const l of lines.filter(x => !x.hidden)) {
      const visible = page.items.filter(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0
        && t.text.replace(/\s+/g, ' ').trim() === words(l.text_key!));
      expect(visible).toHaveLength(1);
      for (const t of visible) {
        expect(contains(layout.safe, t.rect) && (!t.clip || contains(t.clip, t.rect))).toBe(true);
        expect(page.items.slice(page.items.indexOf(t) + 1).filter(o => o.alpha > 0 && meets(o.rect, t.rect))).toEqual([]);
      }
    }
  }
  for (const t of page.controls) {
    expect([t.hit, t.drawn, ...t.over.map(o => o.rect)].some(r => meets(r, box))).toBe(false);
  }
  const why = REASON[toolTold(state, hand(c)!)[key]](key);
  const expected = ['run.card.help_' + key, ...(why ? [why] : [])].map(k => words(k));
  const labels: string[] = [];
  for (const t of page.items) {
    if (t.kind !== 'text' || !expected.includes(t.text)) continue;
    labels.push(t.text);
    expect(t.alpha * t.color.alpha).toBeGreaterThan(0);
    expect(!t.clip && (t.fit ?? 1) >= 1 && contains(box, t.rect)).toBe(true);
    const rows = t.told ?? [t.text];
    const letters = (s: string) => s.replace(/[\s\u2060]/g, '');
    expect(letters(rows.join(' '))).toBe(letters(t.text));
    const width = lineMeasure('small', t.weight, t.tracking)!;
    for (const row of rows) expect(width(row, t.sizePx)).toBeLessThanOrEqual(t.rect.width);
    expect(rows.length).toBeLessThanOrEqual(t.lines);
    expect(t.sizePx * rows.length).toBeLessThanOrEqual(t.rect.height);
  }
  expect(labels).toEqual(expected);
  return page;
}
const economic = (c: Core) => structuredClone([hand(c)?.cards, hand(c)?.op, c.state()!.charges,
  c.state()!.build, c.state()!.xp, seen(c)]);

it('Mouse hits and keyboard and controller focus read every tool without moving a choice', () => {
  const c = open();
  const before = economic(c);
  for (const by of ['mouse', 'keys', 'controller'] as const) for (const key of tools) {
    const old = route(c, key, by);
    expect(inspect(c, key).controls).toEqual(old.controls);
    c.handFocus(null);
    expect(picture(c).laid.elements.some(panel)).toBe(false);
  }
  expect(economic(c)).toEqual(before);
});

function land(c: Core, key: Tool) {
  const previous = picture(c).page;
  const tool = previous.controls.find(t => t.id === toolId(key))!;
  const p = middle(tool.hit);
  expect(hit(previous, p)).toBe(tool);
  const rest = { pointer: 1, id: tool.id, enabled: tool.enabled };
  const taps = new TapWatch();
  expect(c.handRest(tool)).toBe(true);
  taps.begin({ ...p, pointer: rest.pointer, id: tool.id, screen: c.screen().id + '/' + c.screen().moment, along: undefined });
  const contact = { previous, rest, tap: taps.waiting(rest.pointer) };
  function lift(page: Composed, seconds: number, end: typeof p | null = p) {
    const stick = playerStick(name => c.store.setting(name));
    stick.fit(c.layout().scale * c.window().deviceScale);
    if (end) taps.stays(rest.pointer, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
    return releaseHand(c, taps, rest, rest.pointer, end !== null, seconds, pos => hit(page, pos), end);
  }
  return { contact, lift, previous };
}

it('Long reads retain their landing through dwell and lift and only a new tap can spend', () => {
  const c = open(), before = economic(c);
  const { longPressS } = restData();
  for (const key of tools) {
    const { contact, lift, previous } = land(c, key);
    const waiting = bind(c);
    expect(select(waiting, contact)).toBe(waiting.carried);
    c.handRested(longPressS);
    const page = inspect(c, key, contact);
    expect(page.controls).toEqual(previous.controls);
    expect(lift(page, longPressS)).toBeNull();
    expect(c.ui().handDetail).toBeNull();
    expect(picture(c).page.controls).toEqual(previous.controls);
  }
  const slide = land(c, 'reroll');
  expect(slide.lift(slide.previous, 0, middle(slide.previous.controls.find(t => t.id === 'card:0')!.hit))).toBeNull();
  const cancel = land(c, 'reroll');
  c.handRested(longPressS);
  expect(cancel.lift(inspect(c, 'reroll', cancel.contact), longPressS, null)).toBeNull();
  expect(economic(c)).toEqual(before);
  const fresh = land(c, 'reroll');
  const tap = fresh.lift(fresh.previous, 0);
  expect(tap?.id).toBe(toolId('reroll'));
  const charge = c.state()!.charges.reroll;
  expect(c.act(tap!.id)).toBe('input');
  c.step();
  expect(c.state()!.charges.reroll).toBe(charge - 1);
});

it('Stale landings and conflicting focus leave the independent carried help and never issue an action', () => {
  const c = open(), before = economic(c);
  const { contact, previous, lift } = land(c, 'reroll');
  c.handRested(restData().longPressS);
  const input = bind(c);
  expect(select(input, { ...contact, tap: null })).toBe(input.carried);
  expect(select(input, { ...contact, rest: { ...contact.rest, enabled: !contact.rest.enabled } })).toBe(input.carried);
  expect(select(input, { ...contact, tap: { ...contact.tap!, screen: '' } })).toBe(input.carried);
  const moved = structuredClone(previous);
  moved.controls.find(t => t.id === contact.rest.id)!.hit.x += 1;
  expect(select(input, { ...contact, previous: moved })).toBe(input.carried);
  c.handFocus(previous.controls.find(t => t.id === toolId('hold'))!);
  const mixed = bind(c);
  expect(select(mixed, contact)).toBe(mixed.carried);
  expect(lift(previous, restData().longPressS)).toBeNull();
  expect(economic(c)).toEqual(before);
});

function settle(c: Core) {
  until(c, () => !!hand(c) && c.ui().handMoment?.name === 'rest'
    && c.state()!.run.gateTick >= hand(c)!.inputFrom);
}

it('Actual spent tools keep their dim reasons and Banish never borrows the reading route', () => {
  const c = open();
  for (const action of [toolId('reroll'), toolId('hold'), 'card:1', toolId('banish'), 'card:0']) {
    expect(c.act(action)).not.toBe('none');
    c.step();
    settle(c);
    if (c.screen().id === HAND_STANDARD.id && c.ui().handMode !== 'pick') {
      const mode = bind(c);
      expect(select(mode)).toBe(mode.carried);
    }
  }
  const ask = bind(c);
  const charge = c.state()!.charges.banish;
  expect(c.screen().id).toBe('banish_confirm');
  expect(select(ask)).toBe(ask.carried);
  expect(c.state()!.charges.banish).toBe(charge);
  expect(c.act('run.card.banish_confirm')).toBe('input');
  c.step();
  settle(c);
  expect(c.state()!.charges).toMatchObject({ reroll: 0, hold: 0, banish: 0 });
  const before = economic(c);
  for (const key of ['reroll', 'hold', 'banish'] as const) {
    route(c, key, 'mouse');
    expect(inspect(c, key).controls.find(t => t.id === toolId(key))!.enabled).toBe(false);
    c.handFocus(null);
    const hold = land(c, key);
    c.handRested(restData().longPressS);
    const page = inspect(c, key, hold.contact);
    expect(hold.lift(page, restData().longPressS)).toBeNull();
    const tap = land(c, key);
    expect(tap.lift(tap.previous, 0)).toBeNull();
    inspect(c, key);
    const dismiss = land(c, key);
    expect(dismiss.lift(dismiss.previous, 0)).toBeNull();
    expect(c.ui().handDetail).toBeNull();
  }
  expect(economic(c)).toEqual(before);
});

it('A missing measure or a mismatched source or binding returns the original object', () => {
  const c = open();
  const idle = bind(c);
  expect(select(idle)).toBe(idle.carried);
  c.handFocus(composed(c).controls.find(t => t.id === 'card:0')!);
  const card = bind(c);
  expect(select(card)).toBe(card.carried);
  route(c, 'reroll', 'mouse');
  const input = bind(c);
  const { room, carried, options } = input;
  let asks = 0;
  const absent = { ...room, sibling: () => { asks++; return null; } };
  expect(handQuay({ ...input, held: false, contact: null, room: absent })).toBe(carried);
  expect(asks).toBe(0);
  expect(select({ ...input, room: absent })).toBe(carried);
  expect(select({ ...input, room: { ...room, file: structuredClone(room.file) } })).toBe(carried);
  for (const change of [{ well: undefined }, { cut: undefined }, { iconWidth: undefined }, { scroll: undefined },
    { shut: undefined }, { deviceScale: NaN }, { overScene: false }, { words: () => '' }]) {
    expect(select({ ...input, options: { ...options, ...change } })).toBe(carried);
  }
  const duplicate = structuredClone(carried);
  duplicate.elements.push(duplicate.elements.find(panel)!);
  expect(select({ ...input, carried: duplicate })).toBe(duplicate);
  const edited = structuredClone(carried);
  edited.elements.find(e => e.kind === 'tool')!.box![0] += 1;
  expect(select({ ...input, carried: edited })).toBe(edited);
  const tagged = structuredClone(carried);
  c.prepareHand(room.file, tagged);
  expect(select({ ...input, carried: tagged })).toBe(tagged);
  c.handFocus(composed(c).controls.find(t => t.id === toolId('hold'))!);
  expect(select(input)).toBe(carried);
  for (const pct of [125, 150]) {
    c.setTextSize(pct);
    const large = bind(c);
    expect(large.room.file.text_scale).toBe(pct / 100);
    expect(select(large)).toBe(large.carried);
  }
});

it('An isolated covered submit credits only its exposed line and cannot backfill tools', () => {
  const c = open();
  route(c, 'reroll', 'mouse');
  const { carried, room, options, layout } = bind(c);
  const seal = c.prepareHand(room.file, carried);
  const page = compose(carried, layout, options);
  seal!(page).submit(page, surface);
  expect(close(c)).toEqual([FIRST_CARD]);
});

it('A different returned picture or an opaque cover cannot release an invisible line', () => {
  const { c, page, frame } = reading();
  frame!.submit(page, { ...surface, render: p => structuredClone(p) });
  const line = page.items.find(t => t.kind === 'text' && t.text.replace(/\s+/g, ' ').trim() === words(CARD_TOOLS));
  if (line?.kind !== 'text') throw new Error('Missing tools lesson');
  page.items.push({ kind: 'rect', rect: { ...line.rect }, fill: { ...line.color, alpha: 1 },
    stroke: null, strokeW: 0, radius: 0, alpha: 1 });
  frame!.submit(page, surface);
  expect(close(c)).toEqual([FIRST_CARD]);
});

it('Controller loss and pause interrupt a submit without spending or persisting it', () => {
  const { c, page, frame } = reading();
  const before = economic(c);
  frame!.submit(page, { ...surface, render(p) { c.setControllerLost(true); return p; } });
  expect(c.screen().id).toBe('controller_lost');
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  expect(c.act('pause')).not.toBe('none');
  c.step();
  expect(c.screen().id).toBe('pause');
  frame!.submit(page, surface);
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  settle(c);
  expect(economic(c)).toEqual(before);
  expect(close(c)).toEqual([]);
});

it('A relaid window rejects the old reading and a new visible submit alone can earn both', () => {
  for (const fresh of [false, true]) {
    const { c, page, frame, input } = reading();
    c.setWindow(windowOf('wide'));
    frame!.submit(page, surface);
    until(c, () => c.layout() !== input.layout && !c.state()!.run.frozen);
    settle(c);
    expect(select(input)).toBe(input.carried);
    frame!.submit(page, surface);
    if (fresh) {
      route(c, 'reroll', 'mouse');
      const next = picture(c);
      expect(next.frame!.current(next.input.room.file, next.page)).toBe(true);
      next.frame!.submit(next.page, surface);
    }
    expect(close(c)).toEqual(fresh ? [FIRST_CARD, CARD_TOOLS] : []);
  }
});

it('An inset window with neither bay and a sideways phone keep their own pages', () => {
  const reference = open();
  const wide = reference.window();
  const targets = picture(reference).page.controls.filter(t => tools.some(k => t.id === toolId(k)));
  const left = Math.min(...targets.map(t => t.hit.x)) / wide.deviceScale;
  const right = (wide.width - Math.max(...targets.map(t => t.hit.x + t.hit.width))) / wide.deviceScale;
  // Stress host: reserve the actual two side areas, not a smaller type size.
  const narrow = { ...wide, insets: { ...wide.insets, left, right } };
  for (const window of [narrow, windowOf('phoneSideways')]) {
    const c = createCore({ window, seed: SEED, handMoment: true });
    toHand(c);
    settle(c);
    expect(c.layout().family).toBe(window === narrow ? 'computer' : 'sideways_phone');
    const tool = composed(c).controls.find(t => t.id === toolId('reroll'))!;
    c.handFocus(tool);
    expect(c.ui().handFocus).toEqual({ tool: tool.name });
    const input = bind(c);
    expect(select(input)).toBe(input.carried);
    c.handFocus(null);
    expect(close(c)).toEqual([]);
  }
});
