// The first instruction on the carried phone hand. Exercise the real round
// controls, not the two rows that the unbound sample happens to reserve.
import { beforeAll, expect, it } from 'vitest';
import { layoutFile, makeCore, toHand } from '../app/helpers';
import styles from '../../src/data/ui/styles.json';
import { bound } from '../../src/ui/bound';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { compose } from '../../src/ui/compose';
import type { LayoutElement as E, LayoutFile } from '../../src/ui/layouts';
import { needOf, widths, wordWidth } from '../../src/ui/own-words';
import { capsOf } from '../../src/ui/strip-words';
import { sizeAt } from '../../src/ui/text-size';
import { designBox, referenceSize } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

beforeAll(async () => { await widths(); });

function opening(seed: number) {
  const core = makeCore('phoneUpright', seed);
  core.setTextSize(150);
  toHand(core);
  const { id, moment } = core.screen();
  const state = core.state()!;
  const ui = core.ui();
  const lay = core.layout();
  const file = layoutFile(id, moment!, lay.family, 1.5);
  const lesson = layoutFile('teach_captions', HAND_MOMENTS.first, lay.family, file.text_scale);
  const reference = layoutFile('teach_captions', HAND_MOMENTS.first, lay.family);
  return { core, state, ui, lay, file, lesson, reference };
}
type Frame = ReturnType<typeof opening>;
const original = (f: Frame) => bound(f.file.screen_id, f.file, f.state, f.ui, true);
const candidate = (f: Frame): LayoutFile | null => original(f);
const shown = (e: E) => !e.hidden && (e.opacity ?? 1) > 0;
const rows = (file: LayoutFile) => file.elements.filter(e => shown(e) && e.role === 'row');
const tools = (file: LayoutFile) => file.elements.filter(e => shown(e) && e.kind === 'tool');
const bottom = (e: E) => e.box![1]! + e.box![3]!;
const draw = (f: Frame, file: LayoutFile) => compose(file, f.lay, {
  overScene: true, deviceScale: f.core.window().deviceScale, words, nameOf,
});
function verify(f: Frame) {
  const { file, state, ui, lesson, reference, lay } = f;
  const inputs = [state, ui, file, lesson, reference, lay];
  const before = JSON.stringify(inputs);
  const host = original(f);
  expect(firstHandLesson(state, ui)?.keys).toContain(FIRST_CARD);
  const result = candidate(f);
  expect(JSON.stringify(inputs)).toBe(before);
  expect(result).not.toBeNull();
  const page = draw(f, result!);
  const captions = page.items.filter(item => item.kind === 'text' && item.alpha > 0
    && item.color.alpha > 0 && item.text === words(FIRST_CARD));
  expect(captions).toHaveLength(1);
  const sentence = captions[0]!;
  if (sentence.kind !== 'text') throw new Error('The instruction must be readable');
  expect(sentence.fit ?? 1).toBeGreaterThanOrEqual(1);
  expect((sentence.told ?? [sentence.text]).join('')).toBe(words(FIRST_CARD));
  expect(page.items.some(i => i.kind === 'text' && i.text === words(CARD_TOOLS))).toBe(false);
  const units = platesOf(result!.elements);
  expect(units).toHaveLength(1);
  const { plate, lines } = units[0]!;
  const source = platesOf(lesson.elements)[0]!.plate;
  expect({ ...plate, box: source.box }).toEqual(source);
  expect(plate.box!.slice(2)).toEqual(source.box!.slice(2));
  expect(plate.box![0]).toBe(source.box![0]);
  expect(lines.map(line => line.text_key)).toEqual([FIRST_CARD]);
  const word = lines[0]!;
  expect(needOf(word, file)?.lines).toBe(1);
  expect(needOf(word, file)!.height).toBeLessThanOrEqual(word.box![3]!);
  expect(wordWidth(word, file)!).toBeLessThanOrEqual(word.box![2]!);
  const controls = tools(result!);
  expect(controls).toHaveLength(4);
  expect(controls).toEqual(tools(host));
  const cards = rows(result!);
  expect(cards).toHaveLength(3);
  const by = cards[0]!.box![1]! - rows(host)[0]!.box![1]!;
  const room = handRoom(reference)!;
  expect(room).toBe(6);
  for (const [index, card] of cards.entries()) {
    const was = rows(host)[index]!;
    expect(card).toEqual({ ...was, box: was.box!.map((n, i) => i === 1 ? n + by : n) });
    const tags = card.children!.filter(el => shown(el) && el.name.startsWith('badge '));
    expect(tags.length).toBeGreaterThan(0);
    for (const tag of tags) expect(card.box![1]! + tag.box![1]! - bottom(plate)).toBeGreaterThanOrEqual(room);
  }
  const header = host.elements.find(el => el.name === 'panel')!;
  const ceiling = header.box![1]! + Math.max(...header.children!.filter(e => shown(e) && e.box).map(bottom));
  const cap = capsOf(sizeAt(word, file), styles.styles.small_bold.weight)!;
  const ink = plate.box![1]! + word.box![1]! + (word.box![3]! - cap) / 2;
  const top = Math.min(...controls.map(e => e.box![1]!));
  const gap = top - bottom(cards[2]!);
  expect(Math.abs(ink - ceiling - gap)).toBeLessThanOrEqual(1);
  const ring = styles.focus_ring.gold_w * 1.5 + styles.focus_ring.dark_w;
  expect(plate.box![1]! - ceiling).toBeGreaterThanOrEqual(2);
  expect(gap).toBeGreaterThanOrEqual(ring + 2);
  expect(referenceSize(file.shape).height - Math.max(...controls.map(bottom))).toBe(designBox(file.shape).y);
  const targets = page.controls.map(c => [c.id, c.enabled, c.hit.width, c.hit.height]);
  expect(targets).toEqual(draw(f, host).controls.map(c => [c.id, c.enabled, c.hit.width, c.hit.height]));
  expect(JSON.stringify(inputs)).toBe(before);
  return page;
}

it('shows the first instruction in full above the opening upright choices on seed one hundred eleven', () => {
  verify(opening(111));
});

it('keeps the first caption clear of the upright cards and real count row on the showcase seed', () => {
  verify(opening(20261202));
});
