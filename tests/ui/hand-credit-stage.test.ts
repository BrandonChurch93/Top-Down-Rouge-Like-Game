// 037:15, 038, 057. A bound word is a candidate, not evidence of a submitted frame.
// These are real generated hand samples and the actual composer; submission is an
// input to the stage. No browser, account, save, clock or live routing here.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { makeCore, stepTo } from '../app/helpers';
import type { State } from '../../src/sim/contract/types';
import { handLessonLaid, handLessonsAfter } from '../../src/ui/binders/first-hand-lesson';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { handParts } from '../../src/ui/binders/hand-parts';
import { FIRST_CARD, CARD_TOOLS, FIRST } from '../../src/ui/binders/teach_captions';
import { compose } from '../../src/ui/compose';
import type { Composed } from '../../src/ui/compose';
import { freshRunUi, runScreen } from '../../src/ui/flow';
import type { LayoutFile, LayoutElement } from '../../src/ui/layouts';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { layoutWindow, referenceSize, referenceWindow } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

const family = 'sideways_phone';
const { width, height, pxPerPt } = referenceSize(family);
const lay = layoutWindow(referenceWindow(family, { width: width * pxPerPt, height: height * pxPerPt }));
const folder = 'src/ui/laid/level_up/';
const samples = readdirSync(folder).sort().map(name => ({
  name, file: JSON.parse(readFileSync(folder + name, 'utf8')) as LayoutFile,
}));
const standard = (scale = 1) => samples.find(x => x.name.startsWith('hand_standard_') && x.file.text_scale === scale)!.file;
const facts = (lessonsSeen: string[] = []): RunUiFacts => ({
  ...freshRunUi(), lesson: { device: 'touch', paletteDefault: true }, lessonsSeen,
});
const core = makeCore();
core.act('menu.title.ride');
stepTo(core, 'level_up');
const open = structuredClone(core.state()!);
function hand(state: State) {
  const h = state.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Expected an open hand');
  return h;
}
const closed = structuredClone(open);
closed.run.overlay = null;
const next = structuredClone(open);
next.run.overlay = { ...hand(next), handNo: FIRST + 1 };
const both = [FIRST_CARD, CARD_TOOLS];
const frame = (swap: number): NonNullable<RunUiFacts['handMoment']> => ({
  name: 'swap', step: 1, steps: 4, before: hand(open).cards, chosen: null, by: 'reroll',
  stage: { words: { light: 1, scale: 1, fall: 1 }, centre: 1 },
  parts: { cards: hand(open).cards.map(() => ({ light: 1, rise: 1, pulse: null, fall: 0 })),
    field: 1, ring: null, xpPulse: null, sparks: null, rays: null, roll: 1,
    tools: 1, flight: null, slotLit: false, swap },
});

// RED seam: the existing G4 generated-stage contract (hand-lesson-stage:51–59)
// passes the binder's returned words to handLessonsAfter. Mark the exact references
// for independent examination of their final ranges. No guessed text lookup.
function draw(file = standard(), ui = facts(), state = open, change?: (els: LayoutElement[], refs: LayoutElement[]) => void) {
  const pristine = structuredClone(file);
  const els = structuredClone(file.elements);
  const refs = bindGeneratedLesson(els, file, state, ui);
  const h = hand(state);
  const stamp = { ride: {}, window: {}, handNo: h.handNo, op: h.op, cards: h.cards.slice(),
    moment: runScreen(state, ui).moment, scale: file.text_scale, swap: ui.handMoment?.parts.swap ?? null };
  for (const [i, ref] of refs.entries()) {
    expect(els.filter(el => el === ref)).toHaveLength(1);
    ref.depth = 'credit witness ' + i;
  }
  change?.(els, refs);
  const on = handParts(els, ui.handMoment?.parts, false, ui.handMoment);
  const page = compose({ ...file, elements: on }, lay, { overScene: true, words, nameOf, deviceScale: pxPerPt });
  expect(file).toEqual(pristine);
  const submitted: Composed | null = page;
  return { refs, on, page, stamp, state, ui, receipt: {
    current: { ...stamp }, submitted: submitted as Composed | null, normal: true, persistent: true,
    stale: false, visible: true, pause: false, controllerLost: false, fade: false,
  } };
}
type Draw = ReturnType<typeof draw>;
function credit(d: Draw): string[] {
  const keys = d.refs.map(ref => ref.text_key!);
  return handLessonsAfter(null, d.state, keys).now!.keys;
}

function itemOf(d: Draw, i = 0) {
  const depths = d.page.depths?.filter(row => row.name === d.refs[i]!.depth) ?? [];
  expect(depths).toHaveLength(1);
  const { from, to } = depths[0]!;
  const texts = d.page.items.slice(from, to).filter(x => x.kind === 'text');
  expect(texts).toHaveLength(1);
  const item = texts[0]!;
  if (item.kind !== 'text') throw new Error('Expected a text item');
  expect(item.text).toBe(words(d.refs[i]!.text_key!));
  expect(item.alpha * item.color.alpha).toBeGreaterThan(0);
  expect(item.rect.width).toBeGreaterThan(0);
  return item;
}

