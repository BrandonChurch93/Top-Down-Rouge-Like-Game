// ROW O3162 (the lead's ruling of Dec 11, 2026, 12:41 PM MT, wb81; game-plan/BALANCE-build.md l.96 and l.110;
// game-plan/LEAD-RULINGS.md l.93): no giant, boss or lord is drawn in ice while its tell or strike runs on.
//  (1) `committed` (src/sim/weapons/frame.ts) = a hazard of the body's own in its tell or live, OR the body's
//      act says tell or strike (EnemyAct.state), whether or not a danger mark is drawn.
//  (2) a Freeze attempt on a hard body while committed lays no hard Freeze: hard_body_control_slow for the
//      resisted time and the immunity all the same. No ice is shown; the slow is.
//  (3) a hard Freeze that still runs at the step a tell or a strike of that body begins: from that step it is
//      the slow for its remaining time and the ice ends there; the immunity keeps its end.
//  (4) the entry of a giant, a boss or a lord and a lord's break take no hard Freeze: the slow, as if
//      committed. A dying body: nothing is laid and nothing is shown.
// THE POSE WORDS (the lead's ruling of Dec 11, 2026, 1:12 PM MT, wb82: "your frame reads BossFight.pose ... of
// the fight whose enemyId is the body: - pose entry, break, graft or sign: no hard Freeze, the slow, as if
// committed; - pose dying: nothing is laid and nothing is shown; - everything else by act.state"; "you export
// the words your frame reads as ONE list"): frame.ts, FREEZE_POSES.
// THE ROLES' WORDS (the lead's ruling of Dec 11, 2026, 2:14 PM MT, wb83 (2): "his pose words beat, windup and
// start go on your exported list beside entry, break, graft and sign: no hard Freeze, the slow. His word
// blasted ... is a stand: a hard Freeze holds there, and it stays off your list").
// THE OGRE'S RIDE (wb83 (3): "in the Ogres ride the Freeze is laid ... by the longbow; four steps later his
// tell begins and he is shown frozen 19 steps more. That is case (3) of wb81, and test (B) follows it. The
// entry of (4) gets a test of its own with the Freeze set by hand"): on this tree the steps before the Ogre's
// first tell are his entry (pose entry, act move), so (B) asks every step of it twice: the Freeze attempted
// through the weapons' door, and the ice set by hand as the weapons wrote it before this row.
// The fights are the bosses' builder's and the lords' builder's own beds (tests/sim/boss/helpers.ts,
// tests/sim/boss/lords/helpers.ts); the bodies laid by hand stand on the weapons' bed at the view of 1 by name
// (helper.ts, BED_VIEW). No number of the game is typed here: every expected tick is read from the settings
// or from the same fight left alone.
import { describe, expect, it, vi } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { crossedGraft, graftOwn } from '../../../src/sim/boss/breaker-la2';
import { addHazard } from '../../../src/sim/contract/index';
import type { Ctx, Enemy, EnemyAct, LevelId, State } from '../../../src/sim/contract/index';
import { FREEZE_POSES, freeze, showStatuses, tickStatuses } from '../../../src/sim/weapons/frame';
import { body as bodyAt, bossBody, bossFixture, enter, own, rideTo, tick, until } from '../boss/helpers';
import type { BossFixture } from '../boss/helpers';
import { enter as lordEnters, kit as lordKit, lordBody, lordFixture, tick as lordTick, toGate, toPhase, until as lordUntil, untilStep, warn as lordWarns } from '../boss/lords/helpers';
import type { LordFixture } from '../boss/lords/helpers';
import { BED_VIEW, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37): the
// tests ride the real boss module and the real lords' module. No number of the game.
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });

/** A bed of a run: its state and its services, whichever fixture made it. */
interface Bed { state: State; ctx: Ctx }

const ONE = 1;
/** The words a body shows (src/sim/contract/types.ts, SHOWN_STATUSES). */
const ICE = 'frozen';
const SLOW = 'slow';
const resisted = (f: Bed): number => f.ctx.ticks(settingNumber('status_freeze_s') * settingNumber('boss_freeze_resistance'));
const immunity = (f: Bed): number => f.ctx.ticks(settingNumber('status_freeze_immunity_s'));
const hardSlow = (): number => settingNumber('hard_body_control_slow');

/** The weapons' Freeze on a body, on this tick. */
const freezeNow = (f: Bed, e: Enemy): void => freeze({ now: f.state.clock.tick, ctx: f.ctx, state: f.state }, e);

/**
 * Step 7 of a tick as the weapons' module orders it (src/sim/weapons/index.ts, fire): the statuses' turn, then
 * what a weapon lays, then what every body shows.
 */
function seven(f: Bed, weapon?: () => void): void {
  tickStatuses(f.state, f.ctx);
  weapon?.();
  showStatuses(f.state, f.ctx);
}

/** What the bag and the body say of a hold, read after step 7. */
const iced = (e: Enemy): boolean => e.status['frozenUntil'] !== undefined || (e.shown ?? []).includes(ICE);

/**
 * A Freeze attempt that is resisted, on the tick `from`: no hard Freeze, the slow for the resisted time, the
 * immunity all the same, the body's own stop as it stood.
 */
