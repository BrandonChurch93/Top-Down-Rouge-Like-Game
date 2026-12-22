// Headless handoff at the real compose/submit seam. Nothing writes XP,
// offers, focus facts or taught words into the simulation or the account.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, SETTINGS, type Core } from '../../src/app/core';
import { createSpire } from '../../src/app/hand-spire';
import { restData } from '../../src/app/hand-moment/data';
import { Thumbs } from '../../src/app/inputs/touch';
import { secondFinger } from '../../src/app/inputs/lists';
import { TapWatch } from '../../src/app/inputs/tap';
import { overRide } from '../../src/app/title-art';
import { underBanner } from '../../src/app/leave-banner';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { xpNeed } from '../../src/sim/cards/xp';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

const family = 'upright_phone', pct = 150;
const instructions = [FIRST_CARD, CARD_TOOLS];
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(key => instructions.includes(key));
const hand = (c: Core) => {
  const open = c.state()?.run.overlay;
  return open?.kind === 'hand' ? open : null;
};
const bottom = (r: Rect) => r.y + r.height;
const right = (r: Rect) => r.x + r.width;
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const labels = (p: Composed) => p.items.filter(ink).map(i => plain(i.text));
const teaches = (p: Composed) => instructions.filter(k => labels(p).includes(words(k)));
const targets = (p: Composed) => p.controls.map(({ over: _ink, ...t }) => t);
const point = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const hit = (p: Composed, q: { x: number; y: number }) => [...p.controls].reverse().find(t =>
  t.enabled && !t.unseen && q.x >= t.hit.x && q.x < right(t.hit) && q.y >= t.hit.y && q.y < bottom(t.hit)) ?? null;

beforeAll(async () => {
  await widths();
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
  for (const m of Object.values(HAND_MOMENTS)) for (const n of [handRoomPct(), pct]) {
    await loadLayout(screens[0], m, family, n);
  }
});

function advance(c: Core, done: () => boolean, steer = false) {
  const limit = handLimit();
  for (let i = 0; !done() && i < limit && !c.state()!.run.end; i++) {
    if (steer) {
      const { rider, field } = c.state()!;
      let nearest = Infinity, x = 0, y = 0;
      for (const gem of field.gems) {
        const dx = gem.pos.x - rider.pos.x, dy = gem.pos.y - rider.pos.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < nearest) { nearest = d; x = dx / d; y = dy / d; }
      }
      c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    }
    c.step();
  }
  if (steer) c.steer(0, 0);
  expect(done()).toBe(true);
}

type Input = ReturnType<Parameters<typeof createSpire>[1]>;
const games = new WeakMap<Core, { input: Input; owner: ReturnType<typeof createSpire> }>();
function start() {
  const c = createCore({ seed: SEED, window: windowOf('phoneUpright'), handMoment: true });
  const input: Input = { ready: true, contact: null };
  games.set(c, { input, owner: createSpire(c, () => input) });
  c.act(SETTINGS);
  c.act('menu.settings.group_display');
  c.act('setting:text_size_pct:more');
  c.act('setting:text_size_pct:more');
  c.act('back');
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  expect(c.store.textSizePct()).toBe(pct);
  expect(seen(c)).toEqual([]);
  return c;
}

function earn(c: Core, number: number) {
  const xp = c.state()!.xp, initial = xp.current, cost = xpNeed(xp.level);
  let paid = 0;
  c.onStep = (_s, batch) => {
    for (const e of batch) if (e.type === 'xpGained') paid += e.amount;
  };
  advance(c, () => !!hand(c), number > FIRST);
  expect(initial + paid).toBeCloseTo(cost + c.state()!.xp.current);
  expect(hand(c)).toMatchObject({ handNo: number, cost });
  expect(hand(c)!.cards).toHaveLength(3);
  expect(c.state()!.run.gateTick).toBeLessThan(hand(c)!.inputFrom);
}

