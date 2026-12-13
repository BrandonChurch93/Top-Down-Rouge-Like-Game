// The boss bar's binder: the boss's name, and its body's health of its maximum in the bar's fill; at the
// level's clear the empty bar. Every expectation is read from the state or the data.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { buildData, levelId } from '../../../src/sim/contract/index';
import { bind, phasesOf, screens } from '../../../src/ui/binders/boss_bar';
import { bossName, fightsOf } from '../../../src/ui/binders/boss_warning';
import { STANDING_STAGES, bossStands, clockText, count, each, healthVars, named, share } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import { words } from '../../../src/ui/words';
import { FAMILIES, TEXT_SIZES, layout, runState, stand } from './boss_helpers';

const shown = (elements: ReturnType<typeof layout>['elements'], name: string): string => {
  const el = named(elements, name)!;
  return el.text_key === undefined ? el.text! : words(el.text_key, el.vars);
};

describe('the binder of the boss bar', () => {
  it('is found by its file for the screen it names', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
  });

  it('a fight: the boss\'s name and its health of its maximum, over the run\'s HUD, in every family and text size', () => {
    const state = runState();
    const whole = state.rider.maxHp; // the test's body: any health, read back below
    const part = state.rider.maxHp / FAMILIES.length;
    fightsOf(state).forEach((fight, index) => {
      const body = stand(state, index, part, whole);
      const now = runScreen(state, freshRunUi());
      expect(now.id).toBe('boss_bar');
      for (const family of FAMILIES) {
        for (const size of TEXT_SIZES) {
          const file = layout(now.id, now.moment!, family, size);
          const elements = structuredClone(file.elements);
          bind(elements, { screen: now.id, state, ui: freshRunUi(), file });
          expect(shown(elements, 'boss name')).toBe(fight.card);
          expect(named(elements, 'boss health bar fill')!.amount).toBe(body.hp / body.maxHp);
          expect(shown(elements, 'health')).toBe(words('run.hud.health', healthVars(state.rider)));
          expect(shown(elements, 'level')).toBe(words('run.hud.level', { run_level: state.xp.level }));
          expect(shown(elements, 'gold')).toBe(count(state.gold.collected));
          expect(shown(elements, 'kills')).toBe(count(state.stats.kills));
          expect(shown(elements, 'clock')).toBe(clockText(state.clock.wave));
          // No hit number of the painting is left on the field: that is the composer's one rule for every screen
          // now (src/ui/compose.ts `SAMPLE_HIT`), held over every carried layout by tests/ui/sample-hit.test.ts.
        }
      }
    });
  });

  it('the fill follows the body\'s health down to nothing, and is empty once the body is gone', () => {
    const state = runState();
    const body = stand(state, 0, state.rider.maxHp, state.rider.maxHp);
    const file = layout('boss_bar', 'bar_giant');
    const fill = (): number => named(bound('boss_bar', file, state, freshRunUi(), true).elements, 'boss health bar fill')!.amount!;
    expect(fill()).toBe(1);
    body.hp = body.maxHp / FAMILIES.length;
    expect(fill()).toBe(body.hp / body.maxHp);
    body.hp = 0;
    expect(fill()).toBe(0);
    body.hp = body.maxHp;
    body.gone = true;
    expect(fill()).toBe(0);
  });

  it('a lord\'s break and his death keep the fight\'s bar and his health in it; the warning and the dead stage do not (contract 3, B2)', () => {
    const state = runState();
    const body = stand(state, 0, state.rider.maxHp, state.rider.maxHp);
    body.hp = body.maxHp / FAMILIES.length;
    const file = layout('boss_bar', 'bar_giant');
    const fill = (): number => named(bound('boss_bar', file, state, freshRunUi(), true).elements, 'boss health bar fill')!.amount!;
    expect(STANDING_STAGES).toEqual(['fight', 'break', 'dying']);
    for (const stage of STANDING_STAGES) {
      state.boss!.stage = stage;
      expect(bossStands(state), stage).toBe(true);
      expect(runScreen(state, freshRunUi()), stage).toEqual({ id: 'boss_bar', moment: 'bar_giant' });
      expect(fill(), stage).toBe(share(body.hp, body.maxHp));
    }
    for (const stage of ['warning', 'dead'] as const) {
      state.boss!.stage = stage;
      expect(bossStands(state), stage).toBe(false);
      expect(runScreen(state, freshRunUi()), stage).not.toEqual({ id: 'boss_bar', moment: 'bar_giant' });
      expect(fill(), stage).toBe(0);
    }
  });

  // THE LEAD'S RULING of Dec 10, 2026, 12:29 PM MT (the keeper's row O1992): "under a boss that is no lord, Level
  // clear stands inside the strip in the place of the name line [...] a lords stays as its file says, in the
  // caption row under the bar." Held here for the level the first ride opens and for the data's first level whose
  // last fight is a lord's; every level and every window is held in tests/ui/clear-in-strip.test.ts.
  it('at the level\'s clear: the empty bar; under a lord his name and the words Level clear under the bar, under every other boss Level clear in the name\'s place and no second one', () => {
    const data = buildData();
    const ids = levels.flatMap((land) => land.levels.map((row) => levelId({ land: land.number, level: row.level })));
    const lordly = ids.find((id) => data.level(id).fights.some((fight) => fight.last && fight.row.lord === true));
    expect(lordly).toBeDefined();
    for (const level of [undefined, lordly]) {
      const state = runState(level);
      const fights = fightsOf(state);
      const last = fights[fights.length - 1]!;
      const lord = last.row.lord === true;
      expect(lord).toBe(level !== undefined);
      for (const boss of ['dead', 'none'] as const) {
        if (boss === 'dead') { stand(state, fights.length - 1, state.rider.maxHp, state.rider.maxHp); state.boss!.stage = 'dead'; }
        else state.boss = null;
        state.run.phase = 'settling';
        const now = runScreen(state, freshRunUi());
        expect(now).toEqual({ id: 'boss_bar', moment: 'bar_level_clear' });
        for (const family of FAMILIES) {
          const file = layout(now.id, now.moment!, family);
          const elements = structuredClone(file.elements);
          bind(elements, { screen: now.id, state, ui: freshRunUi(), file });
          expect(named(elements, 'boss health bar fill')!.amount).toBe(0);
          expect(shown(elements, 'boss name'), `${family} ${boss}`).toBe(lord ? bossName(state, last) : words('run.boss.stage_clear'));
          expect(named(elements, 'boss name')!.hidden === true).toBe(false);
          expect(shown(elements, 'Level clear')).toBe(words('run.boss.stage_clear'));
          expect(named(elements, 'Level clear')!.hidden === true, `${family} ${boss}`).toBe(!lord);
          expect(named(elements, 'Level clear pill')!.hidden === true, `${family} ${boss}`).toBe(!lord);
        }
      }
    }
  });

  it('the phase notches read the fight\'s phases (contract 3, B1): none on a fight of one phase, at its clear too; a lord\'s keep them', () => {
    const notches = (elements: ReturnType<typeof layout>['elements']): boolean[] => [...each(elements)].filter((el) => el.name.startsWith('phase notch')).map((el) => el.hidden === true);
    const state = runState();
    const fights = fightsOf(state);
    const lastIndex = fights.length - 1;
    // The data's level: its last fight is no lord's and has one phase.
    expect(fights[lastIndex]!.row.lord === true).toBe(false);
    for (const family of FAMILIES) {
      for (const size of TEXT_SIZES) {
        const file = layout('boss_bar', 'bar_level_clear', family, size);
        expect(notches(structuredClone(file.elements)).length).toBeGreaterThan(0);
        // The level cleared, the record gone: no notch of a boss that had no phases.
        state.boss = null;
        state.run.phase = 'settling';
        let elements = structuredClone(file.elements);
        bind(elements, { screen: 'boss_bar', state, ui: freshRunUi(), file });
        expect(notches(elements).every((hidden) => hidden)).toBe(true);
        // A fight on hand that holds more than one phase (a lord's, by the setting lord_phases): the notches stand.
        stand(state, lastIndex, state.rider.maxHp, state.rider.maxHp);
        state.boss!.stage = 'dead';
        state.boss!.phases = settingNumber('lord_phases');
        expect(state.boss!.phases).toBeGreaterThan(1);
        elements = structuredClone(file.elements);
        bind(elements, { screen: 'boss_bar', state, ui: freshRunUi(), file });
        expect(notches(elements).every((hidden) => !hidden)).toBe(true);
        // The same fight with one phase: none.
        state.boss!.phases = 1;
        elements = structuredClone(file.elements);
        bind(elements, { screen: 'boss_bar', state, ui: freshRunUi(), file });
        expect(notches(elements).every((hidden) => hidden)).toBe(true);
      }
    }
    // By the level's row where no record stands: a lord's fight has the setting's phases.
    expect(phasesOf(null, { row: { lord: true } })).toBe(settingNumber('lord_phases'));
    expect(phasesOf(null, { row: {} })).toBe(1);
    expect(phasesOf(null, null)).toBe(1);
    expect(phasesOf({ phases: settingNumber('lord_phases') }, { row: {} })).toBe(settingNumber('lord_phases'));
    expect(phasesOf({}, { row: { lord: true } })).toBe(settingNumber('lord_phases'));
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const state = runState();
    stand(state, 0, state.rider.maxHp, state.rider.maxHp);
    const file = layout('boss_bar', 'bar_giant');
    const before = JSON.stringify(file);
    expect(bound('boss_bar', file, state, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound('boss_bar', file, null, freshRunUi(), false)).toBe(file);
  });
});
