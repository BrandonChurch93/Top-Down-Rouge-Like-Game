// Generated samples only. A real deal supplies the moment, charges and dues;
// the sample faces are not an offer, and no picture here goes to a live page.
import './fit/limit-loop';
import { readFileSync, readdirSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { handLimit, makeCore, stepTo, toHand } from '../app/helpers';
import { oweHand } from '../app/next-hand';
import { ownButtons, padCap, padPlace, promptsFamily } from '../../src/app/inputs/gamepad';
import { capCode, ownKeys } from '../../src/app/inputs/keyboard';
import type { State } from '../../src/sim/contract/types';
import { handLessonsAfter } from '../../src/ui/binders/first-hand-lesson';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bindGeneratedCredit, type CreditStamp } from '../../src/ui/binders/g2/hand-credit';
import { bindGeneratedHud } from '../../src/ui/binders/g2/hand-hud';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindQuotedTools, type HandToolInput } from '../../src/ui/binders/g2/hand-quote';
import { bindHandSpan } from '../../src/ui/binders/g2/hand-span';
import { bindGeneratedTitle } from '../../src/ui/binders/g2/hand-title';
import { compose } from '../../src/ui/compose';
import ink from '../../src/ui/face-ink.json';
import { runScreen } from '../../src/ui/flow';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutElement as E, LayoutFile } from '../../src/ui/layouts';
import { widths, wordWidth } from '../../src/ui/own-words';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { pinnedRect, type WindowLayout } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

type File = LayoutFile & { lessonLane?: {
  y: number; h: number; children: Record<string, number[]>[];
  variants: { shade: number[]; lines: { text_key: string; box: number[] }[] }[];
} };
const folder = 'src/ui/laid/level_up/';
const files = readdirSync(folder).sort().map((n): File => JSON.parse(readFileSync(folder + n, 'utf8')));
const sample = (moment: string | null) => files.find(f => f.screen === 'Level-up cards, ' + moment && f.text_scale === 1.5)!;
const rows = (es: E[]) => es.filter(e => e.role === 'row' && e.name.startsWith('card '));
const named = (es: E[], name: string) => es.find(e => e.name === name)!;
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const foot = (b: number[]) => b[1]! + b[3]!;
const right = (b: number[]) => b[0]! + b[2]!;
const picture = (file: File, elements: E[], lay: WindowLayout) => compose({ ...file, elements }, lay,
  { overScene: true, deviceScale: lay.pxPerUnit / lay.scale, words, nameOf });
const targets = (page: ReturnType<typeof picture>) => page.controls.map(c => [c.id, c.drawn, c.hit]);
beforeAll(async () => { await widths(); });

function open(wide = false) {
  const c = makeCore('phoneSideways');
  // A width stress case, not another supported device or an inset override.
  if (wide) c.setWindow({ ...c.window(), width: c.window().width * 1.5 });
  c.setTextSize(150);
  c.setRideDevice('touch');
  toHand(c);
  expect(c.layout().family).toBe('sideways_phone');
  expect(c.screen().moment).toBe('hand_standard');
  return c;
}
type Core = ReturnType<typeof open>;
function stampOf(state: State, ui: RunUiFacts, source: File, window: WindowLayout): CreditStamp {
  const h = state.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Expected the core to deal a hand');
  const screen = runScreen(state, ui), frame = ui.handMoment;
  return { ride: state, window, source, screen: screen.id, moment: screen.moment, scale: source.text_scale,
    cards: h.cards.slice(), op: h.op, handNo: h.handNo, before: frame?.before ?? null, by: frame?.by ?? null,
    step: frame?.step ?? null, steps: frame?.steps ?? null, frame: frame?.name ?? null,
    swap: frame?.parts.swap ?? null, chosen: frame?.chosen ?? null };
}

function place(es: E[], file: File, state: State, ui: RunUiFacts, stamp: CreditStamp, lay: WindowLayout,
  input: HandToolInput): ReturnType<typeof bindGeneratedCredit> | null {
  return bindHandSpan(es, file, state, ui, stamp, lay, input);
}

