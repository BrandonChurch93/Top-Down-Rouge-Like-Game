// A STAND THAT BREAKS A RECOVERY, ON EVERY ROLE OF MINE (src/sim/boss/marksman.ts, bombardier.ts,
// skylord.ts, warlord.ts, runner.ts), found by the sweep the lead asked for (br176 of Dec 10, 2026, 3:28 PM
// MT, and his br178 of 4:46 PM MT: "go on with the sweep as a second head of tests alone").
//
// The sweep: a seeded sample of the small changes of one sign of runner.ts, one at a time, against the
// tests of tests/sim/boss that read the Runner and the tests of the beats. One that stood with every such
// test green (the word the role gives for what a stand broke off, `cut`: an attack's name read as the run)
// is held here for every role, since each role gives such a word:
//   A HIT ITS SIGNATURE ANSWERS WITH A STAND, TOLD IN THE RECOVERY OF AN ATTACK OF THE KIT (beat.ts, `hit`;
//   the recovery is not `busy`): the stand begins at once; the recovery is over with it; and when the stand
//   ends the loop goes on with what follows that attack, the same place of the same loop the recovery's own
//   end would have led to (the change: the Runner played the broken attack's place again).
// No number of the game is typed here: the test's own seconds are stand-ins.
import { describe, expect, it, vi } from 'vitest';
import { kitCardNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import type { BeatEnd, BeatSeams, BeatsOwn } from '../../../src/sim/boss/beat';
import { ownOf } from '../../../src/sim/boss/role';
import type { Frame, LoopOwn, Role, RoleName, Signature } from '../../../src/sim/boss/role';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import { skylord } from '../../../src/sim/boss/skylord';
import { warlord } from '../../../src/sim/boss/warlord';
import { fightOf, rideTo, roleFixture, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, and
 * read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture;

const NONE = 0;
const ONE = 1;
const TWICE = 2;
/** The test's own seconds: a stand-in, no number of the game. */
const OPEN_S = 1;
/** What the test's signature answers a hit with: a stand, open for the test's own time. */
const END: BeatEnd = { openS: OPEN_S, coins: NONE, skip: NONE, slowTo: null };

interface Case {
  name: RoleName;
  make(seams: BeatSeams): (frame: Frame) => Role;
}

const sign = <S>(role: RoleName, seams: S): Signature<S> => ({ land: fightOf(role, false).land, role, name: 'a test', key: 'test', seams });

const CASES: Case[] = [
  { name: 'Marksman', make: (seams) => (frame) => marksman(frame, [sign('Marksman', seams)]) },
  { name: 'Bombardier', make: (seams) => (frame) => bombardier(frame, [sign('Bombardier', seams)]) },
  { name: 'Skylord', make: (seams) => (frame) => skylord(frame, [sign('Skylord', seams)]) },
  { name: 'Warlord', make: (seams) => (frame) => warlord(frame, [sign('Warlord', seams)]) },
  { name: 'Runner', make: (seams) => (frame) => runner(frame, [sign('Runner', seams)]) },
];

const bag = (f: F) => ownOf<LoopOwn & BeatsOwn>(f.fight, f.role.key);

/** A role with the test's seams; every way-out check passes. */
function fixture(c: Case, seams: BeatSeams): F {
  const f = roleFixture(c.make(seams), c.name);
  f.answer = () => true;
  return f;
}

/**
 * What the rider does before a tick (as tests/sim/boss/beat.test.ts drives the three): he chases the Runner
 * (he rides where it rode a few ticks ago, nearer than every card's range), so that its cards' When hold;
 * before the other roles he stands.
 */
function driver(c: Case, f: F): () => void {
  if (c.name !== 'Runner') return () => undefined;
  const trail: Vec[] = [];
  const nearest = Math.min(...(['R1', 'R2', 'R3', 'R4'] as const).map((k) => kitCardNumber(k, 'When', 'within_L')));
  const pace = f.data.number('speed_run') * f.data.number('knight_ride_speed_L_s');
  const lag = Math.max(ONE, Math.round((nearest / TWICE / pace) * f.data.stepHz));
  return () => {
    if (bag(f).phase === 'beat') return;
    trail.push({ ...f.body.pos });
    if (trail.length > lag) rideTo(f, trail[trail.length - ONE - lag]!);
  };
}

/** Run, the rider driven, until a thing holds. */
function run(f: F, drive: () => void, holds: () => boolean, what: string): void {
  until(f, () => {
    if (holds()) return true;
    drive();
    return false;
  }, what);
}

/** Where a role's loop is: its phase, its attack, its place and its loop. */
const placeOf = (f: F) => {
  const o = bag(f);
  return { phase: o.phase, attack: o.attack, step: o.step, loop: o.loop };
};

describe.each(CASES)('a hit on the $name its signature answers with a stand, told in the recovery of an attack of the kit', (c) => {
  /** Two fights of the role driven the same way to the first tick of a recovery. */
  function pair() {
    const seams: BeatSeams = {};
    const plain = fixture(c, {});
    const hit = fixture(c, seams);
    const drives = [driver(c, plain), driver(c, hit)] as const;
    run(plain, drives[NONE], () => bag(plain).phase === 'recovery', 'a recovery');
    run(hit, drives[ONE], () => bag(hit).phase === 'recovery', 'a recovery');
    expect(placeOf(hit)).toEqual(placeOf(plain));
    return { seams, plain, hit, drives };
  }

  it('the stand begins at once, and when it ends the loop goes on with what follows that attack, as the recovery\'s own end leads to', () => {
    const { seams, plain, hit, drives } = pair();
    const broken = placeOf(hit);
    // The one not hit: what its recovery's end leads to.
    run(plain, drives[NONE], () => bag(plain).phase !== 'recovery', 'the recovery\'s end');
    const follows = placeOf(plain);
    expect(follows).not.toEqual(broken);
    // The one hit: the stand at once, open for the test's time; nothing is kept.
    seams.hit = () => END;
    hit.role.hit!(hit.state, hit.ctx, hit.fight, hit.body, ONE);
    seams.hit = undefined;
    expect(bag(hit).phase).toBe('beat');
    expect(bag(hit).inter).toMatchObject({ part: 'stand', next: broken.attack, instead: true });
    expect(bag(hit).queued).toBeNull();
    expect(hit.fight.open).toBe(true);
    expect(hit.fight.openUntil).toBe(hit.state.clock.tick + hit.ctx.ticks(OPEN_S));
    run(hit, drives[ONE], () => bag(hit).phase !== 'beat', 'the stand\'s end');
    expect(hit.fight.open && bag(hit).phase !== 'opening').toBe(false);
    expect(placeOf(hit)).toEqual(follows);
  });
});

describe('the Runner\'s knives (card R2; runner.ts, `cut`)', () => {
  const C = CASES.find((c) => c.name === 'Runner')!;

  it('its bag holds no knife of a Knife Flick the stand broke the recovery of', () => {
    const seams: BeatSeams = {};
    const f = fixture(C, seams);
    run(f, driver(C, f), () => bag(f).phase === 'recovery' && bag(f).attack === 'flick', 'the Knife Flick\'s recovery');
    expect(runnerOwn(f.fight).knives.length).toBeGreaterThan(NONE);
    seams.hit = () => END;
    f.role.hit!(f.state, f.ctx, f.fight, f.body, ONE);
    expect(bag(f).phase).toBe('beat');
    expect(runnerOwn(f.fight).knives).toEqual([]);
    expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
  });
});