it('follows the actual reference into each submitted sample including the fallback and both picks', () => {
  expect(hand(open).handNo).toBe(FIRST);
  expect(samples).toHaveLength(24);
  let fallback = 0, pick = 0;
  for (const { file, name } of samples) {
    const ui = facts();
    if (name.startsWith('hand_pick_')) { pick++; ui.handMode = name.includes('banish') ? 'banish' : 'hold'; }
    const d = draw(file, ui);
    if (name.startsWith('hand_fallback_only_')) {
      fallback++;
      expect(d.on.filter(e => e.role === 'row' && e.name.startsWith('card '))).toHaveLength(2);
    }
    const expected = ui.handMode !== 'pick' ? [] : file.text_scale === 1.25 ? both : [FIRST_CARD];
    expect(d.refs.map(e => e.text_key)).toEqual(expected);
    d.refs.forEach((ref, i) => { expect(d.on).toContain(ref); itemOf(d, i); });
    expect(credit(d)).toEqual(expected);
  }
  expect([fallback, pick]).toEqual([3, 6]);
});

it('retains the carried route negative and never substitutes its plan for missing generated words', () => {
  const ui = facts();
  const pick: RunUiFacts = { ...ui, handMode: 'banish' };
  expect(handLessonLaid(open, pick, runScreen(open, pick), family, 100)).toEqual([]);
  const missing = structuredClone(standard());
  missing.elements = missing.elements.filter(e => e.name !== 'hint');
  expect(credit(draw(missing))).toEqual([]);
  expect(credit(draw(standard(), freshRunUi()))).toEqual([]);
  expect(credit(draw(standard(), facts(both)))).toEqual([]);
});

it('credits the incoming half only, defers tools, and keeps earned keys across cancellation until close', () => {
  const going = draw(standard(), { ...facts(), handMoment: frame(0.25) });
  expect(credit(going)).toEqual([]);
  const incoming = draw(standard(), { ...facts(), handMoment: frame(0.75) });
  itemOf(incoming);
  expect(credit(incoming)).toEqual([FIRST_CARD]);
  const stood = handLessonsAfter(null, open, credit(incoming));
  const armed = draw(standard(), { ...facts(), handMode: 'hold' });
  expect(handLessonsAfter(stood.now, open, credit(armed))).toEqual(stood);
  const back = handLessonsAfter(stood.now, open, credit(draw()));
  expect(back).toEqual(stood);
  expect(handLessonsAfter(back.now, closed, []).over).toEqual([FIRST_CARD]);
  const chain = handLessonsAfter(back.now, next, []);
  expect(chain.over).toEqual([FIRST_CARD]);
  expect(credit(draw(standard(), facts(chain.over), next))).toEqual([CARD_TOOLS]);
});

it('rejects a detached word even with an identical visible text and copied depth', () => {
  const d = draw(standard(), facts(), open, (els, refs) => {
    const i = els.indexOf(refs[0]!);
    els[i] = structuredClone(refs[0]!);
  });
  expect(d.on).not.toContain(d.refs[0]);
  itemOf(d);
  expect(credit(d)).toEqual([]);
});

it('rejects an ambiguous duplicate stamp even with its original reference present', () => {
  const d = draw(standard(), facts(), open, (els, refs) => { els.push(structuredClone(refs[0]!)); });
  expect(d.on).toContain(d.refs[0]);
  expect(d.page.depths!.filter(row => row.name === d.refs[0]!.depth)).toHaveLength(2);
  expect(credit(d)).toEqual([]);
});

it('does not let a visible same-text decoy rescue a hidden transformed word', () => {
  const d = draw(standard(), facts(), open, (els, refs) => {
    els.push({ ...refs[0]!, depth: 'not a lesson' });
    refs[0]!.hidden = true;
  });
  expect(d.page.items.some(x => x.kind === 'text' && x.alpha > 0 && x.text === words(FIRST_CARD))).toBe(true);
  expect(credit(d)).toEqual([]);
});

it('counts only the still visible member of a joint variant after composition', () => {
  const d = draw(standard(1.25));
  itemOf(d, 0);
  itemOf(d, 1).alpha = 0;
  expect(credit(d)).toEqual([FIRST_CARD]);
});

it('rejects a pending picture with no normal submission despite a carried prediction', () => {
  const d = draw();
  itemOf(d);
  const predicted = handLessonLaid(open, d.ui, runScreen(open, d.ui), family, 100);
  d.receipt.submitted = null;
  expect(credit(d), 'Not submitted; carried prediction was ' + JSON.stringify(predicted)).toEqual([]);
});

for (const flag of ['normal', 'persistent', 'visible', 'stale', 'pause', 'controllerLost', 'fade'] as const) {
  it('rejects a composed lesson with invalid submission flag: ' + flag, () => {
    const d = draw();
    itemOf(d);
    d.receipt[flag] = !d.receipt[flag];
    expect(credit(d)).toEqual([]);
  });
}
for (const field of ['ride', 'window', 'handNo', 'op', 'cards', 'swap', 'moment', 'scale', 'picture'] as const) {
  it('invalidates cached credit after a change of ' + field, () => {
    const d = draw(standard(), { ...facts(), handMoment: frame(0.75) });
    itemOf(d);
    const now = d.receipt.current;
    switch (field) {
      case 'ride': case 'window': now[field] = {}; break;
      case 'op': case 'handNo': now[field]++; break;
      case 'swap': now.swap = 0.25; break;
      case 'cards': now.cards = structuredClone(now.cards); break;
      case 'moment': now.moment = 'hand_pick_banish'; break;
      case 'scale': now.scale = 1.5; break;
      case 'picture': d.receipt.submitted = structuredClone(d.page); break;
    }
    expect(credit(d)).toEqual([]);
  });
}
