// 037:15, 038, 057. These are the script's card, HUD and tool samples, NOT a live
// content binding or a selector. Only the lesson reads the ride. Check the result
// through the real hand animation and composer, independently of the lane generator.
import './fit/limit-loop';
import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { makeCore, stepTo } from '../app/helpers';
import type { State } from '../../src/sim/contract/types';
import { firstHandLesson, handLessonsAfter } from '../../src/ui/binders/first-hand-lesson';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { handParts } from '../../src/ui/binders/hand-parts';
import { FIRST_CARD, CARD_TOOLS, FIRST } from '../../src/ui/binders/teach_captions';
import { compose } from '../../src/ui/compose';
import ink from '../../src/ui/face-ink.json';
import { freshRunUi } from '../../src/ui/flow';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutFile, LayoutElement } from '../../src/ui/layouts';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { layoutWindow, referenceSize, referenceWindow, pinnedRect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

type Lane = { y: number; h: number; children: Record<string, number[]>[] };
type Sample = LayoutFile & { lessonLane?: Lane };
const folder = 'src/ui/laid/level_up/';
const names = readdirSync(folder).sort();
const read = (name: string): Sample => JSON.parse(readFileSync(folder + name, 'utf8'));
const family = 'sideways_phone';
const { width, height, pxPerPt } = referenceSize(family);
const lay = layoutWindow(referenceWindow(family, { width: width * pxPerPt, height: height * pxPerPt }));
const picture = (file: LayoutFile) => compose(file, lay, { overScene: true, deviceScale: pxPerPt, words, nameOf });
const both = [FIRST_CARD, CARD_TOOLS];
const facts = (lessonsSeen: string[] = []): RunUiFacts => ({
  ...freshRunUi(), lessonsSeen, lesson: { device: 'touch', paletteDefault: true },
});
const core = makeCore();
core.act('menu.title.ride');
stepTo(core, 'level_up');
const open = structuredClone(core.state()!);
const next = structuredClone(open);
if (next.run.overlay?.kind !== 'hand' || next.run.overlay.handNo !== FIRST) throw new Error('Expected first ride hand');
next.run.overlay = { ...next.run.overlay, handNo: FIRST + 1 };
const closed = structuredClone(open);
closed.run.overlay = null;
const card = (el: LayoutElement) => el.role === 'row' && el.name.startsWith('card ');
const foot = (b: number[]) => b[1] + b[3];
const right = (b: number[]) => b[0] + b[2];
const meets = (a: number[], b: number[]) => a[0] < right(b) && b[0] < right(a) && a[1] < foot(b) && b[1] < foot(a);

function draw(file: Sample, state: State, ui: RunUiFacts) {
  const before = structuredClone(file);
  const elements = structuredClone(file.elements);
  const laid = bindGeneratedLesson(elements, file, state, ui);
  const keys = laid.map(line => line.text_key);
  const frame = ui.handMoment;
  const on = handParts(elements, frame?.parts, false, frame);
  const page = picture({ ...file, elements: on });
  expect(file).toEqual(before);
  const seen = page.items.flatMap(i => i.kind === 'text' && i.alpha > 0
    ? both.filter(key => i.text === words(key)) : []);
  expect(keys).toEqual(seen);
  return { on, page, seen, laid };
}

it('checks all six sample hands and both pick prompts at all three sizes', () => {
  expect(lay.family).toBe(family);
  for (const s of [1, 1.25, 1.5]) {
    const files = names.map(read).filter(f => f.text_scale === s);
    expect(files.filter(f => f.lessonLane)).toHaveLength(6);
    expect(files.filter(f => !f.lessonLane)).toHaveLength(2);
  }
});

for (const name of names) {
  const file = read(name);
  const scale = file.text_scale;
  const source = file.elements;
  const hint = source.find(e => e.name === 'hint')!;
  const shade = source.find(e => e.name === 'hint shade')!;
  const first = scale === 1.25 ? both : [FIRST_CARD];
  const lane = file.lessonLane;
  if (!lane) {
    it(name + ': pick prompt keeps priority', () => {
      const ui = facts();
      ui.handMode = name.includes('banish') ? 'banish' : 'hold';
      const { on, seen } = draw(file, open, ui);
      expect(seen).toEqual([]);
      expect(on).toEqual(source);
    });
    continue;
  }
  it(name + ': no lesson, both pick modes, and no visible hint give no credit', () => {
    for (const ui of [freshRunUi(), facts(both), { ...facts(), handMode: 'hold' as const }, { ...facts(), handMode: 'banish' as const }]) {
      const { on, seen } = draw(file, open, ui);
      expect(seen).toEqual([]);
      expect(on).toEqual(source);
    }
    for (const missing of ['hint', 'hint shade']) {
      const hidden = structuredClone(file);
      hidden.elements.find(e => e.name === missing)!.hidden = true;
      const { on, seen } = draw(hidden, open, facts());
      expect(seen).toEqual([]);
      expect(on).toEqual(hidden.elements);
    }
  });
  for (const [label, state, prior, expected] of [
    ['first', open, [], first], ['deferred tools', next, [FIRST_CARD], [CARD_TOOLS]], ['card alone', open, [CARD_TOOLS], [FIRST_CARD]],
  ] as const) {
    it(name + ': ' + label + ' replaces the hint, not the HUD or the controls', () => {
      const { on, page, seen, laid } = draw(file, state, facts([...prior]));
      expect(seen).toEqual(expected);
      expect(page.items.some(i => i.kind === 'text' && i.text === words(hint.text_key!))).toBe(false);
      const fixed = (e: LayoutElement) => !card(e) && !e.name.startsWith('hint') && !e.text_key?.startsWith('run.teach.');
      expect(on.filter(fixed)).toEqual(source.filter(fixed));
      const shades = on.filter(e => e.name === 'hint shade');
      expect(shades).toHaveLength(1);
      const b = shades[0].box!;
      expect(shades[0].fill).toEqual(shade.fill);
      expect(shades[0].radius).toBeCloseTo(b[3] / 2, 0);
      const rows = source.filter(e => /^(weapon|relic) slot /.test(e.name));
      const guard = Math.max(...rows.map(e => foot(e.box!))) + inputs.rule.rows_clear_pt;
      for (const e of [...rows, ...source.filter(e => e.pin?.startsWith('top'))]) expect(meets(e.box!, b), e.name).toBe(false);
      const pill = foot(source.find(e => e.name === 'head pill')!.box!);
      const tools = Math.min(...source.filter(e => /^tool .* (count|xp)$/.test(e.name)).map(e => e.box![1]));
      const cards = on.filter(card);
      const before = source.filter(card);
      const count = name.startsWith('hand_fallback_only_') ? 2 : 3;
      expect(before).toHaveLength(count);
      expect(cards).toHaveLength(count);
      const tags = cards.flatMap(c => c.children!.filter(e => e.name.startsWith('badge ')).map(e => c.box![1] + e.box![1]));
      const tag = tags.length ? Math.min(...tags) : lane.y + Math.round(-inputs.picks.tag_rise_pt * scale * 10) / 10;
      expect(tag + 1e-7).toBeGreaterThanOrEqual(guard);
      expect(tag - foot(b) + 1e-7).toBeGreaterThanOrEqual(scale === 1.5 ? 9 : 15.5);
      for (const [i, c] of cards.entries()) {
        const old = before[i];
        expect(c.box).toEqual([old.box![0], lane.y, old.box![2], lane.h]);
        expect(c.children).toEqual(old.children!.map((k, j) => ({ ...k, box: lane.children[i][j] ?? k.box })));
        const side = c.children!.find(k => k.name.endsWith(' well'))!.box![2];
        expect(side).toBeGreaterThanOrEqual(inputs.well.min_pt);
        if (side < inputs.families.sideways_phone.icon_pt) expect(tag).toBeLessThanOrEqual(guard + inputs.rule.within_pt);
      }
      let end = b[0];
      for (const line of laid) {
        expect(on).toContain(line);
        expect(line).toMatchObject({ style: hint.style, size: hint.size, scales: true, pin: hint.pin });
        const box = line.box!;
        expect(box[0] + 1e-7).toBeGreaterThanOrEqual(end);
        end = right(box);
        expect(end).toBeLessThanOrEqual(right(b) + 1e-7);
        expect(box[1] - b[1] + 1e-7).toBeGreaterThanOrEqual(2);
        expect(foot(b) - foot(box) + 1e-7).toBeGreaterThanOrEqual(2.5);
        const size = hint.size! * scale;
        const text = page.items.find(i => i.kind === 'text' && i.text === words(line.text_key!));
        if (text?.kind !== 'text') throw new Error('Missing composed lesson');
        expect(text.lines).toBe(1);
        expect(text.sizePx).toBeCloseTo(size * lay.pxPerUnit);
        expect(text.fit ?? 1).toBeGreaterThanOrEqual(1);
        const high = box[1] + box[3] / 2 - ink.weights['700'].caps * size / 2;
        // The script reserves the same change of margin at either end; not a live inset selector.
        for (const inset of [20, 21]) {
          const extra = Math.max(0, inset + inputs.rule.inset_plus_pt - (height - tools - inputs.families.sideways_phone.tool_pt - inputs.tools.count_rise_pt));
          expect(b[1]).toBeGreaterThan(pill + extra);
          const top = high - pill - extra, bottom = tools - foot(cards[0].box!) - extra;
          expect(Math.min(top, bottom)).toBeGreaterThan(0);
          expect(Math.abs(top - bottom)).toBeLessThanOrEqual(inputs.rule.within_pt);
        }
      }
      const ordinary = picture(file).controls;
      expect(page.controls.map(c => [c.id, c.enabled])).toEqual(ordinary.map(c => [c.id, c.enabled]));
      expect(page.controls.filter(c => c.id.startsWith('run.card.tool_'))).toHaveLength(4);
      expect(page.controls.filter(c => !c.id.startsWith('card:'))).toEqual(ordinary.filter(c => !c.id.startsWith('card:')));
      for (const [i, c] of cards.entries()) {
        const [x, y, width, height] = c.box!;
        const target = pinnedRect(lay, { x, y, width, height }, 'centre');
        const control = page.controls.find(w => w.id === 'card:' + i)!;
        for (const side of ['x', 'y', 'width', 'height'] as const) {
          expect(control.drawn[side]).toBeCloseTo(target[side]);
          expect(control.hit[side]).toBeCloseTo(target[side]);
        }
      }
    });
  }
}

const standards = names.filter(n => n.startsWith('hand_standard_')).map(read);
for (const file of standards) {
  const first = file.text_scale === 1.25 ? both : [FIRST_CARD];
  it('credits only drawn words on exit, even across Text changes from ' + file.text_scale, () => {
    const result = draw(file, open, facts());
    expect(result.seen).toEqual(first);
    const stood = handLessonsAfter(null, open, result.seen);
    expect(stood).toEqual({ over: [], now: { handNo: FIRST, keys: first } });
    const pick = draw(file, open, { ...facts(), handMode: 'banish' });
    expect(handLessonsAfter(stood.now, open, pick.seen)).toEqual(stood);
    expect(handLessonsAfter(stood.now, closed, [])).toEqual({ over: first, now: null });
    const gone = handLessonsAfter(stood.now, next, []);
    expect(gone.over).toEqual(first);
    for (const other of standards) {
      const later = draw(other, next, facts(gone.over));
      const owed = first.length === 1 ? [CARD_TOOLS] : [];
      expect(later.seen).toEqual(owed);
      const held = handLessonsAfter(gone.now, next, later.seen);
      expect(held.over).toEqual([]);
      expect(handLessonsAfter(held.now, closed, []).over).toEqual(owed);
      const changed = draw(other, open, facts());
      const same = handLessonsAfter(stood.now, open, changed.seen);
      expect(same.over).toEqual([]);
      expect(handLessonsAfter(same.now, closed, []).over).toEqual([...new Set([...first, ...changed.seen])]);
    }
  });
  it('needs an explicit lane and a visible source at ' + file.text_scale, () => {
    const none = structuredClone(file);
    delete none.lessonLane;
    const absent = structuredClone(file);
    absent.elements = absent.elements.filter(e => e.name !== 'hint');
    const faint = structuredClone(file);
    faint.elements.find(e => e.name === 'hint')!.opacity = 0;
    for (const f of [none, absent, faint]) {
      const result = draw(f, open, facts());
      expect(result.seen).toEqual([]);
      expect(result.on).toEqual(f.elements);
    }
    expect(draw(file, closed, facts()).on).toEqual(file.elements);
  });
  it('moves from lesson geometry and gives the outgoing hand no new credit at ' + file.text_scale, () => {
    const overlay = open.run.overlay;
    if (overlay?.kind !== 'hand') throw new Error('Expected open hand');
    const frame: NonNullable<RunUiFacts['handMoment']> = {
      name: 'swap', before: overlay.cards, by: 'reroll', step: 1, steps: 4, chosen: null,
      stage: { words: { light: 1, scale: 1, fall: 1 }, centre: 1 },
      parts: { cards: overlay.cards.map(() => ({ light: 1, rise: 1, pulse: null, fall: 0 })),
        field: 1, ring: null, xpPulse: null, sparks: null, rays: null, roll: 1,
        tools: 1, flight: null, slotLit: false, swap: 0.25 },
    };
    const due = firstHandLesson(open, facts());
    const ui = { ...facts(first), handMoment: frame, handLessonBefore: due };
    const old = draw(file, next, ui);
    expect(old.seen).toEqual([]);
    const out = old.on.filter(card);
    expect(out[0].opacity).toBeGreaterThan(0);
    expect(out[0].opacity).toBeLessThan(1);
    expect(out[0].box![1]).toBe(file.lessonLane!.y);
    const previous = draw(file, next, { ...ui, handLessonBefore: null });
    expect(previous.on.filter(card)[0].box).toEqual(file.elements.filter(card)[0].box);
    frame.parts.swap = 0.75;
    expect(draw(file, next, ui).seen).toEqual(first.length === 1 ? [CARD_TOOLS] : []);
    frame.name = 'entrance';
    frame.by = null;
    frame.before = null;
    frame.parts.swap = null;
    frame.parts.cards[0].rise = 0.5;
    const moving = draw(file, open, { ...facts(), handMoment: frame });
    expect(moving.seen).toEqual(first);
    const rising = moving.on.filter(card)[0];
    expect(rising.box![1]).toBeGreaterThan(file.lessonLane!.y);
    expect(rising.box![3]).toBe(file.lessonLane!.h);
  });
}
