// OWED O737: the wave's two land factors (game-plan/BALANCE.md l.254 to l.261). "From land 4 ... lands 4 to
// 8 carry one extra factor each ... Lands 1 to 3 are 1 in every row. Each is a named per-land tuple":
// `wave_dmg_land_mult`, "Damage of wave enemies, levels 1 to 9"; `lord_wave_dmg_land_mult`, "Damage of wave
// enemies in the lord level". Until this rev no line of the sim read either (the lead's ruling of Dec 3,
// 2026, 3:30 PM MT: the wave's two are the rider's; of 5:05 PM MT: one function, put in classDamage).
// No number of the game is typed: each factor is read from the plan's own table (the kept table L256 of
// BALANCE) and held against the data's columns; the lands and the levels are the data's.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { levelId, makeFixture, waveDamageMult } from '../../../src/sim/contract/index';
import type { DamageClass, Fixture, Hazard, LevelRef, Shape, SimEvent } from '../../../src/sim/contract/index';
import { classDamage, rider } from '../../../src/sim/rider/index';
import { ROOT, body, hazard, planTables } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const WAVE = 'wave_dmg_land_mult';
const LORD = 'lord_wave_dmg_land_mult';
type Row = typeof WAVE | typeof LORD;

/** The plan's table of the six factors: its header and the row of a setting, as the plan writes them. */
const TABLE = planTables('BALANCE').find((t) => t.rows.some((r) => r[0] === '`' + WAVE + '`'))!;
/** The plan's factor of a row for a land: the cell under "Land k", or 1 where the table has no such column. */
function planned(row: Row, land: number): number {
  const at = TABLE.header.indexOf(`Land ${land}`);
  return at < 0 ? 1 : Number(TABLE.rows.find((r) => r[0] === '`' + row + '`')![at]);
}
/** The lands of the table's columns. */
const TUNED = TABLE.header.map((h) => /^Land (\d+)$/.exec(h)).filter((m) => m !== null).map((m) => Number(m[1]));

const bed = (): Fixture => makeFixture({ modules: { rider } });
/** Every level the data holds, land by land, and whether a lord fights on it. */
function levels(f: Fixture): { ref: LevelRef; lord: boolean }[] {
  const all: { ref: LevelRef; lord: boolean }[] = [];
  const held = (ref: LevelRef): boolean => {
    try {
      f.ctx.data.level(levelId(ref));
      return true;
    } catch {
      return false;
    }
  };
  for (let land = 1; held({ land, level: 1 }); land++) {
    for (let level = 1; held({ land, level }); level++) {
      all.push({ ref: { land, level }, lord: f.ctx.data.level(levelId({ land, level })).fights.some((x) => x.row.lord === true) });
    }
  }
  return all;
}
/** A knight on a level, with health for a blow of any class there. */
function on(ref: LevelRef): Fixture {
  const f = bed();
  f.state.meta.level = { ...ref };
  f.state.build.derived.maxHp = f.state.rider.maxHp + classDamage(f.state, f.ctx, 'Crushing', 'enemies') * TWO;
  f.state.clock.tick = 1;
  return f;
}
const over = (f: Fixture): Shape => ({ kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: settingNumber('rider_hurt_radius_L') });
type Landed = Extract<SimEvent, { type: 'riderHit' }>;
/** Step 10 on this tick: the one hit that landed in it. */
function struck(f: Fixture): Landed {
  rider.takeHits(f.state, f.ctx);
  const hits = f.ctx.takeEvents().filter((e): e is Landed => e.type === 'riderHit');
  expect(hits.length).toBe(1);
  return hits[0]!;
}
const CLASSES: DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];

describe('the plan and the data (BALANCE.md l.254 to l.261)', () => {
  it('the plan\'s lines are as this file reads them', () => {
    const plan = readFileSync(join(ROOT, 'game-plan', 'BALANCE.md'), 'utf8');
    expect(plan).toContain('Lands 1 to 3 are 1 in every row.');
    expect(plan).toContain('| Damage of wave enemies, levels 1 to 9 |');
    expect(plan).toContain('| Damage of wave enemies in the lord level |');
    expect(readFileSync(join(ROOT, 'game-plan', 'model', 'balance_model.py'), 'utf8')).toContain('Wave damage and crowd act on the waves only, not on boss or lord hits.');
  });

  it('the data holds each row by the plan\'s columns, each cell the plan\'s number, and no column for a land the table does not write', () => {
    const f = bed();
    expect(TUNED.length).toBeGreaterThan(0);
    for (const row of [WAVE, LORD] as const) {
      const columns = f.ctx.data.columns(row);
      expect(Object.keys(columns)).toEqual(TUNED.map((land) => `Land ${land}`));
      for (const land of TUNED) {
        expect(columns[`Land ${land}`]).toBe(planned(row, land));
        expect(planned(row, land)).toBeGreaterThan(0);
      }
    }
    // The lands the table does not write are the first lands, the plan's "Lands 1 to 3".
    const first = Math.min(...TUNED);
    expect(readFileSync(join(ROOT, 'game-plan', 'BALANCE.md'), 'utf8')).toContain(`Lands 1 to ${first - 1} are 1 in every row.`);
  });

  it('every land of the data has one level a lord fights on, its last; the test rides both kinds in every land', () => {
    const all = levels(bed());
    const lands = [...new Set(all.map((l) => l.ref.land))];
    expect(lands.length).toBeGreaterThan(Math.max(...TUNED) - 1);
    for (const land of lands) {
      const mine = all.filter((l) => l.ref.land === land);
      expect(mine.filter((l) => l.lord).map((l) => l.ref.level)).toEqual([mine.length]);
    }
  });
});

