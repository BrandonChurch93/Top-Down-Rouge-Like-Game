// 037:4,5,8,15. Direct stage, never the carried selector. The sample faces are
// not live: only the new read surface can discharge the expected offer words.
// Controls and requests are the composer's and core's, not simulated pointer IDs.
import './fit/limit-loop';
import { readFileSync, readdirSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { handLimit, makeCore, stepTo } from '../app/helpers';
import { settingNumber } from '../../src/data/index';
import { itemCard, legalPicks, place } from '../../src/sim/cards/hand';
import { cardTold, toolTold } from '../../src/sim/cards/told';
import { ticksOf } from '../../src/sim/contract/index';
import type { HandCard, State } from '../../src/sim/contract/types';
import { factsOf } from '../../src/sim/weapons/recipes';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { handParts } from '../../src/ui/binders/hand-parts';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import { compose } from '../../src/ui/compose';
import type { Control, Item } from '../../src/ui/compose';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import type { RunUiFacts } from '../../src/ui/run-moments';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

import { bindGeneratedRead } from '../../src/ui/binders/g2/hand-read';

type Core = ReturnType<typeof makeCore>;
type Text = Extract<Item, { kind: 'text' }>;
const section = 'src/ui/laid/level_up/';
const files = readdirSync(section).sort().map(name => ({
  name, file: JSON.parse(readFileSync(section + name, 'utf8')) as LayoutFile,
}));
const scales = [1, 1.25, 1.5];
const lessons = [FIRST_CARD, CARD_TOOLS];
const seen = (ui: RunUiFacts) => ({ ...ui, lessonsSeen: [...(ui.lessonsSeen ?? []), ...lessons] });
const hand = (s: State) => {
  if (s.run.overlay?.kind !== 'hand') throw new Error('Expected a standing hand');
  return s.run.overlay;
};
const sample = (moment: string, scale: number) => {
  const f = files.find(({ name, file }) => name.startsWith(moment + '_sideways_phone') && file.text_scale === scale);
  if (!f) throw new Error('No generated hand for ' + moment);
  return f.file;
};
const overlap = (a: Rect, b: Rect, gap = 0) =>
  a.x < b.x + b.width + gap - 1e-5 && b.x < a.x + a.width + gap - 1e-5 &&
  a.y < b.y + b.height + gap - 1e-5 && b.y < a.y + a.height + gap - 1e-5;
const isText = (i: Item): i is Text => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const live = (core: Core) => sample(core.screen().moment!, core.store.textSizePct() / 100);
const open = (supplies = false) => {
  const c = makeCore('phoneSideways');
  expect(c.act('menu.title.ride')).toBe('screen');
  if (supplies) {
    c.step();
    const s = c.state()!;
    s.build.banished.push(...legalPicks(s)); // supplies-hand-dim-tools-take-no-press
  }
  stepTo(c, 'level_up');
  expect(c.layout().family).toBe('sideways_phone');
  return c;
};
function ready(c: Core) {
  const s = c.state()!;
  for (let i = 0; i < handLimit() && s.run.gateTick < hand(s).inputFrom; ++i) c.step();
  expect(s.run.gateTick).toBeGreaterThanOrEqual(hand(s).inputFrom);
}
function unchanged(c: Core) {
  const s = c.state()!;
  return structuredClone({
    cards: hand(s).cards, charges: s.charges, held: s.xp.held, mode: c.ui().handMode,
    inputs: c.replay()!.inputs.filter(v => v.type === 'pick'), screen: c.screen().id,
    seen: c.ui().lessonsSeen, weapons: s.build.weapons, relics: s.build.relics,
  });
}
function measure(c: Core, file = live(c), ui: RunUiFacts = c.ui(), state = c.state()!) {
  const source = structuredClone(file);
  const before = structuredClone(state);
  const elements = structuredClone(file.elements);
  const lesson = bindGeneratedLesson(elements, file, state, ui).map(e => e.text_key!);
  const frame = ui.handMoment;
  const on = handParts(elements, frame?.parts, false, frame);
  const render = () => compose({ ...file, elements: on }, c.layout(),
    { words, nameOf, deviceScale: c.window().deviceScale, overScene: true, shut: c.shut });
  const base = render();
  bindGeneratedRead(on, file, state, ui);
  const page = render();
  expect(state).toEqual(before);
  expect(file).toEqual(source);
  const controls = (list: Control[]) => list.map(({ id, name, hit, drawn, enabled, unseen }) =>
    ({ id, name, hit, drawn, enabled, unseen }));
  expect(controls(page.controls)).toEqual(controls(base.controls));
  const key = (i: Item) => JSON.stringify([i.kind, i.rect, i.kind === 'text' ? i.text : null, i.alpha]);
  const original = new Set(base.items.map(key));
  const extra = page.items.filter(i => i.alpha > 0 && !original.has(key(i)));
  const protectedKeys = ui.handMode === 'pick' ? lesson : ['run.card.pick_' + ui.handMode];
  for (const k of protectedKeys) {
    const a = base.items.filter(isText).filter(i => i.text === words(k));
    expect(a, 'protected ' + k).toHaveLength(1);
    expect(page.items.filter(isText).filter(i => i.text === words(k))).toEqual(a);
    expect(extra.some(i => overlap(a[0]!.rect, i.rect)), 'covered ' + k).toBe(false);
  }
  const visible = page.items.filter(isText).map(i => i.text);
  expect(lessons.filter(k => visible.includes(words(k)))).toEqual(lesson);
  const control = (id: string) => {
    const found = page.controls.find(el => el.id === id);
    if (!found) throw new Error('No control ' + id);
    return found;
  };
  return { base, page, control, lesson, extra, file, scale: c.layout().pxPerUnit };
}
type Picture = ReturnType<typeof measure>;
function expected(s: State, card: HandCard) {
  const { kind, item, rank, isNew } = card;
  const lines = [item === null ? words('run.card.fallback_' + kind + '_name') : nameOf(item)];
  if (item !== null) lines.push(isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: rank - 1, to: rank }));
  if (kind === 'weapon') lines.push(words('card.element.' + factsOf(item!)!.element.toLowerCase()));
  for (const l of bodyLines(kind, item, rank, s.meta.level.land)) lines.push(words(l.key, l.vars));
  const { mount } = cardTold(s, card);
  if (mount) lines.push(words('card.mutation.stage', { n: mount.stage }),
    words('card.mutation.' + mount.id + '.name'), words('card.mutation.' + mount.id + '.line'));
  const partner = partnerLine(kind, item);
  if (partner) lines.push(words(partner.key, partner.vars));
  return lines;
}
function ink(p: Picture, want: string[], finger?: Control) {
  const shown = p.extra.filter(isText);
  expect(shown.map(i => i.text), 'missing on-demand ink').toEqual(want);
  // RunUiFacts gives a control, not the finger's location. Reserve the union
  // of all possible 48 pt finger squares, including at the four hit corners.
  if (finger) for (const i of p.extra) {
    expect(overlap(i.rect, finger.hit, inputs.floors.finger_pt / 2 * p.scale), 'finger: ' + finger.id).toBe(false);
  }
  for (const [index, i] of shown.entries()) {
    expect(i.sizePx + 1e-5).toBeGreaterThanOrEqual(inputs.floors.text_pt * p.file.text_scale * p.scale);
    expect(i.fit ?? 1).toBeGreaterThanOrEqual(1);
    const wide = lineMeasure('small', i.weight, i.tracking)!;
    const rows = i.told ?? [i.text];
    expect(rows.join(' ').replace(/ /g, '')).toBe(i.text.replace(/ /g, ''));
    expect(rows.length).toBeLessThanOrEqual(i.lines);
    for (const row of rows) expect(wide(row, i.sizePx)).toBeLessThanOrEqual(i.rect.width + 0.02);
    expect(i.rect.height + 0.02).toBeGreaterThanOrEqual(i.sizePx * rows.length);
    expect(i.clip).toBeUndefined();
    expect(shown.slice(index + 1).some(other => overlap(other.rect, i.rect))).toBe(false);
    const at = p.page.items.indexOf(i);
    expect(p.page.items.slice(at + 1).some(other => other.alpha > 0 && overlap(other.rect, i.rect))).toBe(false);
  }
}
beforeAll(async () => { await widths(); });

