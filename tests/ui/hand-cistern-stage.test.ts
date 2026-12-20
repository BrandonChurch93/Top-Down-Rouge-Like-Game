// The first earned hand, not a file opened with a sample or a lesson inserted into UI facts.
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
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
import { FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerItems, partnerLine } from '../../src/ui/card-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed, type Control, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths } from '../../src/ui/own-words';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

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
function picture(c: Core) {
  const screen = c.screen(), state = c.state()!, facts = c.ui(), lay = c.layout(), size = c.store.textSizePct();
  const sibling = (m: string) => loadedLayout(screen.id, m, lay.family, size);
  const source = sibling(formMoment(screen.id, screen.moment ?? screen.id, lay.family, size))!;
  const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
  const view = c.view(), flashing = c.flashing();
  const original = bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing);
  const inputs = () => JSON.stringify([source, first(), original, state, facts, lay, c.replay()!.inputs]);
  const before = inputs();
  const laid = original;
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
  expect(platesOf(laid.elements).flatMap(p => p.lines.map(l => l.text_key))).toEqual([FIRST_CARD]);
  expect(platesOf(laid.elements)[0]!.lines[0]!.depth).toBeUndefined();
  const seal = c.prepareHand(room.file, laid)!;
  const page = paint(c, laid);
  // Kit geometry and the committed parts are available here, not a browser texture or GPU readiness proof.
  expect(COMMITTED.parts[part!]).toBeDefined();
  const frame = seal(page);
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
  return { move, up, taps, rest };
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
  function sample() {
    const now = picture(c);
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
    expect(sample().key).toBe(open.key);
    c.handRested(long());
    expect(c.ui().handDetail).toEqual({ card: at });
    const reading = sample();
    offered.push(inspect(c, reading, at));
    expect(press.up(reading.page, t, long())).toBeNull();
    last = sample();
    expect(last.key).toBe(open.key);
    expect(saved()).toBe(before);
  }
  const [from, to] = rows(last.page);
  const slide = down(c, last, from!);
  c.handRested(long());
  const held = sample();
  expect(slide.move(to!)).toBe(false);
  const moved = sample();
  expect(moved.key).toBe(held.key);
  expect(slide.up(moved.page, to!, long())).toBeNull();
  expect(sample().key).toBe(open.key);
  expect(saved()).toBe(before);
  console.log('cistern', JSON.stringify({ owed: handRoom(first()), gaps, offered, targets: bindings(open.page) }));
});
