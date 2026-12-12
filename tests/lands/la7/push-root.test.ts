// A push and a root on the land's bosses and giants, on the real loop
// (game-plan/boss-cards/LA7-gloaming-glade.md l.24: "Freeze, push and root (lead ruling LR67): these bodies
// follow the one table in `BALANCE-build.md`. Bosses and giants are never pushed, a root on them becomes a
// short slow, and a Freeze during a tell or strike only slows their movement, so a mark and its strike never
// come apart."; game-plan/LEAD-RULINGS.md l.93, LR67: "giants, bosses and lords never (a root on them becomes
// a short slow)"; game-plan/ENEMIES-bosses.md l.164: "never pushed or rooted (a root becomes a short slow)";
// game-plan/BALANCE-build.md l.104, l.105, the rows Giant and Boss: Push "None", Root "Substituted slow";
// l.110: "`hard_body_control_slow` ... for a giant/boss/lord root as a movement slow of half the root's
// authored duration, with no root").
//
// WHY THIS FILE: no test of tests/lands/la7 holds the push or the root of l.24. Its Freeze is held by the
// land's loop tests (./boss-loop.test.ts, ./breaker-loop.test.ts, ./runner-loop.test.ts, ./moth-loop.test.ts,
// ./giant-loop.test.ts). The rule itself is held by the weapons' own tests on made fights
// (tests/sim/weapons/iron_snares.test.ts and its fellows); what is held here and by no other file is each of
// the land's fifteen big bodies, with every real module and the land's signatures in the registry, under a
// weapon that pushes and a weapon that roots.
//
// THE RIDE is ./elite-ride.ts's `begin`, from one tick before the land's first fight of each boss in each
// form and of each giant, for RIDE_S of the fight or to its end. THE TEST'S HANDS, each said:
//   (1) the knight's health and the body's are filled before each tick (./elite-ride.ts, `hands`).
//   (2) THE WEAPONS: the build's weapons are the Iron Snares and the Iron Bulwark alone, each at its first
//       rank: the snare's snap asks a root of every foe it bites (src/sim/weapons/iron_snares.ts, `snap`;
//       game-plan/BALANCE-weapons.md l.625) and the Bulwark's wave asks a push of every foe it strikes
//       (src/sim/weapons/iron_bulwark.ts; BALANCE-weapons.md l.561, "a shockwave that pushes"). The build's
//       relics and mutations are left as the ride's cards made them.
//   (3) THE KEEP: in the fight he rides at the body's side, his rim on its rim, so that his wave and the
//       snares he drops reach it.
//
// WHAT IS HELD, each ride:
//   - "never pushed": the Bulwark's wave struck the body, and on no tick of the fight does a push stand on it
//     (the contract's SharedStatus.push, "a push that waits", which the body's owner applies).
//   - "a root on them becomes a short slow": a snare bit the body; on no tick does a root stand on it
//     (SharedStatus.rootUntil) and none is said of it (the event statusLaid, 'root'); and after each bite the
//     slow that stands on it is `hard_body_control_slow` for the short time, the root's own time at the
//     weapon's rank by SHARE. Where a stronger slow stood on it before the bite (the Stillwater Phial's), that
//     one stands on, by l.110 "take the greatest single active source": counted, and said by LA7_SAY.
//     PICK (BALANCE-build.md l.110 says "half the root's authored duration" in a word; the data names the
//     half once, `elite_push_root_share`, and the weapons' own test reads it so,
//     tests/sim/weapons/iron_snares.test.ts l.168): SHARE is that setting. To undo: another reading.
//   - over the land's rides the same two weapons DO push and DO root a body that is not big (a helper): the
//     asks are live.
// HOW FAR IT BITES (MEASURED on a copy of the tree, each mutant alone, the source put back and its sha1
// proved; 62 tests): a root on them is a root: 30 fail; the slow lasts the whole root: 30; the slow is
// another loss: 30; a root on them is nothing: 30; a giant is no hard body: 6; a boss is none: 24; the snare
// asks no root: 31; the wave asks no push: 1 (the last test). THE PUSH HAS TWO GUARDS and the clause fails
// only with both gone (30): the weapons' own (src/sim/weapons/frame.ts, `push`, hardBody) and the enemies'
// share (src/sim/enemies/index.ts, shareOf); with either one gone alone all 62 pass.
// NOT HELD: the body's place itself (a push that a rule applied without the contract's word would not be
// seen here); that the slow slows its walk and no clock of its attack (the Freeze's clause of the loop
// tests); a pull (the Maw's, the evolved snares'); a push of a mutation told apart from the Bulwark's; the
// lord (LA7.10), whose row is the same and whose tests are its owner's.
//
// No number of the game is typed: every size and time is the data's, read by its name.
// LA7_SAY=1 prints each ride.

