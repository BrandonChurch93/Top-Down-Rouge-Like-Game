// Intended site: tests/ui. The only simulated boundary is the synchronous
// surface return. Registry and layout evidence, not GPU or app activation.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { drawCistern, type CisternDraw } from '../../src/app/hand-cistern';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { cardTold } from '../../src/sim/cards/told';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import type { HandCard } from '../../src/sim/contract/types';
import { factsOf } from '../../src/sim/weapons/recipes';
import { iconWidth } from '../../src/ui/beside';
import { handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { prepareDais } from '../../src/ui/binders/g2/hand-dais';
import { PANE } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerItems, partnerLine } from '../../src/ui/card-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed, type ComposeOptions, type Control, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { itemAddress, itemOf } from '../../src/ui/item-art';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { kitInset } from '../../src/ui/sheet-inset';
import { sizeAt } from '../../src/ui/text-size';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const scale = Math.max(...textScales()), pct = pctOf(scale), family = 'ipad';
const long = () => settingNumber('level_up_long_press_s');
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
const picks = (c: Core) => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const foot = (r: Rect) => r.y + r.height;
const edge = (r: Rect) => r.x + r.width;
const meets = (a: Rect, b: Rect) => a.x < edge(b) && b.x < edge(a) && a.y < foot(b) && b.y < foot(a);
const regions = (t: Control) => [t.drawn, t.hit, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)];
const rows = (p: Composed) => p.controls.filter(t => t.id.startsWith('card:') && t.name !== PANE);
const targets = (p: Composed) => p.controls.map(({ over: _paint, ...t }) => t);
beforeAll(async () => {
  await widths();
  for (const m of Object.values(HAND_MOMENTS)) for (const n of [handRoomPct(), pct])
    await loadLayout(screens[0], m, family, n);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
  expect(COMMITTED_FAULTS).toEqual([]);
  expect(pct).toBe(150);
});

function earn(c: Core, number: number) {
  const state = c.state()!;
  for (let n = 0; n < handLimit(); n++) {
    const h = state.run.overlay;
    if (h?.kind === 'hand' && h.handNo === number && state.run.gateTick >= h.inputFrom &&
        !state.run.frozen && c.ui().handMoment?.name === 'rest') {
      if (number > FIRST) c.steer(0, 0);
      expect(c.screen()).toMatchObject(HAND_STANDARD);
      expect(h.cards).toHaveLength(settingNumber('hand_size'));
      return h;
    }
    // The real rider gathers the nearest gem after the first choice.
    if (number > FIRST && !h && state.run.pause === null) {
      const p = state.rider.pos;
      let nearest = Infinity, x = 0, y = 0;
      for (const { pos } of state.field.gems) {
        const dx = pos.x - p.x, dy = pos.y - p.y, d = Math.hypot(dx, dy);
        if (d > 0 && d < nearest) {
          nearest = d;
          x = Math.round(dx / d * STEER_GRID) + 0;
          y = Math.round(dy / d * STEER_GRID) + 0;
        }
      }
      c.steer(x, y);
    }
    if (!c.step()) break;
  }
  throw new Error('No earned hand ' + JSON.stringify([number, c.screen(), state.clock.tick, state.run.end]));
}