function expectResisted(f: Bed, e: Enemy, from: number, stunBefore: number): void {
  expect(e.status['frozenUntil']).toBeUndefined();
  expect(e.stunUntil).toBe(stunBefore);
  expect(e.status['slow']).toEqual({ until: from + resisted(f), loss: hardSlow() });
  expect(e.status['freezeImmuneUntil']).toBe(from + resisted(f) + immunity(f));
}

// THE ROAR (the bosses' builder's mail of Dec 11, 2026, 12:46 PM MT: "the Warlord of LA1.6, fight 2.
// bossFixture({ level: 'LA1.6' }), enter(f, 2) ... the Roar (card 'W2') ... Through the Roar's tell and strike
// the body has no hazard of its own; act says 'tell' then 'strike', card 'W2'").
const ROAR: { level: LevelId; fight: number; card: string } = { level: 'LA1.6', fight: 2, card: 'W2' };

/** The Warchief's fight, ridden to the first tick his act says `state` of the card `card`, or to his first rest. */
function warchief(state: EnemyAct['state'], card: string): BossFixture {
  const f = bossFixture({ level: ROAR.level });
  enter(f, ROAR.fight);
  until(f, () => bossBody(f).act?.state === state && bossBody(f).act?.card === card && f.state.boss!.pose !== 'entry', `${card} ${state}`);
  return f;
}

/** The hazards of the body's own that commit it by the first reading: in their tell or live. */
const marks = (f: Bed, e: Enemy): number => f.state.hazards.filter((h) => h.ownerId === e.id && h.owner === e.owner && (h.phase === 'tell' || h.phase === 'live')).length;

describe('O3162 (A): the Skull-Banner Warchief\'s Roar, an act that draws no danger mark', () => {
  for (const state of ['tell', 'strike'] as const) {
    it(`a Freeze attempt on each step of the Roar's ${state} writes no frozenUntil, lays hard_body_control_slow for the resisted time and the immunity, and what is shown is the slow, never the ice; the Roar keeps its ticks`, () => {
      const first = warchief(state, ROAR.card);
      const act = first.state.enemies.find((e) => e.id === first.state.boss!.enemyId)!.act!;
      const steps = act.until - act.since;
      expect(steps).toBeGreaterThan(0);
      // Bound: the steps of the act, read from the act.
      for (let at = 0; at < steps; at++) {
        const [cold, plain] = [warchief(state, ROAR.card), warchief(state, ROAR.card)];
        for (let i = 0; i < at; i++) {
          tick(cold);
          tick(plain);
        }
        const body = bossBody(cold);
        expect(body.owner).toBe('boss');
        expect(body.act).toMatchObject({ state, card: ROAR.card });
        // The premise of the row: no hazard of its own stands.
        expect(marks(cold, body)).toBe(0);
        const from = cold.state.clock.tick;
        const stun = body.stunUntil;
        seven(cold, () => freezeNow(cold, body));
        expectResisted(cold, body, from, stun);
        expect(iced(body)).toBe(false);
        // The slow is what is shown, from the statuses' next turn to the last tick before its end; no ice on any.
        for (let t = from + ONE; t <= from + resisted(cold); t++) {
          tick(cold);
          tick(plain);
          seven(cold);
          expect(iced(bossBody(cold))).toBe(false);
          expect(bossBody(cold).shown).toEqual(t < from + resisted(cold) ? [SLOW] : undefined);
          expect(bossBody(cold).slowMult).toBe(t < from + resisted(cold) ? ONE - hardSlow() : ONE);
          // The act's timing does not change: it is the act of the fight left alone, tick for tick.
          expect(bossBody(cold).act).toEqual(bossBody(plain).act);
        }
      }
    });
  }
});

describe('O3162 (C): a Freeze in a rest still holds', () => {
  it('the Warchief in his rest, no tell or strike of his own: frozenUntil and stunUntil are written for the resisted time, the ice is shown on each tick of it and no slow is laid', () => {
    const f = bossFixture({ level: ROAR.level });
    enter(f, ROAR.fight);
    until(f, () => f.state.boss!.pose === 'rest', 'the rest');
    const body = bossBody(f);
    expect(body.act?.state).toBe('move');
    expect(marks(f, body)).toBe(0);
    const from = f.state.clock.tick;
    seven(f, () => freezeNow(f, body));
    const thaw = from + resisted(f);
    expect(body.status['frozenUntil']).toBe(thaw);
    expect(body.stunUntil).toBe(thaw);
    expect(body.status['slow']).toBeUndefined();
    expect(body.status['freezeImmuneUntil']).toBe(thaw + immunity(f));
    expect(body.shown).toEqual([ICE]);
    for (let t = from + ONE; t <= thaw; t++) {
      tick(f);
      seven(f);
      expect(bossBody(f).shown).toEqual(t < thaw ? [ICE] : undefined);
      // The real boss holds its rest under the ice: no tell begins under it.
      if (t < thaw) expect(f.state.boss!.pose).toBe('rest');
    }
  });
});

