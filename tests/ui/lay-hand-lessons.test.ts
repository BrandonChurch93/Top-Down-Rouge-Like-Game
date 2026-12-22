// The G2 sideways hand, not the carried hand or the app's decision to show a lesson.
// 037 rule 15, 038 rules 2–5, 057; the lead's cm9119 and cm9121 (Dec 20 2026).
// A due lesson takes the hint's place, face and translucent shade. A pick prompt wins.
// Check what the script actually lays AND what is checked in, independently of a future binder.
import './fit/limit-files';
import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { layHand } from '../../src/ui/lay-hand.mjs';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';

// Only geometry can change. One card stack shared across the possible sets of words;
// the sparse children map is indexed within the corresponding ordinary card.
type Box = number[];
type Variant = { shade: Box; lines: { text_key: string; box: Box }[] };
type Lane = { y: number; h: number; children: Record<string, Box>[]; variants: Variant[] };
type Hand = LayoutFile & { lessonLane?: Lane };
const family = 'sideways_phone';
const carried = 'src/ui/layouts/level_up';
const laid = 'src/ui/laid/level_up';
const teach = 'src/ui/layouts/teach_captions';
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'));
const inputs = read('src/ui/lay-hand.inputs.json');
const plan = inputs.families[family];
const rules = read('src/data/ui/rules.json');
const shape = rules.shapes[family];
const strings: Record<string, string> = read('src/data/text.json').strings;
const face = read('src/ui/face-ink.json').weights['700'];
const widths = read('src/ui/face-widths.json').faces.display['700'].plain;
const first = 'run.teach.first_card';
const tools = 'run.teach.first_card_tools';
const moments = readdirSync(carried).filter(n => n.endsWith('_' + family + '.json')).sort();
const scales: number[] = rules.text_scales;
const suffix = (s: number) => s === 1 ? '.json' : '_t' + Math.round(100 * s) + '.json';
const keys = (els: LayoutElement[]): string[] => els.flatMap(e =>
  [...(e.text_key?.startsWith('run.teach.') ? [e.text_key] : []), ...keys(e.children ?? [])]);
const foot = (b: Box) => b[1] + b[3];
const right = (b: Box) => b[0] + b[2];
const overlaps = (a: Box, b: Box) => a[0] < right(b) && b[0] < right(a) && a[1] < foot(b) && b[1] < foot(a);
const rows = (size: number) => (Math.round(face.caps * size * shape.px_per_pt) + 1) / shape.px_per_pt;
const grain = 0.1;
const epsilon = 1e-7;
// cm9121: the last scale alone can spend decorative space. Keep real air on both
// sides of the type, including the extra raster row and the painter's baseline rounding.
const generous = 15.5, tight = 9, topPad = 2, bottomPad = 2.5, rounding = 0.5;
const insets = [0, 18, 19, ...Array.from({ length: 11 }, (_, i) => 20 + i / 10)];

it('covers every carried moment and Text size, including both pick steps', () => {
  expect(moments).toHaveLength(8);
  expect(scales).toEqual([1, 1.25, 1.5]);
  expect(readdirSync(laid).sort()).toEqual(moments.flatMap(n => scales.map(s => n.replace('.json', suffix(s)))).sort());
  expect(moments.filter(n => n.startsWith('hand_pick_'))).toEqual(['hand_pick_banish_sideways_phone.json', 'hand_pick_hold_sideways_phone.json']);
});

