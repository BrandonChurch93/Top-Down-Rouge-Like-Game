// One real opening, its three contacts, and the carried submission seam.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import type { CisternDraw } from '../../src/app/hand-cistern';
import { secondFinger } from '../../src/app/inputs/lists';
import { TapWatch } from '../../src/app/inputs/tap';
import { Thumbs } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { cardTold } from '../../src/sim/cards/told';
import { factsOf } from '../../src/sim/weapons/recipes';
import { iconWidth } from '../../src/ui/beside';
import { handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { reserveTemple } from '../../src/ui/binders/g2/hand-temple';
import { PANE } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerItems, partnerLine } from '../../src/ui/card-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed, type Control, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { capsOf } from '../../src/ui/strip-words';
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
  await loadLayout('banish_confirm', formMoment('banish_confirm', 'banish_new', 'ipad', pct), 'ipad', pct);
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
function route(c: Core): Draw {
  const { original, draw } = actual(c);
  const saved = () => JSON.stringify([original, draw.room.file, draw.state, draw.facts, c.replay()!.inputs]);
  const before = saved();
  const reserved = reserveTemple(original, draw, null);
  expect(saved()).toBe(before);
  return reserved ?? (original => original);
}
function picture(c: Core, render: Draw, contact: Contact = null, kitReady = true) {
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
  expect(COMMITTED_FAULTS).toEqual([]);
  const pieces = page.items.flatMap(i => i.kind !== 'text' && i.piece ? [i.piece] : []);
  for (const piece of pieces.filter(p => ['plate.lesson', 'card.frame.default', 'badge.count', 'badge.count.wide'].includes(p.part))) {
    expect(rowOf(COMMITTED, piece)).not.toBeNull();
  }
  const frame = kitReady ? seal?.(page) ?? null : null;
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
    const cells = page.controls.filter(t => t.id.startsWith('card:'));
    const k = c.layout().pxPerUnit;
    const title = page.items.filter(ink).find(i => i.text === words('run.card.title'))!;
    const levels = page.items.filter(ink).filter(i => i.text === words('run.hud.level', { run_level: c.state()!.xp.level })
      && i.rect.x > c.layout().widthPx / 2 - i.rect.width);
    expect(levels).toHaveLength(1);
    const pill = levels[0]!;
    expect(page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'pill.dark'
      && meets(i.rect, pill.rect))).toHaveLength(1);
    const hint = page.items.filter(ink).find(i => plain(i.text) === words(FIRST_CARD))!;
    const top = (i: typeof title) => i.rect.y + (i.rect.height - capsOf(i.sizePx, i.weight)!) / 2;
    const outer = (c.layout().heightPx - Math.max(...tools(page).flatMap(regions).map(foot))) / k;
    const upper = (top(hint) - foot(pill.rect)) / k;
    expect(Math.abs(outer - top(title) / k)).toBeLessThanOrEqual(inputs.rule.within_pt);
    expect(Math.abs(upper - observed.lower)).toBeLessThanOrEqual(inputs.rule.within_pt);
    const slots = page.items.filter(i => i.kind === 'rect' && i.piece?.part === 'slot.hud');
    expect(slots.length).toBeGreaterThan(0);
    expect(Math.min(...cells.flatMap(regions).map(r => r.y)) - Math.max(...slots.map(i => foot(i.rect))))
      .toBeGreaterThanOrEqual(k * inputs.rule.rows_clear_pt);
    for (const cell of cells) {
      expect(Math.min(cell.hit.width, cell.hit.height)).toBeGreaterThanOrEqual(k * inputs.floors.finger_pt);
      const items = page.items.filter(ink).filter(i => meets(i.rect, cell.drawn));
      for (const item of items) {
        expect(item.fit ?? 1, item.text).toBeGreaterThanOrEqual(1);
        expect(item.clip).toBeUndefined();
        expect(plain((item.told ?? [item.text]).join(' '))).toBe(plain(item.text));
        expect(item.sizePx).toBeGreaterThanOrEqual(k * inputs.floors.text_pt);
        expect(item.rect.x).toBeGreaterThanOrEqual(cell.drawn.x);
        expect(right(item.rect)).toBeLessThanOrEqual(right(cell.drawn));
      }
    }
    for (const [i, card] of hand(c).cards.entries()) {
      const m = cardTold(c.state()!, card).mount;
      if (m) {
        expect(observed.rows[i]!).toContain(words('run.card.badge_mutation'));
        expect(observed.rows[i]!).toContain(words('run.card.mutation_line', { stage: words('card.mutation.' + m.id + '.name') }));
      }
      expect(observed.rows[i]!).toContain(words('run.card.badge_new'));
      if (n === 2 + i * 3) expect(labels(page, cells.find(t => t.name === PANE)!.drawn)).toContain(nameOf(card.item!));
    }
    if (!n) console.log('temple measures', JSON.stringify({ outer, upper, slots: slots.map(i => i.rect),
      items: page.items.filter(ink).map(i => [i.text, i.rect, i.sizePx, i.told]), targets: page.controls.map(t => [t.id, t.enabled]) }));
  }
});

