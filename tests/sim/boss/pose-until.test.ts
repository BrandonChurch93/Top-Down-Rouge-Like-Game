// THE END OF A ROLE'S POSE REACHES THE BODY'S ACT (the keeper's row O3560; kit/REQUESTS.md R163).
//
// role.ts, LoopOwn.poseUntil: "The tick the stretch of `pose` ends, where the role knows it; it may be another
// tick than the phase's own end". The scene makes a body's item from the body's act (its `until`), and a
// painter whose keys of a stretch are counted back from its end reads that tick alone (the Powder-Badger's
// hunt, src/world/bodies/big/big.ts, `posed`). The frame's line of showFight (src/sim/boss/index.ts, the boss
// builder's; laid by the roles' builder on his yes by path of Dec 13, 2026, 2:17 AM MT) hands the bag's end on
// as the act's end WHILE A POSE STANDS, and the phase's end else.
//
// Asked here of the frame itself, on the boss's fixture, with a word and a tick of the test that no role
// says (as tests/sim/boss/pose.test.ts asks of the word): the frame hands on whatever the bag says.
//  - a pose with its end: the act's end is the pose's; its state and its first tick stay the phase's;
//  - an end with no pose: the act's end is the phase's (an end is the end of a pose, or of nothing);
//  - a pose with no end: the phase's, as before this row;
//  - both gone: the phase's.
// That the Badger's bag says the word and its end is held by tests/sim/boss/bombardier-la1-lost-pose.test.ts.
// No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { FRAME } from '../../../src/sim/boss/index';
import { ownOf } from '../../../src/sim/boss/role';
import type { LoopOwn } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import type { EnemyAct } from '../../../src/sim/contract/index';
import { bossFixture, enter, own, tick, until } from './helpers';
import { fightOf } from './role-helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands
 * on vitest's own). The tests play the boss's fixture, not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The state of an act a role's phase reads as (as tests/sim/boss/pose.test.ts). */
function stateOf(phase: string): EnemyAct['state'] {
  if (phase === 'tell' || phase === 'strike') return phase;
  return phase === 'recovery' ? 'recover' : 'move';
}

describe('the end of a role\'s pose reaches the body\'s act (O3560; role.ts, LoopOwn.poseUntil; index.ts, showFight)', () => {
  it('a bag that says a pose and its end: the act\'s end is the pose\'s, its state and first tick the phase\'s; an end with no pose, a pose with no end, and neither: the phase\'s end', () => {
    // A word and a tick of the test, said by no role: the frame hands on whatever the bag says.
    const WORD = 'a pose of the test';
    const where = fightOf('Marksman', false);
    const f = bossFixture({ level: where.level });
    const b = enter(f, where.fight);
    const role = rolesOn(FRAME)['Marksman']!;
    until(f, () => own(f).phase === 'role', 'the entry\'s end');
    const bag = ownOf<LoopOwn>(f.state.boss!, role.key);
    expect('pose' in bag).toBe(false);
    expect('poseUntil' in bag).toBe(false);
    tick(f);
    expect(b.act).toMatchObject({ state: stateOf(bag.phase), since: bag.from, until: bag.until });
    /** A tick past the phase's own end, by the warning's length: another tick than the phase's, whatever the phase. */
    const later = () => bag.until + f.ctx.ticks(f.data.number('boss_warning_s'));

    // A pose with its end.
    bag.pose = WORD;
    bag.poseUntil = later();
    const end = bag.poseUntil;
    tick(f);
    expect(ownOf<LoopOwn>(f.state.boss!, role.key).poseUntil, 'the role leaves the bag\'s end as it was written').toBe(end);
    expect(end).not.toBe(bag.until);
    expect(f.state.boss!.pose).toBe(WORD);
    expect(b.act!.until, 'a pose with its end: the act ends with the pose').toBe(end);
    expect(b.act).toMatchObject({ state: stateOf(bag.phase), since: bag.from });

    // An end with no pose.
    delete bag.pose;
    tick(f);
    expect(bag.poseUntil).toBe(end);
    expect(f.state.boss!.pose).toBe(bag.phase);
    expect(b.act!.until, 'an end with no pose: the act ends with the phase').toBe(bag.until);
    expect(bag.until).not.toBe(end);

    // A pose with no end.
    delete bag.poseUntil;
    bag.pose = WORD;
    tick(f);
    expect(f.state.boss!.pose).toBe(WORD);
    expect(b.act).toMatchObject({ state: stateOf(bag.phase), since: bag.from, until: bag.until });

    // Neither.
    delete bag.pose;
    tick(f);
    expect(f.state.boss!.pose).toBe(bag.phase);
    expect(b.act).toMatchObject({ state: stateOf(bag.phase), since: bag.from, until: bag.until });
  });
});
