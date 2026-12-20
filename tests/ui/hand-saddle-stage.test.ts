// A generated hand, never the carried sideways rail. The gesture and cost
// belong to this core. The generated offers are geometry, not a second deal.
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { makeCore, toHand } from '../app/helpers';
import { settingNumber } from '../../src/data/index';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindGeneratedHud } from '../../src/ui/binders/g2/hand-hud';
import { bindQuotedTools } from '../../src/ui/binders/g2/hand-quote';
import { bindGeneratedRead } from '../../src/ui/binders/g2/hand-read';
import { handParts } from '../../src/ui/binders/hand-parts';
import { compose } from '../../src/ui/compose';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { words, nameOf } from '../../src/ui/words';

beforeAll(async () => { await widths(); });
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const demand = settingNumber('level_up_long_press_s');
type Core = ReturnType<typeof makeCore>;
function source(c: Core): LayoutFile {
  const size = c.store.textSizePct();
  const tail = size === 100 ? '' : '_t' + size;
  return JSON.parse(readFileSync('src/ui/laid/level_up/' + c.screen().moment + '_sideways_phone' + tail + '.json', 'utf8'));
}

function frame(c: Core) {
  const state = c.state()!, ui = c.ui(), file = source(c);
  const moment = ui.handMoment;
  const elements = structuredClone(file.elements);
  const lessons = bindGeneratedLesson(elements, file, state, ui);
  bindGeneratedHud(elements, file, state, ui);
  const quote = bindQuotedTools(elements, file, state, ui, finger);
  expect(quote.status).toBe('bound');
  const on = handParts(elements, moment?.parts, false, moment);
  const render = () => compose({ ...file, elements: on }, c.layout(),
    { overScene: true, deviceScale: c.window().deviceScale, nameOf, words });
  const base = render();
  const before = structuredClone({ file, state, elements: on });
  const facts = JSON.stringify(ui);
  if (ui.handDetail || ui.handFocus) bindGeneratedRead(on, file, state, ui);
  expect({ file, state, elements: on.slice(0, before.elements.length) }).toEqual(before);
  expect(JSON.stringify(ui)).toBe(facts);
  const page = render();
  expect(page.controls).toEqual(base.controls);
  const help = page.items.slice(base.items.length).filter(i => i.alpha > 0);
  const text = help.flatMap(i => i.kind === 'text' ? [i.text] : []).join(' ');
  const tool = (key: string) => page.controls.find(c => c.id === 'run.card.tool_' + key)!;
  return { page, help, text, tool, lessons };
}

it('A long read of the first ready Reroll leaves every offer clear at the largest touch size', () => {
  const c = makeCore('phoneSideways');
  c.setTextSize(150);
  c.setRideDevice('touch');
  toHand(c);
  expect(c.store.textSizePct()).toBe(150);
  const first = frame(c);
  const button = first.tool('reroll');
  expect(button.enabled).toBe(true);
  const state = structuredClone(c.state());
  expect(c.handRest(button)).toBe(true);
  c.handRested(demand);
  expect(c.ui().handDetail).toEqual({ tool: button.name });
  const held = frame(c);
  expect(held.text).toContain(words('run.card.help_reroll'));
  expect(held.lessons).toEqual(first.lessons);
  expect(held.page.controls).toEqual(first.page.controls);
  expect(c.handLift()).toBe('read');
  expect(c.state()).toEqual(state);
  expect(frame(c).help).toEqual([]);
  const cards = first.page.controls.filter(b => b.id.startsWith('card:'));
  expect(cards).toHaveLength(3);
  const clear = inputs.rule.rows_clear_pt * c.layout().pxPerUnit;
  const foot = Math.max(...cards.map(b => b.drawn.y + b.drawn.height));
  expect(Math.min(...held.help.map(i => i.rect.y)) - foot,
    'the tool caption must be below every choice, clear of the card faces').toBeGreaterThanOrEqual(clear);
});
