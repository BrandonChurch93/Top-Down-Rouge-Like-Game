// The field's receipt through a lord's break and his death (the lead's order of Dec 4, 2026, 8:04 PM MT: "l.635
// reads a stage of break or dying as it reads fight (the contract's README names the three)"; MEASURED by the
// lords' builder with its switch LORD_WRITES_BREAK_AND_DYING_STAGES, then off, put on by hand (the switch stands
// on since its LORD 36, in main since T45, 739c642a: src/sim/boss/lords/seam.ts): "with the switch on the
// receipt's fight is null in the break and in the death, and an End the run in a lord's break would lose the
// fight on Defeat's receipt").
//
// The plan: game-plan/GAME-PLAN-exact-rules.md l.105, G7, "On a terminal loss while inside a formed boss or
// lord ring, store the fight identity, remaining health and maximum health ... On voluntary loss routes also
// include that fight state in the terminal receipt ... Nothing is paid for this fight record." A lord's phase
// break and his death stand inside his ring (game-plan/ENEMIES-lords.md l.38 and l.43; the contract's
// BossStage, src/sim/contract/types.ts: "'break' is a lord's phase break ... 'dying' runs for lord_death_s
// after victory locks").
//
// Each state is laid by hand in its stage and the receipt asked; no switch is flipped. No number of the game
// is typed: the healths are the knight's and a share of the settings, the phases are lord_phases.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { BossStage, EndRoute } from '../../../src/sim/contract/index';
import { LINE, field, receiptOf } from '../../../src/sim/field/index';
import type { Receipt } from '../../../src/sim/field/index';
import { body } from '../rider/helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

/**
 * Every stage of the contract, and whether a loss in it is a loss inside the fight: the three the contract's
 * README names (src/sim/contract/README.md, "The readers of a fight's stage") and no other. A stage the
 * contract adds does not compile here until it is named.
 */
const IN_THE_FIGHT: Record<BossStage, boolean> = { warning: false, fight: true, break: true, dying: true, dead: false };
const STAGES = Object.keys(IN_THE_FIGHT) as BossStage[];
/**
 * Every way a run is lost: the routes the field's endRun takes (the contract's, every route but the clear;
 * exact-rules l.107 to l.115). A clear is no loss and is not ended here (beginClear, the settling). A route
 * the contract adds does not compile here until it is named.
 */
type Loss = Exclude<EndRoute, 'clear'>;
const LOSS: Record<Loss, true> = { death: true, endRun: true, restart: true, leave: true };
const ROUTES = Object.keys(LOSS) as Loss[];

const CARD = 'test-lord';
const MAX_HP = settingNumber('knight_health');
const PHASES = settingNumber('lord_phases');
const COLLECTED = settingNumber('defeat_floor');

/** What is left of him in a stage: in his death nothing, else a share of the whole (the test's own). */
const hpIn = (stage: BossStage): number => (stage === 'dying' ? 0 : MAX_HP * settingNumber('gold_kept_on_death'));

/** A run with gold collected and a quarter reached, and a lord's fight laid by hand in a stage, its ring locked. */
function laid(stage: BossStage): FieldFixture {
  const f = fieldFixture();
  field.addGold(f.state, f.ctx, COLLECTED, LINE.coin);
  field.quarter(f.state, f.ctx, 1);
  f.state.clock.tick = 1;
  // As the lords lay him: unhittable in a break and in his death (ENEMIES-lords.md l.38, l.43).
  const lord = body(f, f.state.view.w, 0, { form: 'boss', hpClass: 'Lord', owner: 'boss', contact: false, targetable: stage === 'fight', hp: hpIn(stage), maxHp: MAX_HP });
  f.state.boss = {
    fight: 0, last: true, card: CARD, enemyId: lord.id, stage, warningUntil: 0,
    ring: { x: 0, y: 0, r: f.state.view.w, locked: stage !== 'warning' }, open: false, openUntil: 0, own: {},
    phase: PHASES, phases: PHASES,
  };
  return f;
}
/** The receipt of a run ended by a route in a stage. */
function ended(stage: BossStage, route: Loss): Receipt {
  const f = laid(stage);
  field.endRun(f.state, f.ctx, route);
  const receipt = receiptOf(f.state);
  expect(receipt, `${stage}, ${route}`).not.toBeNull();
  return receipt!;
}

describe('exact-rules G7: a loss in a lord\'s break or in his death is a loss inside his ring', () => {
  for (const stage of ['break', 'dying'] as const) {
    for (const route of ROUTES) {
      it(`stage ${stage}, route ${route}: the receipt holds the fight, his remaining and his whole health`, () => {
        expect(ended(stage, route).fight).toEqual({ fight: 0, card: CARD, hp: hpIn(stage), maxHp: MAX_HP });
      });
    }
  }

  it('the three stages of a fight read alike: the receipt of a break and of a death is the fight\'s own, but for what is left of him', () => {
    for (const route of ROUTES) {
      const inFight = ended('fight', route);
      expect(inFight.fight).toEqual({ fight: 0, card: CARD, hp: hpIn('fight'), maxHp: MAX_HP });
      expect(ended('break', route), route).toEqual(inFight);
      expect(ended('dying', route), route).toEqual({ ...inFight, fight: { ...inFight.fight!, hp: hpIn('dying') } });
    }
  });

  it('"Nothing is paid for this fight record": what a loss banks is the same in every stage and with no fight at all', () => {
    for (const route of ROUTES) {
      const none = fieldFixture();
      field.addGold(none.state, none.ctx, COLLECTED, LINE.coin);
      field.quarter(none.state, none.ctx, 1);
      none.state.clock.tick = 1;
      field.endRun(none.state, none.ctx, route);
      const plain = receiptOf(none.state)!;
      expect(plain.fight).toBeNull();
      expect(plain.total).toBeGreaterThan(0);
      for (const stage of STAGES) expect({ ...ended(stage, route), fight: null }, `${stage}, ${route}`).toEqual(plain);
    }
  });

  it('every stage and every loss: a fight is on the receipt of a loss in the fight, its break and its death, and in no other stage', () => {
    for (const stage of STAGES) {
      for (const route of ROUTES) {
        expect(ended(stage, route).fight !== null, `${stage}, ${route}`).toBe(IN_THE_FIGHT[stage]);
      }
    }
  });

  it('a stage of the fight with no ring, or whose body is gone from the state, holds none, as before', () => {
    for (const stage of STAGES.filter((s) => IN_THE_FIGHT[s])) {
      const bare = laid(stage);
      bare.state.boss!.ring = null;
      field.endRun(bare.state, bare.ctx, 'death');
      expect(receiptOf(bare.state)?.fight, `${stage}, no ring`).toBeNull();
      const gone = laid(stage);
      gone.state.enemies.length = 0;
      field.endRun(gone.state, gone.ctx, 'death');
      expect(receiptOf(gone.state)?.fight, `${stage}, no body`).toBeNull();
    }
  });
});