function draw(c: Core, ui: RunUiFacts, lesson: boolean) {
  const file = sample(c.screen().moment), lay = c.layout(), state = c.state()!;
  const es = structuredClone(file.elements), stamp = stampOf(state, ui, file, lay);
  const before = JSON.stringify([file, state, ui, lay, stamp]);
  const trial = lesson ? place(es, file, state, ui, stamp, lay, finger) : null;
  const fresh = structuredClone(es);
  expect(bindQuotedTools(es, file, state, ui, finger).status).toBe('bound');
  bindGeneratedHud(es, file, state, ui);
  const title = bindGeneratedTitle(es, file, state, ui);
  if (!title.ok) throw new Error(title.reason);
  const on = title.elements, page = picture(file, on, lay);
  const submit = trial?.seal(on, page);
  const receipt = { current: stamp, submitted: page, normal: true, persistent: true, visible: true,
    stale: false, pause: false, controllerLost: false, fade: false };
  expect(submit?.({ ...receipt, visible: false }) ?? []).toEqual([]);
  expect(submit?.({ ...receipt, submitted: { ...page } }) ?? []).toEqual([]);
  const keys = submit?.(receipt) ?? [];
  expect(JSON.stringify([file, state, ui, lay, stamp])).toBe(before);
  return { file, lay, on, page, keys, fresh, trial };
}

function whole(d: ReturnType<typeof draw>, key: string) {
  expect(d.keys).toEqual([key]);
  const { file, on, lay, page } = d;
  const variant = file.lessonLane!.variants.find(v => v.lines[0]!.text_key === key)!;
  const shade = named(on, 'hint shade').box!, ref = d.trial!.refs[0]!;
  expect(on).toContain(ref);
  expect(ref.text_key).toBe(key);
  expect(ref.name).toBe(key);
  expect(shade.slice(2)).toEqual(variant.shade.slice(2));
  expect(ref.box!.slice(2)).toEqual(variant.lines[0]!.box.slice(2));
  for (const axis of [0, 1]) {
    expect(ref.box![axis]! - shade[axis]!).toBeCloseTo(variant.lines[0]!.box[axis]! - variant.shade[axis]!, 6);
  }
  const drawn = page.items.filter(i => i.kind === 'text' && i.text === words(key) && i.alpha > 0);
  expect(drawn).toHaveLength(1);
  expect(drawn[0]).toMatchObject({ lines: 1, sizePx: ref.size! * file.text_scale * lay.pxPerUnit });
  expect(wordWidth(ref, file)!).toBeLessThan(ref.box![2]!);
  expect(on.some(e => e.name === 'hint')).toBe(false);
  const [x, y, width, height] = shade as [number, number, number, number];
  const r = pinnedRect(lay, { x, y, width, height }, 'centre');
  expect(r.x).toBeGreaterThanOrEqual(lay.safe.x);
  expect(r.x + r.width).toBeLessThanOrEqual(lay.safe.x + lay.safe.width);
  const pill = named(on, 'head pill').box!;
  expect(x - right(pill)).toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt);
  for (const e of on.filter(e => e.pin?.startsWith('top') && !e.hidden && e.box)) {
    const [a, b, w, h] = e.box! as [number, number, number, number];
    const q = pinnedRect(lay, { x: a, y: b, width: w, height: h }, e.pin as Parameters<typeof pinnedRect>[2]);
    expect(q.x >= r.x + r.width || q.x + q.width <= r.x || q.y >= r.y + r.height || q.y + q.height <= r.y, e.name).toBe(true);
  }
  const cards = rows(on);
  const tag = Math.min(...cards.flatMap(c => c.children!.filter(k => k.name.startsWith('badge ')).map(k => c.box![1]! + k.box![1]!)));
  expect(tag - foot(shade)).toBeGreaterThanOrEqual(inputs.lesson.tight_clear_pt);
  const top = ref.box![1]! + ref.box![3]! * (1 - ink.weights['700'].caps) / 2 - foot(pill);
  const bottom = Math.min(...on.filter(e => e.kind === 'tool').map(e => e.box![1]!)) - foot(cards[0]!.box!);
  expect(Math.min(top, bottom)).toBeGreaterThan(0);
  expect(Math.abs(top - bottom)).toBeLessThanOrEqual(inputs.rule.within_pt);
  expect(rows(d.fresh)).toEqual(rows(file.elements));
}

