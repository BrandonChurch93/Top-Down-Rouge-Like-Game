// ROW O3303: THREE COUNTS OF THE GAME THAT src/sim/weapons TYPED ARE READ FROM THE DATA BY NAME (the keeper's
// cure lot of Dec 12, 2026, 12:46 AM MT, lent from the weapons' builder: "a test that holds each of the three
// is read by its name from src/data and typed nowhere in src/sim/weapons"; the weapons' builder's word of
// 12:48 AM MT: "read each name at its CALL", "Leave frame.ts as it is", "Red first: the name moved in the
// data's row in memory leaves the weapon unmoved").
// The names are the data builder's (9a5fda18; src/data/views.json, the plan's own words):
//   w_bulwark_bleed_stacks_per_hit_evolved  game-plan/BALANCE-weapons.md, the notes under the Iron Bulwark's ranks
//   w_glaive_chill_stacks                   game-plan/BALANCE-weapons.md, the notes under the Rime Glaive's ranks
//   starter_weapon_rank                     game-plan/GAME-PLAN-systems.md, the run's steps
// Before the cure: src/sim/weapons/iron_bulwark.ts l.87 and src/sim/weapons/rime_glaive.ts l.157 gave the
// frame no count (its default stood for the plan's), and src/sim/weapons/index.ts l.43 typed the rank.
//
// A clause a name, twice: as the data stands the weapon does what the name says; with the name moved in memory
// by one, the weapon moves with it. The value is moved inside the one test, put back in its `finally`, and
// read back after it. The beds stand on the view of 1 BY NAME (helper.ts, BED_VIEW: weaponFixture lays it).
// Every wait is under the helper's bound (runWhile). No number of the game is typed: each count is the
// data's, and the moved one is the data's and one more.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber, settings, views } from '../../../src/data/index';
import type { ProseValueName } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { statusRow } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, runWhile, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const BULWARK = 'iron_bulwark';
const GLAIVE = 'rime_glaive';
const BLEED_STACKS: ProseValueName = 'w_bulwark_bleed_stacks_per_hit_evolved';
const CHILL_STACKS: ProseValueName = 'w_glaive_chill_stacks';
const STARTER_RANK: ProseValueName = 'starter_weapon_rank';
/** The test's own: a step of one (one stack more, one rank more; a list's place to its rank). No number of the game. */
const ONE_MORE = 1;

/** The data's own entry of a name, the thing itself and no copy: what a test moves and puts back. */
const entry = (name: ProseValueName): { value?: number } => views.prose[name];

/** Runs `read` with a name of the data moved by one in memory; the name is put back whatever comes. */
function moved<T>(name: ProseValueName, read: (to: number) => T): T {
  const e = entry(name);
  const was = proseNumber(name);
  try {
    e.value = was + ONE_MORE;
    return read(was + ONE_MORE);
  } finally {
    e.value = was;
  }
}

/** The Bleed stacks that stand on a body: the frame's own list (frame.ts, addBleed), a stack a place. */
const bleedOn = (e: Enemy): number => ((e.status['bleed'] as unknown[] | undefined) ?? []).length;

/** The hits of the weapon that landed on the body on the tick that has just been run. */
const landedNow = (fx: WeaponFixture, e: Enemy): number =>
  fx.hits.filter((h) => h.enemyId === e.id && h.tick === fx.state.clock.tick - ONE_MORE).length;

/**
 * The evolved Iron Bulwark with one body where its wave begins: the Bleed stacks on the body after the first
 * wave hit, and the wave hits that landed on it on that tick.
 */
function bulwarkBleed(): { stacks: number; hits: number } {
  const r = checkRows(BULWARK).find((x) => x.form === 'evolved')!;
  const fx = weaponFixture(BULWARK, r.rank, r.form);
  const way = forward(fx);
  const from = proseNumber('w_bulwark_wave_from_L');
  const foe = still(fx, way.x * from, way.y * from);
  runWhile(fx, () => bleedOn(foe) === 0);
  return { stacks: bleedOn(foe), hits: landedNow(fx, foe) };
}

/** The first rank of the Rime Glaive whose row says Chill (the settings' yes or no a rank). */
const chillRank = (): number => (settings.w_glaive_chill.value as boolean[]).indexOf(true) + ONE_MORE;

/**
 * The Rime Glaive at its first rank that chills, one body a glaive's own radius ahead of the knight: the Chill
 * stacks on the body after the first tick a glaive passes it, and the hits that landed on it on that tick.
 */
function glaiveChill(): { stacks: number; hits: number } {
  const fx = weaponFixture(GLAIVE, chillRank());
  const way = forward(fx);
  const near = settingNumber('w_glaive_radius_L');
  const foe = still(fx, way.x * near, way.y * near);
  const chill = () => statusRow(foe, fx.state.clock.tick).chill;
  runWhile(fx, () => chill() === 0);
  return { stacks: chill(), hits: landedNow(fx, foe) };
}

