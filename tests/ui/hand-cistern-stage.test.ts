// The first earned hand, not a file opened with a sample or a lesson inserted into UI facts.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { drawCistern, type CisternDraw } from '../../src/app/hand-cistern';
import { secondFinger } from '../../src/app/inputs/lists';
import { TapWatch } from '../../src/app/inputs/tap';
import { Thumbs } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { cardTold } from '../../src/sim/cards/told';
import { factsOf } from '../../src/sim/weapons/recipes';
import { iconWidth } from '../../src/ui/beside';
import { handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { PANE } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerItems, partnerLine } from '../../src/ui/card-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed, type Control, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { hasLayout, loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths } from '../../src/ui/own-words';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, stepTo, windowOf } from '../app/helpers';

const pct = pctOf(Math.max(...textScales()));
const long = () => settingNumber('level_up_long_press_s');
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const meets = (a: Rect, b: Rect) => a.x < right(b) && b.x < right(a) && a.y < foot(b) && b.y < foot(a);
const centre = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const rows = (p: Composed) => p.controls.filter(t => t.id.startsWith('card:') && t.name !== PANE);
const bindings = (p: Composed) => p.controls.map(({ over: _ink, ...binding }) => binding);
const regions = (t: Control) => [t.drawn, t.hit, ...t.over.map(i => i.rect)];
const first = () => loadedLayout(screens[0], HAND_MOMENTS.first, 'ipad', handRoomPct())!;

beforeAll(widths);
beforeAll(async () => {
  await loadLayout(screens[0], HAND_MOMENTS.first, 'ipad', handRoomPct());
  await loadLayout(screens[0], HAND_MOMENTS.first, 'ipad', pct);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', pct);
});