const ready = (c: Core) => advance(c, () => !!hand(c) && c.ui().handMoment?.name === 'rest'
  && c.state()!.run.gateTick >= hand(c)!.inputFrom);
const paint = (c: Core, laid: LayoutFile) => compose(laid, c.layout(), {
  overScene: true, words, nameOf, deviceScale: c.window().deviceScale, scroll: {}, shut: c.shut,
  cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
  iconWidth: (p, h) => iconWidth(COMMITTED, p, h),
});

function prepare(c: Core) {
  const screen = c.screen(), state = c.state()!, facts = c.ui(), layout = c.layout();
  const get = (id: string, moment: string) => loadedLayout(id, moment, layout.family, pct);
  const sibling = (m: string) => get(screen.id, m);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, c.banner(), sibling);
  const due = firstHandLesson(state, facts);
  const lesson = due && get(screens[0], due.moment);
  const reference = due && loadedLayout(screens[0], due.moment, family, handRoomPct());
  const source = room.file;
  const snapshot = () => JSON.stringify([state, facts, layout, source, lesson, reference, c.replay()!.inputs]);
  const before = snapshot();
  const fresh = bound(screen.id, source, state, facts, !c.fixed(), room.sibling, c.view(), c.flashing());
  const original = overRide(underBanner(screen.id, c.saveStands(), fresh, get)!);
  const carried = paint(c, original);
  const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, layout, pct, {}, c.saveStands(), f.elements]);
  const stock = JSON.stringify(original);
  const attempt = games.get(c)!.owner.prepare(original, room, keyOf);
  expect(JSON.stringify(original)).toBe(stock);
  expect(snapshot()).toBe(before);
  return { attempt, original, keyOf, source, snapshot, before, carried, lesson, reference };
}

function picture(c: Core) {
  const { attempt, original, keyOf, source, snapshot, before, carried, lesson, reference } = prepare(c);
  if (attempt?.defer) throw new Error('A deferred hand cannot be published');
  const laid = attempt?.laid ?? original;
  const key = attempt?.key ?? keyOf(laid);
  const seal = attempt?.seal ?? c.prepareHand(source, laid);
  const page = paint(c, laid);
  expect(COMMITTED_FAULTS).toEqual([]);
  for (const item of page.items) {
    if (item.kind !== 'text' && item.piece?.part.startsWith('plate.lesson')) expect(rowOf(COMMITTED, item.piece)).not.toBeNull();
  }
  const frame = seal?.(page) ?? null;
  if (attempt) expect(frame).not.toBeNull();
  expect(snapshot()).toBe(before);
  return { page, frame, source, key, carried, lesson, reference, laid };
}
type Picture = ReturnType<typeof picture>;

function display(p: Picture) {
  const drawn: Composed[] = [];
  const render = (page: Composed) => { drawn.push(page); return page; };
  if (p.frame) p.frame.submit(p.page, { visible: () => true, render });
  else render(p.page);
  expect(drawn).toHaveLength(1);
  expect(drawn[0]).toBe(p.page);
}

