// A generated hand, never the carried sideways rail. The gesture and cost
// belong to this core. The generated offers are geometry, not a second deal.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { handLimit, layoutFile, makeCore, stepTo, toHand } from '../app/helpers';
import { settingNumber } from '../../src/data/index';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindGeneratedHud } from '../../src/ui/binders/g2/hand-hud';
import { bindQuotedTools } from '../../src/ui/binders/g2/hand-quote';
import { handSaddle } from '../../src/ui/binders/g2/hand-saddle';
import { planHandDial, measureHandDial } from '../../src/ui/binders/g2/hand-dial';
import { promptsOn } from '../../src/ui/binders/remap_keys';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { releaseHand } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { TouchStick } from '../../src/app/inputs/touch';
import { heldIn, ownButtons, padCap, padPlace, promptsFamily } from '../../src/app/inputs/gamepad';
import { bound, ownKeys } from '../../src/app/inputs/keyboard';
import { legalPicks } from '../../src/sim/cards/hand';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import type { Rect } from '../../src/ui/window-rule';
import styles from '../../src/data/ui/styles.json';
import { handParts } from '../../src/ui/binders/hand-parts';
import { compose } from '../../src/ui/compose';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { words, nameOf } from '../../src/ui/words';

beforeAll(async () => { await widths(); });
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const demand = settingNumber('level_up_long_press_s');
type Core = ReturnType<typeof makeCore>;
function source(c: Core): LayoutFile {
  const size = c.store.textSizePct();
  const tail = size === 100 ? '' : '_t' + size;
  return JSON.parse(readFileSync('src/ui/laid/level_up/' + c.screen().moment + '_sideways_phone' + tail + '.json', 'utf8'));
}

function frame(c: Core, ui = c.ui(), sweep?: Rect) {
  const state = c.state()!, file = source(c);
  const moment = ui.handMoment;
  const elements = structuredClone(file.elements);
  const lessons = bindGeneratedLesson(elements, file, state, ui);
  bindGeneratedHud(elements, file, state, ui);
  const quote = bindQuotedTools(elements, file, state, ui, finger);
  expect(quote.status).toBe('bound');
  const on = handParts(elements, moment?.parts, false, moment);
  const render = () => compose({ ...file, elements: on }, c.layout(),
    { overScene: true, deviceScale: c.window().deviceScale, nameOf, words });
  const base = render();
  const before = structuredClone({ file, state, elements: on });
  const facts = JSON.stringify(ui);
  const original = on.slice();
  const plate = handSaddle(on, file, state, ui, finger, c.layout(), base, sweep);
  if (plate) on.push(plate);
  expect({ file, state, elements: on.slice(0, before.elements.length) }).toEqual(before);
  expect(JSON.stringify(ui)).toBe(facts);
  const page = render();
  expect(page.controls).toEqual(base.controls);
  const help = page.items.slice(base.items.length).filter(i => i.alpha > 0);
  const text = help.flatMap(i => i.kind === 'text' ? [i.text] : []).join(' ');
  const tool = (key: string) => page.controls.find(c => c.id === 'run.card.tool_' + key)!;
  return { page, help, text, tool, lessons, base, file, original, plate };
}

it('A long read of the first ready Reroll leaves every offer clear at the largest touch size', () => {
  const c = makeCore('phoneSideways');
  c.setTextSize(150);
  c.setRideDevice('touch');
  toHand(c);
  expect(c.store.textSizePct()).toBe(150);
  const first = frame(c);
  const button = first.tool('reroll');
  expect(button.enabled).toBe(true);
  const state = structuredClone(c.state());
  expect(c.handRest(button)).toBe(true);
  c.handRested(demand);
  expect(c.ui().handDetail).toEqual({ tool: button.name });
  const held = frame(c);
  expect(held.text).toContain(words('run.card.help_reroll'));
  expect(held.lessons).toEqual(first.lessons);
  expect(held.page.controls).toEqual(first.page.controls);
  expect(c.handLift()).toBe('read');
  expect(c.state()).toEqual(state);
  expect(frame(c).help).toEqual([]);
  const cards = first.page.controls.filter(b => b.id.startsWith('card:'));
  expect(cards).toHaveLength(3);
  const clear = inputs.rule.rows_clear_pt * c.layout().pxPerUnit;
  const foot = Math.max(...cards.map(b => b.drawn.y + b.drawn.height));
  expect(Math.min(...held.help.map(i => i.rect.y)) - foot,
    'the tool caption must be below every choice, clear of the card faces').toBeGreaterThanOrEqual(clear);
});

