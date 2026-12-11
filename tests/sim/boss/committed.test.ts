// `BossModule.committed` as the frame of src/sim/boss/index.ts fills it for its bosses and giants (the lead's
// rulings ct77 (3) and bb48 of Dec 10, 2026, 5:43 PM and 5:52 PM MT: "A WINDUP IS COMMITTED"; the word and its
// form: src/sim/contract/modules.ts, BossModule.committed; its reader: state.ts, committedNow).
// The plan: game-plan/BALANCE-build.md l.96 (LR67): "A giant, boss or lord may hard-freeze only in a move, rest
// or recovery without a committed hostile tell or strike. A Freeze attempt during a committed tell or strike
// instead applies the hard-body slow ... do not slide known tells".
//
// THE FRAME'S ANSWER, for the body of a fight under way:
//   - a giant's and the Breaker's (the frame's own loops): true in the phases the frame counts as attacking
//     and does not hold (index.ts, `frozen`): a tell, a strike, the beat of a land's signature (`sign`), the
//     crouch of a Pounce Chain, the slam of a Wall Breaker. In every other phase (the walk up, a rest, a
//     recovery, an opening) true while a hazard of the body's own stands in its tell or live (a strike that
//     still stands: the lead's ruling of Dec 2, 2026, which "stays"), and false where none does.
//   - the entry of every fight (the frame's own walk in): true. The lead's ruling bb49 (3) of Dec 10, 2026,
//     6:35 PM MT (br181): "The entry of a boss is committed (by LR67 at game-plan/BALANCE-build.md l.96)": the
//     entry is none of a move, a rest or a recovery, the frame holds nothing in it, and it lays no hazard.
//   - a role's (the Marksman, the Bombardier, the Skylord, the Warlord, the Runner): what the role says
//     (role.ts, Role.committed, the roles' builder's word), and nothing where it says nothing.
//   - undefined for a body that is not the fight's, gone or unknown, and with no fight under way.
// THE SEAM THIS CLOSES in the frame's own loops, measured below: the beat of a land's signature lays no hazard,
// so the hazards alone read "not committed" on every tick of it while the frame held nothing in it.
// Every number of the game is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { FRAME, boss } from '../../../src/sim/boss/index';
import { rolesOn } from '../../../src/sim/boss/roles';
import type { Role, RoleName } from '../../../src/sim/boss/role';
import { committedNow } from '../../../src/sim/contract/index';
import type { BossFight, Ctx, Enemy, LevelId, State } from '../../../src/sim/contract/index';
import { body as regular, bossBody, bossFixture, enter, own, rideRound, tick, until, warn } from './helpers';
import type { BossFixture } from './helpers';

/** This file's own limit for a test, in ms: each plays every fight of a kind twice. A limit of the test, no number of the game. */
const COMMITTED_TEST_MS = 120_000;
vi.setConfig({ testTimeout: COMMITTED_TEST_MS });

/** The phases of the frame's own loops that count as attacking (index.ts, `frozen`: it holds nothing in them). */
const ATTACKING = ['tell', 'strike', 'sign', 'crouch', 'slam'];
/** The share of a level's length each fight is played for: a measure of the test, no number of the game. */
const SHARE = 1 / [...'ten shares'].length;
/** How far past its hurt circle the knight rides round a body, in L: a measure of the test. */
const PAST = 1;
/** The knight's turn round the body in a tick, in radians: a measure of the test. */
const TURN = Math.PI / [...'a slow turn round the body, many ticks long'].length;

/** The role's own word, as the frame asks it (role.ts, Role.committed: the roles' builder's to lay). */
type Says = { committed?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): boolean | undefined };

interface Where { level: LevelId; fight: number; who: string; kind: string; role: RoleName | null }

/** Each fight of a middle boss or a giant the levels hold, once a land, card and form; its kind: the giant's regular, the Breaker, or the role. */
function fights(): Where[] {
  const out: Where[] = [];
  const seen = new Set<string>();
  for (const land of levels) {
    for (const lv of land.levels) {
      lv.fights.forEach((x, fight) => {
        if (x.lord === true) return;
        const key = `${land.number} ${x.card} ${x.strongerForm}`;
        if (seen.has(key)) return;
        seen.add(key);
        const giant = x.giantOf?.[0];
        const level: LevelId = `LA${land.number}.${lv.level}`;
        out.push({ level, fight, who: `${x.who} (${level}, fight ${fight})`, kind: giant !== undefined ? `the giant made of the ${giant}` : `the ${x.role}`, role: giant !== undefined || x.role === 'Breaker' ? null : (x.role as RoleName) });
      });
    }
  }
  return out;
}

