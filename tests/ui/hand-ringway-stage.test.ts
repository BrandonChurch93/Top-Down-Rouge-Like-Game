// Static reservation only. Card children are generated geometry samples, NOT
// the earned offers; no content proof, submission, lesson credit or flight.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { makeCore, toHand } from '../app/helpers';
import { ringAt } from '../../src/app/focus-ring';
import { capCode, ownKeys } from '../../src/app/inputs/keyboard';
import rules from '../../src/data/ui/rules.json';
import styles from '../../src/data/ui/styles.json';
import { bindGeneratedHud } from '../../src/ui/binders/g2/hand-hud';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { spaceHandTools } from '../../src/ui/binders/g2/hand-spacing';
import { bindGeneratedTitle } from '../../src/ui/binders/g2/hand-title';
import { FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { compose } from '../../src/ui/compose';
import ink from '../../src/ui/face-ink.json';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { pinnedRect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

await widths();
const family = 'sideways_phone';
const shape = rules.shapes[family];
const { rule } = inputs;

function opening(extra: number) {
  const core = makeCore('phoneSideways');
  const win = core.window();
  core.setWindow({ ...win, height: win.height + extra * win.deviceScale });
  core.setRideDevice('keys');
  toHand(core);
  const file: LayoutFile = JSON.parse(readFileSync(
    'src/ui/laid/level_up/' + core.screen().moment + '_sideways_phone.json', 'utf8'));
  const { lesson, ...rest } = core.ui();
  const ui = { ...rest, lesson: { device: lesson!.device, paletteDefault: lesson!.paletteDefault } };
  const facts = { file, ui, state: core.state()!, layout: core.layout(), bindings: core.bindings() };
  return { core, facts };
}

it('the first keyboard lesson keeps every hard cap and its outer focus inside the safe box', () => {
  const { core, facts } = opening(36);
  const { file, ui, state, layout, bindings } = facts;
  const before = structuredClone(facts);
  const input = { lastDevice: 'keys', bindings, ownKeys, capCode } as const;
  const fresh = structuredClone(file.elements);
  expect(bindGeneratedLesson(fresh, file, state, ui).map(e => e.text_key)).toEqual([FIRST_CARD]);
  bindGeneratedHud(fresh, file, state, ui);
  const spaced = spaceHandTools(fresh, file, state, ui, input, layout);
  if (spaced.status !== 'bound') throw new Error(spaced.reason);
  const elements = spaced.elements;
  const title = bindGeneratedTitle(elements, file, state, ui);
  if (!title.ok) throw new Error(title.reason);
  const page = compose({ ...file, elements: title.elements }, layout,
    { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
  expect(facts).toEqual(before);
  const { safe, pxPerUnit: k } = layout;
  expect(layout.family).toBe(family);
  expect(page.items.filter(i => i.kind !== 'text' && i.piece?.part.startsWith('key.'))).toHaveLength(4);
  const tools = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  expect(tools.map(c => c.id)).toEqual(inputs.tools.order.map(n => 'run.card.tool_' + n));
  const rect = (name: string) => {
    const e = title.elements.find(el => el.name === name)!;
    const [x, y, width, height] = e.box!;
    return pinnedRect(layout, { x, y, width, height }, e.pin! as Parameters<typeof pinnedRect>[2]);
  };
  const top = (name: string) => {
    const b = rect(name);
    const caps = ink.weights['700'].caps * b.height;
    return (b.y + (b.height - Math.round(caps) - 1) / 2) / k;
  };
  const cards = elements.filter(e => e.role === 'row');
  const pill = rect('head pill'), shade = rect('hint shade');
  const upper = top(FIRST_CARD) - (pill.y + pill.height) / k;
  for (const { drawn, hit } of tools) {
    const ring = ringAt(drawn, k);
    const reach = drawn.y - ring.rect.y + ring.width * 1.5 + styles.focus_ring.dark_w * k;
    const foot = drawn.y + drawn.height;
    expect((foot + reach) / k, 'outer stroke below the cap').toBeLessThanOrEqual((safe.y + safe.height) / k);
    expect(hit).toEqual(drawn);
    expect(hit.height / k).toBeGreaterThanOrEqual(shape.touch_min[1]);
    expect(hit.width / k).toBeGreaterThanOrEqual(shape.touch_min[0]);
    expect(Math.abs(top('head word') - (layout.heightPx - foot) / k) + 0.5).toBeLessThanOrEqual(rule.within_pt);
    for (const card of cards) {
      const b = rect(card.name);
      const lower = (drawn.y - b.y - b.height) / k;
      expect(lower - reach / k).toBeGreaterThanOrEqual(shape.gap_min);
      expect(Math.abs(upper - lower) + 0.5).toBeLessThanOrEqual(rule.within_pt);
    }
  }
  expect(page.items.some(i => i.kind === 'text' && i.alpha > 0 && i.text === words(FIRST_CARD))).toBe(true);
  expect((shade.y - pill.y - pill.height) / k).toBeGreaterThanOrEqual(inputs.lesson.pill_clear_pt);
  const rows = elements.filter(e => /^(weapon|relic) slot /.test(e.name)).map(e => rect(e.name));
  const rowFoot = Math.max(...rows.map(b => b.y + b.height));
  expect(cards).toHaveLength(3);
  for (const card of cards) {
    const b = rect(card.name);
    const tag = b.y - k * inputs.picks.tag_rise_pt;
    expect((tag - rowFoot) / k).toBeGreaterThanOrEqual(rule.rows_clear_pt);
    expect((tag - shade.y - shade.height) / k).toBeGreaterThanOrEqual(inputs.lesson.clear_pt);
    expect(card.children).toEqual(fresh.find(e => e.name === card.name)!.children);
  }
});