function hand(c: Core) {
  const h = c.state()?.run.overlay;
  if (h?.kind !== 'hand') throw new Error('No live hand');
  return h;
}
function until(c: Core, ready: () => boolean) {
  for (let n = 0; n < handLimit() && !ready(); n++) c.step();
  expect(ready()).toBe(true);
}
function ready(c: Core) {
  return c.ui().handMoment?.name === 'rest' && !c.state()!.run.frozen && c.state()!.run.gateTick >= hand(c).inputFrom;
}
function earned() {
  const c = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true });
  c.setTextSize(pct);
  c.act('menu.title.ride');
  stepTo(c, HAND_STANDARD.id);
  until(c, () => ready(c));
  expect(hand(c).handNo).toBe(FIRST);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect(c.layout().family).toBe('ipad');
  return c;
}
function paint(c: Core, laid: LayoutFile) {
  return compose(laid, c.layout(), { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
}
type Contact = CisternDraw['contact'];
function picture(c: Core, contact: Contact = null) {
  const screen = c.screen(), state = c.state()!, facts = c.ui(), lay = c.layout(), size = c.store.textSizePct();
  const sibling = (m: string) => loadedLayout(screen.id, m, lay.family, size);
  const source = sibling(formMoment(screen.id, screen.moment ?? screen.id, lay.family, size))!;
  const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
  const view = c.view(), flashing = c.flashing();
  const original = bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing);
  const inputs = () => JSON.stringify([source, first(), original, state, facts, lay, c.replay()!.inputs]);
  const before = inputs();
  const laid = drawCistern(original, { core: c, room, state, facts, view, flashing, contact });
  expect(inputs()).toBe(before);
  const key = JSON.stringify([screen, false, lay, size, {}, c.saveStands(), laid.elements]);
  const check = paint(c, laid);
  const part = platesOf(laid.elements)[0]!.plate.part;
  const plates = check.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === part);
  expect(plates).toHaveLength(1);
  const box = plates[0]!.rect;
  const cards = check.controls.filter(t => t.id.startsWith('card:'));
  const gap = (Math.min(...cards.flatMap(regions).map(r => r.y)) - foot(box)) / lay.pxPerUnit;
  const owed = handRoom(first())!;
  const labels = check.items.filter(ink).filter(i => plain(i.text) === words(FIRST_CARD));
  expect(labels).toHaveLength(1);
  expect(meets(labels[0]!.rect, box)).toBe(true);
  expect(gap, 'lesson clearance').toBeGreaterThanOrEqual(owed);
  expect(labels[0]!.told).toHaveLength(2);
  expect(plain(labels[0]!.told!.join(' '))).toBe(words(FIRST_CARD));
  expect(labels[0]!.fit ?? 1).toBeGreaterThanOrEqual(1);
  expect(labels[0]!.clip).toBeUndefined();
  const tools = check.controls.filter(t => t.name.startsWith('tool '));
  expect(tools).toHaveLength(4);
  const visible = (t: Control) => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)];
  const lower = tools.flatMap(visible);
  const side = visible(cards.find(t => t.name === PANE)!);
  expect(cards.flatMap(visible).some(a => lower.some(b => meets(a, b)))).toBe(false);
  for (const [i, row] of rows(check).entries()) {
    expect(visible(row).some(a => side.some(b => meets(a, b)))).toBe(false);
    if (i) expect(Math.min(...visible(row).map(r => r.y))).toBeGreaterThanOrEqual(
      Math.max(...visible(rows(check)[i - 1]!).map(foot)));
  }
  expect(platesOf(laid.elements).flatMap(p => p.lines.map(l => l.text_key))).toEqual([FIRST_CARD]);
  expect(platesOf(laid.elements)[0]!.lines[0]!.depth).toBeUndefined();
  const seal = c.prepareHand(room.file, laid)!;
  const page = paint(c, laid);
  // Kit geometry and the committed parts are available here, not a browser texture or GPU readiness proof.
  expect(COMMITTED.parts[part!]).toBeDefined();
  const frame = seal(page);
  expect(laid).not.toBe(original);
  expect(platesOf(laid.elements)[0]!.lines[0]!.depth).toBeDefined();
  expect(platesOf(original.elements)[0]!.lines[0]!.depth).toBeUndefined();
  expect(bindings(page)).toEqual(bindings(paint(c, original)));
  expect(frame.current(room.file, page)).toBe(true);
  expect(inputs()).toBe(before);
  expect(page.items.filter(ink).filter(i => plain(i.text) === words(FIRST_CARD))).toHaveLength(1);
  expect(page.controls.flatMap(regions).some(r => meets(r, box))).toBe(false);
  const other = paint(c, { ...laid, elements: laid.elements.filter(e => e !== platesOf(laid.elements)[0]!.plate) });
  expect(other.items.filter(i => i.alpha > 0 && meets(i.rect, box) &&
    !(i.rect.width === lay.widthPx && i.rect.height === lay.heightPx))).toEqual([]);
  return { page, source, original, laid, frame, gap, key };
}
type Picture = ReturnType<typeof picture>;
function hit(page: Composed, point: { x: number; y: number }) {
  return [...page.controls].reverse().find(t => t.enabled && !t.unseen && point.x >= t.hit.x && point.x < right(t.hit)
    && point.y >= t.hit.y && point.y < foot(t.hit)) ?? null;
}
function down(c: Core, picture: Picture, t: Control) {
  const taps = new TapWatch(), p = centre(t.hit), pointer = picture.page.controls.indexOf(t);
  expect(hit(picture.page, p)).toBe(t);
  expect(c.pressed(p)).toBe(true);
  expect(c.handRest(t)).toBe(true);
  taps.begin({ pointer, id: t.id, screen: c.screen().id + '/' + c.screen().moment,
    ...p, along: (p.x - t.drawn.x) / t.drawn.width });
  const rest = { pointer, id: t.id, enabled: t.enabled };
  const { stick } = new Thumbs(c.layout().pxPerUnit, name => c.store.setting(name));
  stick.fit(c.layout().scale * c.window().deviceScale);
  const move = (to: Control) => {
    const end = centre(to.hit);
    return taps.stays(pointer, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
  };
  const up = (page: Composed, to: Control | null, elapsed: number) => {
    if (to) move(to);
    return releaseHand(c, taps, rest, pointer, to !== null, elapsed, q => hit(page, q), to && centre(to.hit));
  };
  return { move, up, taps, rest, contact: { taps, rest, frame: picture.frame, page: picture.page } };
}
function inspect(c: Core, now: Picture, at: number) {
  const card = hand(c).cards[at]!, { kind, item, rank, isNew } = card;
  const expected = [nameOf(item!), isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: rank - 1, to: rank })];
  if (kind === 'weapon') expected.push(words('card.element.' + factsOf(item!)!.element.toLowerCase()));
  for (const l of bodyLines(kind, item, rank, c.state()!.meta.level.land)) expected.push(words(l.key, l.vars));
  const mount = cardTold(c.state()!, card).mount;
  if (mount) expected.push(words('card.mutation.stage', { n: mount.stage }),
    words('card.mutation.' + mount.id + '.name'), words('card.mutation.' + mount.id + '.line'));
  const partner = partnerLine(kind, item);
  if (partner) expected.push(words('run.card.partner_evo'), words(partner.key, partner.vars));
  const pane = now.page.controls.find(t => t.name === PANE)!.drawn;
  const host = now.laid.elements.find(e => e.name === PANE)!;
  const parts = host.children!.filter(e => !e.hidden && (e.opacity ?? 1) > 0);
  const badges = parts.filter(e => e.name.startsWith('badge '));
  const visible = now.page.items.filter(ink).filter(i => i.rect.x >= pane.x && i.rect.y >= pane.y && i.rect.y < foot(pane))
    .filter(i => !badges.some(b => plain(saidBy(b)) === plain(i.text) && i.rect.y < pane.y + b.box![3]! / 2));
  expect(visible.map(i => plain(i.text)).sort()).toEqual(expected.map(plain).sort());
  for (const word of visible) {
    expect(plain((word.told ?? [word.text]).join(' '))).toBe(plain(word.text));
    expect(word.fit ?? 1).toBeGreaterThanOrEqual(1);
    expect(word.clip).toBeUndefined();
    expect(right(word.rect)).toBeLessThanOrEqual(right(pane));
    expect(foot(word.rect)).toBeLessThanOrEqual(foot(pane));
  }
  expect(parts.flatMap(e => e.picture ? [itemOf(e.picture)] : []).sort()).toEqual([item, ...partnerItems(kind, item)].sort());
  return expected;
}

