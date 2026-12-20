// One real opening, its three contacts, and the carried submission seam.
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import type { CisternDraw } from '../../src/app/hand-cistern';
import { TapWatch } from '../../src/app/inputs/tap';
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
import { widths } from '../../src/ui/own-words';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const pct = pctOf(Math.max(...textScales()));
const lesson = (p: number) => loadedLayout(screens[0], HAND_MOMENTS.first, 'ipad', p)!;
const long = () => settingNumber('level_up_long_press_s');
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const foot = (r: Rect) => r.y + r.height;
const right = (r: Rect) => r.x + r.width;
const meets = (a: Rect, b: Rect) => a.x < right(b) && b.x < right(a) && a.y < foot(b) && b.y < foot(a);
const centre = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const choices = (p: Composed) => p.controls.filter(t => t.id.startsWith('card:') && t.name !== PANE);
const tools = (p: Composed) => p.controls.filter(t => t.name.startsWith('tool '));
const geometry = (p: Composed) => p.controls.map(t => [t.name, t.drawn, t.hit]);
const regions = (t: Control) => [t.drawn, t.hit, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)];
const labels = (p: Composed, r: Rect) => p.items.filter(ink).filter(i => meets(i.rect, r)).map(i => plain(i.text));
const hit = (page: Composed, point: { x: number; y: number }) => [...page.controls].reverse().find(t =>
  t.enabled && !t.unseen && point.x >= t.hit.x && point.x < right(t.hit) && point.y >= t.hit.y && point.y < foot(t.hit)) ?? null;

beforeAll(async () => {
  await widths();
  for (const p of [handRoomPct(), pct]) await loadLayout(screens[0], HAND_MOMENTS.first, 'ipad', p);
  for (const m of [HAND_STANDARD.moment, 'hand_pick_banish', 'hand_pick_hold']) await loadLayout(HAND_STANDARD.id, m, 'ipad', pct);
});

