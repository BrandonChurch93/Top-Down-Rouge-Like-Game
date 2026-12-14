// The opening bonus of the land's six bosses, by its name and on the real loop
// (game-plan/boss-cards/LA7-gloaming-glade.md l.16: "The opening bonus is a named setting in `BALANCE.md`
// (LR44): `open_bonus_boss` for the six bosses, `open_bonus_giant` for the giants. No card states its value.
// Every open window below takes it."; game-plan/BALANCE.md l.1029: "Extra damage an open boss, giant or lord
// takes, as a share (0.50 = x1.5) (LR44). Set to 0 for no bonus."; game-plan/ENEMIES-bosses.md l.142:
// "During an opening it takes extra damage by the opening bonus named in `BALANCE.md`").
//
// WHY THIS FILE: the land's loop tests (./boss-loop.test.ts, ./breaker-loop.test.ts, ./runner-loop.test.ts,
// ./moth-loop.test.ts, ./signatures.test.ts) hold WHEN a boss of the land stands open and for how long, and
// name `open_bonus_boss` in their heads only: no clause of them reads what a blow takes off an open boss.
// The giants' bonus on the real loop is held in ./giant-loop.test.ts (the opening) and ./giant-rings.test.ts
// (an open recovery). The roles' own tests (tests/sim/boss, their builders') strike a laid body by hand.
//
// WHAT IS HELD:
//   (A) BY NAME, of the land's kits (the frame's, which holds the Breaker's cards and the giants', and the
//       Bombardier's, the Marksman's, the Warlord's, the Runner's and the Skylord's): each boss kit's bonus
//       follows `open_bonus_boss` and neither of the two other names; the giants' follows
//       `open_bonus_giant` and neither of the others. The three names say one figure today, so no ride
//       tells them apart: the data is asked through a stand-in that says another figure for ONE name and
//       the data's own for every other (the way of tests/sim/boss/lords/numbers-names.test.ts).
//   (B) ON THE REAL LOOP, the land's first fight of each boss in each form (six plain, six Dread), each
//       seed, for RIDE_S seconds of the fight: every blow of the knight's one weapon on the boss while it
//       stands open is a plain blow's amount and the bonus; no plain amount is another plain amount and
//       the bonus (the two are told apart); blows on the open boss are met and judged in each ride.
//       A plain blow is one on the boss while it does not stand open. A critical blow is judged against
//       the critical ones. "Open" is the fight's own word (`state.boss.open`), read before and after the
//       tick: the loop tests hold that word to the cards' windows.
//
// THE TEST'S HANDS, each tick (none is a rule of the game): (1) the knight's health and the boss's are
// filled (./elite-ride.ts, `hands`); (2) the knight holds ONE weapon at its first rank, no relic and no
// mutation stage, and is kept at the boss's edge. PICK (the test's own measure, the plan names no build
// for it): the Censer, whose blows on a body were of one amount for a ride, MEASURED as this file was
// written (with the build the ride's cards give, the Censer's plain blows on a boss were of two amounts and
// of amounts between them, and an open blow matched none of them by the bonus). To undo: another weapon id.
//
// NOT HELD: a blow on the tick a window opens or closes (the plan names no order inside a tick: such a blow
// is counted, not judged); an open critical blow in a ride that met no plain critical one (counted, not
// judged); which card's window each open stretch is, and the windows these rides do not meet (the loop
// tests; LA7_SAY=1 prints each stretch's length with its blows); a part of a boss; the Powder Keg, whose
// hit takes no bonus (tests/sim/boss/keg-open.test.ts); the giants on the loop (the two files above); the
// lord (`open_bonus_lord`, tests/sim/boss/lords). ONE CHANGE OF THE RULES PASSES HERE, MEASURED on a copy of
// the tree: the bonus given on the even ticks of a window only (the Censer's blows of these rides all fall
// on even ticks; given on the odd ticks only, or on every third, the rides fail).
//
// MEASURED on that copy, why the file: with the bonus taken off an open boss of this land (the giants
// spared), ./boss-loop.test.ts, ./breaker-loop.test.ts, ./runner-loop.test.ts, ./moth-loop.test.ts,
// ./signatures.test.ts, ./fights-ride.test.ts, ./giant-loop.test.ts and ./giant-rings.test.ts all pass.
//
// No number of the game is typed: the bonus is read by its name; the step of the stand-in, the ride's
// seconds and the slack are the test's own.

import { describe, expect, it, vi } from 'vitest';
import type { SettingName } from '../../../src/data/index';
import { bombardierKit } from '../../../src/sim/boss/bombardier';
import { kitOf } from '../../../src/sim/boss/kit';
import { marksmanKit } from '../../../src/sim/boss/marksman';
import { runnerKit } from '../../../src/sim/boss/runner';
import { skylordKit } from '../../../src/sim/boss/skylord';
import { warlordKit } from '../../../src/sim/boss/warlord';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { SimData } from '../../../src/sim/contract/index';
import type { LevelId, State } from '../../../src/sim/contract/types';
import { data } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const BOSS: SettingName = 'open_bonus_boss';
const GIANT: SettingName = 'open_bonus_giant';
const LORD: SettingName = 'open_bonus_lord';
const BONUS = data.number(BOSS);

