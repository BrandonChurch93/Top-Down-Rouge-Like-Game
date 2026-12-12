// THE POSE WORDS A FREEZE READS (the lead's bb78 and bb79 of Dec 11, 2026; the keeper's row O3162).
//
// THE RULING. A Freeze on a hard body (a giant, a boss, a lord) lays no hard Freeze while the body is
// committed: it takes the slow of hard_body_control_slow instead (BALANCE-build.md l.96, l.110; LR67,
// LEAD-RULINGS.md l.93). Committed is a tell or a strike, which the weapons' frame reads from the body's act
// (EnemyAct.state). The entry of LR108, a Breaker's signature beat and a lord's break take the slow as well,
// and there the act says 'move': the weapons' frame reads those from the fight's pose (BossFight.pose, the
// contract's B11), by a list of words it exports. A dying body takes nothing.
//
// WHY THIS FILE. The pose is a free string: a word a frame of the bosses writes and the weapons' list does not
// know is held by a hard Freeze without a sound. Here every pose word the frame of the giants and the
// Breakers writes is SORTED as one of three: it takes the slow, it takes nothing, or a hard Freeze holds it.
// tsc holds that every phase of the frame is sorted (a new phase with no sort does not build); every word a
// land's signature says in a phase's place is read from the signatures themselves; and the weapons' list is
// read against the sorts, both ways. Then the two frames are ridden and each word shown is held on each step.
// The rides: every fight of the data that is a giant's or a Breaker's, on the boss's fixture, the knight
// standing where the fixture sets him. Which words they met is printed (`READING ...`); a word they do not
// meet (an earned opening, a beat the still knight does not bring about) is held by the sorts alone.
//
// NOT COVERED HERE, for their builders:
//   - THE LORDS (src/sim/boss/lords/seam.ts, POSE): 'entry' (the entrance), 'approach', 'tell', 'strike',
//     'recovery', 'rest' (the wait too), 'break', 'dying'. Of these the weapons' list names 'entry', 'break'
//     and 'dying'; the test lets 'break' and 'dying' stand on the list as the lords' words (OF_OTHERS) and
//     sorts none of the lords' words.
//   - THE ROLES (src/sim/boss/role.ts, LoopOwn.phase and LoopOwn.pose): a role's fight shows its own phase
//     word, or its own pose where it says one. The frame writes 'entry' for a role's boss too, which is
//     covered; every word after the entry is the role's. The list names the roles' 'beat', 'windup' and
//     'start' (the lead's bb80 (2)); the test lets them stand as the roles' words and sorts none of them.
//     The roles' builder writes his own test.
//   - THE FRAME'S THIRD CLAUSE (src/sim/weapons/frame.ts, `committed`: a hazard of the body's own in its tell
//     or live) is no pose word and is not read here.
//
// No number of the game is typed. The seconds ridden are a length of the test.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import type { LevelId } from '../../../src/sim/contract/index';
import type { BossPhase } from '../../../src/sim/boss/index';
import { breakerSigns } from '../../../src/sim/boss/roles';
import { FREEZE_POSES } from '../../../src/sim/weapons/frame';
import { bossFixture, enter, own, tick } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 120_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** How long each fight is ridden, in seconds: a length of the test, long enough for a whole loop and its opening. */
const RIDE_S = 45;

/** What a Freeze does to a hard body that shows the word: the slow, nothing, or it is held by a hard Freeze. */
type Sort = 'slow' | 'nothing' | 'held';

/**
 * EVERY PHASE OF THE FRAME, SORTED (index.ts, BossPhase; 'role' is the roles' builder's: his bag says the
 * word). The phase is the pose word, but for 'earned' and 'sign', in whose place a land's signature may say
 * a word of its own (breaker.ts, BreakerSeams.poses). A phase added to the frame and not sorted here does not
 * build.
 *  - slow, by the body's act: a tell and a strike, the crouch between two lunges of a Pounce Chain (the act
 *    says tell) and the slam of a Wall Breaker (the act says strike).
 *  - slow, by the weapons' list: the entry (LR108) and a signature's beat. The act says 'move' there.
 *  - held: the walk up, a recovery and a Wall Stun, a rest, an opening, and an opening a signature earned.
 */
const PHASES: Record<Exclude<BossPhase, 'role'>, Sort> = {
  entry: 'slow',
  approach: 'held',
  tell: 'slow',
  strike: 'slow',
  recovery: 'held',
  rest: 'held',
  opening: 'held',
  wallStun: 'held',
  crouch: 'slow',
  slam: 'slow',
  earned: 'held',
  sign: 'slow',
};

/** The phases whose slow the weapons' frame reads from the body's act, not from the pose (index.ts, `actState`). */
const BY_ACT: readonly string[] = ['tell', 'strike', 'crouch', 'slam'];

/**
 * The words of the weapons' list that no frame of mine writes, each with its owner: named here so that a word
 * new to his list, of mine or of nobody, fails. The lords' are the lords' builder's to sort, the roles' the
 * roles' builder's (the lead's bb80 (2): each writes his own test).
 */
const OF_OTHERS: Readonly<Record<string, string>> = {
  break: 'the lords',
  dying: 'the lords',
  beat: 'the roles',
  windup: 'the roles',
  start: 'the roles',
};

/** Every pose word the frame of the giants and the Breakers can write, with its sort. */
function words(): Map<string, Sort> {
  const out = new Map<string, Sort>();
  for (const [phase, sort] of Object.entries(PHASES) as [string, Sort][]) if (phase !== 'earned' && phase !== 'sign') out.set(phase, sort);
  // The plain kit's words, then each land's own.
  out.set('earned', PHASES.earned);
  out.set('sign', PHASES.sign);
  for (const s of breakerSigns()) {
    out.set(s.seams.poses?.earned ?? 'earned', PHASES.earned);
    out.set(s.seams.poses?.beat ?? 'sign', PHASES.sign);
  }
  return out;
}