// THE ENTRY (the giants' painter's ride, his mail of Dec 11, 2026, 12:51 PM MT: the Siege-Breaker Ogre, "the
// Freeze is laid lawfully four ticks before the tell; the tell then begins UNDER it, and for 19 ticks the body
// is said and shown frozen (stunUntil over now) while its tell runs"; his ride lies under his out/, on no
// head). The same case on the bosses' builder's bed: the level's first fight is its giant, its second the
// Siege-Breaker Ogre (lr67_real_fight.test.ts), and the Freeze is tried on EACH step of the entry.
// `walks`: the giant walks up to the knight after its entry (BossFight.pose 'approach'), so under the slow it
// comes to its first tell later: that is the slow's own work (BALANCE-build.md l.110, "a movement slow"), and
// its acts are held to the fight left alone through the entry only. The Ogre's Charge begins where he stands:
// every act of his is held to the fight left alone, to the strike.
const ENTRIES: { name: string; level?: LevelId; fight: number; form: Enemy['form']; walks: boolean }[] = [
  { name: 'the giant of the first fight', fight: 0, form: 'giant', walks: true },
  { name: 'the Siege-Breaker Ogre of the second fight', fight: ONE, form: 'boss', walks: false },
  // The giants painter's ride (his mail of Dec 11, 2026, 12:51 PM MT: "LA1.10 fight index 1").
  { name: 'the Siege-Breaker Ogre of LA1.10, the level of the giants painter\'s ride', level: 'LA1.10', fight: ONE, form: 'boss', walks: false },
];

/** A fight of ENTRIES on its first tick. */
function entering(level: LevelId | undefined, fight: number): BossFixture {
  const f = level === undefined ? bossFixture() : bossFixture({ level });
  enter(f, fight);
  return f;
}

describe('O3162 (B): the arrival of a giant and of a boss, and on into the first tell', () => {
  for (const { name, level, fight, form, walks } of ENTRIES) {
    it(`${name}: a Freeze attempt on each step of the entry lays the slow and the immunity; no ice at any step of the entry or of the tell after it, to the strike's first step; ${walks ? 'the entry keeps its ticks' : 'the entry and the tell keep their ticks'}`, () => {
      const make = (): BossFixture => entering(level, fight);
      const first = make();
      expect(first.state.boss!.pose).toBe('entry');
      const steps = until(first, () => first.state.boss!.pose !== 'entry', 'the entry ends');
      expect(steps).toBeGreaterThan(0);
      // Bound: the steps of the entry, counted on the fight left alone.
      for (let at = 0; at < steps; at++) {
        const [cold, plain] = [make(), make()];
        for (let i = 0; i < at; i++) {
          tick(cold);
          tick(plain);
        }
        const body = bossBody(cold);
        expect(body.form).toBe(form);
        expect(body.owner).toBe('boss');
        expect(cold.state.boss!.pose).toBe('entry');
        const from = cold.state.clock.tick;
        const stun = body.stunUntil;
        seven(cold, () => freezeNow(cold, body));
        expectResisted(cold, body, from, stun);
        expect(iced(body)).toBe(false);
        // On through the entry and the first tell to the first tick of the strike: no ice, and the acts on
        // the ticks of the fight left alone (`walks`).
        const strikes = (): boolean => bossBody(cold).act?.state === 'strike';
        const most = cold.ctx.ticks(cold.data.number('level_length_s'));
        let told = false;
        for (let i = 0; i < most && !strikes(); i++) {
          tick(cold);
          tick(plain);
          seven(cold);
          expect(iced(bossBody(cold))).toBe(false);
          if (!walks || plain.state.boss!.pose === 'entry') {
            expect(bossBody(cold).act).toEqual(bossBody(plain).act);
            expect(cold.state.boss!.pose).toBe(plain.state.boss!.pose);
          }
          told ||= bossBody(cold).act?.state === 'tell';
        }
        expect(told).toBe(true);
        expect(strikes()).toBe(true);
      }
    });
  }
});

describe('O3162 (B) and (3): the ice set by hand in the arrival, as the weapons wrote it before this row, and on into the first tell', () => {
  for (const { name, level, fight, form, walks } of ENTRIES) {
    it(`${name}: a hard Freeze written on each step of the entry ends on that step: the slow for its time, the immunity as written, the body's stop ended; no ice at any step of the entry or of the tell after it, to the strike's first step`, () => {
      const make = (): BossFixture => entering(level, fight);
      const first = make();
      const steps = until(first, () => first.state.boss!.pose !== 'entry', 'the entry ends');
      expect(steps).toBeGreaterThan(0);
      // Bound: the steps of the entry, counted on the fight left alone.
      for (let at = 0; at < steps; at++) {
        const [cold, plain] = [make(), make()];
        for (let i = 0; i < at; i++) {
          tick(cold);
          tick(plain);
        }
        const body = bossBody(cold);
        expect(body.form).toBe(form);
        expect(cold.state.boss!.pose).toBe('entry');
        const from = cold.state.clock.tick;
        const thaw = from + resisted(cold);
        // What `freeze` wrote on a hard body in its entry before this row (frame.ts, freeze: frozenUntil,
        // stunUntil, freezeImmuneUntil).
        expect(body.stunUntil).toBeLessThan(thaw);
        body.status['frozenUntil'] = thaw;
        body.status['freezeImmuneUntil'] = thaw + immunity(cold);
        body.stunUntil = thaw;
        seven(cold);
        expect(iced(body)).toBe(false);
        expect(body.stunUntil).toBe(from);
        expect(body.status['slow']).toEqual({ until: thaw, loss: hardSlow() });
        expect(body.status['freezeImmuneUntil']).toBe(thaw + immunity(cold));
        const strikes = (): boolean => bossBody(cold).act?.state === 'strike';
        const most = cold.ctx.ticks(cold.data.number('level_length_s'));
        let told = false;
        for (let i = 0; i < most && !strikes(); i++) {
          tick(cold);
          tick(plain);
          seven(cold);
          expect(iced(bossBody(cold))).toBe(false);
          if (!walks || plain.state.boss!.pose === 'entry') {
            expect(bossBody(cold).act).toEqual(bossBody(plain).act);
            expect(cold.state.boss!.pose).toBe(plain.state.boss!.pose);
          }
          told ||= bossBody(cold).act?.state === 'tell';
        }
        expect(told).toBe(true);
        expect(strikes()).toBe(true);
      }
    });
  }
});

