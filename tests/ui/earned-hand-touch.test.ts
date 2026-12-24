// M8 complements touch.test.ts: its walk starts before a real hand is bound.
// Here the first earned hand supplies the cards, the tool state and both modal answers.
import './fit/limit-loop';
import { afterAll, describe, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import type { WindowSpec } from '../../src/core/window';
import rules from '../../src/data/ui/rules.json';
import { bound } from '../../src/ui/bound';
import { PANE } from '../../src/ui/binders/hand-detail';
import { compose, takesPress, type Composed, type Control } from '../../src/ui/compose';
import { formMoment } from '../../src/ui/flow';
import { loadLayout, loadedLayout } from '../../src/ui/layouts';
import {
  layoutWindow, referenceInsets, referenceSize, textScales, touchMin, TOUCH_FAMILIES,
  type Rect, type TouchFamily,
} from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, SEED, toHand } from '../app/helpers';
import { everyElement, tally } from './fit/walk';

const EPS = 1e-6;
// LR515(c): only the placement of the block rounds to whole device pixels.
const ROUND = 0.5 + EPS;
const promise = rules.window_rule;
const cuts = ['reference', 'tight', 'zero', 'asymmetric'] as const;
type Cut = typeof cuts[number];
const scales = [1, 1.25, 1.5] as const;
const cards = ['card:0', 'card:1', 'card:2'];
const hold = 'run.card.tool_hold', banish = 'run.card.tool_banish';
const tools = ['run.card.tool_reroll', hold, banish, 'run.card.tool_skip'];
const cancel = 'run.card.cancel', confirm = 'run.card.banish_confirm';
const moments = { pick: 'hand_standard', hold: 'hand_pick_hold', banish: 'hand_pick_banish' };
type Mode = keyof typeof moments;
const floor = (family: TouchFamily) => family === 'ipad' ? promise.ipad_from : promise.phone_from;

function windowFor(family: TouchFamily, cut: Cut): WindowSpec {
  const ref = referenceSize(family), d = ref.pxPerPt;
  const insets = referenceInsets(family);
  const win: WindowSpec = { name: null, touch: true, width: ref.width * d, height: ref.height * d, deviceScale: d, insets };
  if (cut === 'zero') return { ...win, insets: { top: 0, right: 0, bottom: 0, left: 0 } };
  if (cut === 'asymmetric') {
    // A shorter notch on one side, or an inset inside just one side margin.
    return { ...win, insets: { ...insets, left: insets.left > 0 ? insets.left - 1 : 1 } };
  }
  if (cut === 'reference') return win;
  // Same stopping condition as touch.test.ts, not a rounded nominal scale.
  let last = win;
  for (let width = win.width - 1; width > 0; width--) {
    const smaller = { ...win, width, height: Math.round(width * ref.height / ref.width) };
    const lay = layoutWindow(smaller);
    if (lay.family !== family || lay.scale < floor(family)) break;
    last = smaller;
  }
  expect(last.width, family).toBeLessThan(win.width);
  return last;
}

function handOf(core: Core) {
  const hand = core.state()?.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('M8: expected an earned hand, got ' + core.screen().id);
  return hand;
}

const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const positive = (r: Rect) => [r.x, r.y, r.width, r.height].every(Number.isFinite) && r.width > EPS && r.height > EPS;
const within = (r: Rect, box: Rect, eps = EPS) => r.x >= box.x - eps && r.y >= box.y - eps &&
  right(r) <= right(box) + eps && foot(r) <= foot(box) + eps;
const crosses = (a: Rect, b: Rect) => a.x < right(b) - EPS && b.x < right(a) - EPS &&
  a.y < foot(b) - EPS && b.y < foot(a) - EPS;
function clipped(r: Rect, clip?: Rect): Rect {
  if (!clip) return r;
  const x = Math.max(r.x, clip.x), y = Math.max(r.y, clip.y);
  return { x, y, width: Math.min(right(r), right(clip)) - x, height: Math.min(foot(r), foot(clip)) - y };
}

