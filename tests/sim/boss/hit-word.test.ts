// A SIGNATURE'S SEAM `hit` IS TOLD THE HIT ITSELF (the keeper's row O2432; the difference D5 of Land 5,
// tests/lands/la5/sign-hit-place.test.ts; game-plan/boss-cards/LA5-frostpeak-pass.md l.107 "If the rider
// strikes her exposed flanks or back ... the blow cuts her breath short", l.133 "lands a hit on the Mammoth's
// flank or rump ... the blow rattles the timber howdah": both cards ask where the BLOW fell).
//
// The contract says where a hit comes from (src/sim/contract/modules.ts, EnemyHit.from). The frame hands a
// role's `hit` that EnemyHit (role.ts, Role.hit); the beats (beat.ts) told a signature's seam `hit` the
// damage and the beat under way alone, so a signature had the rider's place to go by and nothing else.
//
// HELD HERE, of every role that plays beats (the Skylord, the Warlord, the Bombardier, the Marksman, the
// Runner), on the roles' fixture, each with a signature made here whose only seam is `hit`:
//   1. a weapon's hit handed to the role with a place it comes from reaches the seam as its LAST word, the
//      very words the frame handed (not a copy made on the way), after the damage and the beat under way,
//      which stand where they stood;
//   2. a hit the frame hands with no words (Role.hit, "Left out") is told with that word absent: a
//      signature that reads none of it rides as before;
//   3. a tick of a status stays told to no signature (beat.ts, the PICK of BUILD-57 point 4): not moved.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import type { EnemyHit } from '../../../src/sim/contract/index';
import type { BeatSeams } from '../../../src/sim/boss/beat';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import type { Frame, Role, RoleKit, RoleName, Signature } from '../../../src/sim/boss/role';
import { isTick } from '../../../src/sim/boss/role';
import { runner } from '../../../src/sim/boss/runner';
import { skylord } from '../../../src/sim/boss/skylord';
import { warlord } from '../../../src/sim/boss/warlord';
import { TEST_WEAPON } from './helpers';
import { roleFixture, tick } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, and
 * read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** How many ticks a role is ridden at most before its body takes a hit a signature is told: the test's own. */
const TICKS = 2000;

/** Where the words of the seam `hit` stand (beat.ts, BeatSeams.hit): the damage, the beat under way, the hit. */
const DEALT = 4;
const NOW = 5;
const HIT = 6;

/** The roles that play beats, each with its maker. */
const ROLES: { name: RoleName; make: (frame: Frame, signs: Signature<BeatSeams>[]) => Role<RoleKit> }[] = [
  { name: 'Skylord', make: (frame, signs) => skylord(frame, signs) as unknown as Role<RoleKit> },
  { name: 'Warlord', make: (frame, signs) => warlord(frame, signs) as unknown as Role<RoleKit> },
  { name: 'Bombardier', make: (frame, signs) => bombardier(frame, signs) as unknown as Role<RoleKit> },
  { name: 'Marksman', make: (frame, signs) => marksman(frame, signs) as unknown as Role<RoleKit> },
  { name: 'Runner', make: (frame, signs) => runner(frame, signs) as unknown as Role<RoleKit> },
];

/** The first land whose levels hold a fight of the role in its plain form. */
function landOf(role: RoleName): number {
  const land = levels.find((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === role && x.strongerForm !== true)));
  if (!land) throw new Error(`no land of the data holds a ${role}`);
  return land.number;
}

/** A role with a signature of the test's own, whose one seam `hit` writes down every word it is told and answers nothing. */
function listening(name: RoleName): { told: unknown[][]; hand: (hit?: EnemyHit) => void; place: { x: number; y: number }; step: () => void; id: number } {
  const row = ROLES.find((r) => r.name === name)!;
  const land = landOf(name);
  const told: unknown[][] = [];
  const sign: Signature<BeatSeams> = {
    land, role: name, name: 'the test\'s listener', key: 'test.hit-word',
    seams: { hit: (...words: unknown[]) => { told.push(words); return null; } },
  };
  const f = roleFixture((frame) => row.make(frame, [sign]), name, false, land);
  f.answer = () => true;
  return {
    told,
    id: f.body.id,
    step: () => tick(f),
    // A place that is neither the rider's nor the body's: off the body, away from the rider.
    place: { x: f.body.pos.x + (f.body.pos.x - f.state.rider.pos.x), y: f.body.pos.y + (f.body.pos.y - f.state.rider.pos.y) },
    hand: (hit) => { f.role.hit!(f.state, f.ctx, f.fight, f.body, hit ? hit.amount : 0, hit); },
  };
}

/** Rides the role until a hit handed to it reaches the seam; gives what the seam was told of that hit. */
function firstTold(role: ReturnType<typeof listening>, hit: EnemyHit | undefined): unknown[] {
  for (let i = 0; i < TICKS && role.told.length === 0; i++) {
    role.step();
    role.hand(hit);
  }
  expect(role.told.length, 'a hit reached the signature').toBeGreaterThan(0);
  return role.told[0]!;
}

describe('a signature\'s seam `hit` is told the hit the frame handed, with the place it comes from (O2432; LA5-frostpeak-pass.md l.107, l.133)', () => {
  it.each(ROLES.map((r) => r.name))('1. the %s: a weapon\'s hit reaches the seam as its last word, the very words handed', (name) => {
    const role = listening(name);
    const hit: EnemyHit = { enemyId: role.id, amount: 1, weapon: TEST_WEAPON, crit: false, from: role.place };
    const words = firstTold(role, hit);
    // The words before it stand where they stood: the damage, then the beat under way or null.
    expect(words[DEALT], 'the damage').toBe(hit.amount);
    expect(words[NOW] === null || typeof words[NOW] === 'object', 'the beat under way, or null').toBe(true);
    expect(words.length, 'one word more, and the last').toBe(HIT + 1);
    expect(words[HIT], 'the last word').toBe(hit);
    expect((words[HIT] as EnemyHit).from).toEqual(role.place);
  });

  it.each(ROLES.map((r) => r.name))('2. the %s: a hit handed with no words is told with that word absent', (name) => {
    const role = listening(name);
    const words = firstTold(role, undefined);
    expect(words[NOW] === null || typeof words[NOW] === 'object', 'the beat under way, or null').toBe(true);
    expect(words[HIT], 'no hit handed, none told').toBeUndefined();
  });

  it.each(ROLES.map((r) => r.name))('3. the %s: a tick of a status is told to no signature, as before', (name) => {
    const role = listening(name);
    const real: EnemyHit = { enemyId: role.id, amount: 1, weapon: TEST_WEAPON, crit: false, from: role.place };
    // Ridden to the tick a weapon's hit is told (the role takes hits there), then a status's tick alone.
    firstTold(role, real);
    const before = role.told.length;
    const status: EnemyHit = { enemyId: role.id, amount: 1, weapon: TEST_WEAPON, crit: false, kind: 'status', from: role.place };
    expect(isTick(status), 'the hit of the test is a status\'s tick by the role\'s own reading').toBe(true);
    role.hand(status);
    expect(role.told.length).toBe(before);
  });
});
