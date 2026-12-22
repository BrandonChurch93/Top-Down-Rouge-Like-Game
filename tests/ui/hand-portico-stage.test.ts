// Screen 15, on earned hands only. The display's readiness and return value
// are inputs here, not evidence of a browser paint or GPU texture residency.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { restData } from '../../src/app/hand-moment/data';
import { handPortico } from '../../src/app/hand-portico';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { STEER_GRID } from '../../src/sim/contract/index';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { firstHandLesson, handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { layoutsOf, loadedLayout, loadLayout, type LayoutElement } from '../../src/ui/layouts';
import { needOf, widths, wordWidth } from '../../src/ui/own-words';
import { blockRect, unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const captions = [FIRST_CARD, CARD_TOOLS];
const family = 'computer', pct = 125;
const surface = { visible: () => true, render: (p: Composed) => p };
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => captions.includes(k));
const lesson = (moment: string, size = pct) => loadedLayout('teach_captions', moment, family, size)!;
const hand = (c: Core) => {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
beforeAll(async () => {
  await widths();
  for (const [id, moment] of layoutsOf(['level_up', 'banish_confirm'], family, pct)) {
    await loadLayout(id, moment, family, pct);
  }
  for (const m of Object.values(HAND_MOMENTS)) for (const p of [handRoomPct(), pct]) {
    await loadLayout('teach_captions', m, family, p);
  }
});

function until(c: Core, done: () => boolean) {
  const limit = handLimit();
  let n = 0;
  while (!done() && n < limit) { c.step(); n++; }
  expect(done()).toBe(true);
  return n;
}
function ready(c: Core) {
  until(c, () => !!hand(c) && !c.state()!.run.frozen && !c.state()!.run.pause
    && c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c)!.inputFrom);
}
function open() {
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  c.setTextSize(pct);
  c.setAttached({ keyboard: true, controller: true });
  c.setRideDevice('keys');
  toHand(c);
  ready(c);
  expect([hand(c)?.handNo, c.store.textSizePct(), seen(c)]).toEqual([FIRST, pct, []]);
  return c;
}
function close(c: Core) {
  const previous = hand(c)!.handNo;
  expect(c.act('card:0')).toBe('input');
  until(c, () => hand(c)?.handNo !== previous);
  expect(c.state()!.run.end).toBeNull();
}
function earnSecond(c: Core) {
  // As on the Sill ride, steer to real gems. No queued level or account edits.
  const steps = until(c, () => {
    if (hand(c) || c.state()!.run.end) return true;
    const { rider, field } = c.state()!;
    let nearest = Infinity, x = 0, y = 0;
    for (const { pos } of field.gems) {
      const dx = pos.x - rider.pos.x, dy = pos.y - rider.pos.y;
      const length = Math.hypot(dx, dy);
      if (length > 0 && length < nearest) { x = dx / length; y = dy / length; nearest = length; }
    }
    c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    return false;
  });
  c.steer(0, 0);
  expect(hand(c)?.handNo).toBe(FIRST + 1);
  ready(c);
  return steps;
}

function bind(core: Core) {
  const screen = core.screen(), layout = core.layout(), ui = core.ui(), state = core.state()!;
  const get = (id: string, m: string) => loadedLayout(id, m, layout.family, core.store.textSizePct());
  const sibling = (m: string) => get(screen.id, m);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const view = core.view(), flashing = core.flashing();
  const bare = bound(screen.id, room.file, state, ui, !core.fixed(), room.sibling, view, flashing);
  const carried = overRide(underBanner(screen.id, core.saveStands(), bare, get)!);
  const options: ComposeOptions = {
    overScene: core.state() !== null, words, nameOf, deviceScale: core.window().deviceScale, scroll: {}, shut: core.shut,
    cut: part => COMMITTED.parts[part] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h),
  };
  return { core, screen, layout, state, ui, room, view, flashing, carried, options };
}
type Input = ReturnType<typeof bind>;
type Contact = Parameters<typeof handPortico>[0]['contact'];
const select = (input: Input, contact: Contact = null) => handPortico({ ...input, contact });
const lit = (item: Item): item is Extract<Item, { kind: 'text' }> =>
  item.kind === 'text' && item.alpha > 0 && item.color.alpha > 0;