it('a real guarded hand reads every held offer then restores the lesson without picking', () => {
  const c = open();
  const first = measure(c);
  expect(first.lesson).toContain(FIRST_CARD);
  expect(c.handRest(first.control('card:0'))).toBe(false);
  ready(c);
  const n = ticksOf(settingNumber('level_up_long_press_s'));
  expect(n).toBeGreaterThan(1);
  const start = unchanged(c);
  const cases: [Picture, string[], Control][] = [];
  for (const [index, card] of hand(c.state()!).cards.entries()) {
    const at = measure(c);
    const button = at.control('card:' + index);
    expect(button.enabled).toBe(true);
    expect(c.handRest(button)).toBe(true);
    for (let i = 1; i < n; ++i) { c.step(); expect(c.ui().handDetail ?? null).toBeNull(); }
    expect(measure(c).extra).toEqual([]);
    c.step();
    expect(c.ui().handDetail).toEqual({ card: index });
    for (const size of scales) {
      const p = measure(c, sample(c.screen().moment!, size));
      expect(p.lesson).toContain(FIRST_CARD);
      cases.push([p, expected(c.state()!, card), p.control(button.id)]);
    }
    expect(c.handLift()).toBe('read');
    expect(c.ui().handDetail ?? null).toBeNull();
    expect(measure(c).page.items).toEqual(at.page.items);
    expect(unchanged(c)).toEqual(start);
  }
  expect(cases.length).toBe(9);
  for (const args of cases) ink(...args);
});