it('The tablet keeps full room through every held offer', () => {
  const c = earned(), open = picture(c);
  const saved = () => JSON.stringify([hand(c), c.state()!.charges, c.replay()!.inputs, c.ui().lessonsSeen,
    c.ui().handOpen, c.ui().handFocus, c.state()!.run.gateTick, open.source, open.laid]);
  const before = saved(), gaps: number[] = [], offered: string[][] = [];
  function sample(contact: Contact = null) {
    const now = picture(c, contact);
    expect(bindings(now.page)).toEqual(bindings(open.page));
    expect(rows(now.page)).toEqual(rows(open.page));
    expect(handCards(now.laid.elements)).toHaveLength(hand(c).cards.length);
    expect(now.laid.elements.filter(e => e.name === PANE)).toHaveLength(1);
    expect(now.laid.elements.filter(e => e.name.startsWith('detail '))).toHaveLength(0);
    for (const [i, card] of hand(c).cards.entries()) {
      const row = rows(now.page)[i]!;
      expect(now.page.items.filter(ink).filter(t => meets(t.rect, row.drawn) &&
        plain(t.text) === plain(nameOf(card.item!)))).toHaveLength(1);
    }
    expect(now.gap).toBe(open.gap);
    gaps.push(now.gap);
    return now;
  }
  expect(bindings(open.page)).toEqual(bindings(paint(c, open.original)));
  let last = sample();
  for (const at of hand(c).cards.keys()) {
    const t = rows(last.page)[at]!, press = down(c, last, t);
    c.handRested(long() / 2);
    expect(sample(press.contact).key).toBe(open.key);
    c.handRested(long());
    expect(c.ui().handDetail).toEqual({ card: at });
    const reading = sample(press.contact);
    offered.push(inspect(c, reading, at));
    expect(press.up(reading.page, t, long())).toBeNull();
    last = sample();
    expect(last.key).toBe(open.key);
    expect(saved()).toBe(before);
  }
  const [from, to] = rows(last.page);
  const slide = down(c, last, from!);
  c.handRested(long());
  const held = sample(slide.contact);
  expect(slide.move(to!)).toBe(false);
  const moved = sample({ ...slide.contact, page: held.page, frame: held.frame });
  expect(moved.key).toBe(held.key);
  expect(slide.up(moved.page, to!, long())).toBeNull();
  expect(sample().key).toBe(open.key);
  expect(saved()).toBe(before);
  console.log('cistern', JSON.stringify({ owed: handRoom(first()), gaps, offered, targets: bindings(open.page) }));
});

