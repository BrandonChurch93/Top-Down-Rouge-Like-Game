// THE LIFE OF THE BURST AT A DEATH (the lead's ruling of Dec 7, 2026, 12:31 AM MT: "the Steel falls spray
// lives the scenes typed burst of 0.3 s ... where the plan has steel_blood_fade_s 0.50 s
// (game-plan/ENEMIES-behaviours.md l.63) ... RULED: the sprays life is read from the datas name and not
// typed"; agreed with the effects' painter by mail at 1:02 AM: `deathBurstTicks()` of kinds.ts, exported for
// his painters, the item's `t` alone timing his picture).
// Held:
//  - the name reads the data's `steel_blood_fade_s`, and the plan's own table of the falls names that
//    setting in the Steel row's remnant;
//  - the burst of a death is listed on exactly that many ticks from the tick of its record, its `t` the share
//    of them spent (and the share of a picture between two ticks), and on no tick more;
//  - ONE LIFE FOR EVERY DEATH: of every form the contract names (a regular, an elite, a giant, a part, a
//    child, a helper, a lord and a boss among them) the burst lives the same ticks;
//  - the stand-in's own figure (standin-style.ts, LIFE_S.burst) is not this one: it stays for the chest
//    ring's sum (take-rings.test.ts holds that).
// Not a test of the view's zoom: the bed is laid at a view of 1 by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ENEMY_FORMS, deathBurstTicks } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
/** The data's name of the Steel fall's fade (game-plan/ENEMIES-behaviours.md l.63). */
const NAME = 'steel_blood_fade_s';
/** The share of a step a picture between two ticks is laid at: a share of the test's own. */
const BETWEEN = 0.5;

describe('the life of the burst at a death', () => {
  it('the name reads the data, the plan\'s Steel fall names the setting, and it is not the stand-in\'s own figure', () => {
    expect(deathBurstTicks()).toBe(ticksOf(settingNumber(NAME)));
    expect(deathBurstTicks()).toBeGreaterThan(0);
    const falls = planTable('ENEMIES-behaviours').tables.find((t) => t.header[0] === 'Element' && t.header.includes('Remnant'))!;
    const steel = falls.rows.find((cells) => cells[0] === 'Steel')!;
    expect(steel[falls.header.indexOf('Remnant')]).toContain(NAME);
    expect(deathBurstTicks()).not.toBe(ticksOf(LIFE_S.burst));
  }, TEST_MS);

  it('RED FIRST: of every form, the burst is listed on that many ticks from its record, `t` the share spent, and on no tick more', () => {
    const life = deathBurstTicks();
    expect(ENEMY_FORMS.length).toBeGreaterThan(1);
    for (const form of ENEMY_FORMS) {
      const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
      const state = dev.state;
      const e = state.enemies.find((b) => !b.gone)!;
      const model = new SceneModel();
      model.tick(state, []);
      state.clock.tick++;
      const killed: SimEvent = { type: 'enemyKilled', tick: state.clock.tick, id: e.id, body: e.body, form, weapon: null, credit: true, pos: { ...e.pos } };
      state.enemies = state.enemies.filter((b) => b !== e);
      model.tick(state, [killed]);
      const bursts = (share: number): DrawItem[] => copy(model.list(state, share)).filter((it) => it.kind === 'burst');
      for (let i = 0; i < life; i++) {
        expect(bursts(0).length, `${form}, tick ${i} of ${life}`).toBe(1);
        expect(bursts(0)[0]!.form).toBe(form);
        expect(bursts(0)[0]!.t, `${form}, tick ${i}`).toBeCloseTo(i / life, 12);
        expect(bursts(BETWEEN)[0]!.t, `${form}, tick ${i}, between`).toBeCloseTo((i + BETWEEN) / life, 12);
        state.clock.tick++;
        model.tick(state, []);
      }
      expect(bursts(0).length, `${form}: the life is spent`).toBe(0);
      expect(bursts(BETWEEN).length).toBe(0);
    }
  }, TEST_MS);
});
