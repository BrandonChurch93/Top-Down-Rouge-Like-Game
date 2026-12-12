// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 13 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): one line of src/sim/boss/index.ts that a change stood on through the lists, held here by a
// scene that turns red with that change (MEASURED, see the record). Tests alone; no line of src. In the Keep
// no rule of the land turns a giant's aim, so the line's second half is run there by no ride: it is the
// later lands' (R89; a giant "carries" its land's rule, ENEMIES-bosses.md l.612, LR74).
//
// AN AIM THE LAND'S RULE TURNS IN ONE OF ITS TWO PARTS ALONE (kit/REQUESTS.md R89; src/sim/contract/
// modules.ts, EnemiesModule.landRuleAim: "The answer is `plain` where no rule has a say, a unit bearing of a
// rule's own, or null"; src/sim/boss/index.ts, ruledAim: "a bearing the rule turns is checked as the plain
// one is"). The sweep's change turned about the second half of the test of "the rule turned it" (`said.x !==
// bearing.x || said.y !== bearing.y` to `... || said.y === bearing.y`): a bearing of the rule's whose x is
// the plain one's and whose y is not, the plain bearing mirrored in the line of x, was taken for no turn and
// the card laid on the plain aim. It stood because the older scene (land-rule-ask.test.ts) turns the aim by
// an angle, which moves both parts, from a giant and a rider that stand on one line of x.
// The scenes here stand the giant on the ring's middle and the rider off both axes, and the rule answers
// the plain bearing mirrored in the line of x: the card is told on the mirrored aim. Beside it, the same in
// the line of y (the FIRST half of the line turned about, `said.x === bearing.x || ...`: no change of the
// sweep, which draws a line once; red by hand with it, see the record).
//
// The door is a double of this file's own, as land-rule-ask.test.ts has one: the boss imports nothing of
// the enemies. No number of the game is typed: the ranges are read through the kit, the angle and the
// shares are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { GIANTS, giantOf, kitOf } from '../../../src/sim/boss/kit';
import type { GiantOf } from '../../../src/sim/boss/kit';
import type { Ctx, Enemy, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { at, bossBody, bossFixture, enter, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/** The limit of a test of this file, in ms: the boss's fixture through its first slot, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** A share of a card's far end at which the rider stands in its range and clear of the body; how many far ends away he stands out of every range: the test's own. */
const IN_RANGE = 9 / 10;
const OUT_OF_RANGE = 3;
/** The way from the giant to the rider, off both axes of the field, in radians; and the least either part of a bearing must hold for a scene to be one: the test's own. */
const LEAN = Math.PI / 5;
const OFF_AXIS = 1 / 4;

/** The first fight of the data that is a giant of a kind. */
function fightOf(kind: GiantOf): { level: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => giantOf(x) === kind);
      if (fight >= 0) return { level: `LA${land.number}.${lv.level}` as LevelId, fight };
    }
  }
  throw new Error(`no giant made of the ${kind}`);
}

/** The far end of the inherited card's range, by the kit's reading of the data. */
function farEnd(f: BossFixture): number {
  const g = kitOf(f.data, f.state.meta.level.land).giant;
  const kind = own(f).giant;
  return kind === 'Pack Flanker' ? g.cutin.toL : kind === 'Charger' ? g.ram.toL : kind === 'Heavy' ? g.shove.rangeL : g.hook.rangeL;
}

/** The double of the door: the rule answers as the test sets it and keeps the plain bearings it was handed. */
interface Door { aim: (plain: Vec) => Vec | null; plains: Vec[] }
function door(f: BossFixture): Door {
  const d: Door = { aim: (plain) => plain, plains: [] };
  Object.assign(f.ctx.modules.enemies, {
    landRuleAim(_s: State, _c: Ctx, _body: Enemy, _card: string, plain: Vec): Vec | null {
      d.plains.push({ ...plain });
      return d.aim(plain);
    },
  });
  return d;
}

/**
 * A giant of a kind between its cards on the ring's middle, the rider in its card's range off both axes; the
 * rule answers by `rule` on the tick the card may begin. Gives the plain bearing handed and the aim locked.
 */
function ruled(kind: GiantOf, rule: (plain: Vec) => Vec): { f: BossFixture; plain: Vec; aim: number } {
  const where = fightOf(kind);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  expect(own(f).giant).toBe(kind);
  const d = door(f);
  until(f, () => {
    rideTo(f, at(bossBody(f).pos, 0, OUT_OF_RANGE * farEnd(f)));
    return own(f).phase === 'approach';
  }, 'the first inherited slot');
  const b = bossBody(f);
  const ring = f.state.boss!.ring!;
  b.pos = { x: ring.x, y: ring.y };
  b.prev = { ...b.pos };
  rideTo(f, at(b.pos, LEAN, IN_RANGE * farEnd(f)));
  d.plains.length = 0;
  d.aim = rule;
  tick(f);
  expect(d.plains, `${kind}: the aim is asked once on the tick the card may begin`).toHaveLength(1);
  const plain = d.plains[0]!;
  // The scene is one: the plain bearing is off both axes, so each mirror of it is another bearing.
  expect(Math.abs(plain.x), kind).toBeGreaterThan(OFF_AXIS);
  expect(Math.abs(plain.y), kind).toBeGreaterThan(OFF_AXIS);
  expect(own(f).phase, `${kind}: the card is told`).toBe('tell');
  return { f, plain, aim: own(f).aim };
}

describe.each(GIANTS.map((kind) => [kind] as const))('R89: the giant made of the %s takes a bearing its land\'s rule turned in one part alone (sweep 13 of O3041)', (kind) => {
  it('the plain bearing mirrored in the line of x (its x kept, its y turned about) is the card\'s aim', () => {
    const r = ruled(kind, (plain) => ({ x: plain.x, y: 0 - plain.y }));
    expect(Math.cos(r.aim)).toBeCloseTo(r.plain.x);
    expect(Math.sin(r.aim)).toBeCloseTo(0 - r.plain.y);
  });

  it('the plain bearing mirrored in the line of y (its y kept, its x turned about) is the card\'s aim', () => {
    const r = ruled(kind, (plain) => ({ x: 0 - plain.x, y: plain.y }));
    expect(Math.cos(r.aim)).toBeCloseTo(0 - r.plain.x);
    expect(Math.sin(r.aim)).toBeCloseTo(r.plain.y);
  });

  it('and a rule with no say, that answers the plain bearing, leaves the card on the plain aim', () => {
    const r = ruled(kind, (plain) => plain);
    expect(Math.cos(r.aim)).toBeCloseTo(r.plain.x);
    expect(Math.sin(r.aim)).toBeCloseTo(r.plain.y);
  });
});