const shown = (p: Composed, key: string) => p.items.filter(lit).filter(i =>
  i.text.replace(/\s+/g, ' ').trim() === words(key));
const printed = (p: Composed) => captions.flatMap(k => shown(p, k).map(() => words(k)));
const help = (e: LayoutElement) => e.part === 'tooltip' && e.name.startsWith('detail tool ');
const right = (a: Rect) => a.x + a.width;
const foot = (a: Rect) => a.y + a.height;
const apart = (a: Rect, b: Rect, gap = 0) => right(a) + gap <= b.x || right(b) + gap <= a.x
  || foot(a) + gap <= b.y || foot(b) + gap <= a.y;
const inside = (r: Rect, area: Rect) => r.x >= area.x && r.y >= area.y && right(r) <= right(area) && foot(r) <= foot(area);
function draw(c: Core, current = true, kitReady = true, contact: Contact = null) {
  const input = bind(c);
  const { room, carried, screen, layout, state, ui, options } = input;
  const snapshot = () => JSON.stringify([room.file, state, ui, layout, options.scroll, lesson(HAND_MOMENTS.first),
    lesson(HAND_MOMENTS.second), lesson(HAND_MOMENTS.first, handRoomPct())]);
  const before = snapshot(), original = JSON.stringify(carried);
  const laid = current ? select(input, contact) : carried;
  expect(snapshot() === before && JSON.stringify(carried) === original).toBe(true);
  const key = JSON.stringify([screen, false, layout, c.store.textSizePct(), options.scroll, c.saveStands(), laid.elements]);
  expect(key.includes('carried hand lesson/')).toBe(false);
  const prior = compose(carried, layout, options);
  const seal = c.prepareHand(room.file, laid);
  const page = compose(laid, layout, options);
  expect(COMMITTED_FAULTS).toEqual([]);
  for (const item of page.items) if (item.kind !== 'text' && item.piece
      && ['plate.lesson', 'tooltip'].includes(item.piece.part)) expect(rowOf(COMMITTED, item.piece)).not.toBeNull();
  const frame = kitReady ? seal?.(page) : undefined;
  expect(snapshot() === before).toBe(true);
  expect(page.controls).toEqual(prior.controls);
  const box = (e: LayoutElement) => {
    const [x, y, width, height] = e.box!;
    return blockRect(layout, { x: x!, y: y!, width: width!, height: height! });
  };
  return { input, laid, box, page, prior, frame, key };
}
type Picture = ReturnType<typeof draw>;
function inspect(c: Core, pic: Picture, due: string[]) {
  const { page, prior, laid, input, box } = pic;
  expect(printed(page), 'Complete visible instructions').toEqual(due.map(k => words(k)));
  const lessonPlate = platesOf(laid.elements).find(p => p.lines.some(l => l.text_key === CARD_TOOLS))!;
  const [line] = lessonPlate.lines, rect = box(lessonPlate.plate);
  const model = platesOf(lesson(HAND_MOMENTS.first).elements).find(p => p.lines[0]?.text_key === CARD_TOOLS)!;
  expect([line!.size, line!.style, line!.scales]).toEqual([model.lines[0]!.size, model.lines[0]!.style, model.lines[0]!.scales]);
  const need = needOf(line!, laid)!;
  expect(line!.lines).toBe(need.lines);
  expect(line!.box![3]).toBeGreaterThanOrEqual(need.height);
  const word = shown(page, CARD_TOOLS)[0]!;
  expect(inside(rect, input.layout.safe) && inside(word.rect, rect)).toBe(true);
  expect(word.fit ?? 1).toBeGreaterThanOrEqual(1);
  for (const row of word.told ?? word.text.split('\n')) {
    expect(wordWidth(line!, laid, row)!).toBeLessThanOrEqual(line!.box![2]!);
  }
  const gap = inputs.rule.rows_clear_pt * unitsPerPt(input.layout.family) * input.layout.pxPerUnit;
  const clear = handRoom(lesson(HAND_MOMENTS.first, handRoomPct()))! * input.layout.pxPerUnit;
  for (const card of handCards(laid.elements)) expect(rect.y - foot(box(card))).toBeGreaterThanOrEqual(clear);
  for (const target of page.controls) for (const r of [target.drawn, target.hit, ...target.over.map(o => o.rect)]) {
    expect(apart(rect, r, gap)).toBe(true);
  }
  for (const panel of laid.elements.filter(help)) expect(apart(rect, box(panel), gap)).toBe(true);
  for (const k of due) for (const item of shown(page, k)) {
    expect(page.items.slice(page.items.indexOf(item) + 1).filter(i => i.alpha > 0 && !apart(i.rect, item.rect))).toEqual([]);
  }
  // A new instruction may not move even an unlabelled part of an offer or HUD.
  expect(page.items.slice(0, prior.items.length)).toEqual(prior.items);
  for (const item of prior.items.filter(lit)) expect(apart(rect, item.rect, gap)).toBe(true);
  expect(pic.frame?.current(input.room.file, page)).toBe(true);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual(due);
}