/** The test's own choices, no number of the game: the seconds of a fight that are ridden, the step of the stand-in, how near two amounts are one. */
const RIDE_S = 60;
const STEP = 1;
const EPS = 1e-9;
const SLACK_L = HURT / 4;
/** The knight's one weapon (the PICK of the head): an id, as the data names it. */
const WEAPON = 'censer';
const KNIGHT_R = data.number('rider_body_radius_L');

/** The data with another figure for one name, and its own for every other. A new one at each call. */
function moved(name: SettingName): SimData {
  return new Proxy(data, {
    get(target, key) {
      if (key === 'number') return (asked: SettingName) => target.number(asked) + (asked === name ? STEP : 0);
      const value: unknown = Reflect.get(target, key);
      return typeof value === 'function' ? (value as (...args: unknown[]) => unknown).bind(target) : value;
    },
  });
}

const KITS: { name: string; by: SettingName; of: (d: SimData) => number }[] = [
  { name: 'the frame\'s kit, the Breaker\'s cards', by: BOSS, of: (d) => kitOf(d, land.number).breaker.openBonus },
  { name: 'the Bombardier\'s kit', by: BOSS, of: (d) => bombardierKit(d, land.number).openBonus },
  { name: 'the Marksman\'s kit', by: BOSS, of: (d) => marksmanKit(d, land.number).openBonus },
  { name: 'the Warlord\'s kit', by: BOSS, of: (d) => warlordKit(d, land.number).openBonus },
  { name: 'the Runner\'s kit', by: BOSS, of: (d) => runnerKit(d, land.number).openBonus },
  { name: 'the Skylord\'s kit', by: BOSS, of: (d) => skylordKit(d, land.number).openBonus },
  { name: 'the frame\'s kit, the giants', by: GIANT, of: (d) => kitOf(d, land.number).giant.openBonus },
];

describe('l.16, the bonus by its name: `open_bonus_boss` for the six bosses, `open_bonus_giant` for the giants', () => {
  it('the bosses\' bonus is above nothing today (at the lever\'s 0 the rides below would tell nothing apart)', () => {
    expect(BONUS).toBeGreaterThan(0);
  });

  it.each(KITS)('$name: its bonus is the figure of `$by`, follows that name, and follows neither of the two others', ({ by, of }) => {
    const was = of(data);
    expect(was).toBe(data.number(by));
    for (const name of [BOSS, GIANT, LORD]) expect(of(moved(name)), `with ${name} moved`).toBe(name === by ? was + STEP : was);
  });
});

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  body: string;
  role: string;
}
/** The land's first fight of each boss in each form; the giants and the lord are left out. */
const WHERES: Where[] = (() => {
  const seen = new Set<string>();
  const out: Where[] = [];
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    data.level(level).fights.forEach((f, fight) => {
      const r = f.row as { body?: string; role?: string; giantOf?: unknown; lord?: boolean };
      if (r.lord === true || r.giantOf !== undefined || r.body === undefined || r.role === undefined || seen.has(r.body)) return;
      seen.add(r.body);
      out.push({ level, fight, atS: f.atS, body: r.body, role: r.role });
    });
  }
  return out;
})();

interface Blow {
  tick: number;
  amount: number;
  crit: boolean;
}
/** A blow on the open boss, with the open stretch it fell in: its place in `stretches`, written as the blow is counted. */
interface OpenBlow extends Blow {
  stretch: number;
}
interface Ride {
  ticks: number;
  /** The blows of the weapon on the boss: while it stood open, while it did not, and on a tick the word changed. */
  open: OpenBlow[];
  plain: Blow[];
  edge: Blow[];
  /** Each stretch the boss stood open: its first tick of the fight, its ticks, the blows in it. */
  stretches: { from: number; ticks: number; blows: number }[];
  ended: string;
}