function bind(c: Core) {
  const screen = c.screen(), state = c.state()!, ui = c.ui(), lay = c.layout();
  expect([lay.family, c.store.textSizePct()]).toEqual([family, pct]);
  const sibling = (m: string) => loadedLayout(screen.id, m, lay.family, pct);
  const source = sibling(formMoment(screen.id, screen.moment!, lay.family, pct))!;
  const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
  expect(room.file).toBe(source);
  const view = c.view(), flashing = c.flashing();
  const laid = bound(screen.id, source, state, ui, !c.fixed(), room.sibling, view, flashing);
  const options: ComposeOptions = { overScene: true, words, nameOf, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const seal = () => JSON.stringify([source, laid, state, ui, lay, c.replay()!.inputs]);
  const paint = (file: LayoutFile) => compose(file, lay, options);
  const first = (contact: CisternDraw['contact']) => drawCistern(laid,
    { core: c, room, state, facts: ui, view, flashing, contact });
  return { c, source, laid, state, ui, lay, options, seal, paint, first };
}
type Bound = ReturnType<typeof bind>;

// Only the standing page and an admitted held page need receipts. Dais
// gets its own pristine preparation: prepareHand writes depth tags.
function picture(f: Bound, file: LayoutFile) {
  const { c, lay, source, paint } = f;
  const key = JSON.stringify([c.screen(), false, lay, pct, f.options.scroll, c.saveStands(), file.elements]);
  const seal = c.prepareHand(source, file);
  const page = paint(file);
  for (const i of page.items) if (i.kind !== 'text' && i.piece &&
      ['plate.lesson', 'badge.count', 'slot.hud'].includes(i.piece.part)) expect(rowOf(COMMITTED, i.piece)).not.toBeNull();
  const frame = seal?.(page) ?? null;
  if (frame) expect(frame.current(source, page)).toBe(true);
  return { key, page, frame, file };
}
type Shot = ReturnType<typeof picture>;

function standing(c: Core, first: boolean) {
  const f = bind(c), before = f.seal();
  const file = first ? f.first(null) : f.laid;
  expect(f.seal() === before).toBe(true);
  const stock = f.paint(f.laid);
  const v = picture(f, file);
  expect(targets(v.page)).toEqual(targets(stock));
  if (first && file !== f.laid) expect(v.frame).not.toBeNull();
  return { ...v, admitted: first && file !== f.laid };
}

function press(c: Core, v: Shot, at: number) {
  const row = rows(v.page)[at]!, taps = new TapWatch();
  const { id, enabled, hit } = row, pointer = v.page.controls.indexOf(row);
  const p = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
  const find = (page: Composed, q: typeof p) => [...page.controls].reverse().find(t => t.enabled && !t.unseen &&
    q.x >= t.hit.x && q.x < edge(t.hit) && q.y >= t.hit.y && q.y < foot(t.hit)) ?? null;
  expect(id).toBe('card:' + at);
  expect(find(v.page, p)).toBe(row);
  expect(c.pressed(p)).toBe(true);
  expect(c.handRest(row)).toBe(true);
  taps.begin({ id, pointer, screen: c.screen().id + '/' + c.screen().moment, ...p,
    along: (p.x - row.drawn.x) / row.drawn.width });
  const rest = { pointer, id, enabled };
  const up = (page: Composed, time: number) => releaseHand(c, taps, rest, pointer, true, time, q => find(page, q), p);
  return { up, contact: { rest, taps, page: v.page, frame: v.frame } };
}
function tap(c: Core, first: boolean, at: number) {
  const v = standing(c, first);
  const action = press(c, v, at).up(v.page, long() / 2)!;
  expect(action.id).toBe('card:' + at);
  return c.act(action.id, action.along);
}

function inspect(f: Bound, v: Shot, baseline: Shot, card: HandCard, at: number, first: boolean) {
  const { page, file } = v, { lay, state } = f, unit = lay.pxPerUnit;
  const key = first ? FIRST_CARD : CARD_TOOLS;
  const labels = page.items.filter(ink);
  expect(targets(page)).toEqual(targets(baseline.page));
  expect(rows(page)).toEqual(rows(baseline.page));
  expect(file.elements.some(e => !e.hidden && e.name.startsWith('detail '))).toBe(false);
  expect(platesOf(file.elements).flatMap(p => p.lines.map(l => l.text_key))).toEqual([key]);
  const plates = page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
  expect(plates).toHaveLength(1);
  const plate = plates[0]!.rect;
  const caption = labels.filter(i => clean(i.text) === clean(words(key)));
  expect(caption).toHaveLength(1);
  expect(meets(caption[0]!.rect, plate)).toBe(true);
  expect(page.controls.flatMap(regions).some(r => meets(r, plate))).toBe(false);
  const other = f.paint({ ...file, elements: file.elements.filter(e => e.part !== 'plate.lesson') });
  expect(other.items.some(i => i.alpha > 0 && meets(i.rect, plate) &&
    !(i.kind === 'rect' && !i.piece && i.rect.width === lay.widthPx && i.rect.height === lay.heightPx))).toBe(false);
  const cards = page.controls.filter(t => t.id.startsWith('card:')).flatMap(regions);
  const gap = first ? (Math.min(...cards.map(r => r.y)) - foot(plate)) / unit :
    (plate.y - Math.max(...cards.map(foot))) / unit;
  if (first) expect(gap).toBeGreaterThanOrEqual(handRoom(loadedLayout(screens[0], HAND_MOMENTS.first, family, handRoomPct())!)!);
  else expect(gap).toBeGreaterThanOrEqual(0);
  const tools = page.controls.filter(t => t.name.startsWith('tool '));
  expect(tools).toHaveLength(4);
  expect(tools.flatMap(regions).some(r => cards.some(k => meets(k, r)))).toBe(false);
  const pane = page.controls.find(t => t.name === PANE)!;
  expect(pane.id).toBe('card:' + f.ui.handOpen);
  expect(rows(page).flatMap(regions).some(r => regions(pane).some(k => meets(k, r)))).toBe(false);
  const box = pane.drawn;
  const inside = labels.filter(i => meets(i.rect, box) && i.rect.y >= box.y);
  const { kind, item, rank, isNew } = card;
  const actual = inside.map(i => clean(i.text));
  const expected = [nameOf(item!), isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: rank - 1, to: rank })];
  if (kind === 'weapon') expected.push(words('card.element.' + factsOf(item!)!.element.toLowerCase()));
  for (const line of bodyLines(kind, item, rank, state.meta.level.land)) expected.push(words(line.key, line.vars));
  const mount = cardTold(state, card).mount;
  if (mount) expected.push(words('card.mutation.stage', { n: mount.stage }), words('card.mutation.' + mount.id + '.name'),
    words('card.mutation.' + mount.id + '.line'));
  const partner = partnerLine(kind, item);
  if (partner) expected.push(words('run.card.partner_evo'), words(partner.key, partner.vars));
  expect([...actual].sort()).toEqual(expected.map(clean).sort());
  const children = file.elements.find(e => e.name === PANE)!.children!.filter(e => !e.hidden && (e.opacity ?? 1) > 0);
  const tags = handCards(file.elements)[at]!.children!.filter(e => !e.hidden && e.name.startsWith('badge '));
  expect(children.filter(e => e.name.startsWith('badge '))).toEqual(tags);
  expect(children.filter(e => e.text_key === 'card.mutation.stage' && e.icon)).toHaveLength(mount ? 1 : 0);
  const rankMarks = children.flatMap(e => e.children ?? []).filter(e => e.part === 'pips' && !e.hidden);
  expect(rankMarks).toHaveLength(settingNumber('rank_cap'));
  expect(rankMarks.filter(p => p.state?.includes('filled'))).toHaveLength(rank);
  const ids = [item!, ...partnerItems(kind, item)];
  expect(children.flatMap(e => e.picture ? [itemOf(e.picture)] : []).sort()).toEqual([...ids].sort());
  const pictures = page.items.flatMap(i => i.kind !== 'text' && i.art && i.alpha > 0 && meets(i.rect, box) ? [i] : []);
  expect(pictures.map(i => i.art!.address).sort()).toEqual(ids.map(id => itemAddress(id)).sort());
  for (const i of [...inside, ...caption]) {
    expect(i.clip).toBeUndefined();
    expect(i.fit ?? 1).toBeGreaterThanOrEqual(1);
    const lines = i.told ?? [i.text];
    expect(lines.length).toBeLessThanOrEqual(i.lines);
    expect(clean(lines.join(' '))).toBe(clean(i.text));
    const measure = lineMeasure('ink_text', i.weight, i.tracking)!;
    for (const line of lines) expect(measure(line, i.sizePx)).toBeLessThanOrEqual(i.rect.width + 0.02);
  }
  const obstacles = [...inside, ...pictures];
  for (const [i, part] of obstacles.entries()) {
    const r = part.rect;
    expect(r.x >= box.x && r.y >= box.y && edge(r) <= edge(box) && foot(r) <= foot(box)).toBe(true);
    expect(obstacles.slice(i + 1).some(k => meets(r, k.rect))).toBe(false);
    if (part.kind === 'text') expect(part.sizePx / unit).toBeGreaterThanOrEqual(inputs.floors.text_pt * scale);
  }
  return { gap, text: inside.map(i => [clean(i.text), (i.told ?? [i.text]).length, i.sizePx / unit]),
    bottom: (foot(box) - Math.max(...obstacles.map(i => foot(i.rect)))) / unit };
}

