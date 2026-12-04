// O128: what a lord's strike is multiplied by in his land (`lord_hit_land_mult`) is the plan's for every land,
// land 1's own note with it (BALANCE.md l.254 "Lands 1 to 3 are 1 in every row", l.263 the row of lands 4 to 8
// and "(land 1: 1.08, LR58)"). The lords read it from the data's view by all eight lands (landMult); these
// tests read it again off the plan's lines (plan-balance.ts). No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { landMult, levels } from '../../../../src/data/index';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { lordRaw } from '../../../../src/sim/boss/lords/numbers';
import { enter, hazards, lordFixture, tick } from './helpers';
import { LORD_HIT_MULT, planLandMult, planLordHitMult } from './plan-balance';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const data = lordFixture().data;
/** The lands that end in a lord's level, by the data's levels. */
const LANDS = levels.filter((l) => l.lord).map((l) => l.number).sort((a, b) => a - b);
const CLASSES = ['Graze', 'Hit', 'Heavy', 'Crushing'] as const;

describe("the plan's own lines of lord_hit_land_mult, read by the tests", () => {
  it('every land of the game has a factor: a column of the row, the row\'s own note, or the sentence above the table', () => {
    expect(LANDS.length).toBe(data.numbers('lord_hp_land_mult').length);
    const from = LANDS.map((land) => planLandMult(LORD_HIT_MULT, land).from);
    // The columns are the later lands, in one run to the last; a note or the sentence serves each land before them.
    const first = from.indexOf('column');
    expect(first).toBeGreaterThan(0);
    expect(from.slice(first).every((w) => w === 'column')).toBe(true);
    expect(from.slice(0, first).every((w) => w !== 'column')).toBe(true);
    expect(from.filter((w) => w === 'column').length).toBe(Object.keys(data.columns(LORD_HIT_MULT)).length);
    for (const land of LANDS) expect(planLordHitMult(land)).toBeGreaterThan(0);
  });

  it('a land the row notes by itself takes the note, not the sentence of the lands with no column', () => {
    const noted = LANDS.filter((land) => planLandMult(LORD_HIT_MULT, land).from === 'note');
    const said = LANDS.filter((land) => planLandMult(LORD_HIT_MULT, land).from === 'sentence');
    expect(noted.length).toBeGreaterThan(0);
    expect(said.length).toBeGreaterThan(0);
    for (const land of noted) for (const other of said) expect(planLordHitMult(land)).not.toBe(planLordHitMult(other));
    // The note and the row stand on one line of the plan; the sentence on its own, above.
    expect(planLandMult(LORD_HIT_MULT, noted[0]!).line).toBe(planLandMult(LORD_HIT_MULT, LANDS[LANDS.length - 1]!).line);
    expect(planLandMult(LORD_HIT_MULT, said[0]!).line).toBeLessThan(planLandMult(LORD_HIT_MULT, noted[0]!).line);
  });

  it('a land the plan does not hold has no factor', () => {
    expect(() => planLandMult(LORD_HIT_MULT, LANDS.length + 1)).toThrow();
    expect(() => planLandMult(LORD_HIT_MULT, 0)).toThrow();
  });
});

describe("a lord's strikes take the land's factor of the plan", () => {
  for (const land of LANDS) {
    it(`land ${land}: the kit's factor is the plan's, and the data's view holds the same`, () => {
      expect(lordKit(data, land).hitMult).toBe(planLordHitMult(land));
      expect(landMult(LORD_HIT_MULT, land)).toBe(planLordHitMult(land));
    });

    it(`land ${land}: the damage of each class is the class's number times the level's and the land's steps times the plan's factor`, () => {
      const n = data.number;
      const level = levels.find((l) => l.number === land)!.levels.find((l) => l.fights.some((x) => x.lord === true))!.level;
      expect(Number.isInteger(level) && level > 1).toBe(true);
      for (const cls of CLASSES) {
        const plain = n(cls.toLowerCase() as 'hit') * (1 + n('level_dmg_step') * (level - 1)) * (1 + n('land_dmg_step') * (land - 1));
        expect(plain).toBeGreaterThan(0);
        expect(lordRaw(data, lordKit(data, land), level, cls)).toBe(plain * planLordHitMult(land));
      }
    });
  }

  it('a land with no lord has no kit', () => {
    expect(() => lordKit(data, LANDS.length + 1)).toThrow();
  });

  for (const land of LANDS) {
    it(`land ${land}: the first mark of the lord's that harms carries the factor`, () => {
      const f = lordFixture({ land });
      enter(f);
      let guard = f.ctx.ticks(f.data.number('lord_arrival_s'));
      const harms = () => hazards(f).filter((h) => typeof h.raw === 'number' && h.raw > 0);
      while (harms().length === 0 && guard-- > 0) tick(f);
      const mark = harms()[0];
      if (mark === undefined) throw new Error(`the lord of land ${land} laid no mark that harms`);
      const n = f.data.number;
      const level = f.state.meta.level;
      const plain = (cls: (typeof CLASSES)[number]) => n(cls.toLowerCase() as 'hit') * (1 + n('level_dmg_step') * (level.level - 1)) * (1 + n('land_dmg_step') * (level.land - 1));
      // The mark's damage is one class's, with the plan's factor of the land in it.
      const fits = CLASSES.filter((cls) => Math.abs(mark.raw! - plain(cls) * planLordHitMult(land)) < 1e-9);
      expect(fits.length, `raw ${mark.raw}`).toBe(1);
    });
  }
});