it('checks the original child address of every generated lesson before any host replacement', () => {
  const core = open(), state = core.state()!, ui = core.ui();
  let lanes = 0;
  expect(files).toHaveLength(24);
  for (const f of files) {
    const was = structuredClone(f), es = structuredClone(f.elements);
    const laid = bindGeneratedLesson(es, f, state, ui);
    expect(f).toEqual(was);
    if (!f.lessonLane) {
      expect(f.screen).toContain('hand_pick_');
      expect(laid).toEqual([]);
      expect(es).toEqual(was.elements);
      continue;
    }
    lanes++;
    const lane = f.lessonLane;
    expect(laid.map(e => e.text_key)).toEqual(f.text_scale === 1.25 ? [FIRST_CARD, CARD_TOOLS] : [FIRST_CARD]);
    expect(rows(es)).toHaveLength(lane.children.length);
    for (const [i, old] of rows(f.elements).entries()) {
      const card = rows(es)[i]!;
      expect(card.box).toEqual([old.box![0], lane.y, old.box![2], lane.h]);
      expect(card.children).toEqual(old.children!.map((e, j) => ({ ...e, box: lane.children[i]![j] ?? e.box })));
    }
  }
  expect(lanes).toBe(18);
});

it('holds every target through Hold and Banish and keeps the first instruction whole', () => {
  const c = open(), initial = draw(c, c.ui(), true);
  expect(initial.keys).toEqual([FIRST_CARD]);
  const actions = ['run.card.tool_hold', 'run.card.tool_banish'];
  for (const action of actions) {
    expect(c.act(action)).toBe('screen');
    const picking = draw(c, c.ui(), false);
    expect(c.act(action)).toBe('screen');
    expect(targets(initial.page)).toEqual(targets(picking.page));
    expect(targets(draw(c, c.ui(), true).page)).toEqual(targets(initial.page));
  }
  whole(initial, FIRST_CARD);
});

it('uses the wider bay for the deferred charge lesson without shifting the second deal', () => {
  const c = open(true), first = draw(c, c.ui(), true);
  expect(first.keys).toEqual([FIRST_CARD]);
  const held = handLessonsAfter(null, c.state()!, first.keys);
  expect(held.over).toEqual([]);
  expect(c.act('card:0')).toBe('input');
  // The stock O3780 fixture queues a level at its real cost. The rules, not
  // this test, number and deal the hand; no claim about XP earned in combat.
  oweHand(c);
  stepTo(c, 'level_up');
  const state = c.state()!, h = state.run.overlay;
  if (h?.kind !== 'hand') throw new Error('No second hand');
  for (let n = 0; n < handLimit() && state.run.gateTick < h.inputFrom; n++) c.step();
  expect(h.handNo).toBe(2);
  expect(state.run.gateTick).toBeGreaterThanOrEqual(h.inputFrom);
  const closed = handLessonsAfter(held.now, state, []);
  expect(closed.over).toEqual([FIRST_CARD]);
  const ui = { ...c.ui(), lessonsSeen: [...new Set([...(c.ui().lessonsSeen ?? []), ...closed.over])] };
  const second = draw(c, ui, true);
  expect(second.keys).toEqual([CARD_TOOLS]);
  expect(targets(second.page)).toEqual(targets(draw(c, ui, false).page));
  whole(second, CARD_TOOLS);
});

it('leaves the wrong generated moment untouched on an actual standard hand', () => {
  const c = open(), file = sample('hand_held_card'), state = c.state()!, ui = c.ui();
  const es = structuredClone(file.elements);
  const result = place(es, file, state, ui, stampOf(state, ui, file, c.layout()), c.layout(), finger);
  expect(result?.refs.map(e => e.text_key) ?? []).toEqual([]);
  expect(es).toEqual(file.elements);
});

it('refuses a stale epoch or a prebound or reordered card without touching its children', () => {
  const c = open(), file = sample(c.screen().moment), state = c.state()!, ui = c.ui(), lay = c.layout();
  const stamp = stampOf(state, ui, file, lay), original = structuredClone(file);
  const es = structuredClone(file.elements);
  for (const stale of [{ ...stamp, cards: stamp.cards.slice().reverse() }, { ...stamp, window: { ...lay } },
    { ...stamp, source: original }, { ...stamp, op: stamp.op + 1 }]) {
    expect(place(es, file, state, ui, stale, lay, finger)).toBeNull();
    expect(es).toEqual(original.elements);
  }
  expect(place(file.elements, file, state, ui, stamp, lay, finger)).toBeNull();
  rows(es)[0]!.children!.reverse();
  const changed = structuredClone(es);
  expect(place(es, file, state, ui, stamp, lay, finger)).toBeNull();
  expect(es).toEqual(changed);
  const prior = structuredClone(file.elements);
  expect(bindGeneratedLesson(prior, file, state, ui)).toHaveLength(1);
  const copy = structuredClone(prior);
  expect(place(prior, file, state, ui, stamp, lay, finger)).toBeNull();
  expect(prior).toEqual(copy);
  expect(file).toEqual(original);
  const ambiguous = structuredClone(file);
  ambiguous.lessonLane!.variants.reverse();
  expect(place(es, ambiguous, state, ui, stampOf(state, ui, ambiguous, lay), lay, finger)).toBeNull();
  const untouched = structuredClone(file.elements);
  expect(place(untouched, ambiguous, state, ui, stampOf(state, ui, ambiguous, lay), lay, finger)).toBeNull();
  expect(bindHandSpan(untouched, null, state, ui, stamp, lay, finger)).toBeNull();
  expect(untouched).toEqual(file.elements);
});

