// A ROLE SAYS WHETHER ITS BODY IS COMMITTED (LR67), ON EVERY ROLE OF MINE (src/sim/boss/role.ts, `stamped`
// and `committedOf`; marksman.ts, bombardier.ts, skylord.ts, warlord.ts, runner.ts).
//
// The plan (game-plan/BALANCE-build.md l.96): "A giant, boss or lord may hard-freeze only in a move, rest or
// recovery without a committed hostile tell or strike. A Freeze attempt during a committed tell or strike
// instead applies the hard-body slow". The lead's ruling ct77 of Dec 10, 2026, 5:43 PM MT, on the contract
// builder's trace of the real loop (LA1.5, the Bombardier: a weapon's Freeze on the first step of the Keg
// Lob's wind-up was laid as a hard Freeze, the body shown frozen while it threw): "A WINDUP IS COMMITTED".
// The contract's word (src/sim/contract/modules.ts, BossModule.committed): "true from the first step of a
// windup to the end of its strike (a windup, a tell, a strike, and whatever the fight counts as attacking
// and does not hold ...); false while the fight says the body walks, rests or recovers (an opening with
// them: the places where a Freeze holds the body and stops that clock); undefined where the fight of this
// body says nothing".
//
// The roles' side of it is `Role.committed`. Held here, on each of the five roles:
//   1. BY ITS PHASES, through two whole loops: yes in a wind-up, a tell and a strike; no in every other
//      phase of the loop (its rest, its recovery, its opening, its walks); nothing before its loop begins.
//   2. A READING ALONE: asked twice it answers the same, and nothing of the fight, of the body or of the
//      hazards is other after it, and no event is sent.
//   3. IT IS THE ROLE'S OWN RULE OF A FREEZE (role.ts, `held`): a Freeze that falls on a tick the role says
//      it is not committed holds the tick after (that phase's clock stands a tick); one that falls on a tick
//      it says it is committed holds nothing.
//   4. IN A BEAT OF ITS LAND'S SIGNATURE: yes in the beat's tell and strike, no in its recovery.
// No number of the game is typed here: the test's own seconds, lengths and counts are stand-ins.
import { describe, expect, it, vi } from 'vitest';
import { kitCardNumber } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import type { Beat, BeatSeams, BeatsOwn } from '../../../src/sim/boss/beat';
import { ownOf } from '../../../src/sim/boss/role';
import type { Frame, LoopOwn, Role, RoleName, Signature } from '../../../src/sim/boss/role';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import { runner } from '../../../src/sim/boss/runner';
import { skylord } from '../../../src/sim/boss/skylord';
import { warlord } from '../../../src/sim/boss/warlord';
import { fightOf, rideTo, roleFixture, tick } from './role-helpers';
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
/** The test's own seconds and lengths of its beat: stand-ins, no number of the game. */
const T = { tell: 1 / 2, strike: 1 / 4, recovery: 1 / 2 };
const R = 3 / 8;
/** The test lays its Freeze on one tick of this many: a count of the test's own. */
const EVERY = 7;
/** The words of the phases in which a role is committed (the contract's form above). */
const COMMITTED: readonly string[] = ['windup', 'tell', 'strike'];
/** The phase of a role before its loop begins: its entry. */
const START = 'start';
/** The phase of a role in a beat of its land's signature. */
const BEAT = 'beat';

interface Case {
  name: RoleName;
  /** The phases every role's loop must have shown before the test believes it rode a whole loop. */
  shows: readonly string[];
  make(seams: BeatSeams): (frame: Frame) => Role;
}

const sign = <S>(role: RoleName, seams: S): Signature<S> => ({ land: fightOf(role, false).land, role, name: 'a test', key: 'test', seams });

const LOOP: readonly string[] = ['tell', 'strike', 'opening'];
const CASES: Case[] = [
  { name: 'Marksman', shows: LOOP, make: (seams) => (frame) => marksman(frame, [sign('Marksman', seams)]) },
  { name: 'Bombardier', shows: ['windup', ...LOOP], make: (seams) => (frame) => bombardier(frame, [sign('Bombardier', seams)]) },
  { name: 'Skylord', shows: LOOP, make: (seams) => (frame) => skylord(frame, [sign('Skylord', seams)]) },
  { name: 'Warlord', shows: LOOP, make: (seams) => (frame) => warlord(frame, [sign('Warlord', seams)]) },
  { name: 'Runner', shows: LOOP, make: (seams) => (frame) => runner(frame, [sign('Runner', seams)]) },
];

const bag = (f: F) => ownOf<LoopOwn & BeatsOwn>(f.fight, f.role.key);
const says = (f: F): boolean | undefined => f.role.committed!(f.state, f.ctx, f.fight, f.body);