const listed = (pose: string): 'slow' | 'nothing' | undefined => FREEZE_POSES.find((p) => p.pose === pose)?.takes;

describe('the pose words of the giants and the Breakers, sorted against the list the weapons\' frame reads (FREEZE_POSES; the keeper\'s row O3162)', () => {
  it('a word that says two sorts is no word: a signature\'s earned word is no beat word, and neither is a phase', () => {
    const earned = new Set(['earned', ...breakerSigns().map((s) => s.seams.poses?.earned ?? 'earned')]);
    const beat = new Set(['sign', ...breakerSigns().map((s) => s.seams.poses?.beat ?? 'sign')]);
    const phases = Object.keys(PHASES).filter((p) => p !== 'earned' && p !== 'sign');
    for (const w of earned) {
      expect(beat.has(w), `'${w}' is an earned word and a beat word`).toBe(false);
      expect(phases, `'${w}' is an earned word and a phase`).not.toContain(w);
    }
    for (const w of beat) expect(phases, `'${w}' is a beat word and a phase`).not.toContain(w);
  });

  it('every word that takes the slow where the act says move is on the list as slow; no word a hard Freeze holds is on it; none of mine takes nothing', () => {
    for (const [word, sort] of words()) {
      if (sort === 'held') expect(listed(word), `'${word}' is held by a hard Freeze and stands on the list`).toBeUndefined();
      else if (BY_ACT.includes(word)) expect(listed(word) ?? 'slow', `'${word}' takes the slow by its act`).toBe('slow');
      else expect(listed(word), `'${word}' takes the ${sort} and the act does not say so`).toBe(sort);
    }
    expect([...words().values()]).not.toContain('nothing');
  });

  it('every word of the list is one of mine, sorted as the list says, or a word named here as another owner\'s; none stands twice', () => {
    const mine = words();
    for (const row of FREEZE_POSES) {
      expect(FREEZE_POSES.filter((p) => p.pose === row.pose), `'${row.pose}' on the list`).toHaveLength(1);
      const sort = mine.get(row.pose);
      if (sort !== undefined) expect(sort, `'${row.pose}', a word of mine`).toBe(row.takes);
      else expect(Object.keys(OF_OTHERS), `'${row.pose}' is on the list, sorted nowhere here and named as no other owner's`).toContain(row.pose);
    }
    // A word named another's is not also mine: the two sorts would be said in two places.
    for (const w of Object.keys(OF_OTHERS)) expect(mine.has(w), `'${w}' is named another owner's and is written by my frame`).toBe(false);
  });
});

/** The fights ridden: every fight of the data that is a giant's or a Breaker's, plain or stronger, in every land. */
function fights(): { what: string; level: LevelId; fight: number }[] {
  const out: { what: string; level: LevelId; fight: number }[] = [];
  for (const land of levels) {
    for (const lv of land.levels) {
      lv.fights.forEach((x, fight) => {
        if (x.lord === true) return;
        const what = x.giantOf !== undefined ? 'a giant' : x.role === 'Breaker' ? (x.strongerForm === true ? 'the stronger Breaker' : 'the Breaker') : '';
        if (what !== '') out.push({ what: `land ${land.number}, ${what}`, level: `LA${land.number}.${lv.level}` as LevelId, fight });
      });
    }
  }
  return out;
}

describe('the frames ridden: each word shown is sorted, and the weapons\' frame reads it as sorted', () => {
  it('on every step of every ride: a word sorted nowhere fails; the body counts as committed (its act says tell or strike, or its word is on the list as slow) just when its word is sorted slow', () => {
    const sorts = words();
    const rides = fights();
    const kinds = new Set<string>();
    const met = new Set<string>();
    for (const r of rides) {
      const f: BossFixture = bossFixture({ level: r.level });
      enter(f, r.fight);
      kinds.add(own(f).kind);
      // Only the frame's own fights are ridden: a role's words are its builder's.
      expect(['giant', 'breaker'], r.what).toContain(own(f).kind);
      const steps = f.ctx.ticks(RIDE_S);
      for (let i = 0; i < steps; i += 1) {
        const fight = f.state.boss;
        if (!fight || fight.stage !== 'fight') break;
        const pose = fight.pose ?? '';
        const body = f.state.enemies.find((e) => e.id === fight.enemyId);
        const at = `${r.what} (${r.level}), tick ${f.state.clock.tick}, phase ${own(f).phase}`;
        if (pose === '') {
          // No word: no body stands that a Freeze could reach.
          expect(body === undefined || body.gone === true, `${at}: no word and a body that stands`).toBe(true);
        } else {
          const sort = sorts.get(pose);
          expect(sort, `${at}: the word '${pose}' is sorted nowhere`).toBeDefined();
          met.add(pose);
          const act = body?.act?.state;
          const committed = act === 'tell' || act === 'strike' || listed(pose) === 'slow';
          expect(committed, `${at}: '${pose}' with the act '${act}'`).toBe(sort === 'slow');
          expect(listed(pose) === 'nothing', `${at}: '${pose}'`).toBe(sort === 'nothing');
        }
        tick(f);
      }
    }
    console.log(`READING pose words: ${rides.length} rides; words met: ${[...met].sort().join(', ')}; words sorted and not met: ${[...sorts.keys()].filter((w) => !met.has(w)).sort().join(', ')}`);
    // The rides are rides: both frames were ridden, and each came through its entry to a tell and a strike.
    expect([...kinds].sort()).toEqual(['breaker', 'giant']);
    for (const w of ['entry', 'tell', 'strike', 'rest']) expect([...met], `the rides met '${w}'`).toContain(w);
  });
});