const kinds = (): string[] => [...new Set(fights().map((x) => x.kind))];

/** A hazard of the body's own stands in its tell or live: what the reader reads where a fight says nothing. */
function stands(f: BossFixture, e: Enemy): boolean {
  return f.state.hazards.some((h) => h.ownerId === e.id && h.owner === e.owner && (h.phase === 'tell' || h.phase === 'live'));
}

const ask = (f: BossFixture, id: number): boolean | undefined => boss.committed!(f.state, f.ctx, id);

interface Tally { ticks: number; yes: number; no: number; nothing: number; seam: number; phases: Set<string> }

/**
 * Play a fight from its warning for a share of the level's length and hold the door to the frame's answer on
 * every tick the fight is under way. `round`: the knight rides round the body (the stub of the rider moves
 * nobody); else he stands where the fixture put him.
 */
function walk(x: Where, round: boolean, tally: Tally): void {
  const f = bossFixture({ level: x.level });
  warn(f, x.fight);
  // A role of the same table as the frame's own: a role keeps its state in the fight's bag, so its twin says the same.
  const twin: (Role & Says) | null = x.role === null ? null : (rolesOn(FRAME)[x.role] ?? null);
  const limit = f.ctx.ticks(f.data.number('level_length_s') * SHARE);
  for (let i = 0; i < limit; i++) {
    tick(f);
    const fight = f.state.boss;
    if (!fight || fight.stage === 'dead') break;
    if (fight.stage !== 'fight') continue;
    const e = bossBody(f);
    if (round) rideRound(f, e.hurtRadius + f.data.number('rider_body_radius_L') + PAST, i * TURN);
    const o = own(f);
    const what = `${x.who}, tick ${f.state.clock.tick}, ${o.phase} ${o.attack}`;
    const hazard = stands(f, e);
    const want = o.phase === 'entry' ? true
      : twin !== null ? twin.committed?.(f.state, f.ctx, fight, e)
        : ATTACKING.includes(o.phase) ? true : hazard;
    const got = ask(f, e.id);
    expect(got, what).toBe(want);
    // Asked twice on one tick it answers the same, and the contract's reader gives the fight's yes, or a
    // standing hazard of the body's own under a no or under no answer (TURNED by the contract builder on the
    // lead's ruling ct81 of Dec 10, 2026, 7:00 PM MT, "THE WORD ADDS AND NEVER TAKES AWAY ... a modules false
    // does not lift a standing hazard"; before it: `got ?? hazard`).
    expect(ask(f, e.id), what).toBe(got);
    expect(committedNow(f.state, f.ctx, e), what).toBe(got === true || hazard);
    tally.ticks++;
    tally.phases.add(o.phase);
    if (got === true) tally.yes++;
    else if (got === false) tally.no++;
    else tally.nothing++;
    if (got === true && !hazard) tally.seam++;
  }
}

