// The pattern of a binder's test: the layout file as carried, a state of the rules, the binder, and what
// the elements then hold. No number of the game is typed: every expectation is read from the state.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../../src/app/core';
import { referenceWindow } from '../../../src/ui/window-rule';
import showcase from '../../../config/showcase.json';
import { bind, screens } from '../../../src/ui/binders/hud';
import { clockText, count, each, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutFile } from '../../../src/ui/layouts';
import { words } from '../../../src/ui/words';

const layout = (id: string, moment: string, family = 'computer'): LayoutFile =>
  JSON.parse(readFileSync(new URL(`../../../src/ui/layouts/${id}/${moment}_${family}.json`, import.meta.url), 'utf8')) as LayoutFile;
const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;

/** A run on the registry, a few steps in. */
function runState() {
  const core = createCore({ window: referenceWindow('wide', windows['wide']!), seed: showcase.seed });
  core.openScreen('title', 'first_ride');
  core.act('menu.title.ride');
  for (const _ of screens) core.step();
  const state = core.state();
  if (state === null) throw new Error('no run started');
  return state;
}

describe('the binder of the HUD', () => {
  it('is found by its file for the screens it names', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
  });
  it('shows the run\'s own health, level, clock, gold and kills, in the data\'s words', () => {
    const state = runState();
    const file = layout('hud', 'hud_wave');
    const elements = structuredClone(file.elements);
    bind(elements, { screen: 'hud', state, ui: freshRunUi(), file });
    const shown = (name: string): string => { const el = named(elements, name)!; return words(el.text_key!, el.vars); };
    expect(shown('health')).toBe(words('run.hud.health', { hp: count(Math.ceil(state.rider.hp)), max_hp: count(state.rider.maxHp) }));
    expect(shown('level')).toBe(words('run.hud.level', { run_level: state.xp.level }));
    expect(shown('clock')).toBe(clockText(state.clock.wave));
    expect(shown('gold')).toBe(count(state.gold.collected));
    expect(shown('kills')).toBe(count(state.stats.kills));
    expect(named(elements, 'health bar fill')!.amount).toBe(state.rider.hp / state.rider.maxHp);
    // A slot the build does not fill shows empty; a filled one keeps its place.
    const filled = [...each(elements)].filter((el) => /^weapon slot \d+$/.test(el.name) && el.children !== undefined).length;
    expect(filled).toBeLessThanOrEqual(state.build.weapons.length);
  });
  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const state = runState();
    const file = layout('hud', 'hud_wave');
    const before = JSON.stringify(file);
    const live = bound('hud', file, state, freshRunUi(), true);
    expect(JSON.stringify(file)).toBe(before);
    expect(live).not.toBe(file);
    expect(bound('hud', file, null, freshRunUi(), false)).toBe(file);
  });
});