it('focus before the guard lifts respects a lesson and takes the ordinary hint lane only when free', () => {
  const c = open();
  const at = measure(c);
  const start = unchanged(c);
  c.handFocus(at.control('card:1'));
  expect(c.ui().handFocus).toEqual({ card: 1 });
  const p = measure(c);
  expect(p.lesson).toContain(FIRST_CARD);
  const ordinary = measure(c, live(c), seen(c.ui())); // separate already-taught fixture
  expect(ordinary.lesson).toEqual([]);
  c.handFocus(null);
  expect(measure(c).page.items).toEqual(at.page.items);
  expect(unchanged(c)).toEqual(start);
  const want = expected(c.state()!, hand(c.state()!).cards[1]!);
  ink(p, want);
  ink(ordinary, want);
  const hint = words('run.card.hint_read_all');
  expect(ordinary.page.items.filter(isText).some(i => i.text === hint)).toBe(false);
  const lane = ordinary.base.items.filter(isText).find(i => i.text === hint)!.rect;
  expect(ordinary.extra.some(i => overlap(i.rect, lane))).toBe(true);
});

it('a dim Hold explains noItem on tap, stays, toggles, and also reads on focus without an action', () => {
  const c = open(true);
  ready(c);
  expect(c.screen().moment).toBe('hand_fallback_only');
  const s = c.state()!;
  expect(hand(s).cards).toHaveLength(2);
  expect(toolTold(s, hand(s)).hold).toBe('noItem');
  // Supply-only offers contradict "Choose a weapon or relic": exercise a
  // taught hand, not a fabricated first lesson. Demand still comes from core.
  const show = () => measure(c, live(c), seen(c.ui()));
  const at = show();
  const button = at.control('run.card.tool_hold');
  expect(button.enabled).toBe(false);
  const start = unchanged(c);
  expect(c.handRest(button)).toBe(true);
  expect(c.handLift()).toBe('tap');
  expect(c.ui().handDetail).toEqual({ tool: button.name });
  const p = show();
  c.step();
  expect(show().page.items).toEqual(p.page.items);
  expect(c.handRest(button)).toBe(true);
  expect(c.handLift()).toBe('tap');
  expect(show().page.items).toEqual(at.page.items);
  c.handFocus(button);
  expect(c.ui().handFocus).toEqual({ tool: button.name });
  const focus = show();
  c.handFocus(null);
  expect(unchanged(c)).toEqual(start);
  const reason = [words('run.card.help_hold'), words('run.card.tool_dim_hold')];
  ink(p, reason, button);
  ink(focus, reason);
});