// Price the actual untouched rank row before asking the presentation to
// admit it. Only a genuine earned upgrade can trigger this check.
function price(f: Bound, at: number, card: HandCard) {
  const pane = f.laid.elements.find(e => e.name === PANE)!;
  const parts = handCards(f.laid.elements)[at]!.children!.filter(e => !e.hidden)!;
  const named = (tail: string) => parts.find(e => e.name.endsWith(tail))!;
  const rank = named(' rank words'), pill = named(' kind'), marks = named(' rank');
  const air = kitInset({}, f.laid), inset = Math.ceil(kitInset(pane, f.laid));
  const inner = pane.box![2]! - inset * 2, beside = inner - named(' well').box![2]! - air;
  const text = words('run.card.rank_change', { from: card.rank - 1, to: card.rank });
  expect(rank.text_key).toBe('run.card.rank_change');
  expect(words(rank.text_key!, rank.vars)).toBe(text);
  const width = lineMeasure(rank.style)!(text, sizeAt(rank, f.laid));
  const need = Math.ceil(width) + inputs.picks.tag_gap_pt + pill.box![2]! + marks.box![2]! + 2 * air;
  const t = named(' name');
  expect(lineMeasure(t.style)!(nameOf(card.item!), sizeAt(t, f.laid))).toBeLessThanOrEqual(beside);
  expect(need).toBeGreaterThan(beside);
  expect(need).toBeLessThanOrEqual(inner);
  console.log('rank width', JSON.stringify({ item: card.item, opened: f.ui.handOpen, at, text, width,
    pill: pill.box![2], marks: marks.box![2], air, beside, need, inner }));
}

