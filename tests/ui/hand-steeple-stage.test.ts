// The first instruction on the carried phone hand. Exercise the real round
// controls, not the two rows that the unbound sample happens to reserve.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { bindSteeple } from '../../src/ui/binders/g2/hand-steeple';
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
const candidate = (f: Frame): LayoutFile | null => bindSteeple(f);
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

it('moves the open card through real focus and protects the plate from drawn controls and hits', () => {
  for (const seed of [111, 20261202]) {
    const f = opening(seed);
    const { core, lay } = f;
    const { gold_w, offset, dark_w } = styles.focus_ring;
    const outside = (gold_w + offset + dark_w) * lay.pxPerUnit;
    for (const i of [1, 2, 0]) {
      const target = draw(f, candidate(f)!).controls.find(c => c.id === 'card:' + i)!;
      expect(target.enabled).toBe(true);
      core.handFocus(target);
      const current = { ...f, ui: core.ui() };
      expect(current.ui.handOpen).toBe(i);
      const page = verify(current);
      const result = candidate(current)!;
      const { plate, lines } = platesOf(result.elements)[0]!;
      const foot = lay.block.y + (bottom(plate) - designBox(lay.family).y) * lay.pxPerUnit;
      for (const c of page.controls) {
        expect(c.drawn.y - outside).toBeGreaterThan(foot);
        expect(c.hit.y).toBeGreaterThan(foot);
      }
      const count = tools(result).flatMap(t => t.children!.filter(e => e.part?.startsWith('badge.count')));
      expect(count).toHaveLength(4);
      expect(count.filter(c => c.part === 'badge.count.wide')).toHaveLength(1);
      console.log('STEEPLE', JSON.stringify({ seed, i, screen: core.screen(), plate: plate.box,
        width: wordWidth(lines[0]!, result), cards: rows(result).map(c => c.box), tools: tools(result).map(t => t.box),
        targets: page.controls.map(c => [c.id, c.enabled, c.drawn, c.hit]) }));
    }
  }
});

it('keeps the caption during a press and defers to actual help until release or interruption', () => {
  const duration = settingNumber('level_up_long_press_s');
  for (const seed of [111, 20261202]) {
    const f = opening(seed);
    const { core } = f;
    const page = verify(f);
    const before = JSON.stringify(f.state);
    const current = () => ({ ...f, ui: core.ui() });
    for (const button of page.controls) {
      expect(core.handRest(button)).toBe(true);
      core.handRested(duration / 2);
      verify(current());
      core.handCancel();
      expect(core.handLift()).toBe('none');
      expect(core.handRest(button)).toBe(true);
      core.handRested(duration);
      expect(core.ui().handDetail).toBeTruthy();
      expect(candidate(current())).toBeNull();
      expect(core.handLift()).toBe('read');
      verify(current());
      if (button.id.startsWith('run.card.tool_')) {
        core.handFocus(button);
        expect(core.ui().handFocus).toEqual({ tool: button.name });
        expect(candidate(current())).toBeNull();
        core.handFocus(null);
      }
    }
    expect(JSON.stringify(core.state())).toBe(before);
  }
});

it('leaves the tools lesson due and refuses a seen lesson or an inactive or stale hand', () => {
  const f = opening(111);
  const { ui, state } = f;
  const seen = [...ui.lessonsSeen!, FIRST_CARD];
  const second = { ...ui, lessonsSeen: seen };
  expect(firstHandLesson(state, second)?.keys).toEqual([CARD_TOOLS]);
  expect(candidate({ ...f, ui: second })).toBeNull();
  const done = { ...ui, lessonsSeen: [...seen, CARD_TOOLS] };
  expect(firstHandLesson(state, done)).toBeNull();
  expect(candidate({ ...f, ui: done })).toBeNull();
  expect(bindSteeple({ ...f, state: null })).toBeNull();
  const early = structuredClone(state);
  early.run.gateTick = early.run.overlay!.inputFrom - 1;
  expect(candidate({ ...f, state: early })).toBeNull();
  const absent = { ...ui };
  delete absent.lesson;
  expect(candidate({ ...f, ui: absent })).toBeNull();
  expect(candidate({ ...f, ui: { ...ui, controllerLost: true } })).toBeNull();
  expect(candidate({ ...f, ui: { ...ui, handFocus: { card: 1 }, handOpen: 0 } })).toBeNull();
  expect(candidate({ ...f, ui: { ...ui, handMode: 'banish' } })).toBeNull();
  f.core.setRideDevice('keys');
  expect(candidate({ ...f, ui: f.core.ui() })).toBeNull();
});

it('rejects projected strips and unsafe or unmatched forms rather than suppressing anything', () => {
  const f = opening(20261202);
  expect(bindSteeple({ ...f, lesson: null })).toBeNull();
  expect(bindSteeple({ ...f, reference: null })).toBeNull();
  expect(bindSteeple({ ...f, file: null })).toBeNull();
  expect(candidate({ ...f, file: original(f) })).toBeNull();
  expect(candidate({ ...f, lesson: f.reference })).toBeNull();
  expect(candidate({ ...f, lay: { ...f.lay, family: 'sideways_phone' } })).toBeNull();
  const lay = structuredClone(f.lay);
  lay.safe.height /= 2;
  expect(candidate({ ...f, lay })).toBeNull();
  const lesson = structuredClone(f.lesson);
  const { plate, lines } = platesOf(lesson.elements)[0]!;
  lines[0]!.box![2] = 1;
  expect(candidate({ ...f, lesson })).toBeNull();
  for (const name of ['build strip', 'detail strip', 'health', 'gold', 'hint']) {
    const file = structuredClone(f.file);
    file.elements.push({ name, role: 'read', box: [...plate.box!] });
    expect(candidate({ ...f, file })).toBeNull();
  }
  const file = structuredClone(f.file);
  const panel = file.elements.find(e => e.name === 'panel')!;
  panel.children!.push({ name: 'hint', box: [...plate.box!] });
  expect(candidate({ ...f, file })).toBeNull();
});