it('a pick prompt stays readable while the focused offer is read, without taking the pick', () => {
  const c = open();
  ready(c);
  const cases: [Picture, string[]][] = [];
  for (const key of ['hold', 'banish']) {
    const button = measure(c).control('run.card.tool_' + key);
    expect(c.act(button.id)).toBe('screen');
    expect(c.ui().handMode).toBe(key);
    const start = unchanged(c);
    const at = measure(c);
    c.handFocus(at.control('card:0'));
    const p = measure(c);
    expect(p.lesson).toEqual([]);
    cases.push([p, expected(c.state()!, hand(c.state()!).cards[0]!)]);
    c.handFocus(null);
    expect(measure(c).page.items).toEqual(at.page.items);
    expect(unchanged(c)).toEqual(start);
    expect(c.act(button.id)).toBe('screen');
  }
  for (const args of cases) ink(...args);
});

it('the full rank-three Lance has stage, name and benefit in order in one column', () => {
  const c = open();
  ready(c);
  const state = structuredClone(c.state()!);
  state.build.weapons = [];
  state.build.mutation = {};
  const item = 'knight_lance';
  place(state, item);
  place(state, item);
  const card = itemCard(state, item, false, false);
  hand(state).cards[1] = card;
  const mount = cardTold(state, card).mount!;
  expect(mount.stage).toBe(2);
  const want = expected(state, card);
  const index = want.indexOf(words('card.mutation.stage', { n: mount.stage }));
  expect(index).toBeGreaterThan(0);
  for (const size of scales) {
    const p = measure(c, sample('hand_standard', size), { ...c.ui(), handDetail: { card: 1 } }, state);
    ink(p, want, p.control('card:1'));
    const stage = p.extra.filter(isText).slice(index, index + 3);
    expect(stage).toHaveLength(3);
    for (const [i, line] of stage.entries()) {
      expect(line.rect.x + line.rect.width / 2).toBeCloseTo(stage[0]!.rect.x + stage[0]!.rect.width / 2);
      if (i) expect(line.rect.y).toBeGreaterThan(stage[i - 1]!.rect.y);
    }
  }
});

it('each of the 24 generated files is inert without demand and retains its nested geometry', () => {
  const c = open();
  ready(c);
  expect(files).toHaveLength(24);
  for (const { name, file } of files) {
    const ui = seen(c.ui());
    if (name.includes('pick_hold')) ui.handMode = 'hold';
    if (name.includes('pick_banish')) ui.handMode = 'banish';
    const p = measure(c, file, ui);
    expect(p.page.items).toEqual(p.base.items);
  }
});

it('all generated layouts place a complete read clear of the real held hit', () => {
  const c = open(), supplies = open(true);
  ready(c);
  ready(supplies);
  for (const [number, { name, file }] of files.entries()) {
    const core = name.startsWith('hand_fallback_only') ? supplies : c;
    const ui: RunUiFacts = seen(core.ui());
    if (name.includes('pick_hold')) ui.handMode = 'hold';
    if (name.includes('pick_banish')) ui.handMode = 'banish';
    const s = core.state()!;
    const index = number % hand(s).cards.length;
    const p = measure(core, file, { ...ui, handDetail: { card: index } });
    ink(p, expected(s, hand(s).cards[index]!), p.control('card:' + index));
  }
});

it('a declined read cannot disturb the lesson or leave a partial sheet', () => {
  const c = open();
  ready(c);
  const file = live(c);
  const elements = structuredClone(file.elements);
  const s = c.state()!;
  const ui = { ...c.ui(), handDetail: { card: 1 } };
  const lesson = bindGeneratedLesson(elements, file, s, ui);
  expect(lesson.length).toBeGreaterThan(0);
  const untouched = structuredClone(elements);
  expect(bindGeneratedRead(elements, file, s, { ...ui, controllerLost: true })).toBe('unavailable');
  expect(elements).toEqual(untouched);
  // Adversarial copy: insufficient vertical room, not an alternate layout.
  elements.find(e => e.kind === 'tool')!.box![1] = lesson[0]!.box![1]!;
  const before = structuredClone(elements);
  expect(bindGeneratedRead(elements, file, s, ui)).toBe('nonfit');
  expect(elements).toEqual(before);
});