/** A lord's fight of the first land, its warning begun: he stands at the gate (ENEMIES-lords.md l.26). */
function lordAtGate(): LordFixture {
  const f = lordFixture();
  lordWarns(f);
  return f;
}

describe('O3162 (4): a lord\'s entry, a lord\'s break and a dying lord', () => {
  it('a Freeze attempt on a lord in his entry lays the slow and the immunity and no ice', () => {
    const f = lordAtGate();
    lordTick(f);
    const body = lordBody(f);
    expect(f.state.boss).toMatchObject({ stage: 'warning', pose: 'entry' });
    expect(body.owner).toBe('boss');
    const from = f.state.clock.tick;
    const stun = body.stunUntil;
    seven(f, () => freezeNow(f, body));
    expectResisted(f, body, from, stun);
    expect(iced(body)).toBe(false);
  });

  it('a Freeze attempt on a lord in his break lays the slow and the immunity; no ice at any step of the break or of the first tell after it', () => {
    const f = lordFixture();
    lordEnters(f);
    toGate(f);
    expect(f.state.boss!.pose).toBe('break');
    const body = lordBody(f);
    expect(body.hp).toBeGreaterThan(0);
    expect(body.act?.state).toBe('move');
    const from = f.state.clock.tick;
    const stun = body.stunUntil;
    seven(f, () => freezeNow(f, body));
    expectResisted(f, body, from, stun);
    expect(iced(body)).toBe(false);
    const most = f.ctx.ticks(f.data.number('lord_level_length_s'));
    let i = 0;
    for (; i < most && lordBody(f).act?.state !== 'strike'; i++) {
      lordTick(f);
      seven(f);
      expect(iced(lordBody(f))).toBe(false);
    }
    expect(i).toBeLessThan(most);
  });

  it('a lord frozen in his rest and killed under the ice: from the step he is dying no ice is in his bag or shown, and no slow is laid for it', () => {
    const f = lordFixture();
    lordEnters(f);
    toPhase(f, lordKit(f).phases);
    untilStep(f, 'rest');
    const body = lordBody(f);
    seven(f, () => freezeNow(f, body));
    expect(body.status['frozenUntil']).toBe(f.state.clock.tick + resisted(f));
    expect(body.shown).toEqual([ICE]);
    // The killing hit, on the tick after: the ice has ticks to run yet.
    lordTick(f);
    toGate(f);
    expect(f.state.boss!.pose).toBe('dying');
    expect(body.hp).toBe(0);
    expect(body.status['frozenUntil']).toBeGreaterThan(f.state.clock.tick + ONE);
    seven(f);
    expect(iced(body)).toBe(false);
    expect(body.status['slow']).toBeUndefined();
    lordTick(f);
    seven(f);
    expect(iced(body)).toBe(false);
  });

  it('a Freeze attempt on a dying lord lays nothing: his bag and his stop are as they stood', () => {
    const f = lordFixture();
    lordEnters(f);
    toPhase(f, lordKit(f).phases);
    toGate(f);
    lordUntil(f, () => f.state.boss!.pose === 'dying', 'the lord dies');
    const body = lordBody(f);
    const [bag, stun] = [structuredClone(body.status), body.stunUntil];
    seven(f, () => freezeNow(f, body));
    expect(body.status).toEqual(bag);
    expect(body.stunUntil).toBe(stun);
    expect(body.shown).toBeUndefined();
  });
});

