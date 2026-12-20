// 037:3. A generated Banish pick must not jump to the carried rail when its
// modal opens. This is a source-pair check, not approval to show a sample.
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { expect, it } from 'vitest';
import { makeCore, toHand } from '../app/helpers';
import { pctOf } from '../../src/ui/chest-extras';
import { compose } from '../../src/ui/compose';
import { formMoment } from '../../src/ui/flow';
import { loadLaid, loadedLaid } from '../../src/ui/laid';
import { layoutPath, layoutsOf, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

const family = 'sideways_phone';
const pick = 'hand_pick_banish';
const screen = 'banish_confirm';
const rows = (f: LayoutFile) => f.elements.filter(e => e.role === 'row' && e.name.startsWith('card ')).map(e => e.box);
const backing = (f: LayoutFile) => f.elements.slice(0, f.elements.findIndex(e => e.dim === 'panel'));
const sample = (id: string, moment: string, pct: number): LayoutFile =>
  JSON.parse(readFileSync(layoutPath(id, moment, family, pct).replace('./layouts/', 'src/ui/laid/'), 'utf8'));

// Exercise the existing prompt path for a live form. The standalone generated
// reader deliberately owns hands only; no assertion asks it to own a prompt.
async function joined(core: ReturnType<typeof makeCore>, pct: number) {
  const { id, moment } = core.screen();
  const key = formMoment(id, moment!, family, pct);
  return loadLayout(id, key, family, pct);
}

it('Each generated confirmation has one complete matching pick beneath its panel', () => {
  let seen = 0;
  for (const scale of textScales()) {
    const pct = pctOf(scale);
    const hand = sample('level_up', pick, pct);
    for (const [, moment] of layoutsOf([screen], family, pct)) {
      const file = sample(screen, moment, pct);
      expect(file.elements.filter(e => e.dim === 'panel')).toHaveLength(1);
      expect(isDeepStrictEqual(backing(file), hand.elements)).toBe(true);
      expect(file.elements.slice(hand.elements.length).filter(e => e.role).map(e => e.text_key))
        .toEqual(['run.card.cancel', 'run.card.banish_confirm']);
      seen++;
    }
  }
  expect(seen).toBe(12);
});

it('The confirmation keeps the generated pick rows behind its two modal controls', async () => {
  const pct = 125;
  const core = makeCore('phoneSideways');
  core.setTextSize(pct);
  toHand(core);
  const state = core.state()!;
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected the opening hand');
  const at = hand.cards.findIndex(c => c.item !== null);
  expect(at).toBeGreaterThanOrEqual(0);
  const cards = structuredClone(hand.cards);
  const left = state.charges.banish;
  core.act('run.card.tool_banish');
  expect(core.screen()).toMatchObject({ id: 'level_up', moment: pick });
  const file = (await loadLaid('level_up', pick, family, pct))!;
  const original = structuredClone(file);
  expect(rows(file)).toHaveLength(cards.length);
  core.act('card:' + at);
  core.step();
  const kind = cards[at]!.isNew ? 'banish_new' : 'banish_carried';
  expect(core.screen()).toMatchObject({ id: screen, moment: kind });
  expect(hand.banishAsk).toBe(at);
  const asked = structuredClone(hand);
  const prompt = await joined(core, pct);
  const prior = structuredClone(prompt);
  const page = compose({ ...prompt, elements: structuredClone(prompt.elements) }, core.layout(),
    { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
  expect(page.controls.filter(c => c.enabled).map(c => c.id)).toEqual(['run.card.cancel', 'run.card.banish_confirm']);
  expect(loadedLaid('level_up', pick, family, pct)).toBe(file);
  expect(file).toEqual(original);
  expect(prompt).toEqual(prior);
  expect(hand).toEqual(asked);
  expect(hand.cards).toEqual(cards);
  expect(state.charges.banish).toBe(left);
  expect(rows(prompt), 'Opening the modal must preserve every generated row box').toEqual(rows(file));
  expect(isDeepStrictEqual(structuredClone(backing(prompt)), original.elements)).toBe(true);
  core.act('run.card.cancel');
  core.step();
  expect(hand.banishAsk).toBeNull();
  expect(hand.cards).toEqual(cards);
  expect(state.charges.banish).toBe(left);
});
