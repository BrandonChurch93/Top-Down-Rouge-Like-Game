// ONE STRETCH OF OPEN SENDS ONE `bossOpen` TRUE AT ITS START AND ONE FALSE AT ITS END, AND NONE BETWEEN: THE
// FIVE ROLES OF THE SECOND HAND (the lead's en20 of Dec 9, 2026, 7:35 PM MT, in the boss builder's mail of
// 10:21 PM MT: "one bossOpen true at the start of a stretch of open and one false at its end, none between
// while state.boss.open stays true"; the keeper's row O2473). The sound asks a boss's open cue at each true
// (src/sound/signals.ts), so a stretch that says true twice asks it twice.
//
// THE BOSS BUILDER'S HALF is the frame's own loop (the giants, the Breaker; his
// tests/sim/boss/open-stretch.test.ts). His question of 10:21 PM MT, "NOT READ BY ME: whether your roles do
// the same through role.ts l.268 `setOpen` (a setOpen false followed by a setOpen true on one tick: beat.ts
// l.590 to l.605, and each role's close before its opening)", is answered here.
//
// THE FINDING (my probe of Dec 9, 2026, 10:35 PM MT, the rides of this file; STATED until this file held
// it): yes, in two shapes.
//  - A STAND'S OPENING THAT ENDS WHERE THE LOOP'S OWN BEGINS: a signature's stand of a beat closes as it
//    ends (beat.ts) and the role's loop opens on the same tick. The Bombardier of Land 6 in every stance
//    (the probe's first: true 1244, false 1334, true 1334, false 1454), its stronger form in Lands 3 and 5,
//    the Marksman of Land 8 in both forms.
//  - AN OPENING AFTER AN OPENING: the Runner of Lands 3 and 6 and its stronger form of Land 3, the rider
//    near (the probe's first: true 362, false 452, true 452, false 494).
// The Warlord and the Skylord showed none in these rides; they are held with the rest, by the same clauses.
//
// THE CURE IS AT THE SOURCE AND IN ONE PLACE (role.ts, `setOpen` and `stamped`): a role's `setOpen` writes
// the fight's `open` and sends nothing; every call of a role that the frame makes (`stamped`) sends one
// `bossOpen` as it ends where the fight's `open` is not what it was as the call began. So a close and an
// opening inside one call are no change, whoever of the role, its beats and its land's signature made them.
//
// HELD HERE, on the roles' fixture with the built signatures (roles.ts, rolesOn), each role in every land
// and form of the data, the rider held in each of five stances, three loops (or the level's length where a
// loop does not end, as a Runner's that is never caught):
//   1. no tick carries two `bossOpen`;
//   2. they alternate, the first true;
//   3. after every tick the last one sent says what the fight's `open` is;
// and, that the reading is not an empty one: every role sent a `bossOpen` in some ride, and in some ride of
// the Bombardier, the Marksman and the Runner the role went from one phase to another with the fight open
// before and after and nothing sent on that tick (a phase of another word, or of the same word begun anew:
// the Runner's opening after an opening).
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { TAU, hypot } from '../../../src/core/math';
import { levels } from '../../../src/data/index';
import type { RoleName } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import { NEAR, at, events, loopOf, rideTo, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, in
 * every land and form, and read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** How many loops a ride plays, and how often the rounding rider rounds the ring in a level's length: the test's own, no number of the game. */
const LOOPS = 3;
const ROUNDS = 61;

/** The five roles of the second hand (the Breaker is the frame's own loop: the boss builder's file). */
const ROLES: RoleName[] = ['Marksman', 'Bombardier', 'Skylord', 'Warlord', 'Runner'];
/** The roles in which the probe found a stretch of open that runs through a change of phase. */
const RUN_ON: RoleName[] = ['Marksman', 'Bombardier', 'Runner'];
const FORMS = [false, true];
/** The lands whose levels hold a fight of a role in a form. */
const landsOf = (role: RoleName, strong: boolean): number[] =>
  levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === role && (x.strongerForm === true) === strong))).map((l) => l.number);

/** The way from the boss to the ring's middle; along x where it stands on it. */
function inward(f: RoleFixture): number {
  const ring = f.fight.ring!;
  const b = f.body.pos;
  return hypot(ring.x - b.x, ring.y - b.y) > NEAR ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
}

/** Where the rider is held before a tick, by the stance's name; `share` is the share of the level's length gone. */
const STANCES: Record<string, (f: RoleFixture, share: number) => void> = {
  // At the ring's wall, on the far side of the ring's middle from the boss.
  'at the wall': (f) => rideTo(f, at(f.fight.ring!, inward(f), f.fight.ring!.r - f.data.number('rider_body_radius_L'))),
  // Beside the boss, a rider's breadth off its body.
  'beside it': (f) => rideTo(f, at(f.body.pos, inward(f), f.body.radius + 2 * f.data.number('rider_body_radius_L'))),
  // Half the ring's radius from the boss.
  'half a ring off': (f) => rideTo(f, at(f.body.pos, inward(f), f.fight.ring!.r / 2)),
  // On the ring's middle.
  'on the middle': (f) => rideTo(f, { x: f.fight.ring!.x, y: f.fight.ring!.y }),
  // Rounding the ring's middle at half its radius.
  'rounding': (f, share) => rideTo(f, at(f.fight.ring!, TAU * ROUNDS * share, f.fight.ring!.r / 2)),
};