import { describe, expect, it, vi } from 'vitest';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, State } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { SAY, SEEDS, begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choices, no number of the game: the seconds of a fight that are ridden; the rank the two weapons are held at (the first); the width of the arithmetic, in L. */
const RIDE_S = 40;
const RANK = 1;
const SLACK_L = 1e-6;

const SNARES = 'iron_snares';
const BULWARK = 'iron_bulwark';
const HELD = [SNARES, BULWARK];
const KNIGHT_R = data.number('rider_body_radius_L');
const HARD = data.number('hard_body_control_slow');
const SHARE = data.number('elite_push_root_share');
const ROOT_S = data.numbers('w_snares_root_s')[RANK - 1]!;
const SHORT = ticksOf(ROOT_S * SHARE);

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  body: string;
  giant: boolean;
}
/** The land's first fight of each boss in each form and of each giant; the lord is left out. */
const WHERES: Where[] = (() => {
  const seen = new Set<string>();
  const out: Where[] = [];
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    data.level(level).fights.forEach((f, fight) => {
      const r = f.row as { body?: string; giantOf?: string; lord?: boolean };
      if (r.lord === true) return;
      const giant = r.giantOf !== undefined;
      const body = giant ? `the giant of ${r.giantOf}` : (r.body ?? '');
      if (body === '' || seen.has(body)) return;
      seen.add(body);
      out.push({ level, fight, atS: f.atS, body, giant });
    });
  }
  return out;
})();

interface Bite {
  /** The tick of the fight it was said on. */
  at: number;
  /** The slow that stood on the body after the step: its loss and the ticks it had left (-1: none stood). */
  loss: number;
  left: number;
  /** A stronger slow stood on it before the step, for longer than the step. */
  stronger: boolean;
}
interface Ride {
  ticks: number;
  /** The Bulwark's and the snares' own hits on the body (no hit of a status they laid). */
  waves: number;
  bites: Bite[];
  /** Ticks a push stood on the body after a step; ticks a root did; roots said of it. */
  pushStood: number;
  rootStood: number;
  rootSaid: number;
  /** The same of every other body of the ride: ticks a push stood on one, ticks a root did. */
  otherPush: number;
  otherRoot: number;
  ended: string;
}
interface Status { push?: unknown; rootUntil?: number; slow?: { loss: number; until: number } }

function ride(where: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const out: Ride = { ticks: 0, waves: 0, bites: [], pushStood: 0, rootStood: 0, rootSaid: 0, otherPush: 0, otherRoot: 0, ended: '' };
  let id = -1;
  let steps = 0;
  while (state.run.end === null && steps < cap && out.ended === '') {
    hands(state, id);
    // THE TEST'S HAND (2): the two weapons alone, laid once and again where a card of the ride changed them.
    if (state.build.weapons.length !== HELD.length || state.build.weapons.some((s, i) => s.item !== HELD[i])) {
      state.build.weapons = HELD.map((item) => ({ item, rank: RANK, form: 'base' as const, since: state.clock.tick, own: {} }));
    }
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    let inputs: InputBody[] = bed.inputs(state);
    // THE TEST'S HAND (3).
    if (body !== undefined && state.run.overlay === null) inputs = rideTo(state, { x: body.pos.x + body.radius + KNIGHT_R, y: body.pos.y }, SLACK_L);
    const was = body === undefined ? undefined : (body.status as Status).slow;
    const before = state.clock.tick;
    const events = sim.step(inputs).events;
    steps += 1;
    const tick = state.clock.tick;
    if (id < 0) {
      const fight = state.boss;
      if (fight === null || fight.fight !== where.fight) continue;
      const came = state.enemies.find((e) => (e.form === 'boss' || e.form === 'giant') && !e.gone);
      if (came === undefined) continue;
      id = came.id;
    }
    const now = state.enemies.find((e) => e.id === id);
    if (now === undefined || now.gone) {
      out.ended = 'the body is gone';
      break;
    }
    out.ticks += 1;
    const st = now.status as Status;
    if (st.push !== undefined) out.pushStood += 1;
    if ((st.rootUntil ?? 0) > tick) out.rootStood += 1;
    for (const e of events) {
      if (e.type === 'statusLaid' && e.id === id && e.status === 'root') out.rootSaid += 1;
      if (e.type !== 'enemyHit' || e.id !== id || e.kind === 'status') continue;
      if (e.weapon === BULWARK) out.waves += 1;
      if (e.weapon === SNARES) {
        const stood = st.slow !== undefined && st.slow.until > tick ? st.slow : null;
        out.bites.push({
          at: out.ticks, loss: stood === null ? -1 : stood.loss, left: stood === null ? -1 : stood.until - tick,
          stronger: was !== undefined && was.loss > HARD && was.until > before + 1,
        });
      }
    }
    for (const e of state.enemies) {
      if (e.id === id || e.gone) continue;
      const s = e.status as Status;
      if (s.push !== undefined) out.otherPush += 1;
      if ((s.rootUntil ?? 0) > tick) out.otherRoot += 1;
    }
    if (out.ticks >= ticksOf(RIDE_S)) out.ended = 'the ride\'s seconds';
  }
  if (out.ended === '') out.ended = state.run.end === null ? 'the level\'s length' : `the run ended: ${state.run.end}`;
  if (SAY) {
    const plain = out.bites.filter((b) => !b.stronger);
    console.log(JSON.stringify({
      level: where.level, body: where.body, seed, ticks: out.ticks, waves: out.waves, bites: out.bites.length, stronger: out.bites.length - plain.length,
      lefts: [...new Set(plain.map((b) => `${b.left}@${b.loss}`))], pushStood: out.pushStood, rootStood: out.rootStood, rootSaid: out.rootSaid,
      otherPush: out.otherPush, otherRoot: out.otherRoot, ended: out.ended,
    }));
  }
  return out;
}