// The rejection witnesses use the actual ordinary binding of the current
// screen, including the original held sheet or the covering prompt.
function ordinary(c: Core, contact: Contact = null) {
  const s = c.screen(), state = c.state()!, facts = c.ui(), view = c.view(), flashing = c.flashing();
  const size = c.store.textSizePct(), family = c.layout().family;
  const sibling = (m: string) => loadedLayout(s.id, m, family, size) ?? (hasLayout(s.id, m, family, size)
    ? layoutFile(s.id, m, family, textScales().find(k => pctOf(k) === size)!) : null);
  const source = sibling(formMoment(s.id, s.moment ?? s.id, family, size))!;
  const room = roomUnderBanner(s.id, source, s.moment, c.banner(), sibling);
  const original = bound(s.id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing);
  const draw: CisternDraw = { core: c, state, facts, view, flashing, contact, room };
  return { original, draw };
}
function fallback(c: Core, contact: Contact = null) {
  const { original, draw } = ordinary(c, contact);
  const snap = () => JSON.stringify([original, draw.room.file, draw.state, draw.facts, c.replay()!.inputs]);
  const saved = snap();
  expect(drawCistern(original, draw)).toBe(original);
  expect(snap()).toBe(saved);
  return paint(c, original);
}
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
const picks = (c: Core) => c.replay()!.inputs.filter(i => i.type === 'pick');
const stock = (c: Core) => JSON.stringify([hand(c).cards, c.state()!.charges]);
function submit({ frame, page }: Picture, visible = true) {
  const shown: Composed[] = [];
  frame.submit(page, { visible: () => visible, render(p) { shown.push(p); return p; } });
  expect(shown).toHaveLength(1);
  expect(shown[0]).toBe(page);
}
function choose(c: Core) {
  const fresh = picture(c), place = c.ui().handOpen!, t = rows(fresh.page)[place]!;
  expect(ready(c)).toBe(true);
  const press = down(c, fresh, t);
  const tap = press.up(fresh.page, t, long() / 2);
  expect(tap?.id).toBe(t.id);
  expect(c.act(tap!.id, tap!.along)).toBe('input');
  return place;
}
function close(c: Core, place: number) {
  expect(seen(c)).toEqual([]);
  until(c, () => {
    const h = c.state()!.run.overlay;
    return h?.kind !== 'hand' || h.handNo !== FIRST;
  });
  expect(c.state()!.run.end).toBeNull();
  expect(picks(c)).toHaveLength(1);
  expect(picks(c)[0]).toMatchObject({ position: place });
  return seen(c);
}

it('A mixed contact or a press begun on the old sheet stays on the ordinary path', () => {
  const c = earned(), initial = stock(c), inputs = structuredClone(c.replay()!.inputs);
  const open = picture(c), [a, b] = rows(open.page);
  const press = down(c, open, a!);
  c.handRested(long());
  const other = open.page.controls.indexOf(b!);
  expect(secondFinger(press.rest, press.taps, other, false)).toBe(true);
  fallback(c, 'mixed');
  fallback(c);
  expect(releaseHand(c, press.taps, press.rest, other, true, long(), p => hit(open.page, p), centre(b!.hit))).toBeNull();
  expect(press.taps.waits(press.rest.pointer)).toBe(true);
  expect(press.up(open.page, null, long())).toBeNull();
  const { draw, original } = ordinary(c);
  const copy = structuredClone(original);
  platesOf(copy.elements)[0]!.lines[0]!.hidden = true;
  expect(drawCistern(copy, draw)).toBe(copy);
  expect(drawCistern(original, { ...draw, room: { ...draw.room, file: structuredClone(draw.room.file) } })).toBe(original);
  expect(drawCistern(original, { ...draw, facts: { ...draw.facts } })).toBe(original);
  const legacy = structuredClone(original);
  const key = JSON.stringify(legacy.elements);
  const seal = c.prepareHand(draw.room.file, legacy)!;
  const page = paint(c, legacy);
  const frame = seal(page);
  expect(frame.current(draw.room.file, page)).toBe(true);
  const old = down(c, { ...open, page, frame, original, laid: legacy, key }, rows(page)[0]!);
  fallback(c, old.contact);
  c.handRested(long());
  fallback(c, old.contact);
  expect(old.up(page, null, long())).toBeNull();
  c.handFocus(a!);
  expect(c.ui().handFocus).not.toBeNull();
  fallback(c);
  expect(stock(c)).toBe(initial);
  expect(c.replay()!.inputs).toEqual(inputs);
  expect(seen(c)).toEqual([]);
});