function hand(c: Core) {
  const h = c.state()?.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Expected an earned hand');
  return h;
}
function until(c: Core, ready: () => boolean) {
  for (let n = 0; n < handLimit() && !ready(); n++) c.step();
  expect(ready()).toBe(true);
}
function earned() {
  const c = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true });
  c.setTextSize(pct);
  c.act('menu.title.ride');
  stepTo(c, HAND_STANDARD.id);
  until(c, () => c.ui().handMoment?.name === 'rest' && !c.state()!.run.frozen && c.state()!.run.gateTick >= hand(c).inputFrom);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect(hand(c).handNo).toBe(FIRST);
  expect(hand(c).cards.map(k => k.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  return c;
}
type Contact = CisternDraw['contact'];
function actual(c: Core, contact: Contact = null) {
  const screen = c.screen(), state = c.state()!, facts = c.ui(), family = c.layout().family;
  const sibling = (m: string) => loadedLayout(screen.id, m, family, c.store.textSizePct());
  const source = sibling(formMoment(screen.id, screen.moment ?? screen.id, family, c.store.textSizePct()))!;
  const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
  const view = c.view(), flashing = c.flashing();
  const original = bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing);
  const draw: CisternDraw = { core: c, state, facts, room, view, flashing, contact };
  return { original, draw };
}
type Draw = (original: LayoutFile, draw: CisternDraw) => LayoutFile;
function route(_c: Core): Draw {
  return original => original;
}
function picture(c: Core, render: Draw, contact: Contact = null) {
  const { original, draw } = actual(c, contact);
  const source = draw.room.file;
  const snapshot = () => JSON.stringify([source, lesson(pct), lesson(handRoomPct()), original,
    draw.state, draw.facts, c.layout(), c.replay()!.inputs]);
  const before = snapshot();
  const laid = render(original, draw);
  expect(snapshot()).toBe(before);
  const key = JSON.stringify([c.screen(), false, c.layout(), c.store.textSizePct(), {}, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(source, laid);
  const page = compose(laid, c.layout(), { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  // Committed kit, not a claim about a browser's resident textures.
  const frame = seal?.(page) ?? null;
  return { frame, page, key, source, laid, original };
}
type Picture = ReturnType<typeof picture>;
function down(c: Core, v: Picture, control: Control) {
  const point = centre(control.hit), pointer = v.page.controls.indexOf(control), taps = new TapWatch();
  expect(hit(v.page, point)).toBe(control);
  expect(c.pressed(point)).toBe(true);
  expect(c.handRest(control)).toBe(true);
  const rest = { pointer, id: control.id, enabled: control.enabled };
  taps.begin({ pointer, id: control.id, screen: c.screen().id + '/' + c.screen().moment,
    ...point, along: (point.x - control.drawn.x) / control.drawn.width });
  const up = (p: Composed, to: Control | null, seconds: number) =>
    releaseHand(c, taps, rest, pointer, to !== null, seconds, q => hit(p, q), to && centre(to.hit));
  return { rest, taps, up, contact: { rest, taps, page: v.page, frame: v.frame } };
}
function report(c: Core, v: Picture) {
  const { page, laid } = v;
  const rows = choices(page);
  const p = page.items.find(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson')?.rect;
  const cards = page.controls.filter(t => t.id.startsWith('card:')).flatMap(regions);
  const unit = c.layout().pxPerUnit;
  return { geometry: geometry(page), lesson: p, gap: p && (Math.min(...cards.map(r => r.y)) - foot(p)) / unit,
    lower: (Math.min(...tools(page).flatMap(regions).map(r => r.y)) - Math.max(...cards.map(foot))) / unit,
    rows: rows.map(t => labels(page, t.drawn)), sheets: laid.elements.filter(e => e.name.startsWith('detail ')).map(e => e.box),
    all: page.items.filter(ink).map(i => plain(i.text)) };
}

it('The first tablet hand keeps each primary statement and mount benefit readable through all three long presses', () => {
  const c = earned(), render = route(c), open = picture(c, render);
  const record = () => JSON.stringify([hand(c), c.state()!.charges, c.replay()!.inputs, c.ui().lessonsSeen, c.ui().handOpen]);
  const before = record(), samples = [open];
  for (const at of hand(c).cards.keys()) {
    const rest = picture(c, render), t = choices(rest.page)[at]!, press = down(c, rest, t);
    c.handRested(long() / 2);
    samples.push(picture(c, render, press.contact));
    c.handRested(long());
    expect(c.ui().handDetail).toEqual({ card: at });
    const held = picture(c, render, press.contact);
    samples.push(held);
    expect(press.up(held.page, t, long())).toBeNull();
    expect(record()).toBe(before);
    samples.push(picture(c, render));
  }
  const readings = samples.map(v => report(c, v));
  console.log('tablet', JSON.stringify([readings[0], readings[2], readings[5], readings[8]]));
  for (const [n, sample] of samples.entries()) {
    const { page, laid } = sample, observed = readings[n]!;
    const rows = choices(page);
    for (const [i, card] of hand(c).cards.entries()) {
      const lines = bodyLines(card.kind, card.item, card.rank, c.state()!.meta.level.land);
      const primary = lines[0]!;
      const row = observed.rows[i]!;
      expect(row, 'primary statement inside its own choice').toContain(plain(words(primary.key, primary.vars)));
      expect(row).toContain(plain(nameOf(card.item!)));
      expect(row).toContain(words('run.card.badge_' + card.kind));
      const m = cardTold(c.state()!, card).mount;
      if (m) expect(row).toContain(plain(words('card.mutation.' + m.id + '.line')));
      const partners = partnerItems(card.kind, card.item);
      if (partners.length) expect(row).toContain(words('run.card.partner_evo'));
      const parts = handCards(laid.elements)[i]!.children!;
      expect(parts.filter(e => e.picture && !e.hidden).map(e => itemOf(e.picture!)).sort()).toEqual([card.item, ...partners].sort());
      expect(rows[i]!.hit.width).toBeGreaterThan(0);
      if (i) expect(rows[i]!.hit.x).toBeGreaterThanOrEqual(right(rows[i - 1]!.hit));
      if (n === 2 + i * 3) {
        const text = observed.all;
        const partner = partnerLine(card.kind, card.item);
        for (const l of [...lines, ...partner ? [partner] : []]) expect(text).toContain(plain(words(l.key, l.vars)));
        if (m) {
          expect(text).toContain(plain(words('card.mutation.stage', { n: m.stage })));
          expect(text).toContain(plain(words('card.mutation.' + m.id + '.name')));
        }
        if (card.kind === 'weapon') expect(text).toContain(words('card.element.' + factsOf(card.item!)!.element.toLowerCase()));
        expect(text).toContain(words('run.card.rank_new'));
      }
    }
    expect(observed.sheets).toEqual([]);
    expect(observed.all.filter(s => s === words(FIRST_CARD))).toHaveLength(1);
    expect(observed.gap).toBeGreaterThanOrEqual(handRoom(lesson(handRoomPct()))!);
    expect(observed.lower).toBeGreaterThan(0);
    expect(geometry(page)).toEqual(geometry(open.page));
    expect(platesOf(laid.elements)[0]!.lines[0]!.depth).toBeDefined();
    expect(platesOf(sample.original.elements)[0]!.lines[0]!.depth).toBeUndefined();
    expect(page.controls.flatMap(regions).some(r => meets(r, observed.lesson!))).toBe(false);
    expect(tools(page)).toHaveLength(4);
    if (n % 3 === 0) expect(sample.key).toBe(open.key);
  }
});