const right = (a: Rect) => a.x + a.width;
const bottom = (a: Rect) => a.y + a.height;
const names = ['reroll', 'hold', 'banish', 'skip'] as const;
const { offset, gold_w, dark_w } = styles.focus_ring;
const focus = offset + gold_w + dark_w;
const gap = inputs.rule.rows_clear_pt;
function check(c: Core, shown: ReturnType<typeof frame>, key: string, reason?: string) {
  const { page, help, text, base } = shown;
  const { pxPerUnit: k, safe } = c.layout();
  expect(text).toBe([words('menu.remap.' + key), words('run.card.help_' + key),
    ...(reason ? [words(reason)] : [])].join(' '));
  expect(page.items.slice(0, base.items.length)).toEqual(base.items);
  const plate = help[0]!.rect;
  expect(help[0]!.kind).toBe('rect');
  expect(plate.x >= safe.x && right(plate) <= right(safe) && bottom(plate) <= bottom(safe)).toBe(true);
  for (const item of help) {
    if (item.kind !== 'text') continue;
    expect(item.fit ?? 1).toBe(1);
    expect(item.clip).toBeUndefined();
    expect(item.color.alpha).toBeGreaterThan(0);
    expect(item.sizePx / k).toBeGreaterThanOrEqual(inputs.floors.text_pt);
  }
  for (const item of base.items) {
    if (!item.alpha) continue;
    const r = item.rect;
    if (r.width === c.layout().widthPx && r.height === c.layout().heightPx) continue;
    expect(Math.max(plate.x - right(r), r.x - right(plate), plate.y - bottom(r), r.y - bottom(plate))).toBeGreaterThanOrEqual(gap * k);
  }
  for (const name of names) {
    const { drawn, hit } = shown.tool(name);
    expect(Math.max(plate.x - right(drawn), drawn.x - right(plate))).toBeGreaterThanOrEqual((gap + focus) * k);
    expect(Math.max(plate.x - right(hit), hit.x - right(plate))).toBeGreaterThanOrEqual(gap * k);
  }
}

it('Touch shows each exact tool caption beside live prices without moving the lesson or spending', () => {
  for (const size of [100, 125, 150]) {
    const c = makeCore('phoneSideways');
    c.setTextSize(size);
    c.setRideDevice('touch');
    toHand(c);
    const first = frame(c);
    expect(first.lessons.map(l => l.text_key)).toContain(FIRST_CARD);
    const before = structuredClone(c.state()!);
    const h = before.run.overlay;
    if (h?.kind !== 'hand') throw new Error('Expected the opening hand');
    const xp = Math.max(SKIP_FLOOR_XP, Math.floor(h.cost * settingNumber('skip_xp_share')));
    const values = first.page.items.flatMap(i => i.kind === 'text' && i.alpha > 0 ? [i.text] : []);
    for (const key of names) {
      expect(values).toContain(key === 'skip' ? words('run.card.tool_skip_xp', { xp }) : String(before.charges[key]));
      const button = first.tool(key);
      expect(button.enabled).toBe(true);
      expect(c.handRest(button)).toBe(true);
      c.handRested(demand);
      const shown = frame(c);
      expect(shown.lessons).toEqual(first.lessons);
      check(c, shown, key);
      expect(c.handLift()).toBe('read');
    }
    expect(c.state()).toEqual(before);
  }
});

function settle(c: Core) {
  for (let n = 0; n < handLimit(); n++) {
    const state = c.state()!, hand = state.run.overlay, moment = c.ui().handMoment;
    if (hand?.kind === 'hand' && state.run.gateTick >= hand.inputFrom && (!moment || moment.name === 'rest')) return;
    c.step();
  }
  throw new Error('Expected input on a settled hand');
}

it('A spent Reroll explains the actual refusal and a second tap dismisses it', () => {
  const c = makeCore('phoneSideways');
  c.setRideDevice('touch');
  toHand(c);
  expect(c.act('run.card.tool_reroll')).not.toBe('none');
  c.step();
  settle(c);
  const button = frame(c).tool('reroll');
  expect(button.enabled).toBe(false);
  const before = structuredClone(c.state());
  expect(c.handRest(button)).toBe(true);
  expect(c.handLift(demand / 2)).toBe('tap');
  check(c, frame(c), 'reroll', 'run.card.tool_dim_used');
  expect(c.handRest(button)).toBe(true);
  expect(c.handLift(demand / 2)).toBe('tap');
  expect(frame(c).help).toEqual([]);
  expect(c.state()).toEqual(before);
});