const stock = (c: Core) => JSON.stringify([hand(c).cards, c.state()!.charges]);
function submit(v: Picture, visible = true) {
  const calls: Composed[] = [];
  v.frame!.submit(v.page, { visible: () => visible, render(p) { calls.push(p); return p; } });
  expect(calls).toHaveLength(1);
  expect(calls[0]).toBe(v.page);
}
function close(c: Core, render: Draw, credited: boolean) {
  const p = picture(c, render), place = c.ui().handOpen!, row = choices(p.page)[place]!;
  const t = down(c, p, row).up(p.page, row, long() / 2)!;
  expect(t.id).toBe(row.id);
  expect(c.act(t.id, t.along)).toBe('input');
  expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
  until(c, () => {
    const h = c.state()!.run.overlay;
    return h?.kind !== 'hand' || h.handNo !== FIRST;
  });
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toMatchObject([{ position: place }]);
  expect(c.ui().lessonsSeen?.filter(k => k === FIRST_CARD)).toEqual(credited ? [FIRST_CARD] : []);
}

it('The tablet keeps a single landing through slide and read and credits only visible submission on close', () => {
  const c = earned(), render = route(c), v = picture(c, render), before = structuredClone(c.replay()!.inputs);
  const { draw, original } = actual(c);
  expect(reserveTemple(original, draw, v.page)).toBeNull();
  expect(render(original, { ...draw, facts: { ...draw.facts } })).toBe(original);
  expect(render(original, { ...draw, room: { ...draw.room, file: structuredClone(draw.room.file) } })).toBe(original);
  const [a, b] = choices(v.page);
  const press = down(c, v, a!);
  c.handRested(long());
  const held = picture(c, render, press.contact);
  const { stick } = new Thumbs(c.layout().pxPerUnit, name => c.store.setting(name));
  stick.fit(c.layout().scale * c.window().deviceScale);
  const end = centre(b!.hit);
  expect(press.taps.stays(press.rest.pointer, end.x, end.y, (x, y) => stick.rests(x, y))).toBe(false);
  const moved = picture(c, render, { ...press.contact, page: held.page, frame: held.frame });
  expect(geometry(moved.page)).toEqual(geometry(v.page));
  expect(press.up(moved.page, b!, long())).toBeNull();
  const next = picture(c, render), read = down(c, next, choices(next.page)[1]!);
  c.handRested(long());
  const visible = picture(c, render, read.contact);
  expect(visible.frame!.current(visible.source, visible.page)).toBe(true);
  submit(visible); submit(visible);
  expect(read.up(visible.page, b!, long())).toBeNull();
  expect(c.replay()!.inputs).toEqual(before);
  close(c, render, true);
  console.log('temple receipt', c.ui().lessonsSeen);
});