describe('O3162 (4), by hand on the Ogre\'s fight: whose pose is read, and the word of a body that dies', () => {
  /** The Ogre's fight on its first tick: the fight's pose says entry. */
  function ogreEnters(): BossFixture {
    const f = bossFixture();
    enter(f, ONE);
    expect(f.state.boss!.pose).toBe('entry');
    return f;
  }
  /** A hard body laid by hand beside the fight's own, a body's breadth off it. */
  const beside = (f: BossFixture, by: number): Enemy => {
    const at = bossBody(f).pos;
    return bodyAt(f, { x: at.x + by * bossBody(f).radius, y: at.y }, 'boss');
  };

  it('in a fight\'s entry a second body of its one bar (BossFight.enemyIds) takes the slow and no ice; a hard body that is none of the fight\'s takes the hard Freeze', () => {
    const f = ogreEnters();
    const [twin, stranger] = [beside(f, ONE), beside(f, -ONE)];
    f.state.boss!.enemyIds = [f.state.boss!.enemyId, twin.id];
    const from = f.state.clock.tick;
    seven(f, () => {
      freezeNow(f, twin);
      freezeNow(f, stranger);
    });
    expectResisted(f, twin, from, 0);
    expect(iced(twin)).toBe(false);
    expect(stranger.status['frozenUntil']).toBe(from + resisted(f));
    expect(stranger.stunUntil).toBe(from + resisted(f));
    expect(stranger.shown).toEqual([ICE]);
  });

  it('a fight whose pose says dying, its body with health left: a Freeze attempt lays nothing on it, no slow, no immunity, no ice', () => {
    const f = ogreEnters();
    until(f, () => f.state.boss!.pose === 'rest', 'the rest');
    const body = bossBody(f);
    expect(body.hp).toBeGreaterThan(0);
    f.state.boss!.pose = 'dying';
    const stun = body.stunUntil;
    seven(f, () => freezeNow(f, body));
    expect(body.status).toEqual({});
    expect(body.stunUntil).toBe(stun);
    expect(body.shown).toBeUndefined();
  });

  it('a body frozen in its rest, then the fight\'s pose says dying, its body with health left: the ice and its stop end on that step and no slow is laid', () => {
    const f = ogreEnters();
    until(f, () => f.state.boss!.pose === 'rest', 'the rest');
    const body = bossBody(f);
    seven(f, () => freezeNow(f, body));
    const thaw = f.state.clock.tick + resisted(f);
    expect(body.status['frozenUntil']).toBe(thaw);
    f.state.clock.tick += ONE;
    expect(thaw).toBeGreaterThan(f.state.clock.tick);
    f.state.boss!.pose = 'dying';
    seven(f);
    expect(iced(body)).toBe(false);
    expect(body.stunUntil).toBe(f.state.clock.tick);
    expect(body.status['slow']).toBeUndefined();
    expect(body.status['freezeImmuneUntil']).toBe(thaw + immunity(f));
  });
});

// THE LIST AND THE BREAKER'S BEAT (wb82).
/** The rulings' own words (wb82 and wb83 (2), as quoted at the head of this file), in the rulings' order. */
const RULED: { pose: string; takes: 'slow' | 'nothing' }[] = [
  { pose: 'entry', takes: 'slow' },
  { pose: 'break', takes: 'slow' },
  { pose: 'graft', takes: 'slow' },
  { pose: 'sign', takes: 'slow' },
  { pose: 'dying', takes: 'nothing' },
  // wb83 (2): the roles' words.
  { pose: 'beat', takes: 'slow' },
  { pose: 'windup', takes: 'slow' },
  { pose: 'start', takes: 'slow' },
];

describe('O3162, the words of BossFight.pose the frame reads: ONE list, exported (frame.ts, FREEZE_POSES)', () => {
  /** The Ogre's fight in his rest: his act says neither tell nor strike, and no hazard is his. */
  function ogreRests(): BossFixture {
    const f = bossFixture();
    enter(f, ONE);
    until(f, () => f.state.boss!.pose === 'rest', 'the rest');
    const act = bossBody(f).act?.state;
    expect(act === 'tell' || act === 'strike').toBe(false);
    expect(marks(f, bossBody(f))).toBe(0);
    return f;
  }

  it('the list is the rulings\', word for word and no word more, each word once', () => {
    expect(FREEZE_POSES).toEqual(RULED);
    expect(new Set(FREEZE_POSES.map((p) => p.pose)).size).toBe(FREEZE_POSES.length);
  });

  it('the rest is on no row of the list: the control of the rows below is a hard Freeze', () => {
    const f = ogreRests();
    expect(FREEZE_POSES.some((p) => p.pose === f.state.boss!.pose)).toBe(false);
    const body = bossBody(f);
    const from = f.state.clock.tick;
    seven(f, () => freezeNow(f, body));
    expect(body.status['frozenUntil']).toBe(from + resisted(f));
    expect(body.shown).toEqual([ICE]);
  });

  for (const { pose, takes } of RULED) {
    if (takes === 'slow') {
      it(`the pose ${pose}, laid by hand on the Ogre's fight in his rest: a Freeze attempt lays the slow and the immunity, no ice`, () => {
        const f = ogreRests();
        const body = bossBody(f);
        f.state.boss!.pose = pose;
        const from = f.state.clock.tick;
        const stun = body.stunUntil;
        seven(f, () => freezeNow(f, body));
        expectResisted(f, body, from, stun);
        expect(iced(body)).toBe(false);
        // The slow is what is shown, from the statuses' next turn.
        expect(resisted(f)).toBeGreaterThan(ONE);
        f.state.clock.tick += ONE;
        seven(f);
        expect(iced(body)).toBe(false);
        expect(body.shown).toEqual([SLOW]);
      });

      it(`a hard Freeze that runs when the fight's pose turns to ${pose}: from that step the slow for its remaining time, no ice, and the immunity keeps its end`, () => {
        const f = ogreRests();
        const body = bossBody(f);
        seven(f, () => freezeNow(f, body));
        const thaw = f.state.clock.tick + resisted(f);
        expect(body.status['frozenUntil']).toBe(thaw);
        f.state.clock.tick += ONE;
        expect(thaw).toBeGreaterThan(f.state.clock.tick);
        f.state.boss!.pose = pose;
        seven(f);
        expect(iced(body)).toBe(false);
        expect(body.stunUntil).toBe(f.state.clock.tick);
        expect(body.status['slow']).toEqual({ until: thaw, loss: hardSlow() });
        expect(body.status['freezeImmuneUntil']).toBe(thaw + immunity(f));
        expect(body.shown).toEqual([SLOW]);
      });
    } else {
      it(`the pose ${pose}, laid by hand on the Ogre's fight in his rest, his body with health left: a Freeze attempt lays nothing and nothing is shown`, () => {
        const f = ogreRests();
        const body = bossBody(f);
        expect(body.hp).toBeGreaterThan(0);
        f.state.boss!.pose = pose;
        const stun = body.stunUntil;
        seven(f, () => freezeNow(f, body));
        expect(body.status).toEqual({});
        expect(body.stunUntil).toBe(stun);
        expect(body.shown).toBeUndefined();
      });
    }
  }
});