it('A tool read and the actual Banish question leave all cards and charges intact on cancel', () => {
  const c = earned(), initial = stock(c), opening = picture(c);
  const tool = opening.page.controls.find(t => t.id === 'run.card.tool_banish')!;
  const before = structuredClone(c.replay()!.inputs);
  const read = down(c, opening, tool);
  c.handRested(long());
  expect(c.ui().handDetail).toEqual({ tool: tool.name });
  fallback(c, read.contact);
  expect(read.up(opening.page, tool, long())).toBeNull();
  expect(c.replay()!.inputs).toEqual(before);
  expect(stock(c)).toBe(initial);
  const next = picture(c), banish = next.page.controls.find(t => t.id === tool.id)!;
  const tap = down(c, next, banish).up(next.page, banish, long() / 2)!;
  expect(c.act(tap.id, tap.along)).toBe('screen');
  expect(c.ui().handMode).toBe('banish');
  const target = rows(fallback(c))[c.ui().handOpen!]!;
  const at = c.ui().handOpen!;
  expect(c.act(target.id)).toBe('input');
  c.step();
  expect(hand(c).banishAsk).toBe(at);
  expect(c.screen().id).toBe('banish_confirm');
  const card = hand(c).cards[at]!;
  const question = words(card.isNew ? 'run.card.banish_new' : 'run.card.banish_carried', { item: nameOf(card.item!) });
  const prompt = fallback(c);
  expect(prompt.items.filter(ink).map(t => plain(t.text))).toContain(plain(question));
  expect(prompt.controls.map(t => t.id)).toContain('run.card.banish_confirm');
  expect(next.frame.current(next.source, next.page)).toBe(false);
  submit(next);
  expect(c.act('run.card.cancel')).toBe('input');
  c.step();
  expect(hand(c).banishAsk).toBeNull();
  expect(c.ui().handMode).toBe('pick');
  until(c, () => ready(c));
  expect(stock(c)).toBe(initial);
  expect(picks(c)).toEqual([]);
  expect(c.replay()!.inputs.slice(before.length).map(i => i.type).filter(t =>
    ['banish', 'cancel', 'confirm', 'pick', 'skip', 'hold', 'reroll'].includes(t))).toEqual(['banish', 'cancel']);
  expect(close(c, choose(c))).toEqual([]);
});

it('Interruption disarms the held read and resume requires a new guarded tap', () => {
  const c = earned(), initial = stock(c), open = picture(c), t = rows(open.page)[1]!;
  const press = down(c, open, t);
  c.handRested(long());
  const held = picture(c, press.contact);
  c.setControllerLost(true);
  expect(c.screen().id).toBe('controller_lost');
  fallback(c, press.contact);
  expect(held.frame.current(held.source, held.page)).toBe(false);
  submit(held);
  expect(press.up(held.page, t, long())).toBeNull();
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  expect(c.act('pause')).not.toBe('none');
  c.step();
  expect(c.screen().id).toBe('pause');
  fallback(c);
  submit(open);
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  expect(c.state()!.run.gateTick).toBeLessThan(hand(c).inputFrom);
  expect(c.handRest(t)).toBe(false);
  fallback(c);
  until(c, () => ready(c));
  expect(stock(c)).toBe(initial);
  expect(picks(c)).toEqual([]);
  expect(close(c, choose(c))).toEqual([]);
});

it('A skipped frame and a covered word cannot earn the caption on close', () => {
  const c = earned(), skipped = picture(c), hidden = picture(c);
  expect(skipped.key).toBe(hidden.key);
  expect(skipped.page).not.toBe(hidden.page);
  expect(skipped.frame.current(hidden.source, hidden.page)).toBe(false);
  submit(hidden, false);
  const covered = picture(c);
  const line = covered.page.items.filter(ink).find(t => plain(t.text) === words(FIRST_CARD))!;
  covered.page.items.push({ kind: 'rect', rect: { ...line.rect }, fill: { ...line.color, alpha: 1 },
    stroke: null, strokeW: 0, radius: 0, alpha: 1 });
  submit(covered);
  const place = choose(c);
  c.step();
  expect(c.ui().handMoment?.name).toBe('choice');
  expect(skipped.frame.current(skipped.source, skipped.page)).toBe(false);
  submit(skipped);
  expect(close(c, place)).toEqual([]);
});