function checkCards(cards: LayoutElement[], lane: Lane, scale: number, rowFoot: number) {
  expect(lane.children).toHaveLength(cards.length);
  const sides = new Set<number>();
  const tags: number[] = [];
  for (const [i, card] of cards.entries()) {
    const before = card.children!;
    const changes = lane.children[i];
    expect(card.box![2]).toBe(plan.card_pt[0]);
    expect(lane.h).toBeGreaterThanOrEqual(inputs.floors.finger_pt);
    for (const j of Object.keys(changes)) expect(before[Number(j)]).toBeDefined();
    const kids = before.map((child, j) => {
      const b = changes[j] ?? child.box!;
      expect(b).toHaveLength(4);
      expect(b.every(Number.isFinite)).toBe(true);
      if (!/ (art|well)$/.test(child.name)) expect(b.slice(2)).toEqual(child.box!.slice(2));
      if (child.name.startsWith('badge ')) {
        expect(b).toEqual(child.box);
        tags.push(lane.y + b[1]);
      }
      return { name: child.name, b };
    });
    const well = kids.find(k => k.name.endsWith(' well'))!.b;
    const art = kids.find(k => k.name.endsWith(' art'))!.b;
    sides.add(well[2]);
    expect(well[2]).toBe(well[3]);
    expect(well[2]).toBeGreaterThanOrEqual(inputs.well.min_pt);
    expect(well[2]).toBeLessThanOrEqual(plan.icon_pt);
    expect(Math.abs(well[0] + well[2] / 2 - card.box![2] / 2)).toBeLessThanOrEqual(grain);
    expect(art[0] > well[0] && art[1] > well[1] && right(art) < right(well) && foot(art) < foot(well)).toBe(true);
    for (const { b } of kids.filter(k => k.name.includes(' evo '))) {
      expect(b[0] >= right(well) && right(b) <= card.box![2] && b[1] >= well[1] && foot(b) <= foot(well)).toBe(true);
    }
    const stack = kids.filter(k => / (kind word|well|name|rank|line)$/.test(k.name));
    expect(stack.length).toBeGreaterThanOrEqual(4);
    let last = inputs.picks.tag_rise_pt * scale;
    for (const { b } of stack) {
      expect(b[1] - last + grain + epsilon).toBeGreaterThanOrEqual(inputs.picks.step_min_pt);
      expect(b[0] >= 0 && right(b) <= card.box![2]).toBe(true);
      last = foot(b);
    }
    // Keep at least the existing script's protected foot (frame band + deepest ink),
    // allowing a grain because both the body and line boxes were rounded separately.
    const oldLine = before.find(k => k.name.endsWith(' line'))!.box!;
    expect(lane.h - last + grain + epsilon).toBeGreaterThanOrEqual(card.box![3] - foot(oldLine));
  }
  expect(sides.size).toBe(1);
  // Even Heal/Gold without badges keep the row reserved for tags.
  const tag = tags.length ? Math.min(...tags) : lane.y + Math.round(-inputs.picks.tag_rise_pt * scale / grain) * grain;
  const guard = rowFoot + inputs.rule.rows_clear_pt;
  expect(tag + epsilon).toBeGreaterThanOrEqual(guard);
  if (Math.min(...sides) < plan.icon_pt) expect(tag).toBeLessThanOrEqual(guard + inputs.rule.within_pt + epsilon);
  return tag;
}

function checkLine(v: Variant, scale: number, size: number) {
  const shade = v.shade;
  const pixels = size * scale;
  const pad = inputs.picks.shade_pad_pt[0] * scale;
  let end = shade[0];
  for (const { text_key, box } of v.lines) {
    const word = strings[text_key];
    expect(word.length).toBeGreaterThan(0);
    const advance = [...word].reduce((sum, ch, i) =>
      sum + widths.adv[ch] + (i ? widths.pair[word.slice(i - 1, i + 1)] ?? 0 : 0), 0);
    const tail = Math.max(...[...word].map(ch => face.tails[ch] ?? face.hangs[ch] ?? 0));
    expect(box[0] + epsilon).toBeGreaterThanOrEqual(end);
    end = right(box);
    expect(end).toBeLessThanOrEqual(right(shade) + epsilon);
    expect(box[2] + epsilon).toBeGreaterThanOrEqual(advance * pixels + 2 * pad);
    expect(box[1]).toBe(v.lines[0].box[1]);
    expect(box[3]).toBe(Math.round(pixels * 10) / 10);
    expect(box[1] - shade[1] + epsilon).toBeGreaterThanOrEqual(topPad);
    expect(foot(shade) - foot(box) + epsilon).toBeGreaterThanOrEqual(bottomPad);
    const mid = box[1] + box[3] / 2;
    expect(mid - rows(pixels) / 2 - rounding).toBeGreaterThan(shade[1]);
    expect(mid + rows(pixels) / 2 + rounding + tail * pixels).toBeLessThan(foot(shade));
  }
}

