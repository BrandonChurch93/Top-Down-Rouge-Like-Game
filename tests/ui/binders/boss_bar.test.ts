// The boss bar's binder: the boss's name, and its body's health of its maximum in the bar's fill; at the
// level's clear the empty bar. Every expectation is read from the state or the data.
import { describe, expect, it } from 'vitest';
import { bind, screens } from '../../../src/ui/binders/boss_bar';
import { fightsOf } from '../../../src/ui/binders/boss_warning';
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
          // No hit number of the painting is left on the field.
          for (const el of each(elements)) if (el.name.startsWith('damage number')) expect(el.hidden).toBe(true);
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

  it('at the level\'s clear: the empty bar under the name of the level\'s last fight, and the words Level clear', () => {
    const state = runState();
    const fights = fightsOf(state);
    const last = fights[fights.length - 1]!;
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
        expect(shown(elements, 'boss name')).toBe(last.card);
        expect(named(elements, 'boss health bar fill')!.amount).toBe(0);
        expect(shown(elements, 'Level clear')).toBe(words('run.boss.stage_clear'));
      }
    }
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