// THE BREAKER'S SIGNATURE BEAT, A REAL ONE: the fill of Land 2's Crossed Graft (src/sim/boss/breaker-la2.ts;
// game-plan/boss-cards/LA2-blackwood-weald.md l.31 to l.37), "the one signature of the data that has a beat"
// (tests/sim/boss/breaker-sign-held.test.ts l.3, the bosses' builder's, whose bed this is: the first plain
// Breaker of the signature's land, the seam offered two body widths west of the ring's middle).
/** How many of its own breadths (twice its radius) the Sentinel is laid west of the ring's middle: the bed's, no number of the game. */
const WIDTHS_WEST = 2;

/** The Hollow Sentinel on the first tick of the fill of Crossed Graft. */
function sentinelFills(): BossFixture {
  const land = crossedGraft().land;
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm !== true);
    if (fight < 0) continue;
    const f = bossFixture({ level: `LA${land}.${lv.level}` as LevelId });
    enter(f, fight);
    const ring = f.state.boss!.ring!;
    until(f, () => own(f).phase === 'recovery' && own(f).attack === 'quake' && own(f).until - f.state.clock.tick <= ONE, 'the last tick of the Quake Stomp\'s recovery');
    const b = bossBody(f);
    const at = { x: ring.x - WIDTHS_WEST * (b.radius + b.radius), y: ring.y };
    b.pos = { ...at };
    b.prev = { ...at };
    rideTo(f, { x: ring.x, y: ring.y });
    tick(f);
    expect(own(f).phase).toBe('sign');
    return f;
  }
  throw new Error(`land ${land} has no plain Breaker`);
}

describe('O3162 (4), the Breaker\'s signature beat on the bosses\' bed: the fill of Crossed Graft', () => {
  it('the fight\'s pose says graft through the fill and the body\'s act says neither tell nor strike: what holds the ice off there is the pose', () => {
    const f = sentinelFills();
    const fill = graftOwn(f.state.boss!).until;
    expect(fill).toBeGreaterThan(f.state.clock.tick);
    // Bound: the ticks of the fill.
    for (let t = f.state.clock.tick; t < fill - ONE; t++) {
      expect(f.state.boss!.pose).toBe('graft');
      const act = bossBody(f).act?.state;
      expect(act === 'tell' || act === 'strike').toBe(false);
      tick(f);
    }
  });

  it('a Freeze attempt on each step of the fill lays the slow and the immunity; no ice at any step of the fill, and the fill ends on its own tick', () => {
    const first = sentinelFills();
    const fill = graftOwn(first.state.boss!).until;
    const steps = fill - first.state.clock.tick - ONE;
    expect(steps).toBeGreaterThan(0);
    // Bound: the steps of the fill, read from the signature's own bag.
    for (let at = 0; at < steps; at++) {
      const [cold, plain] = [sentinelFills(), sentinelFills()];
      for (let i = 0; i < at; i++) {
        tick(cold);
        tick(plain);
      }
      const body = bossBody(cold);
      expect(cold.state.boss!.pose).toBe('graft');
      const from = cold.state.clock.tick;
      const stun = body.stunUntil;
      seven(cold, () => freezeNow(cold, body));
      expectResisted(cold, body, from, stun);
      expect(iced(body)).toBe(false);
      for (let t = from + ONE; t < fill; t++) {
        tick(cold);
        tick(plain);
        seven(cold);
        expect(cold.state.clock.tick).toBe(t);
        expect(iced(bossBody(cold))).toBe(false);
        // The slow is what is shown, from the statuses' next turn to the last tick before its end.
        expect(bossBody(cold).shown).toEqual(t < from + resisted(cold) ? [SLOW] : undefined);
        expect(cold.state.boss!.pose).toBe(plain.state.boss!.pose);
        expect(own(cold).phase).toBe(own(plain).phase);
      }
      expect(graftOwn(cold.state.boss!).until).toBe(fill);
    }
  });
});