function instruction(c: Core, p: Picture, key: string) {
  const { page, carried, lesson, reference } = p;
  console.log('SPIRE ' + JSON.stringify({ hand: hand(c)?.handNo, op: hand(c)?.op, gate: c.state()!.run.gateTick,
    inputFrom: hand(c)?.inputFrom, unit: c.layout().pxPerUnit, safe: c.layout().safe,
    targets: targets(page), original: targets(carried), labels: labels(page),
    lessons: page.items.filter(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson').map(i => i.rect) }));
  expect(teaches(page), 'The settled hand must show its complete earned instruction').toEqual([key]);
  expect(p.frame?.current(p.source, page)).toBe(true);
  expect(labels(page).filter(s => s !== words(key))).toEqual(labels(carried));
  const label = page.items.filter(ink).find(i => plain(i.text) === words(key))!;
  const unit = platesOf(lesson!.elements)[0]!;
  expect(label.sizePx).toBe(sizeAt(unit.lines[0]!, lesson!) * c.layout().pxPerUnit);
  expect(label.clip).toBeUndefined();
  expect(label.fit ?? 1).toBeGreaterThanOrEqual(1);
  expect(plain((label.told ?? [label.text]).join(' '))).toBe(words(key));
  const plates = page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
  expect(plates).toHaveLength(1);
  const box = plates[0]!.rect, safe = c.layout().safe;
  expect(box.x >= safe.x && box.y >= safe.y && bottom(box) <= bottom(safe) && right(box) <= right(safe)).toBe(true);
  const rows = page.controls.filter(t => t.id.startsWith('card:'));
  const regions = (t: typeof rows[number]) => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)];
  const top = Math.min(...rows.flatMap(regions).map(r => r.y));
  const foot = Math.max(...rows.flatMap(regions).map(bottom));
  const toolTop = Math.min(...page.controls.filter(t => t.name.startsWith('tool ')).flatMap(regions).map(r => r.y));
  if (key === FIRST_CARD) expect((top - bottom(box)) / c.layout().pxPerUnit).toBeGreaterThanOrEqual(handRoom(reference!)!);
  else { expect(box.y - foot).toBeGreaterThan(0); expect(box.y - foot).toBe(toolTop - bottom(box)); }
  const shift = rows[0]!.hit.y - carried.controls.find(t => t.id === rows[0]!.id)!.hit.y;
  expect(rows).toHaveLength(3);
  expect(page.controls).toHaveLength(carried.controls.length);
  for (const [i, t] of page.controls.entries()) {
    const prev = carried.controls[i]!;
    expect([t.id, t.name, t.enabled]).toEqual([prev.id, prev.name, prev.enabled]);
    expect(regions(t)).toEqual(regions(prev).map(r => ({ ...r, y: r.y + (t.id.startsWith('card:') ? shift : 0) })));
  }
}

function down(c: Core, p: Picture, id: string) {
  const row = p.page.controls.find(t => t.id === id && t.enabled && !t.unseen)!;
  const start = point(row.hit), pointer = p.page.controls.indexOf(row);
  expect(hit(p.page, start)).toBe(row);
  expect(c.pressed(start) && c.handRest(row)).toBe(true);
  const taps = new TapWatch(), rest = { pointer, id, enabled: row.enabled };
  taps.begin({ pointer, id, screen: c.screen().id + '/' + c.screen().moment, ...start,
    along: (start.x - row.drawn.x) / row.drawn.width });
  const lift = (picture: Picture, end: typeof start | null, seconds: number) =>
    releaseHand(c, taps, rest, pointer, end !== null, seconds, q => hit(picture.page, q), end);
  return { taps, rest, row, start, lift };
}

function tap(c: Core, p: Picture, id: string) {
  const d = down(c, p, id);
  const up = d.lift(p, d.start, 0);
  expect(up?.id).toBe(id);
  expect(c.act(up!.id, up!.along)).toBe('input');
}

function close(c: Core, p: Picture, expected: string[]) {
  const before = seen(c), number = hand(c)!.handNo;
  tap(c, p, 'card:0');
  expect(seen(c)).toEqual(before);
  advance(c, () => !hand(c));
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(number);
  expect(seen(c)).toEqual(expected);
}

it('Shows both earned instructions on the first settled pictures after the entrance', () => {
  const c = start();
  for (const [i, key] of instructions.entries()) {
    earn(c, FIRST + i);
    const entering = picture(c);
    display(entering);
    expect(seen(c)).toEqual(instructions.slice(0, i));
    ready(c);
    const settled = picture(c);
    display(settled);
    instruction(c, settled, key);
    expect(seen(c)).toEqual(instructions.slice(0, i));
    close(c, settled, instructions.slice(0, i + 1));
  }
});

function first() {
  const c = start();
  earn(c, FIRST);
  ready(c);
  return { c, ...games.get(c)! };
}

it('Keeps a submitted stock hand in place when the eligible forms arrive late', () => {
  const { c, owner, input } = first();
  input.ready = false;
  const stock = picture(c);
  expect(teaches(stock.page)).toEqual([]);
  expect(owner.allows(stock.page)).toBe(false);
  display(stock);
  input.ready = true;
  const held = down(c, stock, 'card:0');
  input.contact = held;
  const during = picture(c);
  display(during);
  expect(targets(during.page)).toEqual(targets(stock.page));
  expect(held.lift(during, null, 0)).toBeNull();
  input.contact = null;
  const next = picture(c);
  expect(teaches(next.page)).toEqual([]);
  expect(targets(next.page)).toEqual(targets(stock.page));
  display(next);
  close(c, next, []);
});

it('Reserves no position from a control refresh and rejects a late seal across submission', () => {
  const { c, owner, input } = first();
  input.ready = false;
  const controlsOnly = picture(c);
  input.ready = true;
  expect(owner.allows(controlsOnly.page)).toBe(false);
  const actual = picture(c);
  expect(teaches(actual.page)).toEqual([FIRST_CARD]);
  expect(owner.allows(actual.page)).toBe(false);
  const late = prepare(c).attempt;
  display(actual);
  expect(owner.allows(controlsOnly.page)).toBe(false);
  expect(owner.allows(actual.page)).toBe(true);
  expect(late && !late.defer && late.seal(paint(c, late.laid))).toBeNull();
  display(actual);
  expect(owner.allows(actual.page)).toBe(true);
  close(c, actual, [FIRST_CARD]);
});

it('Denies credit to withheld covered failed replaced and stale pictures before a clean stock close', () => {
  const { c, owner, input } = first();
  const missed = picture(c), covered = picture(c);
  expect(missed.frame!.current(missed.source, missed.page)).toBe(false);
  let open = true;
  covered.frame!.submit(covered.page, { visible: () => open, render(page) { open = false; return page; } });
  expect(owner.allows(covered.page)).toBe(false);
  display(covered);
  const wrong = picture(c);
  wrong.frame!.submit(wrong.page, { visible: () => true, render: () => missed.page });
  const failed = picture(c);
  expect(() => failed.frame!.submit(failed.page, { visible: () => true,
    render() { throw new Error('Surface lost'); } })).toThrow('Surface lost');
  expect(failed.frame!.current(failed.source, failed.page)).toBe(false);
  const stale = picture(c);
  c.step();
  expect(stale.frame!.current(stale.source, stale.page)).toBe(false);
  display(stale);
  const driven = picture(c);
  owner.interrupt();
  expect(driven.frame!.current(driven.source, driven.page)).toBe(false);
  input.ready = false;
  const stock = picture(c);
  display(stock);
  close(c, stock, []);
});

it('Keeps the submitted geometry through reading sliding and cancellation before a fresh tap', () => {
  const { c, input, owner } = first();
  let p = picture(c);
  display(p);
  const positions = targets(p.page);
  const keep = () => JSON.stringify([hand(c)?.cards, c.state()!.charges, c.replay()!.inputs]);
  const before = keep();
  function again() {
    p = picture(c);
    expect(targets(p.page)).toEqual(positions);
    expect(teaches(p.page)).toEqual([FIRST_CARD]);
    display(p);
    expect(owner.allows(p.page)).toBe(true);
  }
  for (const id of ['card:0', 'card:1', 'card:2', 'run.card.tool_reroll']) {
    const hold = down(c, p, id);
    input.contact = hold;
    c.step();
    again();
    c.handRested(restData().longPressS);
    again();
    expect(p.laid.elements.at(-1)).toMatchObject({ role: 'read', name: 'detail ' + hold.row.name });
    expect(hold.lift(p, hold.start, restData().longPressS)).toBeNull();
    input.contact = null;
    expect(c.ui().handDetail).toBeNull();
    again();
  }
  const slide = down(c, p, 'card:0');
  input.contact = slide;
  const other = point(p.page.controls.find(t => t.id === 'card:1')!.hit);
  const { stick } = new Thumbs(c.layout().pxPerUnit, name => c.store.setting(name));
  stick.fit(c.layout().scale * c.window().deviceScale);
  expect(slide.taps.stays(slide.rest.pointer, other.x, other.y, (x, y) => stick.rests(x, y))).toBe(false);
  again();
  expect(slide.lift(p, other, 0)).toBeNull();
  input.contact = null;
  again();
  const cancel = down(c, p, 'card:0');
  const second = p.page.controls.findIndex(t => t.id === 'card:1');
  expect(secondFinger(cancel.rest, cancel.taps, second, false)).toBe(true);
  input.contact = 'mixed';
  expect(prepare(c).attempt?.defer).toBe(true);
  expect(owner.allows(p.page)).toBe(false);
  expect(cancel.lift(p, null, 0)).toBeNull();
  input.contact = null;
  again();
  expect(keep()).toBe(before);
  close(c, p, [FIRST_CARD]);
});

it('Defers a moving target without clearing the real focus or acting at lift', () => {
  const { c, input, owner } = first();
  const page = picture(c);
  display(page);
  const hold = down(c, page, 'card:0');
  input.contact = hold;
  c.handFocus(page.page.controls.find(t => t.id === 'card:1')!);
  expect(c.ui().handOpen).toBe(1);
  const focus = structuredClone(c.ui().handFocus);
  expect(prepare(c).attempt?.defer).toBe(true);
  expect(owner.allows(page.page)).toBe(false);
  expect(c.ui().handFocus).toEqual(focus);
  expect(hold.lift(page, null, 0)).toBeNull();
  input.contact = null;
  c.handFocus(hold.row);
  const fresh = picture(c);
  display(fresh);
  expect(teaches(fresh.page)).toEqual([FIRST_CARD]);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toEqual([]);
  close(c, fresh, [FIRST_CARD]);
});

it('Invalidates a stale receipt across a turn and a lost controller without touching charges', () => {
  const { c, owner } = first();
  const charges = structuredClone(c.state()!.charges);
  const lost = picture(c);
  c.setControllerLost(true);
  expect(lost.frame!.current(lost.source, lost.page)).toBe(false);
  display(lost);
  expect(owner.allows(lost.page)).toBe(false);
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  expect(c.act('pause')).not.toBe('none');
  c.step();
  expect(c.screen().id).toBe('pause');
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  expect(c.state()!.run.gateTick).toBeLessThan(hand(c)!.inputFrom);
  ready(c);
  const rotating = picture(c);
  c.setWindow(windowOf('phoneSideways'));
  expect(rotating.frame!.current(rotating.source, rotating.page)).toBe(false);
  display(rotating);
  expect(owner.allows(rotating.page)).toBe(false);
  expect(c.state()!.charges).toEqual(charges);
  expect(seen(c)).toEqual([]);
});

it('Uses the new deal after a real reroll and rebinds the second instruction', () => {
  const { c, owner } = first();
  const initial = picture(c);
  display(initial);
  close(c, initial, [FIRST_CARD]);
  earn(c, FIRST + 1);
  ready(c);
  const second = picture(c), op = hand(c)!.op;
  const count = c.state()!.charges.reroll;
  display(second);
  expect(teaches(second.page)).toEqual([CARD_TOOLS]);
  tap(c, second, 'run.card.tool_reroll');
  advance(c, () => hand(c)?.op === op + 1);
  expect(owner.allows(second.page)).toBe(false);
  expect(second.frame!.current(second.source, second.page)).toBe(false);
  expect(c.state()!.charges.reroll).toBe(count - 1);
  ready(c);
  const replacement = picture(c);
  expect(replacement.key).not.toBe(second.key);
  expect(teaches(replacement.page)).toEqual([CARD_TOOLS]);
  expect(owner.allows(replacement.page)).toBe(false);
  display(replacement);
  expect(c.replay()!.inputs.filter(i => i.type === 'reroll')).toHaveLength(1);
  close(c, replacement, instructions);
});
