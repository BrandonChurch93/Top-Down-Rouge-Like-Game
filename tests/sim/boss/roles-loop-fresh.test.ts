// A LOOP THAT BEGINS AFTER A BEAT OR A STAND IN THE OPENING'S PLACE BEGINS FRESH, ON EVERY ROLE OF MINE
// (src/sim/boss/marksman.ts, bombardier.ts, skylord.ts, warlord.ts, runner.ts), found by the sweep the lead
// asked for (br176 of Dec 10, 2026, 3:28 PM MT, and his br178 of 4:46 PM MT: "go on with the sweep as a
// second head of tests alone").
//
// The sweep: a seeded sample of the small changes of one sign of runner.ts, one at a time, against the
// tests of tests/sim/boss that read the Runner and the tests of the beats. One that stood with every such
// test green (`bt.fresh` dropped where the role is told to go on in the opening's place) is held here for
// every role, since each role has that line:
//   A LOOP BEGINS: NOTHING WAS PLAYED IN IT (beat.ts, `fresh`; Joint.last "the attack or beat played last
//   in this loop", Joint.nth). Where the opening ends of itself, where a signature's beat is played in the
//   place of the loop's opening, and where a stand breaks the opening off, the next loop is the next by
//   number and the first joint it asks at names nothing played before it (the change: the new loop's first
//   joint named the old loop's last attack, or the beat, as played in it, so a beat a signature plays once
//   a loop came no more).
// No number of the game is typed here: the test's own seconds and lengths are stand-ins.
import { describe, expect, it, vi } from 'vitest';
import { kitCardNumber } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import type { Beat, BeatEnd, BeatSeams, BeatsOwn, Joint } from '../../../src/sim/boss/beat';
import { ownOf } from '../../../src/sim/boss/role';
import type { Frame, LoopOwn, Role, RoleName, Signature } from '../../../src/sim/boss/role';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import { runner } from '../../../src/sim/boss/runner';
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
/** The test's own seconds and lengths: stand-ins, no number of the game. */
const T = { tell: 1 / 2, strike: 1 / 4, recovery: 1 / 4 };
const R = 3 / 8;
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

/** The test's beat: a danger mark at the body, in the place of what was about to begin. */
function beatOf(body: Enemy): Beat {
  return {
    name: 'B',
    marks: [{ shape: { kind: 'circle', x: body.pos.x, y: body.pos.y, r: R }, class: 'Hit' }],
    clearOf: null, tellS: T.tell, strikeS: T.strike, recoveryS: T.recovery, openS: NONE, instead: true, by: body.id, face: null, helpers: null,
  };
}

describe.each(CASES)('the $name\'s loop after its first', (c) => {
  it('a beat of its signature in the place of the opening: the next loop is the second, and its first joint names nothing played before it', () => {
    const joints: Joint[] = [];
    const seams: BeatSeams = {
      beat(_state, _ctx, _fight, body, joint) {
        joints.push({ ...joint });
        return joint.next === 'opening' && joint.loop === NONE ? beatOf(body) : null;
      },
    };
    const f = fixture(c, seams);
    const drive = driver(c, f);
    run(f, drive, () => bag(f).phase === 'beat', 'the beat in the opening\'s place');
    const asked = joints.length;
    expect(joints[asked - ONE]).toMatchObject({ next: 'opening', loop: NONE });
    expect(bag(f).inter).toMatchObject({ name: 'B', next: 'opening', instead: true });
    run(f, drive, () => joints.length > asked, 'the next joint');
    expect(joints[asked]).toMatchObject({ last: '', nth: NONE, loop: ONE });
    expect(bag(f).loop).toBe(ONE);
  });

  it('a stand that breaks the opening off: the next loop is the second, and its first joint names nothing played before it', () => {
    const joints: Joint[] = [];
    const seams: BeatSeams = {
      beat(_state, _ctx, _fight, _body, joint) {
        joints.push({ ...joint });
        return null;
      },
    };
    const f = fixture(c, seams);
    const drive = driver(c, f);
    run(f, drive, () => bag(f).phase === 'opening', 'the opening');
    expect(bag(f).loop).toBe(NONE);
    const asked = joints.length;
    expect(asked).toBeGreaterThan(NONE);
    seams.hit = () => END;
    f.role.hit!(f.state, f.ctx, f.fight, f.body, ONE);
    seams.hit = undefined;
    expect(bag(f).phase).toBe('beat');
    expect(bag(f).inter).toMatchObject({ part: 'stand', next: 'opening', instead: true });
    run(f, drive, () => joints.length > asked, 'the next joint');
    expect(joints[asked]).toMatchObject({ last: '', nth: NONE, loop: ONE });
    expect(bag(f).loop).toBe(ONE);
  });

  it('the opening\'s own end: the next loop is the second, and its first joint names nothing played before it', () => {
    const joints: Joint[] = [];
    const seams: BeatSeams = {
      beat(_state, _ctx, _fight, _body, joint) {
        joints.push({ ...joint });
        return null;
      },
    };
    const f = fixture(c, seams);
    const drive = driver(c, f);
    run(f, drive, () => joints.some((j) => j.loop === ONE), 'the second loop\'s first joint');
    const first = joints.findIndex((j) => j.loop === ONE);
    expect(joints[first - ONE]).toMatchObject({ next: 'opening', loop: NONE });
    expect(joints[first - ONE]!.last).not.toBe('');
    expect(joints[first]).toMatchObject({ last: '', nth: NONE, loop: ONE });
  });
});