describe('BossModule.committed, the frame\'s side: each kind of fight says the word through its tells and strikes (LR67; ct77 (3), bb48)', () => {
  for (const kind of kinds()) {
    it(`${kind}: on every tick of every such fight of the data, the knight still and the knight riding round it, the door gives the frame's answer and the reader gives the door's yes or a standing hazard's`, () => {
      const tally: Tally = { ticks: 0, yes: 0, no: 0, nothing: 0, seam: 0, phases: new Set() };
      const mine = fights().filter((x) => x.kind === kind);
      for (const x of mine) for (const round of [false, true]) walk(x, round, tally);
      // The teeth of the walk: the fights were played, through their entry.
      expect(tally.ticks).toBeGreaterThan(0);
      // The entry was walked, and answered yes with no hazard of the body's standing (bb49 (3)).
      expect([...tally.phases]).toContain('entry');
      expect(tally.yes).toBeGreaterThan(0);
      expect(tally.seam).toBeGreaterThan(0);
      if (mine[0]!.role !== null) return;
      // The frame's own loops: tells and strikes were met, walks and rests answered no, and no tick was left unsaid.
      expect(tally.no).toBeGreaterThan(0);
      expect(tally.nothing).toBe([].length);
      expect([...tally.phases]).toEqual(expect.arrayContaining(['tell', 'strike']));
    });
  }

  it('the seam, measured: the beat of a land\'s signature (the Breaker\'s `sign`) lays no hazard, and the door says yes on every tick of it', () => {
    let beats = 0;
    let bare = 0;
    for (const x of fights().filter((y) => y.kind === 'the Breaker')) {
      const f = bossFixture({ level: x.level });
      warn(f, x.fight);
      const limit = f.ctx.ticks(f.data.number('level_length_s') * SHARE);
      for (let i = 0; i < limit; i++) {
        tick(f);
        if (f.state.boss?.stage !== 'fight' || own(f).phase !== 'sign') continue;
        const e = bossBody(f);
        beats++;
        if (!stands(f, e)) bare++;
        expect(ask(f, e.id), `${x.who}, tick ${f.state.clock.tick}`).toBe(true);
        expect(committedNow(f.state, f.ctx, e)).toBe(true);
      }
    }
    expect(beats).toBeGreaterThan(0);
    // No tick of a beat held a hazard of the body's own: before the word, each read "not committed".
    expect(bare).toBe(beats);
  });
});

describe('BossModule.committed, the frame\'s side: where it says nothing, and that it only reads', () => {
  /** The first fight of the frame's own loops: a giant's. */
  function giant(): { f: BossFixture; x: Where } {
    const x = fights().find((y) => y.role === null && y.kind !== 'the Breaker');
    if (!x) throw new Error('the data holds no giant');
    return { f: bossFixture({ level: x.level }), x };
  }

  it('undefined with no fight, in the warning before the body stands, for an id nobody holds, for a body of the enemies\', and for the boss once it is dead', () => {
    const { f, x } = giant();
    const nobody = -1;
    expect(f.state.boss).toBeNull();
    expect(ask(f, nobody)).toBeUndefined();
    warn(f, x.fight);
    expect(f.state.boss!.stage).toBe('warning');
    expect(ask(f, f.state.boss!.enemyId)).toBeUndefined();
    until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
    const e = bossBody(f);
    expect(own(f).phase).toBe('entry');
    // The entry lays no hazard: the hazards alone would say no, and the door says yes (bb49 (3)).
    expect(stands(f, e)).toBe(false);
    expect(ask(f, e.id)).toBe(true);
    expect(committedNow(f.state, f.ctx, e)).toBe(true);
    expect(ask(f, nobody)).toBeUndefined();
    const other = regular(f, { x: e.pos.x + e.radius + e.radius, y: e.pos.y });
    expect(ask(f, other.id)).toBeUndefined();
    expect(committedNow(f.state, f.ctx, other)).toBe(false);
    expect(boss.damage(f.state, f.ctx, e, { enemyId: e.id, amount: e.hp, weapon: null, crit: false }).killed).toBe(true);
    expect(ask(f, e.id)).toBeUndefined();
  });

  it('it writes nothing and says nothing: the state and the events stand as they stood, on a tick of each phase of a loop', () => {
    const { f, x } = giant();
    enter(f, x.fight);
    const asked = new Set<string>();
    const limit = f.ctx.ticks(f.data.number('level_length_s') * SHARE);
    for (let i = 0; i < limit && own(f).loop < 1; i++) {
      const phase = own(f).phase;
      if (!asked.has(phase)) {
        asked.add(phase);
        const before = JSON.stringify(f.state);
        const said = f.ctx.events.length;
        ask(f, bossBody(f).id);
        committedNow(f.state, f.ctx, bossBody(f));
        expect(JSON.stringify(f.state), phase).toBe(before);
        expect(f.ctx.events.length, phase).toBe(said);
      }
      tick(f);
    }
    expect([...asked]).toEqual(expect.arrayContaining(['tell', 'strike', 'recovery', 'rest']));
  });
});