function fixture(c: Case, seams: BeatSeams = {}): F {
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
    if (bag(f).phase === BEAT) return;
    trail.push({ ...f.body.pos });
    if (trail.length > lag) rideTo(f, trail[trail.length - ONE - lag]!);
  };
}

/** Ticks, the rider driven, until a thing holds; `each` is called after every tick. Throws if it never holds. */
function ride(f: F, drive: () => void, holds: () => boolean, each: () => void, what: string): void {
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (holds()) return;
    drive();
    tick(f);
    each();
  }
  throw new Error(`never reached: ${what}`);
}

/** What the test reads to see that an asking wrote nothing. */
const read = (f: F): string => JSON.stringify([f.fight, f.body, f.state.hazards, f.ctx.events.length]);

describe.each(CASES)('whether its body is committed (LR67), as the $name says it', (c) => {
  it('1 and 2. by its phases through two whole loops: yes in a wind-up, a tell, a strike; no in every other phase; a reading alone', () => {
    const f = fixture(c);
    // Before its loop begins the role says nothing: the entry is the frame's.
    expect(bag(f).phase).toBe(START);
    expect(says(f)).toBeUndefined();
    const said: Record<string, boolean[]> = {};
    ride(f, driver(c, f), () => bag(f).loop >= TWICE, () => {
      const before = read(f);
      const now = says(f);
      expect(says(f)).toBe(now);
      expect(read(f)).toBe(before);
      const phase = bag(f).phase;
      expect(typeof now, `in its ${phase}`).toBe('boolean');
      const answers = (said[phase] ??= []);
      if (!answers.includes(now!)) answers.push(now!);
    }, 'its third loop');
    const phases = Object.keys(said).sort();
    expect(phases).toEqual(expect.arrayContaining([...c.shows]));
    expect(phases).not.toContain(START);
    expect(said).toEqual(Object.fromEntries(phases.map((p) => [p, [COMMITTED.includes(p)]])));
    // More phases than the committed ones were seen: the walks, the rests, the recoveries of its loop.
    expect(phases.filter((p) => !COMMITTED.includes(p)).length).toBeGreaterThan(ONE);
  });

  it('3. a Freeze on a tick it says it is not committed holds the tick after; on a tick it says it is, nothing', () => {
    const f = fixture(c);
    const drive = driver(c, f);
    const tried = { held: NONE, unheld: NONE };
    let n = NONE;
    ride(f, drive, () => bag(f).loop >= TWICE, () => {
      n += ONE;
      if (n % EVERY !== NONE) return;
      const now = says(f);
      if (now === undefined) return;
      // A Freeze of one tick: the tick after this one is inside it, the one after that is not.
      f.body.stunUntil = f.state.clock.tick + TWICE;
      const was = { phase: bag(f).phase, attack: bag(f).attack, from: bag(f).from, until: bag(f).until };
      drive();
      tick(f);
      const stood = bag(f).phase === was.phase && bag(f).attack === was.attack && bag(f).from === was.from + ONE && bag(f).until === was.until + ONE;
      expect(stood, `a Freeze in its ${was.phase} ${was.attack}, tick ${f.state.clock.tick}`).toBe(!now);
      if (now) tried.unheld += ONE;
      else tried.held += ONE;
    }, 'its third loop');
    expect(tried.held).toBeGreaterThan(NONE);
    expect(tried.unheld).toBeGreaterThan(NONE);
  });

  it('4. in a beat of its land\'s signature: yes in the beat\'s tell and strike, no in its recovery', () => {
    /** The test's beat: a danger mark at the body, in the place of the attack that was about to begin. */
    const beatOf = (body: Enemy): Beat => ({
      name: 'B',
      marks: [{ shape: { kind: 'circle', x: body.pos.x, y: body.pos.y, r: R }, class: 'Hit' }],
      clearOf: null, tellS: T.tell, strikeS: T.strike, recoveryS: T.recovery, openS: NONE, instead: true, elsePlain: false, by: body.id, face: null, helpers: null,
    });
    let played = false;
    const seams: BeatSeams = {
      beat(_state, _ctx, _fight, body, joint) {
        if (played || joint.next === 'rest' || joint.next === 'opening') return null;
        played = true;
        return beatOf(body);
      },
    };
    const f = fixture(c, seams);
    const said: Record<string, boolean[]> = {};
    let began = false;
    ride(f, driver(c, f), () => began && bag(f).phase !== BEAT, () => {
      if (bag(f).phase !== BEAT) return;
      began = true;
      const part = bag(f).inter!.part;
      const answers = (said[part] ??= []);
      const now = says(f);
      expect(typeof now, `in the beat's ${part}`).toBe('boolean');
      if (!answers.includes(now!)) answers.push(now!);
    }, 'the end of the test\'s beat');
    expect(said).toEqual({ tell: [true], strike: [true], recovery: [false] });
  });
});
