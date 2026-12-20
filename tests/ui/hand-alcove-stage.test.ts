// 037:4–5. The right words alone don't keep a caption off the lesson or a card.
import { beforeAll, expect, it } from 'vitest';
import { composed, handLimit, layoutFile, makeCore, stepTo } from '../app/helpers';
import { legalPicks } from '../../src/sim/cards/hand';
import { toolTold, type ToolTold } from '../../src/sim/cards/told';
import { bound } from '../../src/ui/bound';
import { REASON } from '../../src/ui/binders/hand-detail';
import { CARD_TOOLS, FIRST_CARD, platesOf } from '../../src/ui/binders/teach_captions';
import { compose, type Item } from '../../src/ui/compose';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { blockRect, unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

type Core = ReturnType<typeof makeCore>;
type Tool = keyof ToolTold;
const tools: Tool[] = ['reroll', 'hold', 'banish', 'skip'];
const detail = (e: LayoutElement) => e.name.startsWith('detail tool ') && e.part === 'tooltip';
const right = (r: Rect) => r.x + r.width;
const bottom = (r: Rect) => r.y + r.height;
const meets = (a: Rect, b: Rect) =>
  a.x < right(b) && b.x < right(a) && a.y < bottom(b) && b.y < bottom(a);
const inside = (a: Rect, b: Rect) =>
  a.x >= b.x && a.y >= b.y && right(a) <= right(b) && bottom(a) <= bottom(b);
const isText = (i: Item): i is Extract<Item, { kind: 'text' }> =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;

function settle(c: Core) {
  const s = c.state()!;
  for (let n = 0; n < handLimit() && s.run.overlay && s.run.gateTick < s.run.overlay.inputFrom; ++n) c.step();
}
function open(supplies = false) {
  const c = makeCore('wide');
  expect(c.act('menu.title.ride')).toBe('screen');
  if (supplies) {
    // Separate no-target host, as in dim-tool-says-why-in-helpers-place.
    c.step();
    const s = c.state()!;
    s.build.banished.push(...legalPicks(s));
  }
  stepTo(c, 'level_up');
  settle(c);
  expect(c.layout().family).toBe('computer');
  expect(c.store.textSizePct()).toBe(100);
  return c;
}
function frame(c: Core) {
  const { id, moment } = c.screen();
  const layout = c.layout();
  const sibling = (name: string) => layoutFile(id, name, layout.family);
  const source = sibling(moment!);
  const ui = c.ui();
  const state = c.state()!;
  const file = bound(id, source, state, ui, true, sibling, c.view());
  const options = { words, nameOf, deviceScale: c.window().deviceScale, overScene: true, shut: c.shut };
  return { source, file, ui, state, layout, options };
}
type Frame = ReturnType<typeof frame>;
function place(input: Frame): LayoutFile {
  return input.file;
}

function check(c: Core, tool: Tool, by: string, failures: string[]) {
  const input = frame(c);
  const { file, state, ui, layout, options } = input;
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected a real dealt hand');
  const reason = toolTold(state, hand)[tool];
  const why = REASON[reason](tool);
  const owed = ['run.card.help_' + tool, ...(why ? [why] : [])].map(k => words(k));
  const original = compose(file, layout, options);
  const snapshot = () => JSON.stringify([input.source, file, ui, layout, state.charges, state.xp, hand, state.build]);
  const before = snapshot();
  const result = place(input);
  expect(snapshot()).toBe(before);
  const page = compose(result, layout, options);
  expect(page.controls).toEqual(original.controls);
  expect(result.elements.filter(e => !detail(e))).toEqual(file.elements.filter(e => !detail(e)));
  const help = result.elements.filter(detail);
  expect(help).toHaveLength(1);
  expect(help[0]!.name).toBe('detail tool ' + tool);
  const labels = page.items.filter(isText).filter(t => owed.includes(t.text));
  expect(labels.map(t => t.text)).toEqual(owed);
  const plates = platesOf(file.elements);
  const lessonKeys = plates.flatMap(p => p.lines.filter(l => !l.hidden).map(l => l.text_key));
  if (reason === 'ready' && tool === 'reroll') expect(lessonKeys).toEqual([FIRST_CARD, CARD_TOOLS]);
  for (const k of lessonKeys) {
    const lines = (items: Item[]) => items.filter(isText).filter(t => t.text === words(k!));
    expect(lines(page.items)).toEqual(lines(original.items));
    expect(lines(page.items)).toHaveLength(1);
  }
  const at = (e: LayoutElement) => {
    const [x, y, width, height] = e.box!;
    return blockRect(layout, { x: x!, y: y!, width: width!, height: height! });
  };
  const box = at(help[0]!);
  const row = page.controls.filter(t => tools.some(name => t.id === 'run.card.tool_' + name));
  expect(row).toHaveLength(tools.length);
  const gap = inputs.rule.rows_clear_pt * unitsPerPt(layout.family) * layout.pxPerUnit;
  const left = Math.min(...row.map(t => Math.min(t.hit.x, t.drawn.x)));
  const edge = Math.max(...row.map(t => Math.max(right(t.hit), right(t.drawn))));
  const hits = page.controls.filter(t => [t.hit, t.drawn, ...t.over.map(i => i.rect)].some(b => meets(b, box)));
  const bottomLesson = Math.max(...plates.map(p => bottom(at(p.plate))));
  const beside = (right(box) + gap <= left || edge + gap <= box.x)
    && row.some(t => box.y < bottom(t.drawn) && bottom(box) > t.drawn.y);
  const legible = labels.every(t => {
    const measure = lineMeasure('small', t.weight, t.tracking)!;
    const rows = t.told ?? [t.text];
    const plain = (s: string) => s.replace(/[\s\u2060]/g, '');
    return !t.clip && (t.fit ?? 1) >= 1 && inside(t.rect, box) && rows.length <= t.lines
      && plain(rows.join(' ')) === plain(t.text) && rows.every(r => measure(r, t.sizePx) <= t.rect.width)
      && t.sizePx * rows.length <= t.rect.height;
  });
  if (!legible || hits.length || !beside || !inside(box, layout.safe) || box.y < bottomLesson + gap) {
    failures.push([tool, reason, by, JSON.stringify(box), 'lesson bottom', bottomLesson,
      'covered', ...hits.map(h => h.name), 'legible', legible].join(' '));
  }
}

beforeAll(async () => { await widths(); });

it('Wide tool help leaves both lessons and every choice clear', () => {
  const failures: string[] = [];
  function inspect(c: Core, names: Tool[]) {
    const controls = composed(c).controls;
    const s = c.state()!;
    const read = () => structuredClone([s.run.overlay, s.charges, s.xp, s.build, c.ui().lessonsSeen]);
    const before = read();
    for (const name of names) {
      const button = controls.find(t => t.id === 'run.card.tool_' + name)!;
      c.handFocus(button);
      check(c, name, 'focus', failures);
      c.handFocus(null);
      expect(c.handRest(button)).toBe(true);
      for (let n = 0; n < handLimit() && !c.ui().handDetail; ++n) c.step();
      check(c, name, 'rest', failures);
      expect(c.handLift()).toBe('read');
      expect(frame(c).file.elements.some(detail)).toBe(false);
    }
    expect(read()).toEqual(before);
  }
  const c = open();
  inspect(c, tools);
  for (const id of ['run.card.tool_reroll', 'run.card.tool_hold', 'card:1',
    'run.card.tool_banish', 'card:0', 'run.card.banish_confirm']) {
    expect(c.act(id)).not.toBe('none');
    c.step();
    settle(c);
  }
  expect(c.state()!.charges).toMatchObject({ reroll: 0, hold: 0, banish: 0 });
  inspect(c, tools);
  // Skip has no charge counter. Supplies give its genuine unavailable reason.
  inspect(open(true), ['skip']);
  expect(failures, 'tool detail overlaps a protected surface or misses its free side bay').toEqual([]);
});
