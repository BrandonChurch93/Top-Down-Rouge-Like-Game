// The deal is earned by stepping the real core. Only the generated stage and
// its synchronous submission are exercised, not the live carried route or GPU.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { bindGeneratedCredit, type CreditStamp } from '../../src/ui/binders/g2/hand-credit';
import { handParts } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { compose, type Item } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const core = createCore({ window: windowOf('phoneSideways'), seed: SEED, handMoment: true });
toHand(core);
for (let n = 0; n < handLimit() && core.ui().handMoment?.name !== 'rest'; n++) core.step();

// The joint variant is a derived size fixture on this same first deal,
// not a second hand and not a change to the core's settings.
function draw(joint = false) {
  const state = core.state()!, ui = core.ui(), lay = core.layout();
  const hand = state.run.overlay, frame = ui.handMoment;
  if (hand?.kind !== 'hand' || frame?.name !== 'rest') throw new Error('Expected a settled hand');
  expect(hand.handNo).toBe(FIRST);
  const screen = core.screen();
  expect(screen).toMatchObject({ id: 'level_up', moment: 'hand_standard' });
  const file: LayoutFile = JSON.parse(readFileSync('src/ui/laid/level_up/hand_standard_sideways_phone' +
    (joint ? '_t125' : '') + '.json', 'utf8'));
  const before = structuredClone({ file, hand });
  const stamp: CreditStamp = {
    ride: state, window: lay, source: file, scale: file.text_scale, screen: screen.id, moment: screen.moment,
    cards: hand.cards, handNo: hand.handNo, op: hand.op, frame: frame.name, step: frame.step,
    steps: frame.steps, swap: frame.parts.swap, before: frame.before ?? null, by: frame.by ?? null,
    chosen: frame.chosen ?? null,
  };
  const copy = structuredClone(file.elements);
  const { refs, seal } = bindGeneratedCredit(copy, file, state, ui, stamp, lay);
  expect(refs.map(r => r.text_key)).toEqual(joint ? [FIRST_CARD, CARD_TOOLS] : [FIRST_CARD]);
  const on = handParts(copy, frame.parts, false, frame);
  const page = compose({ ...file, elements: on }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
  const ref = refs[refs.length - 1]!;
  expect(on).toContain(ref);
  const range = page.depths!.find(d => d.name === ref.depth)!;
  const line = page.items.slice(range.from, range.to).find(i => i.kind === 'text');
  if (line?.kind !== 'text') throw new Error('Missing generated word');
  expect(line.text).toBe(words(ref.text_key!));
  expect(line.alpha * line.color.alpha).toBeGreaterThan(0);
  const cover: Item = { kind: 'rect', rect: { ...line.rect }, fill: { ...line.color, alpha: 1 },
    stroke: null, strokeW: 0, radius: 0, alpha: 1 };
  function prepare() {
    const submit = seal(on, page);
    return (visible = true) => {
      const keys = submit({ current: stamp, submitted: page, normal: true, persistent: true, visible,
        stale: false, pause: false, controllerLost: false, fade: false });
      expect({ file, hand }).toEqual(before);
      return keys;
    };
  }
  return { page, cover, prepare };
}

it('denies a generated first card covered on the submitted page after seal', () => {
  const { page, cover, prepare } = draw();
  const submit = prepare();
  page.items.push(cover);
  expect(submit()).toEqual([]);
});

it('denies only the covered tools word when a joint lesson is sealed', () => {
  const { page, cover, prepare } = draw(true);
  page.items.push(cover);
  const submit = prepare();
  page.items.pop();
  expect(submit()).toEqual([FIRST_CARD]);
});

it('retains the lit word over its own shade only on a visible submission', () => {
  const { prepare } = draw();
  const submit = prepare();
  expect(submit(false)).toEqual([]);
  expect(submit()).toEqual([FIRST_CARD]);
});

it('keeps both adjacent words when later paint only touches their edge or is clipped away', () => {
  const { page, cover, prepare } = draw(true);
  const edge = { ...cover.rect, x: cover.rect.x + cover.rect.width };
  page.items.push({ ...cover, rect: edge }, { ...cover, clip: edge }, { ...cover, alpha: 0 },
    { ...cover, fill: null }, { ...cover, fill: { color: 0, alpha: 0 } });
  expect(prepare()()).toEqual([FIRST_CARD, CARD_TOOLS]);
});
