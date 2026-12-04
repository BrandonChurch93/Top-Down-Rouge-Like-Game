// Pause: the stats tab shows the run's own numbers in the form the layout writes its sample in, and the
// build tab one row for each slot of the build. No number of the game is typed: all are read from the state.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { bind, screens, writtenLike } from '../../../src/ui/binders/pause';
import { count, each, named } from '../../../src/ui/bind';
import { BINDERS } from '../../../src/ui/bound';
import { nameOf, words } from '../../../src/ui/words';
import { layoutFile, makeCore } from '../../app/helpers';

function paused() {
  const core = makeCore();
  core.act('menu.title.ride');
  core.step();
  core.act('pause');
  core.step();
  return core;
}
const shown = (el: { text?: string; text_key?: string; vars?: Record<string, string | number> }): string => el.text ?? words(el.text_key!, el.vars);

describe('the binder of Pause', () => {
  it('is found by its file for the screens it names', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
  });

  it('writes a number as the sample writes its own: the same decimals, the same words after it', () => {
    const sample = named(layoutFile('pause', 'pause_stats', 'computer').elements, 'stats row 3 value')!.vars!['stat_value'];
    const decimals = (String(sample).split('.')[1] ?? '').replace(/\D.*$/, '').length;
    const unit = String(sample).replace(/^[\d.,]+/, '');
    const value = [sample].length / [sample, sample].length; // a half: any number
    expect(writtenLike(sample, value)).toBe(`${value.toFixed(decimals)}${unit}`);
    expect(writtenLike('—', value)).toBeNull();
  });

  it('the stats tab shows the run\'s speed, multipliers, crit, pickup and charges, not the sample\'s', () => {
    const core = paused();
    const state = core.state()!;
    const file = layoutFile('pause', 'pause_stats', 'computer');
    const elements = structuredClone(file.elements);
    bind(elements, { screen: 'pause', state, ui: { ...core.ui(), pauseTab: 'stats' }, file });
    const rows = new Map<string, string>();
    for (const parent of each(elements)) {
      const list = parent.children ?? [];
      list.forEach((el, i) => { if (el.text_key?.startsWith('run.pause.stat_') && / label$/.test(el.name)) rows.set(el.text_key, shown(list[i + 1]!)); });
    }
    const d = state.build.derived;
    const sampleOf = (key: string): unknown => {
      for (const parent of each(file.elements)) {
        const list = parent.children ?? [];
        const i = list.findIndex((el) => el.text_key === key && / label$/.test(el.name));
        if (i >= 0) return list[i + 1]!.vars?.['stat_value'];
      }
      return undefined;
    };
    for (const [key, value] of [['run.pause.stat_speed', d.mountSpeed], ['run.pause.stat_might', d.damageMult], ['run.pause.stat_area', d.areaMult], ['run.pause.stat_attack_rate', d.attackRateMult], ['run.pause.stat_crit', d.critChancePct], ['run.pause.stat_pickup', d.pickupRadius], ['run.pause.stat_armour', d.armour]] as const) {
      expect(rows.get(key), key).toBe(writtenLike(sampleOf(key), value));
    }
    expect(rows.get('run.pause.stat_reroll_left')).toBe(count(state.charges.reroll));
    expect(rows.get('run.pause.stat_kills')).toBe(count(state.stats.kills));
  });

  it('the build tab holds one row for each slot of the build, by its shown name', () => {
    const core = paused();
    const state = core.state()!;
    const file = layoutFile('pause', 'pause_build', 'computer');
    const elements = structuredClone(file.elements);
    bind(elements, { screen: 'pause', state, ui: core.ui(), file });
    const rows = (named(elements, 'build list')!.children ?? []).filter((r) => r.name.startsWith('row '));
    const slots = [...state.build.weapons, ...state.build.relics];
    expect(slots.length).toBeGreaterThan(0);
    expect(rows.length).toBe(slots.length);
    slots.forEach((slot, i) => {
      const name = (rows[i]!.children ?? []).find((k) => / name$/.test(k.name))!;
      expect(shown(name)).toBe(nameOf(slot.item));
    });
  });
});

describe('a prompt over Pause', () => {
  it('shows the run\'s own time and build on the Pause under it, not the sample\'s', () => {
    const core = paused();
    const state = core.state()!;
    for (const id of screens.filter((s) => s !== 'pause')) {
      const file = layoutFile(id, id, 'computer');
      const elements = structuredClone(file.elements);
      bind(elements, { screen: id, state, ui: core.ui(), file });
      const list = named(elements, 'build list');
      if (list === null) continue;
      const rows = (list.children ?? []).filter((r) => r.name.startsWith('row '));
      expect(rows.map((r) => r.name)).toEqual([...state.build.weapons, ...state.build.relics].map((s) => `row ${s.item}`));
    }
  });
});
