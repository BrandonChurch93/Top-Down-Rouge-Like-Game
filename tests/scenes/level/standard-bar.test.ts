// THE STANDARD'S TARGET BAR (kit/REQUESTS.md R141: "A health item is listed for the standard"; the marks'
// painter's sixth ask of Dec 5, 2026, 3:56 AM MT: "A `health` item for the standard (a part with a bar), and
// for no other part"). The card: game-plan/boss-cards/LA1-borderland-keep.md l.148, "the planted standard is
// a target with its own small bar under the skull"; l.149, "Then the standard stands again with a full bar".
// The standard is the rules' own: the Warlord of his first land in his fight, his standard planted, as
// tests/sim/boss/warlord-standard-target.test.ts rides it. Every figure is read off the rules' body.
import { describe, expect, it, vi } from 'vitest';
import { boss } from '../../../src/sim/boss/index';
import { isPart, partName } from '../../../src/sim/boss/role';
import { STANDARD, warlordOwn } from '../../../src/sim/boss/warlord';
import type { Enemy, EnemyHit } from '../../../src/sim/contract/index';
import { PART_FORM } from '../../../src/scenes/level/bodies';
import { bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { hasBar, isStandingStandard } from '../../../src/scenes/level/standard-bar';
import { TEST_WEAPON, bossFixture, enter, tick, until } from '../../sim/boss/helpers';
import type { BossFixture } from '../../sim/boss/helpers';
import { fightOf } from '../../sim/boss/role-helpers';
import { copy } from './run';

/** The time limit of every test of this file, in ms: a fixture's ride and no pack. No number of the game. */
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const partsOf = (f: BossFixture): Enemy[] => f.state.enemies.filter((e) => !e.gone && isPart(f.state.boss!, e));
const barsOf = (list: DrawItem[], id: number): DrawItem[] => list.filter((it0) => it0.kind === 'health' && it0.id === id);

/** The Warlord of his first land (or of `inLand`) in his fight, with a part that is a target; the scene's model beside it. */
function planted(inLand?: number): { f: BossFixture; part: Enemy; model: SceneModel } {
  const where = fightOf('Warlord', false, inLand);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  until(f, () => partsOf(f).some((e) => e.targetable && partName(e) === STANDARD), 'the standard is planted and a target');
  const part = partsOf(f).find((e) => e.targetable && partName(e) === STANDARD)!;
  const model = new SceneModel();
  model.tick(f.state, []);
  return { f, part, model };
}

/** A weapon's hit on a part, as the enemies module passes it on to the frame. */
function strike(f: BossFixture, on: Enemy, amount: number): void {
  const h: EnemyHit = { enemyId: on.id, amount, weapon: TEST_WEAPON, crit: false };
  boss.damage(f.state, f.ctx, on, h);
}

describe('the standard\'s target bar', () => {
  it('the planted standard is listed with one health item: its id, its form, its radius, its share of health, over its place', () => {
    const { f, part, model } = planted();
    expect(part.form).toBe(PART_FORM);
    expect(isStandingStandard(part)).toBe(true);
    expect(hasBar(part)).toBe(true);
    const bars = barsOf(copy(model.list(f.state, 0)), part.id);
    expect(bars.length).toBe(1);
    const bar = bars[0]!;
    expect(bar.form).toBe(PART_FORM);
    expect(bar.look).toBe(bodyLook(part.body).id);
    expect(bar.size).toBe(part.radius);
    expect(bar.value).toBe(part.hp / part.maxHp);
    expect(bar.x).toBeCloseTo(part.pos.x);
    expect(bar.y).toBeLessThan(part.pos.y);
  });

  it('a hit on the standard that does not topple it lowers the bar to the rules\' share', () => {
    const { f, part, model } = planted();
    const full = barsOf(copy(model.list(f.state, 0)), part.id)[0]!.value;
    strike(f, part, part.hp / 2);
    expect(warlordOwn(f.state.boss!).toppled).toBe(false);
    tick(f);
    model.tick(f.state, []);
    const bars = barsOf(copy(model.list(f.state, 0)), part.id);
    expect(bars.length).toBe(1);
    expect(bars[0]!.value).toBe(part.hp / part.maxHp);
    expect(bars[0]!.value).toBeLessThan(full);
  });

  it('a toppled standard, no target, has no bar; standing again it has its bar, full', () => {
    const { f, part, model } = planted();
    strike(f, part, part.maxHp + part.maxHp);
    expect(warlordOwn(f.state.boss!).toppled).toBe(true);
    tick(f);
    model.tick(f.state, []);
    expect(isStandingStandard(part)).toBe(false);
    expect(barsOf(copy(model.list(f.state, 0)), part.id).length).toBe(0);
    until(f, () => {
      model.tick(f.state, []);
      const o = warlordOwn(f.state.boss!);
      return o.planted && !o.toppled && partsOf(f).some((e) => e.id === o.standard && e.targetable);
    }, 'the standard stands again, a target');
    const again = partsOf(f).find((e) => e.id === warlordOwn(f.state.boss!).standard)!;
    model.tick(f.state, []);
    const bars = barsOf(copy(model.list(f.state, 0)), again.id);
    expect(bars.length).toBe(1);
    expect(bars[0]!.value).toBe(again.hp / again.maxHp);
    expect(again.hp).toBe(again.maxHp);
  });

  it('no other body gains a bar by it: a part that is not the standard, and a plain body, have none', () => {
    const { f, part } = planted();
    const other = { ...part, ai: { ...part.ai, part: `${STANDARD}.not` } } as Enemy;
    expect(isStandingStandard(other)).toBe(false);
    expect(hasBar(other)).toBe(false);
    const plain = { ...part, form: 'regular' as const, owner: 'enemies' as Enemy['owner'], ai: {} } as Enemy;
    expect(hasBar(plain)).toBe(false);
    void f;
  });
});