function deal(c: Core, number: number, seed: number, visible: boolean) {
  const hand = earn(c, number), first = number === FIRST, state = c.state()!;
  const original = c.ui().handOpen!, charges = structuredClone(state.charges), prior = seen(c), old = picks(c);
  const cards = hand.cards.map(k => ({ item: k.item, rank: k.rank, mount: cardTold(state, k).mount?.id ?? null }));
  console.log('eligible', JSON.stringify({ seed, number, original, cards, prior }));
  const relic = hand.cards.findIndex(k => k.kind === 'relic');
  const weapon = hand.cards.findIndex(k => k.kind === 'weapon' && cardTold(state, k).mount);
  const openings = new Set([original, relic, weapon].filter(i => i >= 0));
  const ranked = (seed === SEED + 3 && !first) || (seed === SEED + 4 && first);
  if (ranked) {
    expect(hand.cards[2]).toMatchObject({ item: first ? 'greatsword' : 'thunder_bell', rank: 2, isNew: false });
    expect(prior).toEqual(first ? [] : [FIRST_CARD]);
    expect([...openings]).toEqual(first ? [0] : [0, 1]);
  }
  let admitted = 0, submitted = 0;
  function switchTo(at: number) {
    if (at !== c.ui().handOpen) {
      expect(tap(c, first, at)).toBe('screen');
      expect(c.ui().handOpen).toBe(at);
      expect(picks(c)).toEqual(old);
    }
  }
  for (const opened of openings) {
    switchTo(opened);
    if (ranked) price(bind(c), 2, hand.cards[2]!);
    for (const [at, card] of hand.cards.entries()) {
      const start = bind(c), before = start.seal();
      const reader = first ? null : prepareDais(start);
      expect(start.seal() === before).toBe(true);
      const base = standing(c, first);
      const stable = () => JSON.stringify([hand, state.build, state.charges, c.replay()!.inputs, c.ui().handOpen, seen(c)]);
      const priorHold = stable(), down = press(c, base, at);
      c.handRested(long());
      expect(c.ui().handDetail).toEqual({ card: at });
      expect(c.ui().handOpen).toBe(opened);
      const f = bind(c), saved = f.seal();
      const candidate = first ? f.first(down.contact) : reader?.(f) ?? null;
      expect(f.seal() === saved).toBe(true);
      const actual = candidate ?? f.laid;
      let shown: Composed;
      if (actual === f.laid) {
        // No partial rewrite, no receipt and no submission for a declined
        // held read. Do not count this ordinary sheet as a measured bay.
        if (first) expect(candidate).toBe(f.laid);
        else expect(candidate).toBeNull();
        expect(actual.elements.some(e => e.name.startsWith('bay '))).toBe(false);
        shown = f.paint(actual);
        expect(targets(shown)).toEqual(targets(f.paint(bind(c).laid)));
        expect(f.seal() === saved).toBe(true);
        console.log('ordinary only', JSON.stringify({ seed, number, opened, at, prepared: first ? base.admitted : !!reader }));
      } else {
        expect(first ? base.admitted : !!reader).toBe(true);
        const v = picture(f, actual);
        expect(v.frame).not.toBeNull();
        const read = inspect(f, v, base, card, at, first);
        if (ranked && at === 2) {
          const parts = v.file.elements.find(e => e.name === PANE)!.children!;
          const named = (tail: string) => parts.find(e => e.name.endsWith(tail))!;
          const well = named(' well'), title = named(' name'), pill = named(' kind'), rank = named('bay rank change');
          const pips = named(' rank'), bottom = (b: number[]) => b[1]! + b[3]!;
          const head = Math.max(bottom(well.box!), bottom(title.box!)), air = kitInset({}, v.file);
          for (const e of [pill, rank, pips]) expect(e.box![1]!).toBeGreaterThanOrEqual(head + air);
          expect(rank.box![0]!).toBeGreaterThanOrEqual(pill.box![0]! + pill.box![2]! + air);
          expect(pips.box![0]!).toBeGreaterThanOrEqual(rank.box![0]! + rank.box![2]! + air);
          expect(pips.children![card.rank - 1]!.state).toBe('star filled');
          expect(named('bay head rule').box![1]!).toBeGreaterThan(Math.max(...[pill, rank, pips].map(e => bottom(e.box!))));
          console.log('rank layout', JSON.stringify([well, title, pill, rank, pips].map(e => [e.name, e.box])));
        }
        admitted++;
        console.log('bay', JSON.stringify({ seed, number, opened, at, ...read }));
        const returned: Composed[] = [];
        v.frame!.submit(v.page, { visible: () => visible, render(p) { returned.push(p); return p; } });
        expect(returned).toHaveLength(1);
        expect(returned[0]).toBe(v.page);
        if (visible) submitted++;
        shown = v.page;
      }
      expect(down.up(shown, long())).toBeNull();
      expect(c.ui().handDetail ?? null).toBeNull();
      expect(stable() === priorHold).toBe(true);
      expect(standing(c, first).key === base.key).toBe(true);
    }
  }
  // The published SEED has a verified first relic and an established
  // second Dais path. Never let a blanket decline turn this witness green.
  if (seed === SEED) {
    if (first) expect(relic).toBeGreaterThanOrEqual(0);
    expect(admitted).toBe(openings.size * hand.cards.length);
  }
  if (ranked) {
    expect(admitted, first ? 'Greatsword rise must keep every first read' : 'Thunder Bell rise must keep both second openings')
      .toBe(openings.size * hand.cards.length);
    expect(submitted).toBe(admitted);
  }
  switchTo(original);
  expect(seen(c)).toEqual(prior);
  expect(tap(c, first, original)).toBe('input');
  for (let n = 0; n < handLimit() && state.run.overlay === hand; n++) if (!c.step()) break;
  expect(state.run.overlay).not.toBe(hand);
  expect(state.run.end).toBeNull();
  expect(picks(c)).toEqual([...old, original]);
  expect(state.charges).toEqual(charges);
  const chosen = hand.cards[original]!;
  const slots = chosen.kind === 'weapon' ? state.build.weapons : state.build.relics;
  expect(slots.find(k => k.item === chosen.item)?.rank).toBe(chosen.rank);
  expect(seen(c)).toEqual(submitted ? [...prior, first ? FIRST_CARD : CARD_TOOLS] : prior);
  console.log('closed', JSON.stringify({ seed, number, admitted, submitted, seen: seen(c), picks: picks(c) }));
}

function ride(seed: number, visibleSecond = true) {
  const c = createCore({ window: windowOf(family), seed, handMoment: true });
  c.setTextSize(pct);
  c.act('menu.title.ride');
  stepTo(c, HAND_STANDARD.id);
  expect(seen(c)).toEqual([]);
  deal(c, FIRST, seed, true);
  deal(c, FIRST + 1, seed, visibleSecond);
}

it('The rank regression keeps the original showcase relic and tools reads', () => {
  ride(SEED);
});
it('Fresh offers keep their real descriptions and partner art beside rank reads', () => {
  ride(SEED + 1);
});
it('A nonmutating open weapon still has the independent ordinary path', () => {
  ride(SEED + 2);
});
it('Thunder Bell rank two keeps both earned tools openings readable', () => {
  ride(SEED + 3);
});
it('Greatsword rank two leaves all three earned first offers readable', () => {
  ride(SEED + 4);
});
it('Unsubmitted tools words still cannot be banked after a rank layout change', () => {
  ride(SEED + 5, false);
});