for (const scale of scales) {
  const captions = (when: string) => keys(read(teach + '/teach_' + when + '_hand_' + family + suffix(scale)).elements);
  const one = captions('first'), two = captions('second');
  const due = [one, two].filter(group => group.length);
  it('uses the actual teaching keys in hand order at ' + scale, () => {
    expect(one).toEqual(scale === 1.25 ? [first, tools] : [first]);
    expect(two).toEqual(scale === 1.25 ? [] : [tools]);
  });
  for (const source of moments) {
    const moment = source.slice(0, -('_' + family + '.json').length);
    const name = source.replace('.json', suffix(scale));
    const file: Hand = read(laid + '/' + name);
    const ordinary = file.elements;
    const find = (n: string) => ordinary.find(e => e.name === n)!;
    const hint = find('hint'), shade = find('hint shade');
    const prompt = moment.startsWith('hand_pick_');
    it('reproduces ' + name + ' and retains the ordinary hint or pick prompt', () => {
      expect(layHand(family, moment, scale).file).toEqual(file);
      expect(hint.text_key).toBe(prompt ? 'run.card.' + moment.slice('hand_'.length) : 'run.card.hint_read_all');
      expect(hint).toMatchObject({ style: 'small_bold', scales: true, line_height: 1, pin: 'centre' });
      expect(hint.size).toBe(plan.hint_pt[1] - plan.hint_pt[0]);
      expect(shade.fill).toBe(inputs.picks.shade_fill);
      expect(keys(ordinary)).toEqual([]);
      if (prompt) expect(file).not.toHaveProperty('lessonLane');
    });
    if (!prompt) for (const group of due) {
      it(name + ' lays ' + group.join(' + ') + ' in place of the hint', () => {
        const lane = file.lessonLane;
        const have = lane?.variants.map(v => v.lines.map(l => l.text_key)) ?? [];
        // Report every absent group separately, with the actual width needed versus
        // the ordinary hint. A narrower replacement also needs its own shade.
        const size = hint.size! * scale;
        const need = group.reduce((total, k) => total + [...strings[k]].reduce((sum, c, i) =>
          sum + widths.adv[c] + (i ? widths.pair[strings[k].slice(i - 1, i + 1)] ?? 0 : 0), 0) * size
          + 2 * inputs.picks.shade_pad_pt[0] * scale, 0);
        expect(have, 'lessonLane: need ' + need.toFixed(2) + ' pt; ordinary shade ' + shade.box![2] + ' pt').toEqual(due);
        const variant = lane!.variants[due.indexOf(group)];
        expect(variant.lines.map(l => l.text_key)).toEqual(group);
        expect(Object.keys(lane!).sort()).toEqual(['children', 'h', 'variants', 'y']);
        expect(Object.keys(variant).sort()).toEqual(['lines', 'shade']);
        for (const line of variant.lines) expect(Object.keys(line).sort()).toEqual(['box', 'text_key']);
        const cards = ordinary.filter(e => e.name.startsWith('card '));
        const build = ordinary.filter(e => /^(weapon|relic) slot /.test(e.name));
        const rowFoot = Math.max(...build.map(e => foot(e.box!)));
        const tag = checkCards(cards, lane!, scale, rowFoot);
        const b = variant.shade;
        checkLine(variant, scale, hint.size!);
        expect(tag - foot(b) + epsilon).toBeGreaterThanOrEqual(scale === Math.max(...scales) ? tight : generous);
        expect(b[0]).toBeGreaterThanOrEqual(shape.design_box[0]);
        expect(right(b)).toBeLessThanOrEqual(shape.design_box[2]);
        for (const e of build) if (e.box![1] < foot(b) && foot(e.box!) > b[1]) {
          expect(b[0] - right(e.box!)).toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt);
        }
        for (const e of ordinary.filter(e => e.pin?.startsWith('top'))) expect(overlaps(b, e.box!), e.name).toBe(false);
        const count = Math.min(...ordinary.filter(e => /^tool .* (count|xp)$/.test(e.name)).map(e => e.box![1]));
        const mid = variant.lines[0].box[1] + variant.lines[0].box[3] / 2;
        // Static budget only: debit the one-margin change from both ends. This does
        // not claim that an app binder has already moved the header or the tools.
        const margin = (inset: number) => Math.max(plan.margin_pt, inset + inputs.rule.inset_plus_pt, plan.window_pt[1] - shape.design_box[3]);
        for (const inset of insets) {
          const more = margin(inset) - margin(rules.window_rule.reference_insets[family][1]);
          const pill = foot(find('head pill').box!) + more;
          const below = count - more - lane!.y - lane!.h;
          const above = mid - size * face.caps / 2 - pill;
          expect(b[1]).toBeGreaterThan(pill);
          expect(Math.min(above, below)).toBeGreaterThan(0);
          expect(Math.abs(above - below)).toBeLessThanOrEqual(inputs.rule.within_pt);
          expect(Math.abs(mid - rows(size) / 2 - pill - below) + rounding).toBeLessThanOrEqual(inputs.rule.within_pt);
        }
      });
    }
  }
}