it('keeps a full deferred plate due when the reference bay cannot hold it', () => {
  const c = open(), first = draw(c, c.ui(), true);
  const held = handLessonsAfter(null, c.state()!, first.keys);
  expect(c.act('card:0')).toBe('input');
  oweHand(c);
  stepTo(c, 'level_up');
  const state = c.state()!, h = state.run.overlay;
  if (h?.kind !== 'hand') throw new Error('No second deal');
  for (let i = 0; i < handLimit() && state.run.gateTick < h.inputFrom; i++) c.step();
  expect(state.run.gateTick).toBeGreaterThanOrEqual(h.inputFrom);
  const closed = handLessonsAfter(held.now, state, []);
  expect(closed.over).toEqual([FIRST_CARD]);
  const ui = { ...c.ui(), lessonsSeen: [...new Set([...(c.ui().lessonsSeen ?? []), ...closed.over])] };
  const file = sample(c.screen().moment), lay = c.layout(), es = structuredClone(file.elements);
  const due = bindGeneratedLesson(structuredClone(es), file, state, ui);
  expect(due.map(e => e.text_key)).toEqual([CARD_TOOLS]);
  const edge = (lay.safe.x + lay.safe.width) / lay.pxPerUnit;
  const room = edge - right(named(es, 'head pill').box!) - inputs.rule.rows_clear_pt;
  expect(due[0]!.box![2]! - room).toBeCloseTo(121.5, 6);
  expect(place(es, file, state, ui, stampOf(state, ui, file, lay), lay, finger)).toBeNull();
  expect(es).toEqual(file.elements);
  expect(handLessonsAfter(closed.now, state, []).over).toEqual([]);
});

it('rejects unwitnessed touch and nonfinger legends including the wide keyboard remap', () => {
  const c = open(), file = sample(c.screen().moment), state = c.state()!, lay = c.layout();
  const keyboard = { ...c.bindings().keyboard, reroll: ['PageDown'] };
  const inputsByDevice: (HandToolInput | null)[] = [null, { lastDevice: 'pointer', fingerLast: false },
    { lastDevice: 'keys', bindings: { ...c.bindings(), keyboard }, capCode, ownKeys },
    { lastDevice: 'pad', bindings: c.bindings(), ownButtons, padPlace, padCap, promptsFamily }];
  expect(capCode(keyboard.reroll[0]!)).toBe('PageDown');
  for (const input of inputsByDevice) {
    const ui = input?.lastDevice === 'keys' ? { ...c.ui(), toolKeys: keyboard } : c.ui();
    const es = structuredClone(file.elements);
    expect(bindHandSpan(es, file, state, ui, stampOf(state, ui, file, lay), lay, input)).toBeNull();
    expect(es).toEqual(file.elements);
  }
});

it('withholds placement on focus or interruption and rejects a receipt after changing mode', () => {
  const c = open(), file = sample(c.screen().moment), state = c.state()!, lay = c.layout(), ui = c.ui();
  const stamp = stampOf(state, ui, file, lay);
  for (const off of [{ ...ui, controllerLost: true }, { ...ui, handFocus: { card: 0 } },
    { ...ui, handDetail: { tool: 'skip' } }, { ...ui, lesson: undefined }]) {
    const es = structuredClone(file.elements);
    expect(place(es, file, state, off, stamp, lay, finger)).toBeNull();
    expect(es).toEqual(file.elements);
  }
  const d = draw(c, ui, true);
  expect(d.keys).toEqual([FIRST_CARD]);
  const submit = d.trial!.seal(d.on, d.page);
  expect(c.act('run.card.tool_hold')).toBe('screen');
  expect(submit({ current: stampOf(state, c.ui(), file, lay), submitted: d.page, normal: true,
    persistent: true, visible: true, stale: false, pause: false, controllerLost: false, fade: false })).toEqual([]);
});
