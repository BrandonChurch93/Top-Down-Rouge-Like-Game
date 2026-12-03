// The boss warning's binder: the name of the fight that is coming and its kind word, from the level's row
// of the data; the HUD's readings from the run. Every expectation is read from the state or the data.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { bind, bossName, fightOf, fightsOf, kindKey, screens } from '../../../src/ui/binders/boss_warning';
import { clockText, count, each, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import { clearLines } from '../../../src/ui/compose';
import { words } from '../../../src/ui/words';
import { FAMILIES, TEXT_SIZES, layout, runState, warn } from './boss_helpers';

const shown = (elements: ReturnType<typeof layout>['elements'], name: string): string => {
  const el = named(elements, name)!;
  return el.text_key === undefined ? el.text! : words(el.text_key, el.vars);
};

describe('the binder of the boss warning', () => {
  it('is found by its file for the screen it names', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
  });

  it('each fight of the first level: its name in capitals and its kind word, on the layout the flow gives it, in every family and text size', () => {
    const state = runState();
    const fights = fightsOf(state);
    expect(fights.length).toBeGreaterThan(0);
    fights.forEach((fight, index) => {
      warn(state, index);
      const now = runScreen(state, freshRunUi());
      expect(now.id).toBe('boss_warning');
      for (const family of FAMILIES) {
        for (const size of TEXT_SIZES) {
          const file = layout(now.id, now.moment!, family, size);
          const elements = structuredClone(file.elements);
          bind(elements, { screen: now.id, state, ui: freshRunUi(), file });
          expect(shown(elements, 'boss name in capitals')).toBe(fight.card.toUpperCase());
          expect(named(elements, 'boss kind')!.text_key).toBe(kindKey(fight));
          expect(shown(elements, 'boss kind')).toBe(words(kindKey(fight)));
          // The name is never given a line that reaches the kind word under it.
          const name = named(elements, 'boss name in capitals')!;
          const kind = named(elements, 'boss kind')!;
          const [, top, , height] = name.box as [number, number, number, number];
          const [, kindTop] = kind.box as [number, number, number, number];
          const lineHeight = height / name.lines!;
          if (kindTop > top && kindTop < top + height) expect(clearLines(name, elements) * lineHeight).toBeLessThanOrEqual(Math.max(lineHeight, kindTop - top));
          else expect(clearLines(name, elements)).toBe(name.lines);
        }
      }
    });
    // The first level's two fights are a giant and then the level's boss (the level's row of the data).
    expect(kindKey(fights[0]!)).toBe(fights[0]!.row.giantOf !== undefined ? 'run.boss.kind_giant' : 'run.boss.kind_boss');
    expect(kindKey(fights[fights.length - 1]!)).toBe('run.boss.kind_boss');
  });

  it('the HUD under the banner shows the run, not the fixture\'s dashes', () => {
    const state = runState();
    warn(state, 0);
    state.gold.collected += state.rider.maxHp; // any gold but none: the test's, read back below
    for (const family of FAMILIES) {
      const file = layout('boss_warning', 'warning_giant', family);
      const elements = structuredClone(file.elements);
      bind(elements, { screen: 'boss_warning', state, ui: freshRunUi(), file });
      expect(shown(elements, 'health')).toBe(words('run.hud.health', { hp: count(Math.ceil(state.rider.hp)), max_hp: count(state.rider.maxHp) }));
      expect(shown(elements, 'level')).toBe(words('run.hud.level', { run_level: state.xp.level }));
      expect(shown(elements, 'gold')).toBe(count(state.gold.collected));
      expect(shown(elements, 'kills')).toBe(count(state.stats.kills));
      expect(shown(elements, 'clock')).toBe(clockText(state.clock.wave));
      expect(named(elements, 'health bar fill')!.amount).toBe(state.rider.hp / state.rider.maxHp);
    }
  });

  it('the edge marker is left out while the rules tell no side', () => {
    const state = runState();
    warn(state, 0);
    const file = layout('boss_warning', 'warning_giant');
    expect([...each(file.elements)].some((el) => el.name.startsWith('boss edge marker'))).toBe(true);
    const live = bound('boss_warning', file, state, freshRunUi(), true);
    for (const el of live.elements) if (el.name.startsWith('boss edge marker')) expect(el.hidden).toBe(true);
  });

  it('the sample\'s faint arena ring is the field\'s to draw: hidden live in every family, kept on the fixed moment', () => {
    const state = runState();
    for (const [fight, moment] of [[0, 'warning_giant'], [fightsOf(state).length - 1, 'warning_boss']] as const) {
      warn(state, fight);
      for (const family of FAMILIES) {
        const file = layout('boss_warning', moment, family);
        const rings = (elements: typeof file.elements) => elements.filter((el) => el.name.startsWith('faint arena ring'));
        expect(rings(file.elements).length).toBeGreaterThan(0);
        const live = bound('boss_warning', file, state, freshRunUi(), true);
        expect(rings(live.elements).every((el) => el.hidden === true)).toBe(true);
        expect(rings(bound('boss_warning', file, null, freshRunUi(), false).elements).some((el) => el.hidden === true)).toBe(false);
      }
    }
  });

  it('the kinds and names of every fight the data holds: a lord by the land\'s lord, a stronger form as Dread, a Runner, a giant, a boss', () => {
    const state = runState();
    const seen = new Set<string>();
    for (const land of levels) {
      for (const row of land.levels) {
        state.meta.start.level = `${land.code ?? `LA${land.number}`}.${row.level}` as typeof state.meta.start.level;
        fightsOf(state).forEach((fight, index) => {
          warn(state, index);
          expect(fightOf(state)).toEqual(fight);
          const key = kindKey(fight);
          seen.add(key);
          const name = bossName(state, fight);
          const f = fight.row;
          if (f.lord === true) { expect(key).toBe('run.boss.kind_lord'); expect(name).toBe(land.lord!.name); }
          else if (f.strongerForm) { expect(key).toBe('run.boss.kind_dread'); expect(name).toBe(words('run.boss.dread_name', { base_boss: f.cardName ?? f.who })); }
          else {
            expect(name).toBe(f.cardName ?? f.who);
            expect(key).toBe(f.role === 'Runner' ? 'run.boss.kind_runner' : f.giantOf !== undefined ? 'run.boss.kind_giant' : 'run.boss.kind_boss');
          }
          expect(words(key).startsWith('[')).toBe(false); // the data holds the word
        });
      }
    }
    expect([...seen].sort()).toEqual(['run.boss.kind_boss', 'run.boss.kind_dread', 'run.boss.kind_giant', 'run.boss.kind_lord', 'run.boss.kind_runner']);
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const state = runState();
    warn(state, 0);
    const file = layout('boss_warning', 'warning_giant');
    const before = JSON.stringify(file);
    expect(bound('boss_warning', file, state, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound('boss_warning', file, null, freshRunUi(), false)).toBe(file);
  });
});
