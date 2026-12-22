// Real hands only. The surface below is a synchronous receipt, not WebGL.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { restData } from '../../src/app/hand-moment/data';
import { TapWatch, type Tap } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { handBower } from '../../src/ui/binders/g2/hand-bower';
import { FIRST, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import input from '../../src/ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { inkAir, kitInset } from '../../src/ui/sheet-inset';
import { needOf, widestPiece, widths, wordWidth } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });
const reroll = 'run.card.tool_reroll';
const help = 'run.card.help_reroll';
const gap = input.rule.rows_clear_pt;
const right = (r: Rect) => r.x + r.width;
const bottom = (r: Rect) => r.y + r.height;
const box = ({ x, y, width, height }: Rect) => [x, y, width, height];
const middle = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const targets = (page: Composed) => page.controls.map(c =>
  [c.id, c.enabled, c.unseen, c.hit, c.drawn, c.over.map(o => o.rect)]);
const hand = (c: Core) => {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
const facts = (c: Core) => structuredClone([hand(c), c.state()!.build, c.state()!.charges,
  c.state()!.xp, c.ui().lessonsSeen, c.replay()!.inputs.filter(i =>
    ['pick', 'reroll', 'hold', 'banish', 'skip'].includes(i.type))]);

function deal() {
  const c = createCore({ window: windowOf('phoneUpright'), seed: SEED, handMoment: true });
  c.setTextSize(150);
  toHand(c);
  for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) c.step();
  expect([c.layout().family, c.store.textSizePct(), c.window().touch, c.ui().handMoment?.name,
    hand(c)?.handNo, hand(c)?.cards.length]).toEqual(['upright_phone', 150, true, 'rest', FIRST, 3]);
  return c;
}