const counts: Record<string, number> = { windows: 0, hands: 0, prompts: 0, hits: 0, labels: 0, panes: 0, cancels: 0, confirms: 0 };
const misses: string[] = [];
function judge(page: Composed, core: Core, cut: Cut, family: TouchFamily, mode: Mode, prompt: boolean, where: string) {
  const lay = core.layout(), win = core.window(), d = win.deviceScale;
  const i = win.insets;
  const room = { x: i.left * d, y: i.top * d, width: win.width - (i.left + i.right) * d, height: win.height - (i.top + i.bottom) * d };
  const side = promise.promised_hit_side_pt;
  const min = cut === 'tight' ? { width: side, height: side } : touchMin(family);
  const live = page.controls.filter(c => c.enabled && !c.unseen);
  const expected = prompt ? [cancel, confirm] : [...cards, ...(mode === 'pick' ? tools : [mode === 'hold' ? hold : banish])];
  // A separate physical pane can press the open row again. It cannot stand in for a missing row.
  const rows = live.filter(c => c.name !== PANE);
  expect(rows.map(c => c.id).sort(), where).toEqual(expected.sort());
  if (!prompt) {
    for (const id of [...cards, ...tools]) {
      const own = page.controls.filter(c => c.id === id && c.name !== PANE);
      expect(own, where + ' ' + id).toHaveLength(1);
      expect([own[0]!.unseen, own[0]!.enabled], where + ' ' + id).toEqual([false, expected.includes(id)]);
    }
    const panes = live.filter(c => c.name === PANE);
    const hasPane = (family === 'sideways_phone' && core.store.textSizePct() > 100) ||
      (family === 'ipad' && core.store.textSizePct() === 150);
    expect(panes.map(c => c.id), where).toEqual(hasPane ? ['card:0'] : []);
    counts.panes += panes.length;
  } else {
    expect(live, where).toHaveLength(2);
    expect(page.controls.filter(c => c.enabled).map(c => c.id).sort(), where).toEqual(expected);
  }
  const fail = (why: string, box: Rect) => misses.push(where + ': ' + why + ' ' + JSON.stringify(box));
  // A panel's last full-window shade covers the hand. Neither that hand's labels
  // nor a ground or bleed are evidence of a visible modal action.
  const shade = prompt ? page.items.map(item => item.kind === 'rect' && item.alpha > 0 &&
    item.rect.x === 0 && item.rect.y === 0 && item.rect.width === win.width && item.rect.height === win.height).lastIndexOf(true) : -1;
  if (prompt) expect(shade, where + ' modal shade').toBeGreaterThanOrEqual(0);
  const ink: Rect[] = [];
  for (const item of page.items.slice(shade + 1)) {
    if (item.kind !== 'text' || item.alpha <= 0 || item.color.alpha <= 0 || item.sizePx <= 0 || !item.text.trim()) continue;
    const seen = clipped(item.rect, item.clip);
    if (item.clip && (seen.width <= 0 || seen.height <= 0)) continue;
    if (!positive(seen) || !within(seen, lay.safe, ROUND)) fail('label outside safe: ' + item.text, seen);
    ink.push(seen);
  }
  expect(ink.length, where + ' visible writing').toBeGreaterThan(0);
  counts.labels += ink.length;
  for (const [index, c] of live.entries()) {
    const { hit, drawn, stop } = c;
    const tag = c.id + ' (' + c.name + ')';
    const s = stop ?? {};
    const clip = { x: s.left ?? 0, y: s.top ?? 0,
      width: (s.right ?? win.width) - (s.left ?? 0), height: (s.bottom ?? win.height) - (s.top ?? 0) };
    const visible = clipped(drawn, clip);
    if (!positive(drawn) || !positive(visible) || !within(visible, lay.safe, ROUND)) fail(tag + ' drawn outside safe', drawn);
    if (!positive(hit) || !within(hit, room) || !within(hit, clip)) fail(tag + ' hit outside system insets or list', hit);
    if (!within(visible, hit)) fail(tag + ' visible face not covered by hit', hit);
    // A hand is not a scrolling list. Only a genuine list row cut on that axis gets LR515(f)'s exception.
    const cutX = c.list !== undefined && visible.width < drawn.width - EPS;
    const cutY = c.list !== undefined && visible.height < drawn.height - EPS;
    if ((!cutX && hit.width / d < min.width - EPS) || (!cutY && hit.height / d < min.height - EPS))
      fail(tag + ' under ' + min.width + '×' + min.height + ' pt at DPR ' + d, hit);
    if (!ink.some(r => crosses(r, visible))) fail(tag + ' no visible label on face', visible);
    for (const other of live.slice(index + 1)) {
      if (!crosses(hit, other.hit)) continue;
      const nested = within(drawn, other.drawn) !== within(other.drawn, drawn);
      if (!nested) fail(tag + ' overlaps ' + other.id, hit);
    }
    counts.hits++;
  }
  counts[prompt ? 'prompts' : 'hands']++;
  return live;
}