/** The slot the weapons' own first step lays for the starter, on a run that carries nothing yet. */
function starterSlot(): { item: string; rank: number; starter: string } {
  const starter = weaponFixture(BULWARK, proseNumber(STARTER_RANK)).state.meta.start.loadout.starter;
  const fx = weaponFixture(starter, proseNumber(STARTER_RANK));
  fx.state.build.weapons = [];
  weapons.init(fx.state, fx.ctx);
  const slots = fx.state.build.weapons;
  expect(slots.length).toBe(ONE_MORE);
  return { item: slots[0]!.item, rank: slots[0]!.rank, starter };
}

describe('O3303: three counts of the weapons are the data\'s, read by name', () => {
  it('the premise: the data holds each name as one whole count, and one more of each is a thing the game can hold', () => {
    for (const name of [BLEED_STACKS, CHILL_STACKS, STARTER_RANK]) {
      const n = proseNumber(name);
      expect(Number.isInteger(n) && n > 0, name).toBe(true);
    }
    // One stack more is no more than a body carries; one Chill stack more a hit is still no Freeze by one glaive;
    // one rank more is a rank a weapon has; and a rank of the Glaive chills.
    expect(proseNumber(BLEED_STACKS) + ONE_MORE).toBeLessThanOrEqual(settingNumber('status_bleed_max_stacks'));
    expect(proseNumber(CHILL_STACKS) + ONE_MORE).toBeLessThan(settingNumber('status_chill_stacks_to_freeze'));
    expect(proseNumber(STARTER_RANK) + ONE_MORE).toBeLessThanOrEqual(settingNumber('rank_cap'));
    expect(chillRank()).toBeGreaterThan(0);
  });

  describe(`iron_bulwark.ts l.87: the Bleed stacks a wave hit of the evolved Iron Bulwark lays are ${BLEED_STACKS}`, () => {
    it('as the data stands, one wave hit lays the name\'s count of stacks', () => {
      const got = bulwarkBleed();
      expect(got.hits).toBe(ONE_MORE);
      expect(got.stacks).toBe(proseNumber(BLEED_STACKS));
    });

    it('with the name moved in memory to one stack more, one wave hit lays one stack more', () => {
      const was = proseNumber(BLEED_STACKS);
      const got = moved(BLEED_STACKS, (to) => ({ to, ...bulwarkBleed() }));
      expect(got.to).toBe(was + ONE_MORE);
      expect(got.hits).toBe(ONE_MORE);
      expect(got.stacks).toBe(got.to);
      // Put back: the data reads as it did, and the weapon with it.
      expect(proseNumber(BLEED_STACKS)).toBe(was);
      expect(bulwarkBleed().stacks).toBe(was);
    });
  });

  describe(`rime_glaive.ts l.157: the Chill stacks a hit of the Rime Glaive lays are ${CHILL_STACKS}`, () => {
    it('as the data stands, each hit of a glaive lays the name\'s count of stacks', () => {
      const got = glaiveChill();
      expect(got.hits).toBeGreaterThan(0);
      expect(got.stacks).toBe(got.hits * proseNumber(CHILL_STACKS));
    });

    it('with the name moved in memory to one stack more, each hit lays one stack more', () => {
      const was = proseNumber(CHILL_STACKS);
      const got = moved(CHILL_STACKS, (to) => ({ to, ...glaiveChill() }));
      expect(got.to).toBe(was + ONE_MORE);
      expect(got.hits).toBeGreaterThan(0);
      // The premise of the count: the hits of this tick, each one stack more, are still no Freeze (a Freeze
      // takes the stacks off the body and the count with them).
      expect(got.hits * got.to).toBeLessThan(settingNumber('status_chill_stacks_to_freeze'));
      expect(got.stacks).toBe(got.hits * got.to);
      // Put back: the data reads as it did, and the weapon with it.
      expect(proseNumber(CHILL_STACKS)).toBe(was);
      const after = glaiveChill();
      expect(after.stacks).toBe(after.hits * was);
    });
  });

  describe(`index.ts l.43: the rank the starter weapon comes into the build at is ${STARTER_RANK}`, () => {
    it('as the data stands, the weapons\' first step lays the starter at the name\'s rank', () => {
      const got = starterSlot();
      expect(got.item).toBe(got.starter);
      expect(got.rank).toBe(proseNumber(STARTER_RANK));
    });

    it('with the name moved in memory to one rank more, the starter comes in one rank higher', () => {
      const was = proseNumber(STARTER_RANK);
      const got = moved(STARTER_RANK, (to) => ({ to, ...starterSlot() }));
      expect(got.to).toBe(was + ONE_MORE);
      expect(got.item).toBe(got.starter);
      expect(got.rank).toBe(got.to);
      // Put back: the data reads as it did, and the weapons' first step with it.
      expect(proseNumber(STARTER_RANK)).toBe(was);
      expect(starterSlot().rank).toBe(was);
    });
  });
});
