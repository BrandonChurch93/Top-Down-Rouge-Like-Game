// A BEAT WITH NO WAY OUT IN THE PLACE OF A REST OR OF AN OPENING: THE REST, THE OPENING, IS PLAYED, ON EVERY
// ROLE OF MINE (src/sim/boss/marksman.ts, bombardier.ts, skylord.ts, warlord.ts, runner.ts; the hosts'
// `plain`), found by the sweep the lead asked for (br176 of Dec 10, 2026, 3:28 PM MT, and his br178 of
// 4:46 PM MT: "go on with the sweep as a second head of tests alone").
//
// The sweep: a second seeded sample of the small changes of one sign of warlord.ts, one at a time, against
// the tests of tests/sim/boss that read the Warlord and the tests of the beats. One that stood with every
// such test green (`plain` answering yes for a rest or an opening) is held here for every role, since each
// role has that line:
//   NO WAY OUT OF A BEAT (LR29; ENEMIES-bosses.md l.144): "the plain attack where the beat asks it"
//   (Beat.elsePlain) stands in an ATTACK's place. A rest and an opening are no attacks: where such a beat
//   was to stand in the place of the land's rest or of the opening, nothing is laid, the role is told
//   nothing was played, and the rest, the opening, begins on that tick as with no beat (the change: the
//   role was told its plain attack was played and none was, so the loop stood where it was).
// No number of the game is typed here: the test's own seconds and lengths are stand-ins.
import { describe, expect, it, vi } from 'vitest';
import { kitCardNumber } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import type { Beat, BeatSeams, BeatsOwn, Joint } from '../../../src/sim/boss/beat';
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
interface Case {
  name: RoleName;
  /** The phase its opening begins with, where that is not the opening itself (the Skylord flies to the middle first). */
  toOpening?: string;
  make(seams: BeatSeams): (frame: Frame) => Role;
}

const sign = <S>(role: RoleName, seams: S): Signature<S> => ({ land: fightOf(role, false).land, role, name: 'a test', key: 'test', seams });

const CASES: Case[] = [
  { name: 'Marksman', make: (seams) => (frame) => marksman(frame, [sign('Marksman', seams)]) },
  { name: 'Bombardier', make: (seams) => (frame) => bombardier(frame, [sign('Bombardier', seams)]) },
  { name: 'Skylord', toOpening: 'toMiddle', make: (seams) => (frame) => skylord(frame, [sign('Skylord', seams)]) },
  { name: 'Warlord', make: (seams) => (frame) => warlord(frame, [sign('Warlord', seams)]) },
  { name: 'Runner', make: (seams) => (frame) => runner(frame, [sign('Runner', seams)]) },
];

const bag = (f: F) => ownOf<LoopOwn & BeatsOwn>(f.fight, f.role.key);

/** A role with the test's seams; the test's own danger mark (the circle of the test's radius) has no way out, every other check passes. */
function fixture(c: Case, seams: BeatSeams): F {
  const f = roleFixture(c.make(seams), c.name);
  f.answer = (marks) => !(marks.length === ONE && marks[NONE]!.kind === 'circle' && marks[NONE]!.r === R);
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

/** The test's beat: a danger mark at the body with no way out, in the place of what was about to begin; the plain attack asked for. */
function beatOf(body: Enemy): Beat {
  return {
    name: 'B',
    marks: [{ shape: { kind: 'circle', x: body.pos.x, y: body.pos.y, r: R }, class: 'Hit' }],
    clearOf: null, tellS: T.tell, strikeS: T.strike, recoveryS: T.recovery, openS: NONE, instead: true, elsePlain: true, by: body.id, face: null, helpers: null,
  };
}

describe.each(CASES)('a beat with no way out that asks the plain attack, on the $name', (c) => {
  it.each(['rest', 'opening'] as const)('in the place of the %s: no beat and no attack is played, and it begins on that tick', (word) => {
    const joints: Joint[] = [];
    const seams: BeatSeams = {
      beat(_state, _ctx, _fight, body, joint) {
        joints.push({ ...joint });
        return joint.next === word ? beatOf(body) : null;
      },
    };
    const f = fixture(c, seams);
    const drive = driver(c, f);
    run(f, drive, () => joints.some((j) => j.next === word), 'the joint of the ' + word);
    expect(joints[joints.length - ONE]).toMatchObject({ next: word });
    expect(bag(f).inter).toBeNull();
    expect(bag(f).phase).toBe(word === 'opening' ? c.toOpening ?? word : word);
    expect(bag(f).last).not.toBe('B');
    const played = { ...bag(f).played };
    const asked = joints.length;
    // It goes on: the joint after is another, and no beat was counted as played.
    run(f, drive, () => joints.length > asked, 'the next joint');
    expect(joints[asked]!.next).not.toBe(word);
    expect(bag(f).played.B).toBeUndefined();
    expect(played.B).toBeUndefined();
  });
});
