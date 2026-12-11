// LAND 5, a difference of the build from the plan, at a shared seam: A SIGNATURE IS NOT TOLD WHERE A BLOW
// CAME FROM.
//
// The plan: game-plan/boss-cards/LA5-frostpeak-pass.md l.107 (Interruptible Frost Breath, the Crag Wyvern
// Matriarch): "If the rider strikes her exposed flanks or back during the 1.0 s inhale or 0.4 s breath, the
// blow cuts her breath short"; l.133 (Platform Crew, the Rime Mammoth): "lands a hit on the Mammoth's flank
// or rump during that 0.60 s window, the blow rattles the timber howdah". Both cards ask where the BLOW
// fell. The contract says where a hit comes from (src/sim/contract/modules.ts, EnemyHit.from, contract 2:
// "the place this hit comes from ... For a body of a weapon that flies or turns on its own (an arrow, a
// hatchet, a falcon, the Flail's ball): that body's place at the hit").
//
// The build: the role's `hit` (src/sim/boss/role.ts, Role.hit) is handed that EnemyHit by the frame, and the
// beats drop it: the signature's seam `hit` (src/sim/boss/beat.ts, BeatSeams.hit) is told the damage and the
// beat under way alone. So the two signatures of Land 5 PICK the rider's own place for the blow's
// (src/sim/boss/skylord-la5.ts and warlord-la5.ts, WAITS), which is wrong for a hatchet that turns back into
// her from behind while he stands in her cone, and for one that strikes her face while he stands behind her.
//
// THE CURE IS THE BOSS ROLES' BUILDER'S (his yes of Dec 9, 2026, 4:25 PM MT: "I can hand the same EnemyHit on
// as one more word of that seam, absent where the frame hands none; a signature that does not read it rides
// as before. Send the failing test in tests/lands/la5/"). The read of it in the two signatures is the Land 5
// team's, in a sha after his.
//
// IT WAS CARRIED AS AN EXPECTED FAIL (the lead's rule R47 by his mail ld5a of Dec 9, 2026, 3:42 PM MT) AND IS
// LIFTED (Dec 10, 2026, the boss roles' builder, in the sha of the cure, by the same rule): the beats hand
// the hit on as the last word of the seam (src/sim/boss/beat.ts, BeatSeams.hit; held of every role that
// plays beats in tests/sim/boss/hit-word.test.ts), the mark is off this test and its row is out of
// tests/tools/skips.list.ts. The paragraph "The build" above tells what stood before that sha; the two
// signatures still PICK the rider's place until the Land 5 team reads the word.
//
// Held, each of the two roles of Land 5 whose signature answers a hit: a weapon's hit on the role's own body,
// handed to the role with a place it comes from, reaches the signature's seam `hit` with that very hit among
// its words. The test asks no place among the words: where it stands is the seam's builder's.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { EnemyHit } from '../../../src/sim/contract/index';
import { skylord } from '../../../src/sim/boss/skylord';
import { interruptibleFrostBreath } from '../../../src/sim/boss/skylord-la5';
import { warlord } from '../../../src/sim/boss/warlord';
import { platformCrew } from '../../../src/sim/boss/warlord-la5';
import { roleFixture, tick } from '../../sim/boss/role-helpers';
import { TEST_WEAPON } from '../../sim/boss/helpers';

/** What a signature's seam `hit` was told: every word of one call. */
type Told = readonly unknown[];

/** A role of the land with its signature, whose seam `hit` writes down what it is told and answers as it did. */
function listening(name: 'Skylord' | 'Warlord'): { told: Told[]; hitIt: (hit: EnemyHit) => void; from: { x: number; y: number } } {
  const told: Told[] = [];
  const wrap = <S extends { hit?: (...words: never[]) => unknown }>(seams: S): void => {
    const real = seams.hit;
    if (!real) throw new Error(`the signature of the ${name} answers no hit`);
    seams.hit = ((...words: never[]) => {
      told.push(words);
      return real(...words);
    }) as S['hit'];
  };
  const f = name === 'Skylord'
    ? (() => { const sign = interruptibleFrostBreath(); wrap(sign.seams); return roleFixture((frame) => skylord(frame, [sign]), name, false, sign.land); })()
    : (() => { const sign = platformCrew(); wrap(sign.seams); return roleFixture((frame) => warlord(frame, [sign]), name, false, sign.land); })();
  f.answer = () => true;
  tick(f);
  // A place that is neither the rider's nor the body's: off the body, away from the rider.
  const from = { x: f.body.pos.x + (f.body.pos.x - f.state.rider.pos.x), y: f.body.pos.y + (f.body.pos.y - f.state.rider.pos.y) };
  return { told, from, hitIt: (hit) => f.role.hit!(f.state, f.ctx, f.fight, f.body, hit.amount, { ...hit, enemyId: f.body.id }) };
}

describe('Land 5: a signature is told the hit as the frame handed it, with the place it comes from (LA5-frostpeak-pass.md l.107, l.133)', () => {
  it.each(['Skylord', 'Warlord'] as const)('the seam hit of the signature of the %s is told the hit with its place', (name) => {
    const role = listening(name);
    const hit: EnemyHit = { enemyId: 0, amount: 1, weapon: TEST_WEAPON, crit: false, from: role.from };
    role.hitIt(hit);
    // The hit reaches the signature at all (so the fail below is the seam's, not the fixture's).
    expect(role.told).toHaveLength(1);
    const places = role.told[0]!.filter((word): word is EnemyHit => typeof word === 'object' && word !== null && 'from' in word && 'enemyId' in word);
    expect(places.map((p) => p.from), 'the place the hit comes from, among the words the seam was told').toEqual([role.from]);
  });
});
