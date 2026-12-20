// 037:4,8; 038:2–4. The upright trial width, NOT a claim that the carried
// stacked rows have this width. Only the tag is composed in isolation.
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { layoutFile, makeCore, toHand } from '../app/helpers';
import type { HandCard, State } from '../../src/sim/contract/types';
import { bindGeneratedFace } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { handCards } from '../../src/ui/binders/hand-parts';
import { MUTATION_TAG } from '../../src/ui/binders/level_up';
import { iconWidth } from '../../src/ui/beside';
import { compose } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths, wordWidth } from '../../src/ui/own-words';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { wordInk } from '../../src/ui/strip-words';
import { sizeAt } from '../../src/ui/text-size';
import { nameOf, words } from '../../src/ui/words';

beforeAll(async () => { await widths(); });

const upright = 113; // 038 line 36, unchanged at 150%.
const generated = (moment: string, scale: number): LayoutFile => JSON.parse(readFileSync(
  'src/ui/laid/level_up/' + moment + '_sideways_phone' + (scale === 1 ? '' : '_t' + scale * 100) + '.json', 'utf8'));

function open(scale: number) {
  const core = makeCore('phoneUpright');
  core.setTextSize(scale * 100);
  toHand(core);
  const state = core.state()!, ui = core.ui();
  const source = generated(HAND_STANDARD.moment, scale);
  const file = layoutFile(HAND_STANDARD.id, HAND_STANDARD.moment, core.layout().family, scale);
  const fresh = structuredClone(source.elements);
  bindGeneratedLesson(fresh, source, state, ui);
  const faces = bindGeneratedFace(fresh, source, state, ui);
  return { core, state, ui, source, file, faces };
}

interface Ask {
  source: LayoutFile; file: LayoutFile; state: State; ui: RunUiFacts; card: HandCard;
  width: number; height: number;
}

// The plate the generator actually supplies for the dealt tag.
function trial(a: Ask): LayoutElement[] | null {
  return handCards(a.source.elements).flatMap(row => row.children ?? []).filter(e => e.text_key === MUTATION_TAG);
}

it('Mutation keeps its scaled horseshoe and full words inside the upright choice', () => {
  const { state, ui, source, file, core, faces } = open(1.5);
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No open choice');
  const i = faces.findIndex(f => f.facts.mount && f.facts.badges.includes(MUTATION_TAG));
  const dealt = faces[i]!.tags.find(t => t.text_key === MUTATION_TAG)!;
  const sample = handCards(source.elements).flatMap(row => row.children ?? []).find(t => t.text_key === MUTATION_TAG)!;
  expect(dealt.icon).toBe(sample.icon);
  expect(dealt.icon_h).toBe(sample.icon_h);
  const a = { state, ui, source, file, card: hand.cards[i]!, width: upright, height: handCards(source.elements)[i]!.box![3]! };
  const before = JSON.stringify(a);
  const tag = trial(a)!.find(t => t.text_key === MUTATION_TAG)!;
  expect(JSON.stringify(a)).toBe(before);
  expect(tag.box![2], 'whole Mutation plate in the upright lane').toBeLessThanOrEqual(a.width);
  const [x, , w, h] = tag.box!;
  expect(x).toBeGreaterThanOrEqual(0);
  expect(x + w).toBeLessThanOrEqual(a.width);
  expect(h).toBeGreaterThanOrEqual(sample.box![3]!);
  expect(tag).toMatchObject({ part: sample.part, style: dealt.style, icon: dealt.icon, icon_h: dealt.icon_h, gap: dealt.gap });
  expect(saidBy(tag)).toBe(words(MUTATION_TAG));
  expect(sizeAt(tag, file)).toBe(sizeAt(dealt, source));
  const page = compose({ ...file, elements: [tag] }, core.layout(),
    { words, nameOf, overScene: true, deviceScale: core.window().deviceScale });
  const text = page.items.find(p => p.kind === 'text' && p.text === saidBy(dealt));
  if (text?.kind !== 'text' || !text.icon) throw new Error('Missing composed tag or ornament');
  expect(text.icon.piece.part).toBe(dealt.icon);
  expect(text.icon.h).toBeCloseTo(dealt.icon_h! * text.unit!);
  expect(text.sizePx).toBeCloseTo(sizeAt(dealt, source) * text.unit!);
  expect(text.clip).toBeUndefined();
  expect(text.fit ?? 1).toBe(1);
  expect(text.alpha).toBeGreaterThan(0);
  const ink = wordInk(text.text, text.sizePx, text.weight)!;
  const group = wordWidth(tag, file)! * text.unit! + text.icon.gap + iconWidth(COMMITTED, text.icon.piece, text.icon.h);
  const spare = (text.rect.width - group) / 2, shift = text.across ?? 0;
  const pad = inputs.picks.tag_pad_pt * file.text_scale * text.unit!;
  expect(spare + shift).toBeGreaterThanOrEqual(pad);
  expect(spare - shift + ink.right).toBeGreaterThanOrEqual(pad);
});
