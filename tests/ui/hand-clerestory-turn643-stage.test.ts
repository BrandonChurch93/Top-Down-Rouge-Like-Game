// Private 037/038 generation through the real bound, compose, submit and lift seams.
// The red sibling stays verbatim. Never seed an award, a hand, or lesson credit.
// The synchronous submission observes Core's receipt, not GPU or texture readiness.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { oneOpenAt } from '../../src/app/hand-open';
import { oneOpen } from '../../src/ui/binders/hand-detail';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { xpNeed } from '../../src/sim/cards/xp';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { clerestory } from '../../src/ui/lay-clerestory';
import type { TransitDraw, TransitPage } from '../../src/ui/binders/g2/hand-transit';
import { restData } from '../../src/app/hand-moment/data';
import { itemOf } from '../../src/ui/item-art';
import { capsOf, lineBase } from '../../src/ui/strip-words';
import { platesOf } from '../../src/ui/binders/teach_captions';
import styles from '../../src/data/ui/styles.json';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { linesFallen, linesTold } from '../../src/ui/line-break';
import { lineMeasure, needOf, saidBy, widths, wordWidth } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

const family = 'upright_phone', pct = 100, lessons = [FIRST_CARD, CARD_TOOLS];
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => lessons.includes(k));
const hand = (c: Core) => {
  const h = c.state()!.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
const text = (i: Item): i is Extract<Item, { kind: 'text' }> =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const inside = (a: Rect, b: Rect) => b.x <= a.x && b.y <= a.y && right(a) <= right(b) && foot(a) <= foot(b);
const near = (a: Rect, b: Rect, gap = 0) => a.x < right(b) + gap && b.x < right(a) + gap
  && a.y < foot(b) + gap && b.y < foot(a) + gap;
const at = (p: Composed, q: { x: number; y: number }) => [...p.controls].reverse().find(t =>
  t.enabled && !t.unseen && q.x >= t.hit.x && q.x < right(t.hit) && q.y >= t.hit.y && q.y < foot(t.hit)) ?? null;
const centre = (b: Rect) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
beforeAll(async () => {
  await widths();
  await loadLayout('hud', 'hud_wave', family, pct);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
  for (const m of Object.values(HAND_MOMENTS)) await loadLayout(screens[0], m, family, pct);
});

function advance(c: Core, done: () => boolean, pursue = false) {
  const limit = handLimit();
  for (let i = 0; i < limit && !done() && !c.state()!.run.end; i++) {
    if (pursue) {
      const { rider, field } = c.state()!;
      let nearest = Infinity, x = 0, y = 0;
      for (const gem of field.gems) {
        const dx = gem.pos.x - rider.pos.x, dy = gem.pos.y - rider.pos.y, d = Math.hypot(dx, dy);
        if (d > 0 && d < nearest) { nearest = d; x = dx / d; y = dy / d; }
      }
      c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    }
    c.step();
  }
  if (pursue) c.steer(0, 0);
  expect(done()).toBe(true);
}

function earn(c: Core, n: number) {
  const state = c.state()!, { current, level } = state.xp;
  expect([hand(c), state.xp.handsShown, state.xp.handQueue]).toEqual([null, n - 1, []]);
  let gained = 0;
  const events: string[] = [];
  c.onStep = (_, batch) => {
    for (const e of batch) {
      if (e.type === 'xpGained') gained += e.amount;
      if (e.type === 'levelEarned' || e.type === 'handOpened') events.push(e.type);
    }
  };
  advance(c, () => !!hand(c), n === 2);
  advance(c, () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= hand(c)!.inputFrom);
  const h = hand(c)!;
  console.info('EARN', JSON.stringify({ n, level, current, gained, need: xpNeed(level), left: state.xp.current,
    gate: [state.run.gateTick, h.inputFrom], cards: h.cards, seen: seen(c), due: firstHandLesson(state, c.ui()) }));
  expect(events).toEqual(['levelEarned', 'handOpened']);
  expect(gained).toBeGreaterThan(0);
  expect(current + gained).toBeCloseTo(xpNeed(level) + state.xp.current);
  expect([state.xp.level, h.handNo, h.op, h.cards.length]).toEqual([n + 1, n, 1, 3]);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect([c.window().width, c.window().height, c.window().deviceScale, c.layout().family,
    c.layout().pxPerUnit, c.store.textSizePct()]).toEqual([1179, 2556, 3, family, 3, pct]);
}

function draw(c: Core, previous: TransitPage | null = null, contact: TransitDraw['contact'] = null) {
  const state = c.state()!, ui = c.ui(), screen = c.screen(), lay = c.layout(), due = firstHandLesson(state, ui);
  const held = (id: string, moment: string) => loadedLayout(id, moment, family, pct);
  const sibling = (m: string) => held(screen.id, m);
  const file = sibling(formMoment(screen.id, screen.moment!, family, pct))!;
  const room = roomUnderBanner(screen.id, file, screen.moment, c.banner(), sibling);
  expect(room.file).toBe(loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct));
  expect(oneOpen(room.file.elements)).toBe(false);
  expect(oneOpenAt(lay.family, c.store.textSizePct())).toBe(false);
  expect(ui.handOpen).toBeNull();
  const lesson = due ? held(screens[0], due.moment) : null;
  const snapshot = () => JSON.stringify([state, ui, file, room.file, lesson, lay, c.view(), c.replay()!.inputs]);
  const before = snapshot(), offers = captureHandFaces(state);
  const original = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, c.view(), c.flashing());
  const boundBefore = JSON.stringify(original);
  const facts = { core: c, state, facts: ui, room, previous, contact, view: c.view(), flashing: c.flashing() };
  const choice = clerestory(original, facts);
  const offer = choice.laid;
  expect(c.ui().handOpen).toBeNull();
  if (hand(c)!.handNo === 1) expect(offer).toBe(original);
  else {
    expect(choice.reason, 'Solver: ' + choice.reason).toBeUndefined();
    expect(offer).not.toBe(original);
    expect(choice.defer).toBe(false);
    for (const refusal of [
      clerestory(original, { ...facts, contact: 'mixed' }),
      clerestory(original, { ...facts, room: { ...room, file: structuredClone(room.file) } }),
      clerestory(original, { ...facts, previous: null, contact: contact ?? 'mixed' }),
    ]) {
      expect(refusal.laid === original && refusal.standing === null).toBe(true);
    }
  }
  expect(JSON.stringify(original) === boundBefore).toBe(true);
  const laid = overRide(underBanner(screen.id, c.saveStands(), offer, held)!);
  const key = JSON.stringify([screen, false, lay, pct, {}, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(room.file, laid);
  const page = compose(laid, lay, { overScene: true, words, nameOf, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  expect(COMMITTED_FAULTS).toEqual([]);
  for (const i of page.items) if (i.kind === 'rect' && i.piece?.part.startsWith('plate.lesson'))
    expect(rowOf(COMMITTED, i.piece)).not.toBeNull();
  const frame = seal?.(page) ?? null;
  const visible = page.items.filter(text);
  const shown = lessons.filter(k => visible.some(i => clean((i.told ?? [i.text]).join(' ')) === clean(words(k))));
  expect(snapshot() === before).toBe(true);
  expect(key).not.toContain('carried hand lesson/');
  return { frame, source: room.file, page, laid, shown, visible, offers, due, key, choice, facts, original };
}
type Picture = ReturnType<typeof draw>;
function submit(c: Core, p: Picture) {
  const before = seen(c), sent: Composed[] = [];
  expect(p.frame?.current(p.source, p.page)).toBe(true);
  p.frame!.submit(p.page, {
    visible: () => !c.halted() && !c.holding() && !c.fading() && c.screen().id === HAND_STANDARD.id,
    render(page) { sent.push(page); return page; },
  });
  expect(sent).toHaveLength(1);
  expect(sent[0]).toBe(p.page);
  expect(seen(c)).toEqual(before);
  const standing = p.choice.standing?.(p.page, p.frame!);
  if (hand(c)!.handNo === 2) expect(standing?.owns).toBeTypeOf('function');
  return standing ?? null;
}
function firstPick(c: Core, p: Picture) {
  const id = 'card:0', t = p.page.controls.find(a => a.id === id)!;
  const point = centre(t.hit), pointer = p.page.controls.indexOf(t), taps = new TapWatch();
  expect(at(p.page, point)).toBe(t);
  expect(c.pressed(point) && c.handRest(t)).toBe(true);
  taps.begin({ id, pointer, screen: c.screen().id + '/' + c.screen().moment, ...point,
    along: (point.x - t.drawn.x) / t.drawn.width });
  const up = releaseHand(c, taps, { id, pointer, enabled: t.enabled }, pointer, true, 0, q => at(p.page, q), point);
  expect(up?.id).toBe(id);
  expect(c.act(up!.id, up!.along)).toBe('input');
  advance(c, () => !hand(c));
  const picks = c.replay()!.inputs.filter(e => e.type === 'pick');
  console.info('CLOSE', JSON.stringify({ picks, credited: seen(c), pair: c.handSubmittedPair() }));
  expect(picks).toHaveLength(1);
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('knight_lance');
  expect(seen(c)).toEqual(p.shown);
}

const geometry = (p: Picture) => p.page.controls.map(t => [t.id, t.enabled, t.unseen, t.hit, t.drawn]);
function press(c: Core, p: Picture, id: string) {
  const t = p.page.controls.find(v => v.id === id)!;
  const point = centre(t.hit), pointer = p.page.controls.indexOf(t), taps = new TapWatch();
  const rest = { pointer, id, enabled: t.enabled };
  expect(at(p.page, point)).toBe(t);
  expect(c.pressed(point) && c.handRest(t)).toBe(true);
  taps.begin({ id, pointer, screen: c.screen().id + '/' + c.screen().moment, ...point,
    along: (point.x - t.drawn.x) / t.drawn.width });
  return { contact: { rest, taps, page: p.page, frame: p.frame },
    lift: (next: Picture, seconds: number, end: typeof point | null = point) =>
      releaseHand(c, taps, rest, pointer, !!end, seconds, pt => at(next.page, pt), end) };
}

function ride() {
  expect(SEED).toBe(20261202);
  const c = createCore({ seed: SEED, window: windowOf('phoneUpright'), handMoment: true });
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  earn(c, 1);
  const first = draw(c);
  expect(first.shown).toEqual([FIRST_CARD]);
  expect(first.offers[0].card.item).toBe('knight_lance');
  expect(seen(c)).toEqual([]);
  submit(c, first);
  firstPick(c, first);
  earn(c, 2);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual([CARD_TOOLS]);
  return c;
}

function inspect(c: Core, p: Picture, opening?: Picture) {
  const lay = c.layout(), k = lay.pxPerUnit, file = p.laid, items = p.visible;
  const rows = handCards(file.elements);
  const cap = styles.focus_ring;
  const focus = cap.offset + cap.dark_w + cap.gold_w + inputs.rule.rows_clear_pt;
  const control = (id: string) => p.page.controls.find(t => t.id === id)!;
  const box = (v: number[]) => blockRect(lay, { x: v[0], y: v[1], width: v[2], height: v[3] });
  const root = (name: string) => file.elements.find(e => e.name === name)!;
  const ink = (s: string, r?: Rect) => items.filter(i => (!r || inside(i.rect, r))
    && clean((i.told ?? [i.text]).join(' ')) === clean(s));
  expect(p.shown).toEqual([CARD_TOOLS]);
  expect(p.due?.keys).toEqual(p.shown);
  expect(seen(c)).toEqual([FIRST_CARD]);
  expect(p.offers.map(o => o.card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  expect(rows).toHaveLength(3);
  if (opening) expect(geometry(p)).toEqual(geometry(opening));
  const groups = p.page.controls.filter(a => a.id.startsWith('card:') || a.id.startsWith('run.card.tool_'));
  expect(groups).toHaveLength(7);
  const lesson = platesOf(file.elements);
  expect(lesson).toHaveLength(1);
  const lessonBox = box(lesson[0].plate.box!);
  expect(lesson[0].lines[0].depth).toContain('carried hand lesson/');
  const label = ink(words(CARD_TOOLS), lessonBox);
  expect(label).toHaveLength(1);
  expect(label[0].sizePx).toBe(16 * k);
  expect(label[0].told).toHaveLength(2);
  expect(label[0].fit ?? 1).toBe(1);
  expect(label[0].clip).toBeUndefined();
  expect(p.page.items.slice(p.page.items.indexOf(label[0]) + 1).some(i => i.alpha > 0 && near(i.rect, lessonBox))).toBe(false);
  for (const t of groups) {
    expect(t.enabled && !t.unseen).toBe(true);
    expect(Math.min(t.hit.width, t.hit.height)).toBeGreaterThanOrEqual(48 * k);
    expect(inside(t.hit, lay.safe)).toBe(true);
    expect(near(t.hit, lessonBox, focus * k)).toBe(false);
    expect(groups.filter(u => u !== t && near(t.hit, u.hit))).toHaveLength(0);
  }
  const tools = groups.filter(t => t.id.startsWith('run.card.tool_'));
  expect(file.elements.filter(e => e.kind === 'tool')).toEqual(p.original.elements.filter(e => e.kind === 'tool'));
  const ceiling = Math.max(...file.elements.filter(e => e.part === 'slot.hud').map(e => foot(box(e.box!))));
  const hudTop = file.elements.find(e => e.part === 'bar.xp.track')!.box![1];
  const title = ink(words('run.card.title'))[0];
  expect(title.sizePx).toBe(47 * k);
  expect(title.rect.width).toBeLessThanOrEqual(inputs.heading.plate_max_pt * k);
  expect(title.rect.y).toBeGreaterThanOrEqual(ceiling + 2 * k);
  expect(title.fit ?? 1).toBe(1);
  expect(ink(words('run.card.hint_read_all'))).toHaveLength(0);
  expect(file.elements.some(e => e.name === 'hint shade')).toBe(false);
  expect(ink(words(CARD_TOOLS))).toHaveLength(1);
  const teaching = label[0], caps = capsOf(teaching.sizePx, teaching.weight)!;
  expect(teaching.valign).toBe('middle');
  const pitch = teaching.sizePx * Math.max(1, teaching.lineHeight);
  const first = { ...teaching.rect, y: teaching.rect.y + (teaching.rect.height - teaching.told!.length * pitch) / 2,
    height: pitch };
  const base = lineBase({ ...teaching, rect: first }, 1)!;
  expect(base).not.toBeNull();
  expect(caps).toBeGreaterThan(0);
  expect(foot(lessonBox) + focus * k).toBeLessThanOrEqual(Math.min(...groups.map(t => t.drawn.y)));
  const outer = (lay.heightPx - Math.max(...tools.map(t => foot(t.drawn)))) / k;
  const upper = (base - caps - (teaching.lift ?? 0) - foot(box(root('head pill').box!))) / k;
  const rail = box(root('reading rail').box!);
  const badges = (part: string) => p.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === part);
  const counts = [...badges('badge.count'), ...badges('badge.count.wide')];
  expect(badges('badge.count')).toHaveLength(3);
  expect(badges('badge.count.wide')).toHaveLength(1);
  const lower = (Math.min(...counts.map(i => i.rect.y)) - foot(rail)) / k;
  expect(lower).toBe((Math.min(...tools.map(t => t.drawn.y)) - foot(rail)) / k);
  expect(Math.min(upper, lower)).toBeGreaterThan(0);
  expect(Math.abs(upper - lower)).toBeLessThanOrEqual(1);
  expect(Math.abs(hudTop - outer)).toBeLessThanOrEqual(1);
  expect(root('reading rail').part).toBe('floor.parchment');
  const measured = rows.map((r, i) => {
    const owner = control('card:' + i), o = p.offers[i], kids = r.children!;
    expect(box(r.box!)).toEqual(owner.drawn);
    expect(owner.hit).toEqual(owner.drawn);
    expect(owner.hit.y).toBe(control('card:0').hit.y);
    if (i) expect(owner.hit.x - right(control('card:' + (i - 1)).hit)).toBeGreaterThanOrEqual(focus * k);
    expect(foot(owner.hit)).toBe(foot(rail));
    const frame = kids.find(e => e.name === 'face')!;
    expect(frame.part).toBe('card.frame.default');
    expect(frame.box![1] + frame.box![3] + r.box![1]).toBe(rail.y / k);
    const keys = kids.map(e => e.text_key);
    expect(keys).toEqual(expect.arrayContaining([o.kindKey, ...o.badges, 'run.card.partner_evo', o.effect.key]));
    expect(kids.filter(e => e.part === 'pips')).toHaveLength(5);
    expect(kids.filter(e => e.part === 'pips').map(e => e.state)).toEqual(['star filled', ...Array(4).fill('diamond empty')]);
    const art = kids.filter(e => e.picture);
    expect(art.map(e => itemOf(e.picture!))).toEqual([o.card.item, ...o.partners]);
    expect(art[0].box!.slice(2)).toEqual([70, 70]);
    expect(kids.find(e => e.name_id === o.card.item)!.size).toBe(15.5);
    const cap = kids.find(e => e.box![1] === 0)!;
    expect(cap.box![1] + r.box![1]).toBeGreaterThanOrEqual(ceiling / k + 2);
    for (const e of kids.filter(e => e !== frame && e !== cap && e.box![1] < frame.box![1] + frame.box![3])) {
      const [x, y, w, h] = e.box!;
      expect(Math.min(x, r.box![2] - x - w, y - frame.box![1], frame.box![1] + frame.box![3] - y - h)).toBeGreaterThanOrEqual(12);
    }
    for (const e of kids.filter(e => e.style)) {
      const item = ink(saidBy(e), owner.drawn);
      expect(item, e.name).toHaveLength(1);
      expect(item[0].sizePx).toBe(sizeAt(e, file) * k);
      expect(item[0].fit ?? 1).toBe(1);
      expect(item[0].clip).toBeUndefined();
      expect(at(p.page, centre(item[0].rect))).toBe(owner);
    }
    const effect = kids.find(e => e.text_key === o.effect.key)!;
    const s = words(o.effect.key, o.effect.vars), item = ink(s, owner.drawn)[0];
    const actual = item.told ?? [item.text], measure = lineMeasure(effect.style, item.weight)!;
    expect(actual).toEqual(linesTold(effect, file, s));
    expect(item.sizePx).toBe(12 * k);
    expect(actual.length * item.sizePx * item.lineHeight).toBeLessThanOrEqual(item.rect.height);
    expect(actual.length).toBeLessThanOrEqual(3);
    expect(linesFallen(effect, file, s)!.length).toBeLessThanOrEqual(3);
    expect(needOf(effect, file)!.height).toBeLessThanOrEqual(effect.box![3]);
    const spans = actual.map((a, j) => Math.max(wordWidth(effect, file, a)!, measure(a, 12, j < actual.length - 1)));
    expect(Math.max(...spans)).toBeLessThanOrEqual(item.rect.width / k);
    expect(inside(item.rect, rail)).toBe(true);
    expect(Math.min(item.rect.x - rail.x, right(rail) - right(item.rect), item.rect.y - rail.y)).toBeGreaterThanOrEqual(8 * k);
    if (o.mount) {
      expect(cap.icon).toBe('icon.horseshoe');
      const gain = ink(words(o.mount.gains.key, o.mount.gains.vars), owner.hit);
      expect(gain).toHaveLength(1);
      expect(gain[0].sizePx).toBe(12 * k);
      expect(gain[0].rect.y - foot(item.rect)).toBeGreaterThanOrEqual(2 * k);
      expect(foot(rail) - foot(gain[0].rect)).toBeGreaterThanOrEqual(8 * k);
    }
    return [r.box, effect.box, actual, spans, linesFallen(effect, file, s), needOf(effect, file)];
  });
  if (!opening) console.info('FITTED', JSON.stringify({ measured, upper, lower, outer, hudTop, title: title.rect,
    lessonBox, rail, tools: tools.map(t => t.hit) }));
}

it('Fits the earned second upright hand and keeps all seven reads stationary until a fresh choice closes it', () => {
  const c = ride(), opening = draw(c);
  inspect(c, opening);
  let displayed = submit(c, opening), v = opening;
  const snapshot = () => JSON.stringify([hand(c), c.state()!.charges, c.replay()!.inputs]);
  const before = snapshot();
  const ids = [...v.offers.map((_, i) => 'card:' + i), ...inputs.tools.order.map(id => 'run.card.tool_' + id)];
  const delay = restData().longPressS;
  for (const [i, id] of ids.entries()) {
    const down = press(c, v, id);
    c.handRested(delay);
    const read = draw(c, displayed, down.contact);
    inspect(c, read, opening);
    const owner = read.laid.elements.find(e => e.name === 'inspection')!;
    const [x, y, width, height] = owner.box!;
    const surface = blockRect(c.layout(), { x, y, width, height });
    const labels = owner.children!.map(saidBy);
    for (const s of labels) expect(read.visible.some(t => inside(t.rect, surface)
      && clean((t.told ?? [t.text]).join(' ')) === clean(s) && !t.clip && (t.fit ?? 1) === 1)).toBe(true);
    if (i < v.offers.length) {
      const o = v.offers[i];
      expect(owner.children![0].name_id).toBe(o.card.item);
      for (const e of [o.rankWord!, o.element!, o.partner!, ...(o.mount ? [o.mount.name, o.mount.stageWord, o.mount.benefit] : [])])
        expect(labels).toContain(words(e.key, e.vars));
    } else expect(labels).toContain(words('run.card.help_' + inputs.tools.order[i - v.offers.length]));
    console.info('READ', id, JSON.stringify(labels));
    displayed = submit(c, read);
    expect(down.lift(read, delay)).toBeNull();
    expect(c.ui().handDetail).toBeNull();
    v = draw(c, displayed);
    inspect(c, v, opening);
    displayed = submit(c, v);
    const slide = press(c, v, id);
    const other = v.page.controls.find(t => t.id === ids[(i + 1) % ids.length])!;
    expect(slide.lift(v, 0, centre(other.hit))).toBeNull();
    expect(press(c, v, id).lift(v, 0, null)).toBeNull();
    expect(snapshot()).toBe(before);
    expect(seen(c)).toEqual([FIRST_CARD]);
  }
  const up = press(c, v, 'card:2').lift(v, 0)!;
  expect(up.id).toBe('card:2');
  expect(c.act(up.id, up.along)).toBe('input');
  advance(c, () => !hand(c));
  expect(seen(c)).toEqual(lessons);
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('longbow');
  const picks = c.replay()!.inputs.filter(e => e.type === 'pick');
  expect(picks).toMatchObject([{ position: 0 }, { position: 2 }]);
  expect(picks.map(p => p.tick)).toEqual([640, 848]);
  console.info('FIT CLOSE', JSON.stringify([seen(c), picks]));
  expect(opening.frame!.current(opening.source, opening.page)).toBe(false);

  // Another natural deal, no visible second submission. A changed window
  // invalidates the old receipt and cannot inherit an in-progress touch.
  const other = ride(), page = draw(other), down = press(other, page, 'card:0');
  const current = JSON.stringify(page.original);
  const stale = () => clerestory(page.original, page.facts);
  other.setWindow(windowOf('phoneSideways'));
  advance(other, () => other.screen().id === 'pause');
  expect(other.layout().family).toBe('sideways_phone');
  expect(page.frame!.current(page.source, page.page)).toBe(false);
  expect(stale().laid).toBe(page.original);
  expect(JSON.stringify(page.original) === current).toBe(true);
  expect(down.lift(page, 0, null)).toBeNull();
  expect(other.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(1);
  expect(seen(other)).toEqual([FIRST_CARD]);
});
