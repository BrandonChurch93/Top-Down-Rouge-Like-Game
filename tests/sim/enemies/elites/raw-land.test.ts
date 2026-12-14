// An elite's warned hit takes the land's factor on the damage of the wave's enemies (O737; the lead's word
// of Dec 3, 2026, 5:59 PM MT: "an elite's warned hit takes the land's factor in rawOf (Host.raw ...): one
// test of yours for it ..., a land 4 level against a land 1 level"; game-plan/BALANCE.md l.254: "lands 4 to
// 8 carry one extra factor each ... Lands 1 to 3 are 1 in every row"; l.258 `wave_dmg_land_mult`). The hand
// reads the raw of every mark it lays from the module's host and types none (../../../../src/sim/enemies/
// elites/play.ts `lay`): here a named elite plays in the real module on the first level of the first land
// and on the first level of the first land the factor moves, and each hit it warned holds the level's raw.
// Every expected number is read from the data or made of settings.
import { describe, expect, it, vi } from 'vitest';
import { landMult, levels, settingNumber } from '../../../../src/data/index';
import type { SettingName } from '../../../../src/data/index';
import type { DamageClass } from '../../../../src/sim/contract/index';
import { eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { hazardsOf, makeBed } from '../driver';
import { atWindowItself, idByName } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const probe = atWindowItself(makeBed());
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
const FACTOR = 'wave_dmg_land_mult';
/** The first land of the plan, and the first whose factor is not one (the plan's land 4). */
const first = levels[0]!;
const moved = levels.find((l) => landMult(FACTOR, l.number) !== landMult(FACTOR, first.number))!;
const steps = (land: number, level: number): number => (1 + settingNumber('level_dmg_step') * (level - 1)) * (1 + settingNumber('land_dmg_step') * (land - 1));

/** The elite of the land, played in the real module on the land's first level: the class and the raw of each hit it warned. */
function warned(elite: string, land: number, level: number): { cls: DamageClass; raw: number | undefined }[] {
  const cards = all.filter((c) => c.elite === elite);
  const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
  const bed = atWindowItself(makeBed());
  bed.state.meta.level = { land, level };
  const rider = bed.state.rider.pos;
  const e = bed.put(idByName(elite).id, 'namedElite', { x: rider.x + far, y: rider.y });
  const seen = new Map<number, { cls: DamageClass; raw: number | undefined }>();
  // Long enough for a card and its cooldown: the two cards' cooldowns together.
  bed.step(cards.reduce((sum, c) => sum + c.cooldown, 0), () => {
    for (const h of hazardsOf(bed, e)) if (h.own['elite'] === true && h.own['harm'] === true) seen.set(h.id, { cls: h.class, raw: h.raw });
  });
  return [...seen.values()];
}

describe('an elite\'s warned hit holds the land\'s factor on the wave\'s damage (BALANCE.md l.254, l.258)', () => {
  it('the data: the first land\'s factor is one and a later land\'s is not', () => {
    expect(moved).toBeDefined();
    // One, said without typing it: the steps of the first level of the first land multiply by nothing.
    expect(landMult(FACTOR, first.number)).toBe(steps(first.number, first.levels[0]!.level));
    expect(landMult(FACTOR, moved.number)).not.toBe(landMult(FACTOR, first.number));
  });

  const elite = all.find((c) => c.acts.some((a) => a.marks.some((m) => m.cls !== null)))!.elite;
  it(`${elite}, the same body on the two levels: each hit's raw is its class's number, the level's steps and the land's factor`, () => {
    const raws = [first, moved].map((land) => {
      const level = land.levels[0]!.level;
      const hits = warned(elite, land.number, level);
      expect(hits.length, `land ${land.number}: it warns a hit`).toBeGreaterThan(0);
      for (const h of hits) {
        const plain = settingNumber(h.cls.toLowerCase() as SettingName) * steps(land.number, level);
        expect(h.raw, `land ${land.number}: a raw`).toBeDefined();
        expect(h.raw!, `land ${land.number} ${h.cls}`).toBeCloseTo(plain * landMult(FACTOR, land.number));
        expect(h.raw! / plain, `land ${land.number} ${h.cls}`).toBeCloseTo(landMult(FACTOR, land.number));
      }
      return hits;
    });
    // The same card on the later land hurts more than the steps alone make it: by the factor.
    const [a, b] = raws;
    const cls = a![0]!.cls;
    const later = b!.find((h) => h.cls === cls);
    expect(later, 'the same class is warned on both levels').toBeDefined();
    const byStep = steps(moved.number, moved.levels[0]!.level) / steps(first.number, first.levels[0]!.level);
    expect(later!.raw! / a![0]!.raw! / byStep).toBeCloseTo(landMult(FACTOR, moved.number) / landMult(FACTOR, first.number));
  });
});
