// 037 rules 7, 11: the HUD clock yields to LEVEL UP. Exercise the generated
// hand on the real opening schedule, not the carried screen's binder.
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { handHeading, handParts, handRestStrip } from '../../src/ui/binders/hand-parts';
import { compose } from '../../src/ui/compose';
import type { HandMomentNow } from '../../src/ui/hand-moment';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const window = windowOf('phoneSideways');
const core = createCore({ window, seed: SEED, handMoment: true });
const file: LayoutFile = JSON.parse(readFileSync('src/ui/laid/level_up/hand_standard_sideways_phone.json', 'utf8'));
const entrance: HandMomentNow[] = [];
let resting: HandMomentNow;

beforeAll(async () => {
  await widths();
  core.act('menu.title.ride');
  stepTo(core, 'level_up');
  expect(core.state()?.run.overlay).toMatchObject({ kind: 'hand', handNo: 1 });
  expect(core.layout().family).toBe(file.shape);
  const total = core.ui().handMoment!.steps!;
  expect(total).toBeGreaterThan(0);
  expect(total).toBeLessThanOrEqual(handLimit());
  for (let step = 0; step < total; step++) {
    const frame = core.ui().handMoment!;
    expect(frame).toMatchObject({ name: 'entrance', step });
    entrance.push(structuredClone(frame));
    expect(core.step()).toBe(true);
  }
  resting = structuredClone(core.ui().handMoment!);
  expect(resting.name).toBe('rest');
});

// Private RED seam: apply the two existing G4 paths to a fresh generated list.
function stage(frame: HandMomentNow | null): LayoutElement[] {
  const elements = structuredClone(file.elements);
  return frame === null ? handRestStrip(elements) : handParts(elements, frame.parts, false, frame);
}

function titles(elements: LayoutElement[]) {
  const page = compose({ ...file, elements }, core.layout(), { overScene: true, deviceScale: window.deviceScale, words, nameOf });
  return page.items.filter(item => item.kind === 'text' && item.alpha > 0 && item.text === words('run.card.title')).length;
}

function afterClock(frame: HandMomentNow | null) {
  const elements = stage(frame);
  expect(elements.find(el => el.name === 'clock')?.hidden).toBe(true);
  expect(titles(elements), 'visible LEVEL UP after clock fade').toBe(1);
}

it('composes the heading once before applying the schedule', () => {
  expect(handHeading(file.elements).map(el => el.name)).toEqual(['head word']);
  expect(titles(structuredClone(file.elements))).toBe(1);
});

it('shows LEVEL UP at the first drop step', () => {
  const first = entrance.find(frame => frame.stage.words !== null)!;
  expect(first.stage).toMatchObject({ centre: 0, words: { fall: 0, light: 1 } });
  afterClock(first);
});

it('shows LEVEL UP at scheduled rest', () => {
  expect(resting.stage).toMatchObject({ centre: 0, words: { fall: 1, light: 1 } });
  afterClock(resting);
});

it('shows LEVEL UP at no-frame rest', () => {
  afterClock(null);
});