// THE ROLES' WORDS ON A REAL FIGHT (wb83 (2)): the first plain Bombardier of the data writes `windup` and
// `beat` with the rider left where the bed laid him (STATED from a probe of the bosses' bed; the tests ask it
// as their premise). `start` is written on no step of a fight of the bed that the probe saw: it is held by
// hand above, as `sign` is.
/** The first fight of the data whose role is the Bombardier, the plain form: its level and its index. */
function bombardier(): { level: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => x.role === 'Bombardier' && x.strongerForm !== true);
      if (fight >= 0) return { level: `LA${land.number}.${lv.level}` as LevelId, fight };
    }
  }
  throw new Error('the data has no plain Bombardier');
}

describe('O3162, the roles\' words on the bosses\' bed: the Bombardier\'s windup and his beat', () => {
  for (const word of ['windup', 'beat']) {
    /** The Bombardier's fight on the first step its pose says the word. */
    const reach = (): BossFixture => {
      const { level, fight } = bombardier();
      const f = bossFixture({ level });
      enter(f, fight);
      until(f, () => f.state.boss!.pose === word, `the pose ${word}`);
      return f;
    };

    it(`a Freeze attempt on each step of the first ${word} lays the slow and the immunity; no ice at any step of it, and the body's act says neither tell nor strike there`, () => {
      const first = reach();
      const steps = until(first, () => first.state.boss!.pose !== word, `the ${word} ends`);
      expect(steps).toBeGreaterThan(0);
      // Bound: the steps of the word's first stretch, counted on the fight left alone.
      for (let at = 0; at < steps; at++) {
        const cold = reach();
        for (let i = 0; i < at; i++) tick(cold);
        const body = bossBody(cold);
        expect(cold.state.boss!.pose).toBe(word);
        const act = body.act?.state;
        expect(act === 'tell' || act === 'strike').toBe(false);
        const from = cold.state.clock.tick;
        const stun = body.stunUntil;
        seven(cold, () => freezeNow(cold, body));
        expectResisted(cold, body, from, stun);
        expect(iced(body)).toBe(false);
        // On to the end of the slow: no ice on any step, whatever the pose turns to.
        for (let t = from + ONE; t <= from + resisted(cold); t++) {
          tick(cold);
          seven(cold);
          expect(iced(bossBody(cold))).toBe(false);
        }
      }
    });
  }
});

// (1) AND (3) BY HAND, on the weapons' bed at the view of 1 by name.
const bed = (): WeaponFixture => weaponFixture('longbow', ONE, 'base', { start: { fieldZoomStart: BED_VIEW } });
/** A body of the form said, well off the knight, that no weapon of the bed reaches in these ticks. */
const far = (fx: WeaponFixture, form: Enemy['form']): Enemy => still(fx, settingNumber('aim_view_margin_L'), 0, form);
/** An act of no card, said from now for the Freeze's whole time. */
const acts = (fx: WeaponFixture, state: EnemyAct['state']): EnemyAct => ({ state, since: fx.state.clock.tick, until: fx.state.clock.tick + resisted(fx) + immunity(fx), card: '', dir: { x: ONE, y: 0 } });
/** A hazard of the body's own in its tell (the first reading of `committed`). */
function ownTell(fx: WeaponFixture, e: Enemy): void {
  const ends = fx.state.clock.tick + resisted(fx) + immunity(fx);
  addHazard(fx.state, { ownerId: e.id, owner: e.owner, attack: 'test-attack', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: 0 }, liveAt: ends, endAt: ends, once: false, own: {} });
}
/** The ways a hard body comes to be committed: its act says tell, its act says strike, a danger mark of its own in its tell. */
const WAYS: [string, (fx: WeaponFixture, e: Enemy) => void][] = [
  ['its act says tell and no danger mark is drawn', (fx, e) => { e.act = acts(fx, 'tell'); }],
  ['its act says strike and no danger mark is drawn', (fx, e) => { e.act = acts(fx, 'strike'); }],
  ['a danger mark of its own stands in its tell and it has no act', ownTell],
];
const HARD: Enemy['form'][] = ['giant', 'boss'];

describe('O3162 (1) and (2), by hand: what commits a hard body, and what a Freeze attempt lays on it then', () => {
  for (const form of HARD) {
    for (const [way, commit] of WAYS) {
      it(`a ${form}, ${way}: the attempt lays the slow for the resisted time and the immunity, no frozenUntil, no stop, no ice shown`, () => {
        const fx = bed();
        const e = far(fx, form);
        commit(fx, e);
        const from = fx.state.clock.tick;
        seven(fx, () => freezeNow(fx, e));
        expectResisted(fx, e, from, 0);
        expect(iced(e)).toBe(false);
      });
    }

    it(`a ${form} whose act says move or recover, no danger mark of its own: the attempt lays the hard Freeze (LEAD-RULINGS.md l.93, "only while it walks, rests or recovers")`, () => {
      for (const state of ['move', 'recover'] as const) {
        const fx = bed();
        const e = far(fx, form);
        e.act = acts(fx, state);
        const from = fx.state.clock.tick;
        seven(fx, () => freezeNow(fx, e));
        expect(e.status['frozenUntil']).toBe(from + resisted(fx));
        expect(e.stunUntil).toBe(from + resisted(fx));
        expect(e.status['slow']).toBeUndefined();
        expect(e.shown).toEqual([ICE]);
      }
    });
  }

  it('an elite whose act says tell is no hard body: the attempt lays the Freeze on it for the resisted time (BALANCE-build.md l.102)', () => {
    const fx = bed();
    const e = far(fx, 'elite');
    e.act = acts(fx, 'tell');
    const from = fx.state.clock.tick;
    seven(fx, () => freezeNow(fx, e));
    expect(e.status['frozenUntil']).toBe(from + resisted(fx));
    expect(e.stunUntil).toBe(from + resisted(fx));
    expect(e.shown).toEqual([ICE]);
  });
});