/** What a tick of the fight left: the loop's phase and attack, whether that phase began on this tick (the bag's `from`), and whether the boss stood open. */
interface Left { tick: number; phase: string; attack: string; began: boolean; open: boolean }

/** A ride's reading: how many `bossOpen` it sent, and the ticks on which a phase began with the fight open before and after and nothing sent. */
interface Read { sent: number; ranOn: Left[] }

/** One ride of a role in a land, a form and a stance, held to the three clauses. */
function ride(role: RoleName, strong: boolean, land: number, stance: string): Read {
  const what = `the ${role} of LA${land}${strong ? ', the stronger form' : ''}, the rider ${stance}`;
  const f = roleFixture((frame) => rolesOn(frame)[role]!, role, strong, land) as unknown as RoleFixture;
  f.answer = () => true;
  const put = STANCES[stance]!;
  const whole = f.ctx.ticks(f.data.number('level_length_s'));
  const left: Left[] = [];
  for (let i = 0; i < whole && loopOf(f).loop < LOOPS; i++) {
    put(f, i / whole);
    tick(f);
    const own = loopOf(f);
    left.push({ tick: f.state.clock.tick, phase: own.phase, attack: own.attack, began: own.from === f.state.clock.tick, open: f.fight.open });
  }
  const sent = events(f, 'bossOpen').flatMap((e) => (e.type === 'bossOpen' ? [{ tick: e.tick, open: e.open }] : []));
  const all = (): string => sent.map((s) => `${s.open} ${s.tick}`).join(', ');
  const by = new Map<number, boolean>();
  let was = false;
  for (const e of sent) {
    // 1. No tick carries two.
    expect(by.has(e.tick), `${what}: tick ${e.tick} carries two bossOpen (all sent: ${all()})`).toBe(false);
    // 2. They alternate, the first true.
    expect(e.open, `${what}: bossOpen ${e.open} at tick ${e.tick} follows one that said the same (all sent: ${all()})`).toBe(!was);
    was = e.open;
    by.set(e.tick, e.open);
  }
  // 3. After every tick the last one sent says what the fight's `open` is.
  let said = false;
  let n = 0;
  for (const l of left) {
    while (n < sent.length && sent[n]!.tick <= l.tick) said = sent[n++]!.open;
    expect(l.open, `${what}: after tick ${l.tick} (${l.phase} ${l.attack}) the fight's open is ${l.open} and the last bossOpen said ${said}`).toBe(said);
  }
  const ranOn = left.filter((l, i) => i > 0 && l.open && left[i - 1]!.open && (l.began || l.phase !== left[i - 1]!.phase) && !by.has(l.tick));
  return { sent: sent.length, ranOn };
}

describe('one stretch of open, one bossOpen true and one false: the five roles of the second hand (role.ts, setOpen and stamped; the lead\'s en20, O2473)', () => {
  /** By role: the `bossOpen` sent over its rides, and the rides in which a stretch of open ran through a change of phase. */
  const sent = new Map<RoleName, number>();
  const ranOn = new Map<RoleName, string[]>();

  it.each(ROLES)('the %s, every land and form of the data, five stances, three loops: no tick carries two, they alternate from true, and the last sent says what the fight\'s open is', (role) => {
    let rides = 0;
    for (const strong of FORMS) for (const land of landsOf(role, strong)) for (const stance of Object.keys(STANCES)) {
      const read = ride(role, strong, land, stance);
      rides += 1;
      sent.set(role, (sent.get(role) ?? 0) + read.sent);
      if (read.ranOn.length > 0) ranOn.set(role, [...(ranOn.get(role) ?? []), `LA${land}${strong ? ' stronger' : ''}, ${stance}: ${read.ranOn.length}`]);
    }
    expect(rides).toBeGreaterThan(0);
  });

  it('the reading is not an empty one: every role sent a bossOpen, and a stretch of open ran through a change of phase in rides of the Marksman, the Bombardier and the Runner', () => {
    for (const role of ROLES) expect(sent.get(role) ?? 0, `the bossOpen the ${role} sent`).toBeGreaterThan(0);
    for (const role of RUN_ON) expect((ranOn.get(role) ?? []).length, `the rides of the ${role} in which a stretch of open ran through a change of phase`).toBeGreaterThan(0);
    console.log(`open stretches that ran through a change of phase, by role: ${ROLES.map((r) => `${r} ${(ranOn.get(r) ?? []).length} rides`).join('; ')}`);
    for (const role of RUN_ON) console.log(`  ${role}: ${(ranOn.get(role) ?? []).join(' | ')}`);
  });
});