describe('waveDamageMult: the factor of a level', () => {
  it('on every level of the data: the plan\'s `wave_dmg_land_mult` of the land, on the lord level its `lord_wave_dmg_land_mult`, and 1 in a land the table does not write', () => {
    const f = bed();
    let tuned = 0;
    let differ = 0;
    for (const { ref, lord } of levels(f)) {
      f.state.meta.level = { ...ref };
      const want = planned(lord ? LORD : WAVE, ref.land);
      expect(waveDamageMult(f.state, f.ctx), levelId(ref)).toBe(want);
      if (!TUNED.includes(ref.land)) expect(want).toBe(1);
      else tuned += 1;
      if (planned(LORD, ref.land) !== planned(WAVE, ref.land)) differ += 1;
    }
    // The test bites: lands with a factor were asked, and in some the two rows differ.
    expect(tuned).toBeGreaterThan(0);
    expect(differ).toBeGreaterThan(0);
  });
});

describe('classDamage: the wave\'s strike takes the factor, and no other does', () => {
  it('with the owner \'enemies\' it is the class\'s damage of the level times the level\'s factor, for every class on every level; with no owner or a boss\'s, the class\'s damage alone', () => {
    const f = bed();
    for (const { ref, lord } of levels(f)) {
      f.state.meta.level = { ...ref };
      const mult = planned(lord ? LORD : WAVE, ref.land);
      for (const cls of CLASSES) {
        const bare = settingNumber(cls.toLowerCase() as 'graze') * (1 + settingNumber('level_dmg_step') * (ref.level - 1)) * (1 + settingNumber('land_dmg_step') * (ref.land - 1));
        expect(classDamage(f.state, f.ctx, cls)).toBe(bare);
        expect(classDamage(f.state, f.ctx, cls, 'boss')).toBe(bare);
        expect(classDamage(f.state, f.ctx, cls, 'enemies')).toBe(bare * mult);
      }
    }
  });
});

describe('step 10: what lands on him', () => {
  /** One level of each kind in every land: its first, and the one its lord fights on. */
  const kinds = (f: Fixture): { ref: LevelRef; lord: boolean }[] => levels(f).filter((l) => l.lord || l.ref.level === 1);

  it('a wave body\'s touch lands with the factor on: its class\'s damage of the level times the plan\'s number, in every land, on a level of the wave and on the lord\'s', () => {
    let more = 0;
    for (const { ref, lord } of kinds(bed())) {
      const f = on(ref);
      body(f, f.state.rider.pos.x, f.state.rider.pos.y, { contactClass: 'Hit' });
      const hit = struck(f);
      const bare = classDamage(f.state, f.ctx, 'Hit');
      expect(hit.raw, levelId(ref)).toBe(bare * planned(lord ? LORD : WAVE, ref.land));
      if (hit.raw > bare) more += 1;
    }
    expect(more).toBeGreaterThan(0);
  });

  it('a wave\'s hazard that names no raw lands with the factor on; one that names its raw lands with that number, whole', () => {
    for (const { ref, lord } of kinds(bed())) {
      const mult = planned(lord ? LORD : WAVE, ref.land);
      const f = on(ref);
      hazard(f, over(f), 'Heavy');
      expect(struck(f).raw, levelId(ref)).toBe(classDamage(f.state, f.ctx, 'Heavy') * mult);
      // Its maker's number, by the contract's word and by the older bag: neither is multiplied again.
      const given = classDamage(f.state, f.ctx, 'Graze');
      for (const more of [{ raw: given }, { own: { raw: given } }] as Partial<Hazard>[]) {
        const g = on(ref);
        hazard(g, over(g), 'Heavy', more);
        expect(struck(g).raw, levelId(ref)).toBe(given);
      }
    }
  });

  it('a boss\'s body and a boss\'s hazard land without it, in every land ("not on boss or lord hits")', () => {
    for (const { ref } of kinds(bed())) {
      const f = on(ref);
      body(f, f.state.rider.pos.x, f.state.rider.pos.y, { contactClass: 'Hit', owner: 'boss' });
      expect(struck(f).raw, levelId(ref)).toBe(classDamage(f.state, f.ctx, 'Hit'));
      const g = on(ref);
      hazard(g, over(g), 'Heavy', { owner: 'boss' });
      expect(struck(g).raw, levelId(ref)).toBe(classDamage(g.state, g.ctx, 'Heavy'));
    }
  });
});
