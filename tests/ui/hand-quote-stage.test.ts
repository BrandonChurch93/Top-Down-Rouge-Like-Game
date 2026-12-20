// 037:5. The first hand is earned. The next two levels are queued as in
// tests/app/next-hand: the curve supplies the costs, the core deals and pays.
// No claim that the test rode the field long enough to earn those levels.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { handLimit, makeCore, stepTo, toHand } from '../app/helpers';
import { oweHand } from '../app/next-hand';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindGeneratedTools } from '../../src/ui/binders/g2/hand-tools';
import type { LayoutFile } from '../../src/ui/layouts';
import type { RunUiFacts } from '../../src/ui/run-moments';

type Ride = ReturnType<typeof makeCore>;
const fileOf = (moment: string): LayoutFile =>
  JSON.parse(readFileSync('src/ui/laid/level_up/' + moment + '_sideways_phone.json', 'utf8'));

function ready(core: Ride) {
  stepTo(core, 'level_up');
  const hand = core.state()!.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected a live deal');
  for (let i = 0; i < handLimit() && core.state()!.run.gateTick < hand.inputFrom; i++) core.step();
  expect(core.state()!.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
  return hand;
}

function pay(core: Ride) {
  const { handNo, cost } = ready(core);
  const paid: { handNo: number; xp: number }[] = [];
  core.onStep = (_, events) => {
    for (const event of events) {
      if (event.type === 'handSkipped') paid.push({ handNo: event.handNo, xp: event.xp });
    }
  };
  expect(core.act('run.card.tool_skip')).not.toBe('none');
  core.step();
  core.onStep = null;
  expect(paid.map(p => p.handNo)).toEqual([handNo]);
  return { ...paid[0]!, cost };
}

function preview(core: Ride, previous: ReturnType<typeof pay>) {
  const state = core.state()!;
  const { handMode, pauseTab, controllerLost, handMoment, toolKeys, lessonsSeen, lesson } = core.ui();
  const ui: RunUiFacts = { handMode, pauseTab, controllerLost, handMoment, toolKeys, lessonsSeen,
    ...(lesson ? { lesson: { device: lesson.device, paletteDefault: lesson.paletteDefault } } : {}) };
  const file = fileOf(core.screen().moment!);
  const before = structuredClone({ state, ui, file, previous });
  const elements = structuredClone(file.elements);
  bindGeneratedLesson(elements, file, state, ui);
  // Regression witness: an actual prior payout is a valid number, not a current quote.
  const result = bindGeneratedTools(elements, file, state, ui, { skipXp: previous.xp, caps: { by: 'finger' } });
  expect({ state, ui, file, previous }).toEqual(before);
  expect(result.status).toBe('bound');
  const tool = elements.find(e => e.name === 'tool skip')!;
  expect(tool.off).not.toBe(true);
  const badge = tool.children!.find(e => e.text_key === 'run.card.tool_skip_xp')!;
  return badge.vars!.xp;
}

it('quotes the current deal before Skip even when the previous payment was smaller', () => {
  const core = makeCore('phoneSideways');
  core.setRideDevice('touch');
  toHand(core);
  const first = pay(core);
  oweHand(core);
  const second = pay(core);
  oweHand(core);
  const hand = ready(core);
  expect(hand.cost).toBeGreaterThan(second.cost);
  expect(second.cost).toBeGreaterThan(first.cost);
  const shown = preview(core, second);
  const actual = pay(core);
  expect(actual.handNo).toBe(hand.handNo);
  expect(actual.xp).toBeGreaterThan(second.xp);
  expect(shown).toBe(actual.xp);
});