it('A real Hold changes from a pick instruction to a held item with a spent caption', () => {
  const c = makeCore('phoneSideways');
  c.setRideDevice('touch');
  toHand(c);
  const h = c.state()!.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Expected a choice');
  const index = h.cards.findIndex(card => card.item !== null);
  expect(index).toBeGreaterThanOrEqual(0);
  expect(c.act('run.card.tool_hold')).not.toBe('none');
  expect(c.screen().moment).toBe('hand_pick_hold');
  c.handFocus(frame(c).tool('hold'));
  expect(frame(c).help).toEqual([]);
  c.handFocus(null);
  expect(c.act('card:' + index)).not.toBe('none');
  c.step();
  settle(c);
  expect(c.screen().moment).toBe('hand_held_card');
  c.handFocus(frame(c).tool('hold'));
  check(c, frame(c), 'hold', 'run.card.tool_dim_used');
});

it('An exhausted charge control still shows the actual Skip amount and the spent reasons', () => {
  const c = makeCore('phoneSideways');
  c.setRideDevice('touch');
  toHand(c);
  // Isolated charge boundary, not a claim that all three were spent on hand one.
  const counts = c.state()!.charges;
  counts.reroll = counts.hold = counts.banish = 0;
  expect(c.screen().moment).toBe('hand_tools_used_up');
  const first = frame(c);
  for (const key of names) {
    c.handFocus(first.tool(key));
    check(c, frame(c), key, key === 'skip' ? undefined : 'run.card.tool_dim_used');
  }
});

it('Focus reads every unavailable tool on a supplies control without charging or awarding experience', () => {
  const c = makeCore('phoneSideways');
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  c.step();
  const s = c.state()!;
  // Isolated supplies control, as in hand-read-stage. Do not award a lesson.
  s.build.banished.push(...legalPicks(s));
  stepTo(c, 'level_up');
  settle(c);
  expect(c.screen().moment).toBe('hand_fallback_only');
  const show = () => frame(c, { ...c.ui(), lessonsSeen: [FIRST_CARD, CARD_TOOLS] });
  const first = show();
  const before = structuredClone(c.state());
  for (const key of names) {
    const button = first.tool(key);
    expect(button.enabled).toBe(false);
    c.handFocus(button);
    check(c, show(), key, 'run.card.tool_dim_' + key);
  }
  c.handFocus(null);
  expect(show().help).toEqual([]);
  expect(c.state()).toEqual(before);
});

it('An actual slide preserves the read until release and restores focus without a press', () => {
  const c = makeCore('phoneSideways');
  c.setRideDevice('touch');
  toHand(c);
  const first = frame(c);
  c.handFocus(first.tool('skip'));
  check(c, frame(c), 'skip');
  const before = structuredClone(c.state());
  const { hit, id, enabled, name } = first.tool('hold');
  const stick = new TouchStick(c.window().width);
  stick.fit(c.layout().scale * c.window().deviceScale);
  const x = hit.x + hit.width / 2, y = hit.y + hit.height / 2;
  const watch = new TapWatch(), pointer = 1;
  expect(c.handRest({ id, name })).toBe(true);
  watch.begin({ pointer, id, screen: c.screen().id + '/' + c.screen().moment, x, y, along: undefined });
  const end = { x: x + stick.reach(), y };
  expect(watch.stays(pointer, end.x, end.y, (a, b) => stick.rests(a, b))).toBe(false);
  c.handRested(demand);
  const d = inputs.floors.finger_pt * c.layout().pxPerUnit;
  const sweep = { x: x - d / 2, y: y - d / 2, width: d + stick.reach(), height: d };
  check(c, frame(c, c.ui(), sweep), 'hold');
  expect(releaseHand(c, watch, { pointer, id, enabled }, pointer, true, demand, () => null, end)).toBeNull();
  check(c, frame(c), 'skip');
  expect(c.state()).toEqual(before);
});

it('Only a current unambiguous quote with an unobstructed side can produce a plate', () => {
  const c = makeCore('phoneSideways');
  toHand(c);
  c.handFocus(frame(c).tool('hold'));
  const { original, file, base, plate } = frame(c);
  expect(plate).not.toBeNull();
  const layout = c.layout(), state = c.state()!, ui = c.ui();
  const stale = structuredClone(state);
  stale.charges.hold++;
  expect(handSaddle(original, file, stale, ui, finger, layout, base)).toBeNull();
  expect(handSaddle(original, null, state, ui, finger, layout, base)).toBeNull();
  expect(handSaddle(original, file, state, ui, null, layout, base)).toBeNull();
  expect(handSaddle(original, file, state, ui, finger, layout, base, layout.safe)).toBeNull();
  expect(handSaddle(original, file, state, ui, finger, { ...layout, family: 'ipad' }, base)).toBeNull();
  expect(handSaddle([...original, plate!], file, state, ui, finger, layout, base)).toBeNull();
  expect(handSaddle(original, file, state, ui, finger, layout, { ...base, items: [] })).toBeNull();
  expect(handSaddle(original, file, state, { ...ui, controllerLost: true }, finger, layout, base)).toBeNull();
});