const rides = new Map<string, Ride>();
const rideOf = (where: Where, seed: number): Ride => {
  const key = `${where.level}|${where.fight}|${seed}`;
  let r = rides.get(key);
  if (r === undefined) {
    r = ride(where, seed);
    rides.set(key, r);
  }
  return r;
};

describe('a push and a root on the land\'s bosses and giants, on the real loop (LA7-gloaming-glade.md l.24; LR67)', () => {
  it('the land holds bosses and giants, and the data a short slow shorter than the root it stands for', () => {
    expect(WHERES.filter((w) => !w.giant).length, 'bosses, each form').toBeGreaterThan(0);
    expect(WHERES.filter((w) => w.giant).length, 'giants').toBeGreaterThan(0);
    expect(HARD, 'hard_body_control_slow').toBeGreaterThan(0);
    expect(SHORT, 'ticks of the short slow').toBeGreaterThan(0);
    expect(SHORT, 'ticks of the short slow against the root\'s own').toBeLessThan(ticksOf(ROOT_S));
  });

  describe.each(WHERES)('$body, $level', (where) => {
    it.each(SEEDS)('$name: the Bulwark\'s wave struck it and no push ever stood on it (l.24 "never pushed")', ({ seed }) => {
      const r = rideOf(where, seed);
      expect(r.ticks, 'ticks of the fight read').toBeGreaterThan(0);
      expect(r.waves, 'hits of the Bulwark\'s wave on the body').toBeGreaterThan(0);
      expect(r.pushStood, 'ticks a push stood on the body').toBe(0);
    });

    it.each(SEEDS)('$name: a snare bit it, no root stood on it or was said, and each bite left the short slow (l.24 "a root on them becomes a short slow")', ({ seed }) => {
      const r = rideOf(where, seed);
      const plain = r.bites.filter((b) => !b.stronger);
      expect(plain.length, 'bites of a snare on the body with no stronger slow on it').toBeGreaterThan(0);
      expect(r.rootStood, 'ticks a root stood on the body').toBe(0);
      expect(r.rootSaid, 'roots said of the body').toBe(0);
      for (const b of plain) {
        expect(b.loss, `the bite at tick ${b.at} of the fight: the slow's loss`).toBe(HARD);
        expect(b.left, `the bite at tick ${b.at} of the fight: the ticks the slow has left`).toBe(SHORT);
      }
      for (const b of r.bites.filter((x) => x.stronger)) expect(b.loss, `the bite at tick ${b.at} of the fight, a stronger slow standing: the slow's loss`).toBeGreaterThan(HARD);
    });
  });

  it('the same two weapons push and root a body that is not big, in rides of the land', () => {
    const all = WHERES.flatMap((where) => SEEDS.map(({ seed }) => rideOf(where, seed)));
    expect(all.reduce((n, r) => n + r.otherPush, 0), 'ticks a push stood on another body, all rides').toBeGreaterThan(0);
    expect(all.reduce((n, r) => n + r.otherRoot, 0), 'ticks a root stood on another body, all rides').toBeGreaterThan(0);
  });
});
