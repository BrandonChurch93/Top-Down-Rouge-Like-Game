// 037:5, 038:3, 057. Successor row geometry, not a vertical layout or route.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { makeCore, toHand } from '../app/helpers';
import rules from '../../src/data/ui/rules.json';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindQuotedTools } from '../../src/ui/binders/g2/hand-quote';
import { compose } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { nameOf, words } from '../../src/ui/words';

await widths();
type Ride = ReturnType<typeof makeCore>;
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const shape = rules.shapes.sideways_phone;
const load = (moment: string, tail = ''): LayoutFile =>
  JSON.parse(readFileSync('src/ui/laid/level_up/' + moment + '_sideways_phone' + tail + '.json', 'utf8'));

function opening() {
  const core = makeCore('phoneSideways');
  core.setRideDevice('touch');
  toHand(core);
  return core;
}

function current(core: Ride) {
  const { handMode, pauseTab, controllerLost, handMoment, lessonsSeen, lesson, toolKeys } = core.ui();
  const ui: RunUiFacts = { handMode, pauseTab, controllerLost, handMoment, lessonsSeen, toolKeys,
    ...(lesson ? { lesson: { device: lesson.device, paletteDefault: lesson.paletteDefault } } : {}) };
  const state = core.state()!;
  const file = load(core.screen().moment!);
  const elements = structuredClone(file.elements);
  bindGeneratedLesson(elements, file, state, ui);
  return { elements, file, state, ui };
}

function touch(row: ReturnType<typeof current>) {
  const { file, state, ui } = row;
  const elements = structuredClone(row.elements);
  const result = bindQuotedTools(elements, file, state, ui, finger);
  return { result, elements };
}

it('the live Banish charge clears the quoted Skip badge by the landscape gap', () => {
  const core = opening();
  const row = current(core);
  const before = structuredClone(row);
  const { result, elements } = touch(row);
  expect(result.status).toBe('bound');
  const lay = core.layout();
  const page = compose({ ...row.file, elements }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
  expect(row).toEqual(before);
  const badges = (part: string) => page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part)
    .map(i => i.rect).sort((a, b) => a.x - b.x);
  const charges = badges('badge.count'), payout = badges('badge.count.wide');
  expect(charges).toHaveLength(3);
  expect(payout).toHaveLength(1);
  const last = charges[2]!, xp = payout[0]!;
  expect(xp.y).toBeCloseTo(last.y);
  const gap = (xp.x - last.x - last.width) / lay.pxPerUnit;
  expect(gap, 'painted charge to payout in points').toBeGreaterThanOrEqual(shape.gap_min);
});