const templates = ['controller_caps', 'controller_caps_playstation', 'controller_caps_nintendo']
  .map(name => layoutFile('remap_keys', name, 'computer'));

it('Dial resolves real controller captions independently without smuggling moved columns into the touch row', () => {
  const c = makeCore('phoneSideways');
  c.setTextSize(150);
  toHand(c);
  c.handFocus(frame(c).tool('hold'));
  const { original, file, base } = frame(c);
  const state = c.state()!, ui = c.ui(), layout = c.layout();
  for (const template of templates) {
    const family = promptsOn(template.elements)!;
    const input = { lastDevice: 'pad', bindings: heldIn({}, family), ownButtons, padCap, padPlace, promptsFamily } as const;
    const elements = structuredClone(file.elements);
    bindGeneratedLesson(elements, file, state, ui);
    const plan = planHandDial(elements, file, state, ui, input, layout, template);
    expect(plan.result.status).toBe('bound');
    const page = compose({ ...file, elements: plan.columns }, layout,
      { overScene: true, deviceScale: c.window().deviceScale, nameOf, words });
    const labels = page.items.flatMap(i => i.kind === 'text' && i.alpha > 0 ? [i.text] : []);
    for (const name of names) expect(labels).toContain(ownButtons(family)[name]![0]);
    expect(handSaddle(original, file, state, ui, input, layout, base)).toBeNull();
  }
});

it('All original samples and indexed lesson variants have lateral space outside the measured tool envelope', () => {
  // Geometry only. No inferred hand, activation, remap or credit.
  const layout = makeCore('phoneSideways').layout();
  const long = bound(bound(ownKeys(), 'reroll', 0, 'PageDown'), 'hold', 0, 'Backspace');
  const labels = Object.fromEntries(names.map(name => [name, long[name]![0]]));
  const row = inputs.families.sideways_phone;
  let samples = 0, patches = 0;
  for (const moment of ['standard', 'held_card', 'tools_used_up', 'fallback_only', 'pick_hold', 'pick_banish',
    'short_one_item_heal_gold', 'short_two_items_heal']) for (const tail of ['', '_t125', '_t150']) {
    const path = 'src/ui/laid/level_up/hand_' + moment + '_sideways_phone' + tail + '.json';
    const file: LayoutFile & { lessonLane?: { y: number; h: number; children: Record<string, number[]>[] } } =
      JSON.parse(readFileSync(path, 'utf8'));
    const variants = [file];
    samples++;
    const lane = file.lessonLane;
    if (lane) {
      const next = structuredClone(file);
      const cards = next.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
      expect(cards).toHaveLength(lane.children.length);
      for (const [i, card] of cards.entries()) {
        card.box = [card.box![0], lane.y, card.box![2], lane.h];
        for (const [n, box] of Object.entries(lane.children[i])) card.children![Number(n)].box = [...box];
      }
      variants.push(next);
      patches++;
    }
    for (const host of variants) {
      const boxes = host.elements.filter(e => e.name.startsWith('tool ')).map(e => e.box!);
      const rims = host.elements.filter(e => e.kind === 'tool').map(e => e.box!);
      const feet = host.elements.filter(e => e.role === 'row' && e.name.startsWith('card ')).map(e => e.box![1] + e.box![3]);
      for (const [i, rim] of rims.entries()) {
        if (i) expect(rim[0] - rims[i - 1][0]).toBe(row.tool_pt + row.tool_gap_pt);
      }
      const left = Math.min(...boxes.map(b => b[0])) - focus - gap;
      const rightEdge = Math.max(...boxes.map(b => b[0] + b[2])) + focus + gap;
      const k = layout.pxPerUnit;
      expect(left - layout.safe.x / k).toBeGreaterThan(row.card_pt[0]);
      expect(right(layout.safe) / k - rightEdge).toBeGreaterThan(row.card_pt[0]);
      expect(bottom(layout.safe) / k - Math.max(...feet) - gap).toBeGreaterThan(row.tool_pt);
      const dial = measureHandDial(host, layout, labels);
      expect(dial?.height).toBe(row.tool_pt + inputs.tools.count_rise_pt + inputs.tools.cap_drop_pt);
    }
  }
  expect([samples, patches]).toEqual([24, 18]);
});
