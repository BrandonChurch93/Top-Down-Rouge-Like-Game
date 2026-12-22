// Sideways Banish is the whole pick step with the original confirmation above it.
// 037 rule 3; SCREENS-run 1038–1053. Check files and composed controls, not a live deal.
import './fit/limit-files';
import { readFileSync, readdirSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import { laid, layPrompt } from '../../src/ui/lay-prompt.mjs';
import { layoutWindowAs, referenceSize, referenceWindow } from '../../src/ui/window-rule';
import { nameOf as itemName, words } from '../../src/ui/words';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';

type Form = LayoutFile & { proposals: string[] };
const family = 'sideways_phone';
const source = 'src/ui/layouts/banish_confirm';
const originals = 'src/ui/layouts/level_up';
const generated = 'src/ui/laid/level_up';
const pick = 'hand_pick_banish';
const warnings = ['banish_carried', 'banish_new'];
const scales: number[] = JSON.parse(readFileSync('src/data/ui/rules.json', 'utf8')).text_scales;
const nameOf = (moment: string, scale: number) =>
  `${moment}_${family}${scale === scales[0] ? '' : '_t' + Math.round(scale * 100)}.json`;
const cases = warnings.flatMap(warning => ['', '_not_approved'].flatMap(ending =>
  scales.map(scale => ({ warning, scale, name: nameOf(warning + ending, scale) }))));
const names = (dir: string) => readdirSync(dir).filter(n => /_sideways_phone(?:_t\d+)?\.json$/.test(n)).sort();
const hands = names(originals).filter(n => n.endsWith(`_${family}.json`)).map(n => n.slice(0, -`_${family}.json`.length));
const read = (dir: string, name: string): Form => JSON.parse(readFileSync(`${dir}/${name}`, 'utf8'));

const prompts = 'src/ui/laid/banish_confirm';
const candidate = (name: string) => read(prompts, name);

function split(elements: LayoutElement[]) {
  const cuts = elements.flatMap((el, i) => el.dim === 'panel' ? [i] : []);
  if (cuts.length !== 1 || !cuts[0]) throw new Error('expected one panel over a hand');
  const at = cuts[0];
  return { hand: elements.slice(0, at), panel: elements.slice(at) };
}

// Determine the source by all its nested elements at this size, not by the sample
// item's name or the first text size's layout (which has a different card form).
function origin(prefix: LayoutElement[], scale: number, moments: string[]) {
  const matches = moments.filter(m => isDeepStrictEqual(prefix, read(originals, nameOf(m, scale)).elements));
  if (matches.length !== 1 || matches[0] !== pick) throw new Error('not a unique Banish pick hand');
  return matches[0];
}

const header = ({ elements: _elements, proposals: _proposals, ...rest }: Form) => rest;
const all = (els: LayoutElement[]): LayoutElement[] => els.flatMap(e => [e, ...all(e.children ?? [])]);

it('covers the two warnings and their live forms at every sideways size', () => {
  expect(scales).toEqual([1, 1.25, 1.5]);
  expect(names(source)).toEqual(cases.map(c => c.name).sort());
  expect(hands).toHaveLength(8);
  const axis = hands.flatMap(m => scales.map(s => nameOf(m, s))).sort();
  expect(names(originals)).toEqual(axis);
  expect(names(generated)).toEqual(axis);
});

it('the comparison rejects a missing or repeated shade and an unknown or ambiguous backing', () => {
  const { name, scale } = cases[0]!;
  const { hand, panel } = split(read(source, name).elements);
  expect(() => split(hand)).toThrow('one panel');
  expect(() => split([...hand, ...panel, ...panel])).toThrow('one panel');
  expect(() => origin(hand.slice(1), scale, hands)).toThrow('unique Banish');
  expect(() => origin(hand, scale, [...hands, pick])).toThrow('unique Banish');
  expect(() => origin(read(originals, nameOf('hand_standard', scale)).elements, scale, hands)).toThrow('unique Banish');
});

for (const { warning, name, scale } of cases) {
  it(`${name}: preserves the source and the complete confirmation layer`, () => {
    const original = read(source, name);
    const before = split(original.elements);
    expect(origin(before.hand, scale, hands)).toBe(pick);
    expect(original).toMatchObject({ screen_id: 'banish_confirm', shape: family, text_scale: scale });
    const result = candidate(name);
    const { panel } = split(result.elements);
    expect(header(result)).toStrictEqual(header(original));
    expect(result.proposals.slice(0, original.proposals.length)).toStrictEqual(original.proposals);
    expect(panel).toStrictEqual(before.panel);
    expect(panel[0]).toMatchObject({ dim: 'panel', bleed: true });
    const parts = all(panel);
    expect(parts.flatMap(e => e.text_key ? [e.text_key] : [])).toEqual([
      'run.card.banish_title', `run.card.${warning}`, 'run.card.cancel', 'run.card.banish_confirm',
    ]);
    expect(parts.filter(e => e.picture !== undefined)).toHaveLength(1);
    const buttons = parts.filter(e => e.role !== undefined);
    expect(buttons.map(e => [e.text_key, e.role])).toEqual([
      ['run.card.cancel', 'secondary'], ['run.card.banish_confirm', 'primary'],
    ]);
    const [cancel, confirm] = buttons.map(e => e.box!);
    expect(cancel![0]! + cancel![2]!).toBeLessThanOrEqual(confirm![0]!);
    expect(cancel![1]).toBe(confirm![1]);
    // The two phone forms carry no keyboard or controller caps, including the live variant.
    expect(buttons.flatMap(e => e.children ?? [])).toEqual([]);
  });

  it(`${name}: uses the complete generated Banish pick hand at the same scale`, () => {
    const expected = read(generated, nameOf(pick, scale));
    expect(expected).toMatchObject({ screen_id: 'level_up', shape: family, text_scale: scale });
    expect(expected).not.toHaveProperty('lessonLane');
    expect(expected.elements.filter(e => e.dim).map(e => e.dim)).toEqual(['play']);
    expect(expected.elements.find(e => e.name === 'hint')?.text_key).toBe('run.card.pick_banish');
    expect(expected.elements.find(e => e.name === 'tool banish')?.state).toBe('armed');
    const { hand } = split(candidate(name).elements);
    // Exact deep equality, without printing the entire nested hand on every failed comparison.
    expect(isDeepStrictEqual(hand, expected.elements),
      `Banish backing: got ${hand.length} elements before the panel, expected the ${expected.elements.length} generated elements of ${nameOf(pick, scale)}`).toBe(true);
  });
}

it('lays only the complete sideways set, with identical bytes on a second pass', () => {
  const expected = cases.map(c => c.name);
  expect(readdirSync(prompts).sort()).toEqual([...expected].sort());
  const first = laid();
  expect(first.map(([name]) => name)).toEqual(expected);
  expect(laid()).toStrictEqual(first);
  for (const [name, text, hand] of first) {
    expect(hand).toBe(pick);
    expect(readFileSync(`${prompts}/${name}`).equals(Buffer.from(text))).toBe(true);
  }
});

it('refuses other families, unknown moments and unsupported scales', () => {
  for (const shape of ['upright_phone', 'ipad', 'computer']) {
    expect(() => layPrompt(shape, warnings[0], scales[0])).toThrow('unsupported hand family');
  }
  expect(() => layPrompt(family, pick, scales[0])).toThrow('unknown prompt');
  expect(() => layPrompt(family, 'banish_new_not_approved_not_approved', scales[0])).toThrow('unknown prompt');
  expect(() => layPrompt(family, warnings[0], -1)).toThrow('unknown prompt');
});

for (const { name, scale, warning } of cases) {
  it(`${name}: matches an independent reconstruction byte for byte`, () => {
    const original = read(source, name);
    const backing = read(generated, nameOf(pick, scale));
    const expected = {
      ...original,
      proposals: [
        ...original.proposals,
        'LAID BY src/ui/lay-prompt.mjs: confirmation from src/ui/layouts/banish_confirm above the following hand.',
        ...backing.proposals,
      ],
      elements: [...backing.elements, ...split(original.elements).panel],
    };
    const bytes = Buffer.from(JSON.stringify(expected, null, 1) + '\n');
    expect(readFileSync(`${prompts}/${name}`).equals(bytes)).toBe(true);
    const actual = candidate(name);
    expect(all(actual.elements).filter(e => e.dim).map(e => e.dim)).toEqual(['play', 'panel']);
    const { hand, panel } = split(actual.elements);
    expect(panel).toHaveLength(6);
    expect(panel[0]!.box).toEqual(hand[0]!.box);
    const item = panel[3]!.vars!.item;
    const card = hand.filter(e => e.role === 'row' && e.name === `card ${item}`);
    expect(card).toHaveLength(1);
    const face = card[0]!.children!;
    expect(face.some(e => e.name === 'badge New')).toBe(warning === 'banish_new');
    expect(face.find(e => e.name === `${item} art`)!.picture).toBe(panel[2]!.children![0]!.picture);
  });

  it(`${name}: only Cancel and Banish accept presses over the pick step`, () => {
    const ref = referenceSize(family);
    const win = referenceWindow(family, { width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt });
    const window = layoutWindowAs(win, family);
    // No app-level shut callback: the modal layer itself must block the hand.
    const controls = (file: Form) => compose(file, window, {
      overScene: true, words, nameOf: itemName, deviceScale: win.deviceScale,
    }).controls;
    const before = controls(read(generated, nameOf(pick, scale)));
    expect(before.filter(c => c.enabled && c.role === 'row')).toHaveLength(3);
    expect(before.some(c => c.enabled && c.id === 'run.card.tool_banish')).toBe(true);
    const shown = controls(candidate(name));
    expect(shown.slice(0, before.length).map(c => c.id)).toEqual(before.map(c => c.id));
    expect(shown.slice(0, before.length).every(c => !c.enabled)).toBe(true);
    expect(shown.slice(before.length).map(c => [c.id, c.role, c.enabled, c.unseen])).toEqual([
      ['run.card.cancel', 'secondary', true, false],
      ['run.card.banish_confirm', 'primary', true, false],
    ]);
    const [cancel, confirm] = shown.slice(before.length).map(c => c.hit);
    expect(cancel!.x + cancel!.width).toBeLessThanOrEqual(confirm!.x);
    expect(cancel!.y).toBe(confirm!.y);
  });
}
