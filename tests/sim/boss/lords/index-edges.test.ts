// THE LORDS' DOOR (src/sim/boss/lords/index.ts): what is a lord's goes to the lords' frame, and all else to
// the plain boss module, whole and once. Held after a sweep of the file (Dec 11, 2026, 6:51 AM MT; the
// lead's order ld9: "in a scratch copy change one rule line at a time, see whether a test goes red, and
// write tests for the changes that stood"). The folder's fights are all lords', so the other side of each
// door stood unheld. Here the plain boss module's calls are watched by a spy that does nothing, and each
// door is asked with a fight that is a lord's and with one that is not.
// The spy's answer, the seconds and the hit are the test's own. No number of the game is typed.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EnemyHit, EnemyHitResult, LevelId } from '../../../../src/sim/contract/index';
import { boss } from '../../../../src/sim/boss/index';
import { isLordFight, lords } from '../../../../src/sim/boss/lords/index';
import { TEST_WEAPON, enter, lordBody, lordFight, lordFixture, own, regular } from './helpers';
import type { LordFixture } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

afterEach(() => vi.restoreAllMocks());

/** A level of the fixture's land with a fight on it and no lord's fight: the id, laid as the run's level. */
function plainLevel(f: LordFixture): LevelId {
  const found = f.data.tables.levels.find((l) => l.number === f.land)!.levels.find((l) => l.fights.length > 0 && l.fights.every((x) => x.lord !== true));
  if (!found) throw new Error('the land has no level with a fight that is no lord\'s');
  const id = `LA${f.land}.${found.level}` as LevelId;
  (f.state.meta.start as { level: LevelId }).level = id;
  return id;
}

describe('index.ts, with no lord\'s fight on', () => {
  it('init is the plain boss module\'s, asked once with the same state', () => {
    const f = lordFixture();
    const init = vi.spyOn(boss, 'init').mockImplementation(() => {});
    lords.init(f.state, f.ctx);
    expect(init.mock.calls).toEqual([[f.state, f.ctx]]);
  });

  it('a move is the plain boss module\'s, asked once, and the lords\' frame is not run', () => {
    const f = lordFixture();
    expect(isLordFight(f.state.boss)).toBe(false);
    const move = vi.spyOn(boss, 'move').mockImplementation(() => {});
    const before = structuredClone(f.state);
    lords.move(f.state, f.ctx);
    expect(move.mock.calls).toEqual([[f.state, f.ctx]]);
    expect(f.state).toEqual(before);
  });

  it('a rest is the plain boss module\'s, asked once with the same seconds', () => {
    const f = lordFixture();
    const rest = vi.spyOn(boss, 'rest').mockImplementation(() => {});
    const seconds = f.ctx.data.number('lord_level_length_s');
    const before = structuredClone(f.state);
    lords.rest!(f.state, f.ctx, seconds);
    expect(rest.mock.calls).toEqual([[f.state, f.ctx, seconds]]);
    expect(f.state).toEqual(before);
  });

  it('a hit is the plain boss module\'s and its answer is handed back as it came', () => {
    const f = lordFixture();
    const body = regular(f, { x: 0, y: 0 });
    const answer: EnemyHitResult = { dealt: body.hp, killed: true };
    const damage = vi.spyOn(boss, 'damage').mockReturnValue(answer);
    const hit: EnemyHit = { enemyId: body.id, amount: body.hp, weapon: TEST_WEAPON, crit: false };
    expect(lords.damage(f.state, f.ctx, body, hit)).toBe(answer);
    expect(damage.mock.calls).toEqual([[f.state, f.ctx, body, hit]]);
  });

  it('with no warning due nobody is asked', () => {
    const f = lordFixture();
    const warning = vi.spyOn(boss, 'warning').mockImplementation(() => {});
    f.state.due.bossWarning = null;
    lords.warning(f.state, f.ctx);
    expect(warning.mock.calls).toEqual([]);
    expect(f.state.boss).toBeNull();
  });

  it('a warning of a fight that is no lord\'s is the plain boss module\'s, asked once with the warning still due', () => {
    const f = lordFixture();
    plainLevel(f);
    f.state.due.bossWarning = 0;
    let due: number | null = null;
    const warning = vi.spyOn(boss, 'warning').mockImplementation((state) => { due = state.due.bossWarning; });
    lords.warning(f.state, f.ctx);
    expect(warning.mock.calls).toEqual([[f.state, f.ctx]]);
    expect(due).toBe(0);
    expect(f.state.boss).toBeNull();
  });
});

describe('index.ts, with a lord\'s fight', () => {
  it('his warning is the lords\' frame\'s alone: the plain boss module is not asked', () => {
    const f = lordFixture();
    const warning = vi.spyOn(boss, 'warning').mockImplementation(() => {});
    f.state.due.bossWarning = lordFight(f);
    lords.warning(f.state, f.ctx);
    expect(isLordFight(f.state.boss)).toBe(true);
    expect(f.state.due.bossWarning).toBeNull();
    expect(warning.mock.calls).toEqual([]);
  });

  it('a hit on another body than his is the plain boss module\'s, and its answer is handed back', () => {
    const f = lordFixture();
    const lord = enter(f);
    const ring = f.state.boss!.ring!;
    const body = regular(f, { x: ring.x, y: ring.y + ring.r / 2 });
    expect(body.id).not.toBe(lordBody(f).id);
    const answer: EnemyHitResult = { dealt: body.hp, killed: true };
    const damage = vi.spyOn(boss, 'damage').mockReturnValue(answer);
    const hit: EnemyHit = { enemyId: body.id, amount: body.hp, weapon: TEST_WEAPON, crit: false };
    const hp = lord.hp;
    expect(lords.damage(f.state, f.ctx, body, hit)).toBe(answer);
    expect(damage.mock.calls).toEqual([[f.state, f.ctx, body, hit]]);
    expect(lord.hp).toBe(hp);
    expect(own(f).step).not.toBe('break');
  });
});