it('A resized tablet cannot spend a stale picture on another display', () => {
  const c = earned(), old = picture(c), before = stock(c);
  const { handNo, op } = hand(c);
  const previous = c.layout(), turns = c.turnsLaid(), start = c.replay()!.inputs.length;
  const events = () => c.replay()!.inputs.slice(start).map(i => i.type).filter(t =>
    ['freeze', 'thaw', 'pause', 'resume', 'pick', 'hold', 'banish', 'confirm', 'cancel', 'skip', 'reroll'].includes(t));
  c.setWindow(windowOf('wide'));
  expect(old.frame.current(old.source, old.page)).toBe(false);
  submit(old);
  c.step();
  expect(c.layout()).toBe(previous);
  expect(c.state()!.run.frozen).toBe(true);
  expect(events()).toEqual(['freeze']);
  until(c, () => c.layout().family !== 'ipad' && ready(c));
  expect(old.frame.current(old.source, old.page)).toBe(false);
  submit(old);
  // LR515: a changed family has thawed, but Pause still covers this resting hand.
  expect(c.layout()).not.toBe(previous);
  expect(c.layout().family).toBe('computer');
  expect(c.window()).toEqual(windowOf('wide'));
  expect(c.turnsLaid()).toBe(turns + 1);
  expect(c.state()!.run.pause?.stage).toBe('menu');
  expect(c.screen()).toMatchObject({ id: 'pause', moment: 'pause_build' });
  expect(hand(c)).toMatchObject({ handNo, op, banishAsk: null });
  expect(stock(c)).toBe(before);
  expect(events()).toEqual(['freeze', 'thaw', 'pause']);
  expect(seen(c)).toEqual([]);
  const paused = fallback(c);
  expect(rows(paused)).toHaveLength(0);
  const resume = paused.controls.find(t => t.id === 'run.pause.resume')!;
  expect(resume).toMatchObject({ enabled: true, unseen: false });
  const gate = c.state()!.run.gateTick;
  expect(c.pressed()).toBe(true);
  expect(c.act(resume.id)).toBe('input');
  expect(c.step()).toBe(true);
  expect(c.state()!.run.pause).toBeNull();
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect(hand(c).inputFrom).toBeGreaterThan(gate);
  expect(c.state()!.run.gateTick).toBeLessThan(hand(c).inputFrom);
  const guarded = rows(fallback(c))[0]!;
  expect(guarded.id).toBe('card:0');
  expect(c.handRest(guarded)).toBe(false);
  expect(c.pressed()).toBe(true);
  expect(c.act(guarded.id)).toBe('none');
  until(c, () => ready(c) && c.state()!.run.pause === null && c.state()!.run.end === null &&
    !c.ui().controllerLost && c.screen().id === HAND_STANDARD.id && c.ui().handMode === 'pick');
  expect(c.layout().family).toBe('computer');
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect(hand(c)).toMatchObject({ handNo, op, banishAsk: null });
  expect(stock(c)).toBe(before);
  expect(events()).toEqual(['freeze', 'thaw', 'pause', 'resume']);
  expect(picks(c)).toEqual([]);
  expect(seen(c)).toEqual([]);
  // No cover or guard remains to explain rejecting the old tablet submission.
  expect(old.frame.current(old.source, old.page)).toBe(false);
  submit(old);
  const other = fallback(c);
  expect(stock(c)).toBe(before);
  const firstRow = rows(other)[0]!;
  expect(rows(other).map(t => t.id)).toEqual(hand(c).cards.map((_, i) => 'card:' + i));
  expect(rows(other).every(t => t.enabled && !t.unseen)).toBe(true);
  expect(firstRow.id).toBe('card:0');
  expect(c.pressed()).toBe(true);
  expect(c.act(firstRow.id)).toBe('input');
  expect(close(c, 0)).toEqual([]);
  expect(events()).toEqual(['freeze', 'thaw', 'pause', 'resume', 'pick']);
  console.log('wide return', JSON.stringify({ handNo, op, events: events(), picks: picks(c), seen: seen(c) }));
});

it('Only a fresh visible submission pays once when the guarded choice closes', () => {
  const c = earned(), open = picture(c), initial = stock(c), before = structuredClone(c.replay()!.inputs);
  const row = rows(open.page)[1]!;
  const press = down(c, open, row);
  c.handRested(long());
  const held = picture(c, press.contact);
  inspect(c, held, 1);
  expect(held.frame.current(held.source, held.page)).toBe(true);
  submit(held);
  submit(held);
  expect(press.up(held.page, row, long())).toBeNull();
  expect(c.replay()!.inputs).toEqual(before);
  expect(stock(c)).toBe(initial);
  expect(seen(c)).toEqual([]);
  const place = choose(c);
  expect(close(c, place)).toEqual([FIRST_CARD]);
  console.log('credited', JSON.stringify({ place, picks: picks(c), seen: seen(c) }));
});