describe('O3162 (3), by hand: a hard Freeze that still runs at the step a tell or a strike of the body begins', () => {
  /** A hard body frozen at rest, the clock a tick on: its thaw and the end of its immunity. */
  function frozenAtRest(form: Enemy['form']): { fx: WeaponFixture; e: Enemy; thaw: number; immune: number } {
    const fx = bed();
    const e = far(fx, form);
    seven(fx, () => freezeNow(fx, e));
    const thaw = fx.state.clock.tick + resisted(fx);
    expect(e.status['frozenUntil']).toBe(thaw);
    expect(e.stunUntil).toBe(thaw);
    fx.state.clock.tick += ONE;
    expect(thaw).toBeGreaterThan(fx.state.clock.tick + ONE);
    return { fx, e, thaw, immune: thaw + immunity(fx) };
  }

  for (const form of HARD) {
    for (const [way, commit] of WAYS) {
      it(`a ${form} frozen at rest, then ${way}: from that step the ice ends, its stop ends, it is the slow to the thaw's own tick, and the immunity keeps its end`, () => {
        const { fx, e, thaw, immune } = frozenAtRest(form);
        commit(fx, e);
        seven(fx);
        expect(e.status['frozenUntil']).toBeUndefined();
        expect(e.stunUntil).toBe(fx.state.clock.tick);
        expect(e.status['slow']).toEqual({ until: thaw, loss: hardSlow() });
        expect(e.status['freezeImmuneUntil']).toBe(immune);
        expect(iced(e)).toBe(false);
        // The slow is shown from that very step to the last tick before the thaw.
        for (let t = fx.state.clock.tick; t <= thaw; t++) {
          fx.state.clock.tick = t;
          seven(fx);
          expect(e.shown).toEqual(t < thaw ? [SLOW] : undefined);
          expect(e.slowMult).toBe(t < thaw ? ONE - hardSlow() : ONE);
        }
      });
    }

    it(`a ${form} frozen at rest and stopped for longer by another hand, then its act says tell: the ice ends and the longer stop is kept`, () => {
      const { fx, e, thaw } = frozenAtRest(form);
      const longer = thaw + resisted(fx);
      e.stunUntil = longer;
      e.act = acts(fx, 'tell');
      seven(fx);
      expect(e.status['frozenUntil']).toBeUndefined();
      expect(e.stunUntil).toBe(longer);
    });

    it(`a ${form} frozen at rest that has no health left and still stands, of no fight: the ice and its stop end on that step and no slow is laid; with health left they run on`, () => {
      for (const left of [0, ONE]) {
        const { fx, e, thaw } = frozenAtRest(form);
        e.hp = left;
        seven(fx);
        expect(iced(e)).toBe(left > 0);
        expect(e.stunUntil).toBe(left > 0 ? thaw : fx.state.clock.tick);
        expect(e.status['slow']).toBeUndefined();
      }
    });

    it(`a ${form} frozen at rest whose act says tell on the thaw's own tick: the Freeze has ended there and no slow is laid for it`, () => {
      const { fx, e, thaw } = frozenAtRest(form);
      fx.state.clock.tick = thaw;
      e.act = acts(fx, 'tell');
      seven(fx);
      expect(e.status['frozenUntil']).toBeUndefined();
      expect(e.status['slow']).toBeUndefined();
      expect(e.stunUntil).toBe(thaw);
      expect(e.slowMult).toBe(ONE);
      expect(e.shown).toBeUndefined();
    });

    it(`a ${form} frozen at rest whose act goes on saying move: the ice and the stop run to the thaw`, () => {
      const { fx, e, thaw } = frozenAtRest(form);
      e.act = acts(fx, 'move');
      for (let t = fx.state.clock.tick; t <= thaw; t++) {
        fx.state.clock.tick = t;
        seven(fx);
        expect(e.shown).toEqual(t < thaw ? [ICE] : undefined);
        expect(e.stunUntil).toBe(thaw);
        expect(e.status['slow']).toBeUndefined();
      }
    });
  }

  it('an elite frozen, then its act says tell: its ice and its stop run to the thaw (no hard body, BALANCE-build.md l.102)', () => {
    const { fx, e, thaw } = frozenAtRest('elite');
    e.act = acts(fx, 'tell');
    seven(fx);
    expect(e.status['frozenUntil']).toBe(thaw);
    expect(e.stunUntil).toBe(thaw);
    expect(e.shown).toEqual([ICE]);
  });
});