it('A held Banish tool and cancelled question preserve the same tablet targets and inventory', () => {
  const c = earned(), render = route(c), open = picture(c, render), initial = stock(c), start = c.replay()!.inputs.length;
  const tool = tools(open.page).find(t => t.id === 'run.card.tool_banish')!;
  const press = down(c, open, tool);
  c.handRested(long());
  const read = picture(c, render, press.contact);
  expect(geometry(read.page)).toEqual(geometry(open.page));
  expect(labels(read.page, read.page.controls.find(t => t.name === PANE)!.drawn)).toContain(words('run.card.help_banish'));
  expect(press.up(read.page, tool, long())).toBeNull();
  const next = picture(c, render), target = tools(next.page).find(t => t.id === tool.id)!;
  const tap = down(c, next, target).up(next.page, target, long() / 2)!;
  expect(c.act(tap.id, tap.along)).toBe('screen');
  const step = picture(c, render);
  expect(geometry(step.page)).toEqual(geometry(open.page));
  expect(step.page.items.filter(ink).map(i => plain(i.text))).toContain(words('run.card.pick_banish'));
  expect(platesOf(step.laid.elements)).toEqual([]);
  const at = c.ui().handOpen!;
  expect(c.act(choices(step.page)[at]!.id)).toBe('input');
  c.step();
  expect(hand(c).banishAsk).toBe(at);
  const prompt = picture(c, render);
  expect(geometry(prompt.page).slice(0, open.page.controls.length)).toEqual(geometry(open.page));
  expect(prompt.page.controls.map(t => t.id)).toContain('run.card.banish_confirm');
  expect(prompt.page.items.filter(ink).map(i => plain(i.text))).toContain(plain(words('run.card.banish_new',
    { item: nameOf(hand(c).cards[at]!.item!) })));
  submit(open);
  expect(c.act('run.card.cancel')).toBe('input');
  c.step();
  until(c, () => c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c).inputFrom);
  expect(stock(c)).toBe(initial);
  expect(geometry(picture(c, render).page)).toEqual(geometry(open.page));
  const events = c.replay()!.inputs.slice(start).map(i => i.type).filter(t =>
    ['banish', 'cancel', 'confirm', 'pick', 'skip', 'hold', 'reroll'].includes(t));
  expect(events).toEqual(['banish', 'cancel']);
  close(c, render, false);
  console.log('temple prompt', events);
});

it('Mixed input and interruptions cannot turn a tablet read into a purchase or a lesson receipt', () => {
  const c = earned(), render = route(c), open = picture(c, render), initial = stock(c);
  const [a, b] = choices(open.page);
  const hold = down(c, open, a!);
  c.handRested(long());
  const other = open.page.controls.indexOf(b!);
  expect(secondFinger(hold.rest, hold.taps, other, false)).toBe(true);
  const { draw, original } = actual(c, 'mixed');
  expect(render(original, draw)).toBe(original);
  expect(releaseHand(c, hold.taps, hold.rest, other, true, long(), p => hit(open.page, p), centre(b!.hit))).toBeNull();
  expect(hold.up(open.page, null, long())).toBeNull();
  const current = picture(c, render), press = down(c, current, choices(current.page)[1]!);
  c.handRested(long());
  const held = picture(c, render, press.contact);
  c.setControllerLost(true);
  expect(held.frame!.current(held.source, held.page)).toBe(false);
  submit(held);
  expect(press.up(held.page, b!, long())).toBeNull();
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  expect(c.act('pause')).not.toBe('none');
  c.step();
  expect(c.screen().id).toBe('pause');
  submit(open);
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  expect(c.handRest(a!)).toBe(false);
  until(c, () => c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c).inputFrom);
  expect(stock(c)).toBe(initial);
  expect(picture(c, render, null, false).frame).toBeNull();
  const hidden = picture(c, render);
  submit(hidden, false);
  const cover = picture(c, render), line = cover.page.items.filter(ink).find(i => plain(i.text) === words(FIRST_CARD))!;
  cover.page.items.push({ kind: 'rect', rect: { ...line.rect }, fill: { ...line.color, alpha: 1 },
    stroke: null, strokeW: 0, radius: 0, alpha: 1 });
  submit(cover);
  close(c, render, false);
  console.log('temple interference', c.ui().lessonsSeen);
});

it('Changing the window invalidates the sealed tablet hand before thaw', () => {
  const c = earned(), render = route(c), open = picture(c, render), initial = stock(c);
  c.setWindow(windowOf('wide'));
  expect(open.frame!.current(open.source, open.page)).toBe(false);
  submit(open);
  c.step();
  expect(c.state()!.run.frozen).toBe(true);
  until(c, () => c.layout().family !== 'ipad' && !c.state()!.run.frozen && c.state()!.run.pause?.stage === 'menu');
  expect(open.frame!.current(open.source, open.page)).toBe(false);
  expect(stock(c)).toBe(initial);
  expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
  console.log('temple resized', c.layout().family, c.screen());
});