function read(c: Core, base: Picture) {
  const reroll = base.page.controls.find(t => t.id === 'run.card.tool_reroll')!;
  c.handFocus(reroll);
  const focus = draw(c);
  c.handFocus(null);
  const clear = draw(c);
  expect(shown(focus.page, 'run.card.help_reroll')).toHaveLength(1);
  expect(shown(clear.page, 'run.card.help_reroll')).toHaveLength(0);
  expect(focus.page.controls).toEqual(base.page.controls);
  expect(clear.page.controls).toEqual(base.page.controls);
  const offers = captureHandFaces(c.state()!);
  console.log('Portico', JSON.stringify({ hand: hand(c)!.handNo, safe: c.layout().safe,
    offers: offers.map(o => [o.card.item, o.card.rank, o.badges, o.partners, o.mount?.id]),
    controls: base.page.controls.map(t => [t.id, t.hit]), words: base.page.items.filter(lit).map(t => [t.text, t.rect]),
    help: focus.laid.elements.filter(help).map(focus.box),
    plates: [base, focus, clear].map(v => platesOf(v.laid.elements).map(p => v.box(p.plate))) }));
  return [base, focus, clear];
}

it('The opening computer deal explains charges through Reroll help and never repeats them after a visible close', () => {
  const c = open(), shots = read(c, draw(c));
  for (const shot of shots) inspect(c, shot, captions);
  const last = shots.at(-1)!;
  last.frame!.submit(last.page, surface);
  expect(seen(c)).toEqual([]);
  close(c);
  expect(seen(c)).toEqual(captions);
  earnSecond(c);
  expect(last.frame!.current(last.input.room.file, last.page)).toBe(false);
  last.frame!.submit(last.page, surface);
  const second = draw(c);
  expect(printed(second.page)).toEqual([]);
  expect(second.frame).toBeUndefined();
  expect(seen(c)).toEqual(captions);
});

it('The next earned computer deal shows the deferred charge instruction alone and credits it only on close', () => {
  const c = open(), first = draw(c, false);
  first.frame!.submit(first.page, surface);
  expect(seen(c)).toEqual([]);
  close(c);
  expect(seen(c)).toEqual([FIRST_CARD]);
  const steps = earnSecond(c);
  expect(steps).toBeGreaterThan(0);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual([CARD_TOOLS]);
  const shots = read(c, draw(c));
  for (const shot of shots) inspect(c, shot, [CARD_TOOLS]);
  const last = shots.at(-1)!;
  last.frame!.submit(last.page, surface);
  expect(seen(c)).toEqual([FIRST_CARD]);
  close(c);
  expect(seen(c)).toEqual(captions);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(2);
});

