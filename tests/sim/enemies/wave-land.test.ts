// O737 (ruled by the lead, Dec 3, 2026, 5:05 PM MT): the damage of the wave's enemies takes the land's factor
// of the plan (game-plan/BALANCE.md l.254: "lands 4 to 8 carry one extra factor each ... Lands 1 to 3 are 1
// in every row"; l.258 `wave_dmg_land_mult`, "Damage of wave enemies, levels 1 to 9"; l.261
// `lord_wave_dmg_land_mult`, "Damage of wave enemies in the lord level") in the raw of every hazard the
// enemies' module lays (Host.raw). Every expected number is read from the data or computed from settings.
import { describe, expect, it } from 'vitest';
import { landMult, levels, settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { levelId, makeFixture, waveDamageMult } from '../../../src/sim/contract/index';
import type { DamageClass } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, hostOf } from '../../../src/sim/enemies/index';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { hazardsOf, makeBed } from './driver';

const { data } = makeFixture();
/** Every level of the plan, as the data holds it. */
const all = levels.flatMap((land) => land.levels.map((row) => data.level(levelId({ land: land.number, level: row.level }))));
const CLASSES: readonly DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];
const steps = (land: number, level: number): number => (1 + settingNumber('level_dmg_step') * (level - 1)) * (1 + settingNumber('land_dmg_step') * (land - 1));

describe('the land\'s factor on the damage of the wave\'s enemies (BALANCE.md l.254 to l.261)', () => {
  it('every level of every land: the raw of each class carries `wave_dmg_land_mult` on levels 1 to 9 and `lord_wave_dmg_land_mult` in the lord level', () => {
    const bed = makeBed();
    const moved: string[] = [];
    let lords = 0;
    for (const level of all) {
      const lord = level.fights.some((f) => f.row.lord === true);
      const factor = landMult(lord ? 'lord_wave_dmg_land_mult' : 'wave_dmg_land_mult', level.land);
      bed.state.meta.level = { land: level.land, level: level.level };
      const host = hostOf(bed.state, bed.ctx);
      for (const cls of CLASSES) {
        const plain = settingNumber(cls.toLowerCase() as SettingName) * steps(level.land, level.level);
        expect(host.raw(cls), `${level.id} ${cls}`).toBeCloseTo(plain * factor);
        expect(host.raw(cls) / plain, `${level.id} ${cls}`).toBeCloseTo(factor);
      }
      if (lord) lords += 1;
      if (factor !== 1) moved.push(`${level.id} x${factor}`);
    }
    // The plan's own words: a lord level in every land, and lands 1 to 3 are 1 in every row.
    expect(lords).toBe(levels.length);
    expect(moved.length).toBeGreaterThan(0);
    for (const level of all) if (landMult('wave_dmg_land_mult', level.land) === 1 && landMult('lord_wave_dmg_land_mult', level.land) === 1) expect(moved.some((m) => m.startsWith(`${level.id} `))).toBe(false);
    console.log(`O737: the land's factor on the wave's damage, the levels it moves (${moved.length} of ${all.length}): ${moved.join(', ')}`);
  });

  it('a hazard the module lays holds it: a Boar Raider\'s Hook on the first level the factor moves', () => {
    const level = all.find((l) => landMult('wave_dmg_land_mult', l.land) !== 1 && !l.fights.some((f) => f.row.lord === true))!;
    const bed = makeBed();
    bed.state.meta.level = { land: level.land, level: level.level };
    const id = bodyId(bed.data, 'LA1', 'Boar Raider');
    const card = bodyDef(bed.data, id, 'regular').cards[0]!;
    const rider = bed.state.rider.pos;
    const e = bed.put(id, 'regular', { x: rider.x + (card.minL + card.rangeL) / 2, y: rider.y });
    const raws = new Map<number, { cls: DamageClass; raw: number | undefined }>();
    bed.step(bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(settingNumber('despawn_far_delay_s')), () => {
      for (const h of hazardsOf(bed, e)) raws.set(h.id, { cls: h.class, raw: h.raw });
    });
    expect(raws.size).toBeGreaterThan(0);
    for (const h of raws.values()) {
      expect(h.raw).toBeCloseTo(settingNumber(h.cls.toLowerCase() as SettingName) * steps(level.land, level.level) * landMult('wave_dmg_land_mult', level.land));
    }
  });

  it('O737, the ONE place (the lead\'s rulings of Dec 3, 2026, 5:05 PM and 5:27 PM MT): the module calls the contract\'s waveDamageMult, and no file of its own names the two rows or keeps a factor of its own', () => {
    const dir = join(import.meta.dirname, '..', '..', '..', 'src', 'sim', 'enemies');
    const files = readdirSync(dir).filter((f) => f.endsWith('.ts'));
    const index = readFileSync(join(dir, 'index.ts'), 'utf8');
    expect(index.includes(`${waveDamageMult.name}(state, ctx)`)).toBe(true);
    for (const f of files) {
      const code = readFileSync(join(dir, f), 'utf8');
      expect(code.includes('wave_dmg_land_mult'), f).toBe(false);
      expect(code.includes('waveLandFactor'), f).toBe(false);
    }
    // And it is the same number as the two rows give, on every level.
    for (const level of all) {
      const bed = makeBed();
      bed.state.meta.level = { land: level.land, level: level.level };
      const lord = level.fights.some((f) => f.row.lord === true);
      expect(waveDamageMult(bed.state, bed.ctx), level.id).toBe(landMult(lord ? 'lord_wave_dmg_land_mult' : 'wave_dmg_land_mult', level.land));
    }
  });
});