function press(core: Core, live: Control[], id: string, where: string) {
  const c = live.find(t => t.id === id && t.name !== PANE);
  if (!c) throw new Error(where + ': missing target ' + id);
  const x = c.drawn.x + c.drawn.width / 2, y = c.drawn.y + c.drawn.height / 2;
  const landing = [...live].reverse().find(t => x >= t.hit.x && x < right(t.hit) && y >= t.hit.y && y < foot(t.hit));
  expect(landing, where + ' topmost at centre of ' + id).toBe(c);
  if (core.screen().id === 'level_up') {
    expect(core.handRest(c), where + ' touch down ' + id).toBe(true);
    expect(core.handLift(0), where + ' lift ' + id).toBe('tap');
  }
  const tool = tools.includes(id);
  expect(core.act(id), where + ' dispatch ' + id).toBe(tool ? 'screen' : 'input');
  if (!tool) expect(core.step(), where + ' step ' + id).toBe(true);
}

async function exercise(family: TouchFamily, scale: number, cut: Cut) {
  const win = windowFor(family, cut), pct = scale * 100;
  // The first-hand caption checks identity against the held file. Parsing an
  // equal copy bypasses that path. Hold the real forms before the ride starts.
  for (const m of Object.values(moments)) await loadLayout('level_up', m, family, pct);
  for (const m of ['banish_new', 'banish_carried'])
    await loadLayout('banish_confirm', formMoment('banish_confirm', m, family, pct), family, pct);
  const core = createCore({ window: win, seed: SEED });
  core.setTextSize(pct);
  core.setRideDevice('touch');
  toHand(core);
  const at = family + '/' + pct + '/' + cut;
  const before = handOf(core), state = core.state()!;
  expect(before.handNo, at).toBe(1);
  expect(before.cards, at).toHaveLength(3);
  expect(before.cards.every(c => c.item !== null), at).toBe(true);
  const offered = structuredClone(before.cards), charges = structuredClone(state.charges);
  const prior = [...state.build.banished], op = before.op;
  expect(op, at).toBe(1);
  const target = offered[0]!;
  expect(charges.banish, at).toBeGreaterThan(0);
  expect(charges.hold, at).toBeGreaterThan(0);
  const unchanged = () => {
    const hand = handOf(core);
    expect([hand.handNo, hand.op, hand.cards, core.state()!.charges, core.state()!.build.banished], at)
      .toEqual([1, op, offered, charges, prior]);
  };
  const inspect = (phase: string, mode: Mode, prompt = false) => {
    const where = at + '/' + phase, h = handOf(core);
    const id = prompt ? 'banish_confirm' : 'level_up';
    const moment = prompt ? (target.isNew ? 'banish_new' : 'banish_carried') : moments[mode];
    expect(core.screen(), where).toMatchObject({ id, moment });
    expect([core.fixed(), core.state()!.run.pause, core.ui().controllerLost, core.ui().handMode, h.banishAsk], where)
      .toEqual([false, null, false, mode, prompt ? 0 : null]);
    expect(core.state()!.run.gateTick, where).toBeGreaterThanOrEqual(h.inputFrom);
    expect(core.store.textSizePct(), where).toBe(pct);
    expect(core.ui().lesson?.device, where).toBe('touch');
    expect(core.ui().handMoment ?? null, where).toBeNull();
    expect(core.ui().handOpen, where).toBe(pct >= (family === 'ipad' ? 150 : 125) ? 0 : null);
    expect(core.window(), where).toEqual(win);
    const lay = core.layout();
    expect(lay, where).toEqual(layoutWindow(win));
    expect(lay.family, where).toBe(family);
    expect(lay.scale, where).toBeGreaterThanOrEqual(floor(family));
    if (cut === 'reference') expect(lay.scale, where).toBe(1);
    if (cut === 'tight') expect(lay.scale, where).toBeLessThan(1);
    unchanged();
    const form = formMoment(id, moment, family, pct);
    expect(form, where).toBe(prompt ? moment + '_not_approved' : moment);
    const file = loadedLayout(id, form, family, pct);
    if (!file) throw new Error(where + ': absent live form ' + form);
    expect([file.screen_id, file.shape, file.text_scale], where).toEqual([id, family, scale]);
    const sibling = (m: string) => loadedLayout(id, m, family, pct);
    const laid = bound(id, file, core.state(), core.ui(), true, sibling, core.view(), core.flashing(), 'presenter');
    for (const { el, outer, who } of everyElement(laid)) {
      if (el.role !== 'toggle' || el.hidden || outer.some(p => p.hidden || p.bleed)) continue;
      expect(outer.some(p => p.role === 'row' && takesPress(p)), where + ' toggle without row: ' + who).toBe(true);
    }
    // helpers.composed reads the planning moment. A live Banish uses formMoment's
    // capped file instead, bound above with the actual asked-for item and modal shade.
    const page = compose(laid, lay, { overScene: true, words, nameOf, deviceScale: win.deviceScale, shut: core.shut });
    if (!prompt) {
      const ids = (p: Composed) => p.controls.filter(c => c.enabled && !c.unseen).map(c => c.id).sort();
      expect(ids(composed(core)), where + ' helper vs presenter').toEqual(ids(page));
    }
    return judge(page, core, cut, family, mode, prompt, where);
  };
  press(core, inspect('earned', 'pick'), hold, at);
  press(core, inspect('hold', 'hold'), hold, at);
  const open = (phase: string) => {
    press(core, inspect(phase + ' ready', 'pick'), banish, at);
    press(core, inspect(phase + ' armed', 'banish'), 'card:0', at);
    return inspect(phase + ' prompt', 'banish', true);
  };
  press(core, open('first'), cancel, at);
  unchanged();
  counts.cancels++;
  press(core, open('again'), confirm, at);
  const after = handOf(core);
  expect([core.screen().id, core.ui().handMode, after.handNo, after.op, after.banishAsk], at)
    .toEqual(['level_up', 'pick', 1, op + 1, null]);
  expect(core.state()!.charges, at).toEqual({ ...charges, banish: charges.banish - 1 });
  expect(core.state()!.build.banished, at).toEqual([...prior, target.item]);
  expect(after.cards.some(c => c.item === target.item), at).toBe(false);
  counts.confirms++;
  counts.windows++;
}

describe('M8: earned touch hands, tool steps and live Banish controls', () => {
  for (const family of TOUCH_FAMILIES) for (const scale of scales) for (const cut of cuts) {
    it(family + ' Text ' + scale * 100 + '% ' + cut, async () => {
      const start = misses.length;
      await exercise(family, scale, cut);
      expect(misses.slice(start)).toEqual([]);
    });
  }
  afterAll(() => {
    console.log('M8: bound touch hands: ' + tally(counts) + ', misses ' + misses.length);
    expect([...TOUCH_FAMILIES].sort()).toEqual(['ipad', 'sideways_phone', 'upright_phone']);
    expect(textScales()).toEqual(scales);
    const n = 3 * 3 * cuts.length;
    expect(counts).toMatchObject({ windows: n, hands: 6 * n, prompts: 2 * n, cancels: n, confirms: n });
    expect(misses).toEqual([]);
  });
});