function bind(c: Core) {
  const screen = c.screen(), state = c.state()!, ui = c.ui(), layout = c.layout();
  const pct = c.store.textSizePct(), view = c.view(), flashing = c.flashing();
  const file = formMoment(screen.id, screen.moment!, layout.family, pct);
  const held = new Map<string, LayoutFile>();
  for (const name of new Set([file, HAND_STANDARD.moment]))
    held.set(name, layoutFile(screen.id, name, layout.family, pct / 100));
  const room = roomUnderBanner(screen.id, held.get(file)!, screen.moment, c.banner(), m => held.get(m) ?? null);
  const carried = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing);
  const options: ComposeOptions = { overScene: true, deviceScale: c.window().deviceScale, scroll: {},
    cut: part => COMMITTED.parts[part] !== undefined, well: (piece, r) => wellOf(COMMITTED, piece, r),
    iconWidth: (piece, h) => iconWidth(COMMITTED, piece, h), words, nameOf, shut: c.shut };
  return { core: c, state, ui, screen, room, carried, view, flashing, layout, options };
}
type Contact = { previous: Composed; rest: { pointer: number; id: string; enabled: boolean }; tap: Tap | null };
const isPanel = (e: LayoutElement) => e.part === 'tooltip' && e.name === 'detail tool reroll';
function picture(c: Core, contact: Contact | null) {
  const reading = bind(c);
  const { room, carried, layout, options, ui, state } = reading;
  const snapshot = () => JSON.stringify([room.file, carried, layout, ui, state.run.overlay,
    state.charges, state.build, state.xp, contact, options.scroll]);
  const before = snapshot();
  const laid = handBower({ ...reading, held: true, contact });
  expect(snapshot() === before).toBe(true);
  expect(laid.elements.filter(e => !isPanel(e))).toEqual(carried.elements.filter(e => !isPanel(e)));
  const key = JSON.stringify([reading.screen, layout, c.store.textSizePct(), options.scroll,
    c.saveStands(), laid.elements]);
  expect(key).not.toContain('carried hand lesson/');
  const seal = c.prepareHand(room.file, laid);
  const page = compose(laid, layout, options);
  // Model the fully held kit, never load textures or mark a lesson as shown.
  const frame = seal?.(page);
  const submitted: Composed[] = [];
  const render = (p: Composed) => { submitted.push(p); return p; };
  if (frame) frame.submit(page, { visible: () => true, render });
  else render(page);
  expect(submitted[0]).toBe(page);
  return { page, laid, reading };
}
function hit(page: Composed, p: { x: number; y: number }) {
  return [...page.controls].reverse().find(t => !t.unseen && p.x >= t.hit.x && p.x < right(t.hit)
    && p.y >= t.hit.y && p.y < bottom(t.hit)) ?? null;
}
function land(c: Core) {
  const previous: Composed = picture(c, null).page;
  const tool = previous.controls.find(t => t.id === reroll)!;
  const start = middle(tool.hit);
  expect(c.pressed(start)).toBe(true);
  c.setRideDevice('touch');
  expect(hit(previous, start)).toBe(tool);
  expect(c.handRest(tool)).toBe(true);
  const taps = new TapWatch(), rest = { pointer: 1, id: tool.id, enabled: tool.enabled };
  taps.begin({ ...start, id: tool.id, pointer: rest.pointer, screen: c.screen().id + '/' + c.screen().moment,
    along: (start.x - tool.drawn.x) / tool.drawn.width });
  const contact = { previous, rest, tap: taps.waiting(rest.pointer) };
  function lift(page: Composed, seconds: number, end: typeof start | null = start) {
    const stick = playerStick(name => c.store.setting(name));
    stick.fit(c.layout().scale * c.window().deviceScale);
    if (end) taps.stays(rest.pointer, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
    return releaseHand(c, taps, rest, rest.pointer, !!end, seconds, p => hit(page, p), end);
  }
  return { contact, previous, lift };
}

// Scan the entire safe area, not just the gap above the finger. Slide a plate
// left until it reaches the guard or a right edge, then up to a bottom edge.
// Omitting art from this upper bound can only give the tooltip MORE space.
function freeHeight(safe: Rect, obstacles: Rect[], width: number) {
  let best = 0;
  for (const x of [safe.x + gap, ...obstacles.map(r => right(r) + gap)]) {
    if (x < safe.x + gap || x + width > right(safe) - gap) continue;
    const blocks = obstacles.filter(r => right(r) + gap > x && r.x - gap < x + width);
    for (const y of [safe.y + gap, ...blocks.map(r => bottom(r) + gap)]) {
      if (y < safe.y + gap) continue;
      const stop = Math.min(bottom(safe), ...blocks.filter(r => bottom(r) + gap > y).map(r => r.y));
      best = Math.max(best, stop - gap - y);
    }
  }
  return best;
}

function inspect(c: Core) {
  const economic = facts(c);
  const { contact, previous, lift } = land(c);
  const { longPressS } = restData();
  c.handRested(longPressS);
  expect(c.ui().handDetail).toEqual({ tool: 'tool reroll' });
  const { page, laid, reading } = picture(c, contact);
  expect(targets(page)).toEqual(targets(previous));
  const { layout, carried } = reading;
  const d = c.window().deviceScale;
  const points = (r: Rect) => ({ x: r.x / d, y: r.y / d, width: r.width / d, height: r.height / d });
  const rect = (el: LayoutElement) => {
    const [x, y, width, height] = el.box!;
    return points(blockRect(layout, { x: x!, y: y!, width: width!, height: height! }));
  };
  const panels = laid.elements.filter(isPanel);
  expect(panels).toHaveLength(1);
  const panel = panels[0]!, line = panel.children!.find(e => e.text_key === help)!;
  const plate = rect(panel), safe = points(layout.safe);
  const native = carried.elements.find(isPanel)!.children!.find(e => e.text_key === help)!;
  expect(sizeAt(line, laid)).toBe(sizeAt(native, carried));
  const text = page.items.filter(i => i.kind === 'text' && i.text === words(help) && i.alpha * i.color.alpha > 0);
  expect(text).toHaveLength(1);
  const shown = text[0]!;
  const offsets = [plate.x - safe.x, plate.y - safe.y, right(safe) - right(plate), bottom(safe) - bottom(plate)];
  const protectedBoxes = previous.controls.filter(t => !t.unseen).flatMap(t =>
    [t.hit, t.drawn, ...t.over.map(o => o.rect)].map(r => ({ name: t.id, r: points(r) })));
  for (const { plate: p } of platesOf(laid.elements)) if (!p.hidden) protectedBoxes.push({ name: p.name, r: rect(p) });
  for (const item of previous.items) {
    if (item.alpha <= 0) continue;
    if (item.kind === 'text') protectedBoxes.push({ name: item.text, r: points(item.rect) });
    else if (item.piece && item.piece.part !== 'panel.frame')
      protectedBoxes.push({ name: item.piece.part, r: points(item.rect) });
  }
  const collisions = protectedBoxes.filter(({ r }) => r.x < right(plate) + gap && right(r) + gap > plate.x
    && r.y < bottom(plate) + gap && bottom(r) + gap > plate.y).map(b => b.name);
  const inset = kitInset(panel, laid), air = inkAir(line, laid);
  const available = safe.width - 2 * (gap + inset);
  const full = wordWidth(line, laid)!;
  const minimum = widestPiece(line, laid)! + 2 * inset;
  const demand = needOf({ ...line, box: [0, 0, available, 0] }, laid)!;
  const parts = words(help).split(' ');
  const twoLines = Math.min(...parts.slice(1).map((_, i) => Math.max(
    wordWidth(line, laid, parts.slice(0, i + 1).join(' '))!,
    wordWidth(line, laid, parts.slice(i + 1).join(' '))!))) + 2 * inset;
  const controls = previous.controls.filter(t => !t.unseen).map(t => [t.id, ...box(points(t.drawn))]);
  const hard = previous.controls.filter(t => !t.unseen).map(t => points(t.drawn));
  for (const t of previous.items) if (t.alpha > 0 && (t.kind === 'text' ? t.color.alpha > 0 :
    t.piece?.part === 'seal' || t.piece?.part === 'panel.crest')) hard.push(points(t.rect));
  const complete = shown.kind === 'text' && !shown.clip && (shown.fit ?? 1) >= 1
    && shown.sizePx === sizeAt(native, carried) * layout.pxPerUnit
    && (shown.told ?? [shown.text]).join('').replace(/[\s\u2060]/g, '') === words(help).replace(/[\s\u2060]/g, '');
  const evidence = { hand: hand(c)!.handNo, safe: box(safe), plate: box(plate), offsets, controls, collisions,
    full, available, minimum, demand, inset, air, size: sizeAt(line, laid), complete, twoLines,
    lines: shown.kind === 'text' ? shown.told : null, heightAtTwo: freeHeight(safe, hard, twoLines),
    maxHeight: freeHeight(safe, hard, minimum), atWidth: freeHeight(safe, hard, plate.width),
    words: previous.items.flatMap(t => t.kind === 'text' && t.alpha > 0 ? [[t.text, ...box(points(t.rect))]] : []) };
  expect(lift(page, longPressS)).toBeNull();
  expect(c.ui().handDetail).toBeNull();
  expect(targets(picture(c, null).page)).toEqual(targets(previous));
  expect(facts(c)).toEqual(economic);
  return { evidence, fits: complete && offsets.every(v => v >= gap) && collisions.length === 0 };
}

it('Held Reroll leaves a clear padded plate on the upright phone at large text', () => {
  const c = deal();
  const reads = [inspect(c)];
  expect(c.act('card:0')).toBe('input');
  // No XP grant or queued hand. If the fight ends early, report that endpoint.
  for (let i = 0; i < handLimit(); i++) {
    const h = hand(c);
    if (h && h.handNo === FIRST + 1 && c.ui().handMoment?.name === 'rest'
      && c.state()!.run.gateTick >= h.inputFrom) {
      reads.push(inspect(c));
      break;
    }
    if (!c.step() || c.state()?.run.end || c.state()?.run.pause) break;
  }
  const evidence = { reads: reads.map(r => r.evidence), end: c.screen() };
  expect(reads.every(r => r.fits), 'Padded plate clearance in handset points ' + JSON.stringify(evidence)).toBe(true);
});

it('A slide and a cancelled reading spend nothing before the next deliberate tap', () => {
  const c = deal(), before = facts(c);
  const slide = land(c);
  expect(slide.lift(slide.previous, 0, middle(slide.previous.controls.find(t => t.id === 'card:0')!.hit))).toBeNull();
  const cancel = land(c);
  c.handRested(restData().longPressS);
  expect(cancel.lift(picture(c, cancel.contact).page, restData().longPressS, null)).toBeNull();
  expect(facts(c)).toEqual(before);
  const press = land(c);
  const tap = press.lift(press.previous, 0);
  expect(tap?.id).toBe(reroll);
  const count = c.state()!.charges.reroll;
  expect(c.act(tap!.id)).toBe('input');
  c.step();
  expect(c.state()!.charges.reroll).toBe(count - 1);
});

function live() {
  const c = deal();
  const press = land(c);
  c.handRested(restData().longPressS);
  const input = { ...bind(c), held: true, contact: press.contact };
  return { c, input, press };
}

it('Both earned hands keep the complete native line box with ink inside the kit', () => {
  const c = deal();
  for (const number of [FIRST, FIRST + 1]) {
    if (number !== FIRST) {
      expect(c.act('card:0')).toBe('input');
      for (let n = 0; n < handLimit(); n++) {
        const h = hand(c);
        if (h?.handNo === number && c.ui().handMoment?.name === 'rest'
          && c.state()!.run.gateTick >= h.inputFrom) break;
        c.step();
      }
    }
    expect(hand(c)?.handNo).toBe(number);
    const press = land(c);
    c.handRested(restData().longPressS);
    const { page, laid, reading } = picture(c, press.contact);
    const original = reading.carried.elements.find(isPanel)!;
    const plate = laid.elements.find(isPanel)!;
    expect(plate).not.toBe(original);
    const line = plate.children![0]!, native = original.children![0]!;
    expect({ ...line, box: native.box }).toEqual(native);
    expect(line.box!.slice(2)).toEqual(native.box!.slice(2));
    const [x, y, w, h] = line.box!, inset = kitInset(plate, laid), air = inkAir(line, laid);
    for (const dist of [x!, y! + air.over, plate.box![2]! - x! - w!, plate.box![3]! - y! - h! + air.under])
      expect(dist).toBeCloseTo(inset);
    const shown = page.items.find(t => t.kind === 'text' && t.text === words(help));
    expect(shown?.kind).toBe('text');
    if (shown?.kind === 'text') {
      expect(shown.told!.join(' ')).toBe(words(help));
      for (const row of shown.told!) expect(wordWidth(line, laid, row)!).toBeLessThanOrEqual(w!);
    }
    expect(targets(page)).toEqual(targets(press.previous));
    expect(press.lift(page, restData().longPressS)).toBeNull();
  }
});

it('A missing form or contact and an altered landing leave the carried object alone', () => {
  const { c, input, press } = live();
  const { carried, room, contact } = input;
  const before = facts(c);
  expect(handBower(input)).not.toBe(carried);
  expect(handBower({ ...input, held: false })).toBe(carried);
  expect(handBower({ ...input, room: { ...room, sibling: () => null } })).toBe(carried);
  expect(handBower({ ...input, contact: null })).toBe(carried);
  expect(handBower({ ...input, contact: { ...contact, tap: null } })).toBe(carried);
  const tap = { ...contact.tap!, ...middle(press.previous.controls.find(t => t.id === 'card:0')!.hit) };
  expect(handBower({ ...input, contact: { ...contact, tap } })).toBe(carried);
  const ambiguous = { ...carried, elements: [...carried.elements, carried.elements.find(isPanel)!] };
  expect(handBower({ ...input, carried: ambiguous })).toBe(ambiguous);
  c.setTextSize(125);
  expect(handBower(input)).toBe(carried);
  expect(press.lift(press.previous, restData().longPressS, null)).toBeNull();
  expect(facts(c)).toEqual(before);
});

it('Relayout rejects the prior reading without changing the hand or its charges', () => {
  const { c, input, press } = live(), before = facts(c);
  c.setWindow(windowOf('phoneSideways'));
  for (let i = 0; i < handLimit() && c.layout() === input.layout; i++) c.step();
  expect(c.layout()).not.toBe(input.layout);
  expect(handBower(input)).toBe(input.carried);
  expect(press.lift(press.previous, restData().longPressS, null)).toBeNull();
  expect(facts(c)).toEqual(before);
});

it('Controller loss and pause block the held offer and cannot confirm it', () => {
  const { c, input, press } = live(), before = facts(c);
  c.setControllerLost(true);
  expect(handBower(input)).toBe(input.carried);
  expect(press.lift(press.previous, restData().longPressS, null)).toBeNull();
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  expect(c.act('pause')).not.toBe('none');
  c.step();
  expect(c.screen().id).toBe('pause');
  expect(handBower(input)).toBe(input.carried);
  expect(facts(c)).toEqual(before);
});

it('Switching to Banish cannot reuse held Reroll or spend before a choice', () => {
  const { c, input, press } = live(), before = facts(c);
  expect(press.lift(press.previous, restData().longPressS, null)).toBeNull();
  expect(c.act('run.card.tool_banish')).toBe('screen');
  expect(c.ui().handMode).toBe('banish');
  expect(handBower(input)).toBe(input.carried);
  expect(c.act('run.card.tool_banish')).toBe('screen');
  expect(c.ui().handMode).toBe('pick');
  expect(facts(c)).toEqual(before);
});
