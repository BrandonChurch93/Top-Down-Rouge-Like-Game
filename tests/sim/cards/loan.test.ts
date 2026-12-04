// The loan of a Ride from the reveal schedule (exact-rules E1, E5; A3): `loanAt`, the one function the run's
// start is laid from (`RunStart.loan`). What the cards do with a loan in the start is held by
// loan.real.test.ts; this file holds which weapon a level lends.
//
// The function reads the weapons table of GAME-PLAN-systems.md ("Found, LA4 level 3"), the schedule's owner
// by E1. The tests read the other tellings of the same schedule: the Store's "Opened by" cell of each weapon
// ("Reveal in LA4 level 3", GAME-PLAN-catalogue.md), the worked example J15, and the levels of the data.
// No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, levels, weapons } from '../../../src/data/index';
import type { DataId, LevelId } from '../../../src/sim/index';
import { REVEAL_SCHEDULE, loanAt } from '../../../src/sim/cards/index';
import { ALWAYS_OPEN, WEAPON_IDS } from '../../../src/sim/cards/pool';
import { firstRideStart } from '../../../src/sim/index';
import { worked } from './helpers';
import { CARRIED_FILE_MS } from './helpers';

/** Every test of this file reads the plan's carried tables or kept outputs: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const REVEAL = /^Reveal in (LA\d+) level (\d+)$/;
/** The Store's telling: each weapon it opens by a reveal, and the level. */
const STORE: { weapon: DataId; level: LevelId }[] = WEAPON_IDS.flatMap((weapon) => {
  const m = REVEAL.exec(weapons[weapon]?.store?.['Opened by']?.raw ?? '');
  return m ? [{ weapon, level: `${m[1]}.${m[2]}` as LevelId }] : [];
});
/** Every level of the game, by the data's lands and their levels. */
const LEVELS: LevelId[] = levels.flatMap((land) => land.levels.map((l) => `${land.code}.${l.level}` as LevelId));
const armoury = catalogue['Armoury and build IDs']!;
const shown = (id: DataId) => armoury.items[id]!['Shown name']!.raw;

describe('the loan of a Ride (exact-rules E1, E5)', () => {
  it('the Store opens some weapons by a reveal, each in a level of the game, and no two in one level', () => {
    expect(STORE.length).toBeGreaterThan(0);
    for (const { level } of STORE) expect(LEVELS).toContain(level);
    expect(new Set(STORE.map((s) => s.level)).size).toBe(STORE.length);
  });

  it('nothing bought: a weapon\'s reveal level lends that weapon, as the Store tells it', () => {
    for (const { weapon, level } of STORE) expect(loanAt(level, []), `${shown(weapon)} in ${level}`).toBe(weapon);
  });

  it('the schedule is the found weapons, each once: every weapon that is not in every run\'s pool, and no other', () => {
    const found = WEAPON_IDS.filter((id) => !ALWAYS_OPEN.includes(id));
    expect([...REVEAL_SCHEDULE.map((s) => s.weapon)].sort()).toEqual([...found].sort());
    expect([...REVEAL_SCHEDULE].sort((a, b) => a.weapon.localeCompare(b.weapon))).toEqual([...STORE].sort((a, b) => a.weapon.localeCompare(b.weapon)));
  });

  it('no other level lends it (E5): every level that is no reveal level lends nothing, whatever is bought', () => {
    const reveal = new Set(STORE.map((s) => s.level));
    const others = LEVELS.filter((level) => !reveal.has(level));
    expect(others.length).toBe(LEVELS.length - STORE.length);
    for (const level of others) {
      expect(loanAt(level, []), level).toBeNull();
      expect(loanAt(level, STORE.map((s) => s.weapon)), level).toBeNull();
    }
  });

  it('none in the last land (E1)', () => {
    const last = levels[levels.length - 1]!;
    for (const l of last.levels) expect(loanAt(`${last.code}.${l.level}` as LevelId, [])).toBeNull();
  });

  it('a level that is no level of the game lends nothing', () => {
    const beyond = levels[levels.length - 1]!.number + 1;
    for (const { level } of STORE) expect(loanAt(`LA${beyond}.${level.slice(level.indexOf('.') + 1)}` as LevelId, [])).toBeNull();
  });

  it('once bought it is lent no more (E5); another weapon bought changes nothing', () => {
    for (const { weapon, level } of STORE) {
      const rest = STORE.filter((s) => s.weapon !== weapon).map((s) => s.weapon);
      expect(loanAt(level, [weapon]), `${shown(weapon)} bought`).toBeNull();
      expect(loanAt(level, [...rest, weapon])).toBeNull();
      expect(loanAt(level, rest), `${shown(weapon)} not bought, the rest bought`).toBe(weapon);
      expect(loanAt(level, [...ALWAYS_OPEN])).toBe(weapon);
    }
  });

  it('the worked example J15: its weapon unbought, its level ridden, and that weapon is the loan', () => {
    const j15 = worked('J15');
    const weapon = WEAPON_IDS.find((id) => shown(id) === j15.start.slice(0, j15.start.indexOf(' unbought')))!;
    const level = /Ride (LA\d+\.\d+)/.exec(j15.start)![1] as LevelId;
    expect(weapon).toBeDefined();
    expect(loanAt(level, [])).toBe(weapon);
  });

  it('the first Ride: the start the game lays for it holds what the function answers for its level', () => {
    const start = firstRideStart();
    expect(start.loan).toBe(loanAt(start.level, start.poolUnlocks));
  });
});
