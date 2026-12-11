// THE NAMES THE LORDS' NUMBERS ARE READ BY (src/sim/boss/lords/numbers.ts), held after a sweep of the file
// (Dec 11, 2026, 12:06 AM MT; the lead's order ld9: "in a scratch copy change one rule line at a time, see whether a
// test goes red, and write tests for the changes that stood"). Forty-four lines of the file were changed one
// at a time; under three of them the whole of tests/sim/boss/lords stayed green:
// - a lord's hurt radius read by the name of his body's radius (the two names say two numbers today, and no
//   test held which of them the kit gives);
// - a lord's open bonus read by the bosses' name (the two names say the same number today);
// - the lever lord_land_step taken out of a lord's health (the lever is off today).
// Each is held here by a clause that goes red under it. The way: the data is asked through a stand-in that
// says another figure for ONE name and the data's own for every other; what follows that name is read by it.
// The figures of the stand-in are the test's own (a step on the data's figure, a lever); no number of the
// game is typed.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../../src/data/index';
import type { SettingName } from '../../../../src/data/index';
import type { SimData } from '../../../../src/sim/contract/index';
import { lordHealth, lordKit } from '../../../../src/sim/boss/lords/numbers';
import { lordFixture } from './helpers';

const REAL = lordFixture().data;

/** The data with other figures for the names given, and its own for every other. A new one at each call. */
function standIn(other: Partial<Record<SettingName, number>>): SimData {
  return new Proxy(REAL, {
    get(target, key) {
      if (key === 'number') return (name: SettingName) => other[name] ?? target.number(name);
      const value: unknown = Reflect.get(target, key);
      return typeof value === 'function' ? (value as (...args: unknown[]) => unknown).bind(target) : value;
    },
  });
}

/** A step of the test on a figure of the data: the name's own figure and this. */
const STEP = 1;
const moved = (name: SettingName) => standIn({ [name]: REAL.number(name) + STEP });

/** The lands that have a lord, and the last level of each, by the data. */
const LANDS = levels.filter((l) => l.lord).map((l) => ({ land: l.number, level: l.levels[l.levels.length - 1]!.level }));
const FIRST = LANDS[0]!.land;

describe("the lords' kit: a lord's two radii, each by its own name (BALANCE-feel.md l.501 \"feet/separation/touch radius\", l.502 \"weapon hit radius\")", () => {
  const was = lordKit(REAL, FIRST);

  it('the hurt radius follows enemy_lord_hurt_radius_L, and the body radius does not', () => {
    const kit = lordKit(moved('enemy_lord_hurt_radius_L'), FIRST);
    expect(kit.hurtR).toBe(was.hurtR + STEP);
    expect(kit.bodyR).toBe(was.bodyR);
  });

  it('the body radius follows enemy_lord_body_radius_L, and the hurt radius does not', () => {
    const kit = lordKit(moved('enemy_lord_body_radius_L'), FIRST);
    expect(kit.bodyR).toBe(was.bodyR + STEP);
    expect(kit.hurtR).toBe(was.hurtR);
  });
});

describe("the lords' kit: the open bonus is the lords' own (ENEMIES-lords.md l.40 \"takes `open_bonus_lord` from `BALANCE.md`\")", () => {
  const was = lordKit(REAL, FIRST);

  it('it follows open_bonus_lord', () => {
    expect(lordKit(moved('open_bonus_lord'), FIRST).openBonus).toBe(was.openBonus + STEP);
  });

  it("it does not follow the bosses' open_bonus_boss", () => {
    expect(lordKit(moved('open_bonus_boss'), FIRST).openBonus).toBe(was.openBonus);
  });
});

describe("a lord's health: the lever lord_land_step (BALANCE.md l.1022 \"Extra lord health per land on top of the shared scaling; off, kept as a lever\")", () => {
  /** A lever of the test, and the lever off. */
  const LEVER = 1 / 4;
  const off = standIn({ lord_land_step: 0 });
  const on = standIn({ lord_land_step: LEVER });

  it.each(LANDS)("land $land: the health is the health with the lever off, times one and the lever for each land past the first", ({ land, level }) => {
    expect(lordHealth(on, land, level)).toBeCloseTo(lordHealth(off, land, level) * (1 + LEVER * (land - 1)), 9);
  });

  it('the lever moves the health of every land past the first, and not the first', () => {
    for (const { land, level } of LANDS) {
      const grew = lordHealth(on, land, level) > lordHealth(off, land, level);
      expect(grew, `land ${land}`).toBe(land > 1);
    }
  });
});