const centre = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
function land(c: Core, previous: Composed, id = 'run.card.tool_reroll') {
  const tool = previous.controls.find(t => t.id === id)!;
  const point = centre(tool.hit), screen = c.screen();
  const rest = { pointer: 1, id, enabled: tool.enabled };
  const hit = (page: Composed, p: typeof point) => [...page.controls].reverse().find(t =>
    !t.unseen && p.x >= t.hit.x && p.y >= t.hit.y && p.x < right(t.hit) && p.y < foot(t.hit)) ?? null;
  expect(hit(previous, point)).toBe(tool);
  const taps = new TapWatch();
  expect(c.handRest(tool)).toBe(true);
  taps.begin({ ...point, id, pointer: rest.pointer, screen: screen.id + '/' + screen.moment, along: undefined });
  const contact = { rest, previous, tap: taps.waiting(rest.pointer) };
  function lift(page: Composed, seconds: number, end: typeof point | null = point) {
    const stick = playerStick(k => c.store.setting(k));
    stick.fit(c.layout().scale * c.window().deviceScale);
    if (end) taps.stays(rest.pointer, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
    const tap = releaseHand(c, taps, rest, rest.pointer, end !== null, seconds, p => hit(page, p), end);
    expect(taps.waits(rest.pointer)).toBe(false);
    return tap;
  }
  return { contact, lift };
}

it('A long tool read keeps its original landing and charge through release slide and cancel before a fresh tap', () => {
  const c = open(), base = draw(c);
  const keep = () => structuredClone([hand(c), c.state()!.charges, c.state()!.build, c.state()!.xp, seen(c)]);
  const before = keep(), { longPressS } = restData();
  // No promotion from an ordinary landing (e.g. a form became ready mid-press).
  const ordinary = draw(c, false), cold = land(c, ordinary.page);
  const waiting = bind(c);
  expect(select(waiting, cold.contact)).toBe(waiting.carried);
  expect(cold.lift(ordinary.page, 0, null)).toBeNull();
  const { contact, lift } = land(c, base.page);
  const pressed = draw(c, true, true, contact);
  expect(pressed.page.controls).toEqual(base.page.controls);
  expect(printed(pressed.page)).toEqual(captions.map(k => words(k)));
  c.handRested(longPressS);
  const held = draw(c, true, true, contact);
  inspect(c, held, captions);
  expect(shown(held.page, 'run.card.help_reroll')).toHaveLength(1);
  expect(held.page.controls).toEqual(base.page.controls);
  const mixed = bind(c);
  expect(select(mixed, { ...contact, tap: null })).toBe(mixed.carried);
  held.frame!.submit(held.page, surface);
  expect(lift(held.page, longPressS)).toBeNull();
  expect(c.ui().handDetail).toBeNull();
  const clear = draw(c);
  expect(shown(clear.page, 'run.card.help_reroll')).toHaveLength(0);
  expect(clear.page.controls).toEqual(base.page.controls);
  const card = clear.page.controls.find(t => t.id === 'card:0')!;
  for (const end of [centre(card.hit), null]) expect(land(c, clear.page).lift(clear.page, 0, end)).toBeNull();
  expect(keep()).toEqual(before);
  const tap = land(c, clear.page, card.id).lift(clear.page, 0);
  expect(tap?.id).toBe(card.id);
  expect(c.act(tap!.id, tap!.along)).toBe('input');
  until(c, () => hand(c)?.handNo !== FIRST);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(1);
  expect(seen(c)).toEqual(captions);
});

it('No early swapped hidden resized interrupted paused or post-choice picture earns the tools instruction', () => {
  const c = open(), old = draw(c);
  expect(draw(c, true, false).frame).toBeUndefined();
  old.frame!.submit(old.page, { ...surface, visible: () => false });
  old.frame!.submit(old.page, { ...surface, render: p => structuredClone(p) });
  c.setWindow(windowOf('wide'));
  old.frame!.submit(old.page, surface);
  until(c, () => c.layout() !== old.input.layout && !c.state()!.run.frozen);
  ready(c);
  expect(select(old.input)).toBe(old.input.carried);
  old.frame!.submit(old.page, surface);
  const interrupted = draw(c);
  interrupted.frame!.submit(interrupted.page, { ...surface, render(p) { c.setControllerLost(true); return p; } });
  expect(select(interrupted.input)).toBe(interrupted.input.carried);
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  c.steer(0, 0);
  ready(c);
  const paused = draw(c);
  expect(c.act('pause')).toBe('input');
  c.step();
  expect(c.state()!.run.pause).not.toBeNull();
  paused.frame!.submit(paused.page, surface);
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  expect(c.state()!.run.gateTick).toBeLessThan(hand(c)!.inputFrom);
  const early = bind(c);
  expect(select(early)).toBe(early.carried);
  ready(c);
  const standing = draw(c);
  expect(c.act('card:0')).toBe('input');
  c.step();
  expect(c.ui().handMoment?.name).toBe('choice');
  standing.frame!.submit(standing.page, surface);
  until(c, () => hand(c)?.handNo !== FIRST);
  expect(seen(c)).toEqual([]);
});

it('Banish keeps the prompt independent and spends only on confirmation without accepting the previous hand receipt', () => {
  const c = open(), original = draw(c), charges = structuredClone(c.state()!.charges);
  const cards = structuredClone(hand(c)!.cards);
  expect(c.act('run.card.tool_hold')).toBe('screen');
  const hold = bind(c);
  expect(select(hold)).toBe(hold.carried);
  original.frame!.submit(original.page, surface);
  expect(c.act('run.card.tool_hold')).toBe('screen');
  for (const action of ['run.card.cancel', 'run.card.banish_confirm']) {
    const now = draw(c);
    expect(c.act('run.card.tool_banish')).toBe('screen');
    const mode = bind(c);
    expect(select(mode)).toBe(mode.carried);
    expect(c.act('card:0')).toBe('input');
    c.step();
    expect(c.screen().id).toBe('banish_confirm');
    const ask = bind(c);
    expect(select(ask)).toBe(ask.carried);
    now.frame!.submit(now.page, surface);
    expect(c.state()!.charges).toEqual(charges);
    expect(c.act(action)).toBe('input');
    c.step();
    ready(c);
    if (action === 'run.card.cancel') {
      expect(hand(c)!.cards).toEqual(cards);
      expect(c.state()!.charges).toEqual(charges);
    } else {
      now.frame!.submit(now.page, surface);
      expect(c.state()!.charges).toEqual({ ...charges, banish: charges.banish - 1 });
    }
  }
  expect(seen(c)).toEqual([]);
  close(c);
  expect(seen(c)).toEqual([]);
});

it('A cover after seal withholds just the covered words and the next earned hand can still explain charges', () => {
  const c = open(), { frame, page } = draw(c);
  const tool = shown(page, CARD_TOOLS)[0]!;
  page.items.push({ kind: 'rect', rect: { ...tool.rect }, fill: { ...tool.color, alpha: 1 },
    stroke: null, strokeW: 0, radius: 0, alpha: 1 });
  frame!.submit(page, surface);
  expect(seen(c)).toEqual([]);
  close(c);
  expect(seen(c)).toEqual([FIRST_CARD]);
  c.setRideDevice('controller');
  const steps = earnSecond(c);
  const second = draw(c);
  inspect(c, second, [CARD_TOOLS]);
  console.log('Portico earned', steps, c.state()!.xp.level, c.ui().lesson?.device);
  second.frame!.submit(second.page, surface);
  close(c);
  expect(seen(c)).toEqual(captions);
});

it('Only the pristine held sibling at computer Text 125 can extend a carried frame', () => {
  const c = open(), input = bind(c);
  expect(select({ ...input, room: { ...input.room, sibling: () => null } })).toBe(input.carried);
  expect(select({ ...input, room: { ...input.room, file: structuredClone(input.room.file) } })).toBe(input.carried);
  const altered = structuredClone(input.carried);
  altered.elements.push({ name: 'occupied', role: 'read', box: [...altered.elements.find(e => e.dim === 'play')!.box!] });
  expect(select({ ...input, carried: altered })).toBe(altered);
  const page = select(input);
  expect(page.elements.length).toBe(input.carried.elements.length + 1);
  expect(input.carried.elements.every((e, i) => page.elements[i] === e)).toBe(true);
  expect(select({ ...input, carried: page })).toBe(page);
  for (const size of [100, 150]) {
    c.setTextSize(size);
    expect(select(input)).toBe(input.carried);
  }
  expect(seen(c)).toEqual([]);
});