function ride(where: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const out: Ride = { ticks: 0, open: [], plain: [], edge: [], stretches: [], ended: '' };
  let id = -1;
  let steps = 0;
  while (state.run.end === null && steps < cap && out.ended === '') {
    // THE TEST'S HANDS (1) and (2).
    hands(state, id);
    const held = state.build.weapons;
    if (held.length !== 1 || held[0]!.item !== WEAPON) state.build.weapons = [{ item: WEAPON, rank: 1, form: 'base', since: state.clock.tick, own: {} }];
    if (state.build.relics.length > 0) state.build.relics = [];
    for (const k of Object.keys(state.build.mutation)) if (state.build.mutation[k] !== 0) state.build.mutation[k] = 0;
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    let inputs = bed.inputs(state);
    if (body !== undefined && state.run.overlay === null) inputs = rideTo(state, { x: body.pos.x + body.radius + KNIGHT_R, y: body.pos.y }, SLACK_L);
    const was = state.boss?.open === true;
    const events = sim.step(inputs).events;
    steps += 1;
    if (id < 0) {
      const fight = state.boss;
      if (fight === null || fight.fight !== where.fight) continue;
      const came = state.enemies.find((e) => e.form === 'boss' && !e.gone);
      if (came === undefined) continue;
      id = came.id;
    }
    const now = state.enemies.find((e) => e.id === id);
    if (now === undefined || now.gone) {
      out.ended = 'the body is gone';
      break;
    }
    out.ticks += 1;
    const is = state.boss?.open === true;
    if (is) {
      if (!was || out.stretches.length === 0) out.stretches.push({ from: out.ticks, ticks: 0, blows: 0 });
      out.stretches[out.stretches.length - 1]!.ticks += 1;
    }
    for (const e of events) {
      if (e.type !== 'enemyHit' || e.id !== id || e.weapon !== WEAPON || e.kind === 'status') continue;
      const blow: Blow = { tick: out.ticks, amount: e.amount, crit: e.crit };
      if (was && is) {
        // The boss stood open as this tick ended, so the last stretch is the one this tick began or lengthened.
        const stretch = out.stretches.length - 1;
        out.open.push({ ...blow, stretch });
        out.stretches[stretch]!.blows += 1;
      } else if (!was && !is) out.plain.push(blow);
      else out.edge.push(blow);
    }
    if (out.ticks >= ticksOf(RIDE_S)) out.ended = 'the ride\'s seconds';
  }
  if (out.ended === '') out.ended = state.run.end === null ? 'the level\'s length' : `the run ended: ${state.run.end}`;
  if (SAY) {
    const amounts = (bs: Blow[]): string[] => [...new Set(bs.map((b) => `${b.crit ? '!' : ''}${b.amount}`))];
    console.log(JSON.stringify({
      level: where.level, body: where.body, role: where.role, seed, ticks: out.ticks, ended: out.ended, plain: amounts(out.plain), open: amounts(out.open),
      edge: out.edge.length, stretches: out.stretches.map((s) => `${s.from}:${s.ticks}/${s.blows}`),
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

const near = (a: number, b: number): boolean => Math.abs(a - b) <= EPS * Math.max(1, Math.abs(a), Math.abs(b));

describe('l.16 on the real loop: "Every open window below takes it"', () => {
  it('the land\'s data holds the six bosses, each in two forms, each of a role of its own', () => {
    const roles = new Set(WHERES.map((w) => w.role));
    expect(roles.size, 'roles').toBe(KITS.filter((k) => k.by === BOSS).length);
    expect(WHERES.length, 'bosses, plain and stronger').toBe(roles.size + roles.size);
    for (const role of roles) expect(WHERES.filter((w) => w.role === role).length, role).toBe(WHERES.length / roles.size);
  });

  describe.each(WHERES)('$body ($role), $level', (where) => {
    it.each(SEEDS)('$name: the fight is come to; the boss stands open in it and is struck open and not open', ({ seed }) => {
      const r = rideOf(where, seed);
      expect(r.ticks, 'ticks of the fight ridden').toBeGreaterThan(0);
      expect(['the ride\'s seconds', 'the body is gone'], r.ended).toContain(r.ended);
      expect(r.stretches.length, 'stretches the boss stood open').toBeGreaterThan(0);
      expect(r.plain.filter((b) => !b.crit).length, 'plain blows').toBeGreaterThan(0);
      expect(r.open.filter((b) => !b.crit).length, 'blows on the open boss').toBeGreaterThan(0);
    });

    it.each(SEEDS)('$name: no plain amount is another plain amount and the bonus', ({ seed }) => {
      const r = rideOf(where, seed);
      for (const a of r.plain) for (const b of r.plain) {
        if (a.crit !== b.crit) continue;
        expect(near(a.amount, b.amount * (1 + BONUS)), `the plain blow of ${a.amount} at tick ${a.tick} against the one of ${b.amount} at tick ${b.tick}`).toBe(false);
      }
    });

    it.each(SEEDS)('$name: each blow on the open boss is a plain blow\'s amount and `open_bonus_boss`; such blows are judged in the ride', ({ seed }) => {
      const r = rideOf(where, seed);
      let judged = 0;
      const stretches = new Set<number>();
      for (const b of r.open) {
        const plain = [...new Set(r.plain.filter((p) => p.crit === b.crit).map((p) => p.amount))];
        if (plain.length === 0) continue;
        judged += 1;
        stretches.add(b.stretch);
        expect(plain.some((p) => near(b.amount, p * (1 + BONUS))), `the ${b.crit ? 'critical ' : ''}blow of ${b.amount} at tick ${b.tick} of the fight, against the plain ${plain.join(', ')}`).toBe(true);
      }
      expect(judged, 'blows judged').toBeGreaterThan(0);
      // Every open stretch that took a blow whose kind the ride met plain was judged: none is passed over.
      const struck = r.stretches.filter((_, i) => r.open.some((b) => !b.crit && b.stretch === i)).length;
      expect(stretches.size, 'open stretches judged, against those a plain-kind blow fell in').toBeGreaterThanOrEqual(struck);
    });
  });
});
