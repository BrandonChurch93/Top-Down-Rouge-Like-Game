// The size of the land's bosses and giants, by its names, by the card's own words and on the real loop
// (game-plan/boss-cards/LA7-gloaming-glade.md l.18: "Size: every boss and giant is boss size, 2.5 times a
// regular, about 1.6 L across the body against the mounted knight's 1 L. Taller bodies say so.";
// game-plan/BALANCE-feel.md l.230 to l.241, the two circles of a body by its class: "Body radius: feet,
// terrain/prop collision, crowd separation ... base scaled by size tier", "Hurt radius: target circle hit by
// the player's weapons (... `0.80 L` on Giant and Boss to match the `1.6 L` torso width in
// `ENEMIES-bosses.md` section 1)", and its rows Light "1.0x ... matches base enemy body radius", Giant and
// Boss "2.5x").
//
// WHY THIS FILE: no test of tests/lands/la7 read the circles of a boss or a giant of the land; the rides
// only stand the knight by them. The roles' own tests (tests/sim/boss, their builders') lay a body by hand.
// MEASURED on a copy of the tree: with the Horse-Thief's body laid a hundredth larger, ./runner-loop.test.ts,
// ./runner-spill.test.ts, ./runner-copies.test.ts and ./fights-ride.test.ts pass; with the Courtier's body
// radius read by the elites' name, ./boss-loop.test.ts, ./lure-bow.test.ts, ./fights-ride.test.ts and
// ./signatures.test.ts pass.
//
// WHAT IS HELD:
//   (A) BY NAME, of the land's kits (the frame's, which holds the Breaker's cards and the giants', and the
//       Bombardier's, the Marksman's, the Warlord's, the Runner's and the Skylord's): each boss kit's body
//       and hurt radius follow `enemy_boss_body_radius_L` and `enemy_boss_hurt_radius_L`, each its own
//       name and no other of the six (the bosses', the giants', the lords'); the giants' follow the giants'
//       two. The bosses' and the giants' names say the same figures today, so the data is asked through a
//       stand-in that moves ONE name (the way of tests/sim/boss/lords/numbers-names.test.ts).
//   (B) THE CARD'S WORDS, read off l.18 itself (no number is typed): the bosses' and the giants' body radius
//       is the card's "2.5 times" the regular's (`enemy_light_body_radius_L`, the table's 1.0x row that
//       "matches base enemy body radius"), and the body is the card's "about 1.6 L across": twice the hurt
//       radius. PICK (l.18 "across the body" names no circle): the hurt circle, by BALANCE-feel.md l.231
//       "`0.80 L` on Giant and Boss to match the `1.6 L` torso width". To undo: the other circle.
//   (C) ON THE REAL LOOP, the land's first fight of each boss in each form (twelve) and of each giant
//       (three), each seed, RIDE_S seconds of the fight: on every tick the fight's body has the two circles
//       its class names, and every other body that stands (a helper, a regular) is smaller in both.
//
// NOT HELD: "against the mounted knight's 1 L" and "Taller bodies say so" (the painted look: NOT NOW); the
// drawn length of the table; the lord (his own row, tests/sim/boss/lords); what the circles do (the
// field's, the weapons' and the roles' own tests).
//
// No number of the game is typed: the circles are read by their names, the card's two figures off its line.
// LA7_SAY=1 prints each ride.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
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
import { SAY, SEEDS, begin, hands } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const BOSS_BODY: SettingName = 'enemy_boss_body_radius_L';
const BOSS_HURT: SettingName = 'enemy_boss_hurt_radius_L';
const GIANT_BODY: SettingName = 'enemy_giant_body_radius_L';
const GIANT_HURT: SettingName = 'enemy_giant_hurt_radius_L';
const LORD_BODY: SettingName = 'enemy_lord_body_radius_L';
const LORD_HURT: SettingName = 'enemy_lord_hurt_radius_L';
const NAMES = [BOSS_BODY, BOSS_HURT, GIANT_BODY, GIANT_HURT, LORD_BODY, LORD_HURT];
/** The regular the card's "times" is of: the table's 1.0x row that "matches base enemy body radius". */
const REGULAR_BODY: SettingName = 'enemy_light_body_radius_L';

/** The test's own choices, no number of the game: the seconds of a fight that are ridden, the step of the stand-in, how near two figures are one. */
const RIDE_S = 60;
const STEP = 1;
const EPS = 1e-9;
const near = (a: number, b: number): boolean => Math.abs(a - b) <= EPS * Math.max(1, Math.abs(a), Math.abs(b));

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

interface Circles {
  bodyR: number;
  hurtR: number;
}
const KITS: { name: string; body: SettingName; hurt: SettingName; of: (d: SimData) => Circles }[] = [
  { name: 'the frame\'s kit, the Breaker\'s cards', body: BOSS_BODY, hurt: BOSS_HURT, of: (d) => kitOf(d, land.number).breaker },
  { name: 'the Bombardier\'s kit', body: BOSS_BODY, hurt: BOSS_HURT, of: (d) => bombardierKit(d, land.number) },
  { name: 'the Marksman\'s kit', body: BOSS_BODY, hurt: BOSS_HURT, of: (d) => marksmanKit(d, land.number) },
  { name: 'the Warlord\'s kit', body: BOSS_BODY, hurt: BOSS_HURT, of: (d) => warlordKit(d, land.number) },
  { name: 'the Runner\'s kit', body: BOSS_BODY, hurt: BOSS_HURT, of: (d) => runnerKit(d, land.number) },
  { name: 'the Skylord\'s kit', body: BOSS_BODY, hurt: BOSS_HURT, of: (d) => skylordKit(d, land.number) },
  { name: 'the frame\'s kit, the giants', body: GIANT_BODY, hurt: GIANT_HURT, of: (d) => kitOf(d, land.number).giant },
];

describe('l.18, the two circles by their names: the bosses\' for the six bosses, the giants\' for the giants', () => {
  it.each(KITS)('$name: its body radius is `$body`\'s and its hurt radius `$hurt`\'s; each follows its own name and no other of the six', ({ body, hurt, of }) => {
    const was = of(data);
    expect(was.bodyR, body).toBe(data.number(body));
    expect(was.hurtR, hurt).toBe(data.number(hurt));
    for (const name of NAMES) {
      const now = of(moved(name));
      expect(now.bodyR, `the body radius, with ${name} moved`).toBe(name === body ? was.bodyR + STEP : was.bodyR);
      expect(now.hurtR, `the hurt radius, with ${name} moved`).toBe(name === hurt ? was.hurtR + STEP : was.hurtR);
    }
  });
});

/** The card's line of the size, found by its first word; its two figures, each by the words round it. */
const CARD = join(import.meta.dirname, '..', '..', '..', 'game-plan', 'boss-cards', 'LA7-gloaming-glade.md');
const SIZE_LINE = /^- Size: /;
const TIMES = /(\d+(?:\.\d+)?) times a regular/;
const ACROSS = /about (\d+(?:\.\d+)?) L across the body/;

describe('l.18, the card\'s own words: "boss size, 2.5 times a regular, about 1.6 L across the body"', () => {
  const lines = readFileSync(CARD, 'utf8').split('\n').filter((l) => SIZE_LINE.test(l));
  const times = Number(TIMES.exec(lines[0] ?? '')?.[1]);
  const across = Number(ACROSS.exec(lines[0] ?? '')?.[1]);

  it('the card holds one line of the size, and it says how many times a regular and how far across', () => {
    expect(lines.length, 'lines of the card that begin "- Size: "').toBe(1);
    expect(times, 'times a regular').toBeGreaterThan(1);
    expect(across, 'L across the body').toBeGreaterThan(0);
  });

  it.each([{ who: 'a boss', name: BOSS_BODY }, { who: 'a giant', name: GIANT_BODY }])('the body radius of $who is the card\'s times the regular\'s', ({ name }) => {
    expect(near(data.number(name), times * data.number(REGULAR_BODY)), `${data.number(name)} against ${times} times ${data.number(REGULAR_BODY)}`).toBe(true);
  });

  it.each([{ who: 'a boss', name: BOSS_HURT }, { who: 'a giant', name: GIANT_HURT }])('$who is the card\'s L across: twice its hurt radius', ({ name }) => {
    expect(near(data.number(name) + data.number(name), across), `twice ${data.number(name)} against ${across}`).toBe(true);
  });
});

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
      const r = f.row as { body?: string; giantOf?: unknown; lord?: boolean };
      if (r.lord === true || r.body === undefined || seen.has(r.body)) return;
      seen.add(r.body);
      out.push({ level, fight, atS: f.atS, body: r.body, giant: r.giantOf !== undefined });
    });
  }
  return out;
})();

interface Ride {
  ticks: number;
  form: string;
  /** The circles the fight's body had, each pair as `body/hurt`, with the ticks it had them. */
  own: Map<string, number>;
  /** The largest circles of any other body that stood, and how many ticks another body stood. */
  otherBody: number;
  otherHurt: number;
  otherTicks: number;
  ended: string;
}

function ride(where: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const out: Ride = { ticks: 0, form: '', own: new Map(), otherBody: 0, otherHurt: 0, otherTicks: 0, ended: '' };
  let id = -1;
  let steps = 0;
  while (state.run.end === null && steps < cap && out.ended === '') {
    hands(state, id);
    sim.step(bed.inputs(state));
    steps += 1;
    if (id < 0) {
      const fight = state.boss;
      if (fight === null || fight.fight !== where.fight) continue;
      const came = state.enemies.find((e) => (e.form === 'boss' || e.form === 'giant') && !e.gone);
      if (came === undefined) continue;
      id = came.id;
      out.form = came.form;
    }
    const now = state.enemies.find((e) => e.id === id);
    if (now === undefined || now.gone) {
      out.ended = 'the body is gone';
      break;
    }
    out.ticks += 1;
    const key = `${now.radius}/${now.hurtRadius}`;
    out.own.set(key, (out.own.get(key) ?? 0) + 1);
    let other = false;
    for (const e of state.enemies) {
      if (e.gone || e.id === id) continue;
      other = true;
      out.otherBody = Math.max(out.otherBody, e.radius);
      out.otherHurt = Math.max(out.otherHurt, e.hurtRadius);
    }
    if (other) out.otherTicks += 1;
    if (out.ticks >= ticksOf(RIDE_S)) out.ended = 'the ride\'s seconds';
  }
  if (out.ended === '') out.ended = state.run.end === null ? 'the level\'s length' : `the run ended: ${state.run.end}`;
  if (SAY) console.log(JSON.stringify({ level: where.level, body: where.body, seed, form: out.form, ticks: out.ticks, own: [...out.own], otherBody: out.otherBody, otherHurt: out.otherHurt, otherTicks: out.otherTicks, ended: out.ended }));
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

describe('l.18 on the real loop: "every boss and giant is boss size"', () => {
  it('the land\'s data holds bosses and giants, and other bodies stood beside them in the rides', () => {
    expect(WHERES.filter((w) => !w.giant).length, 'bosses, plain and stronger').toBeGreaterThan(0);
    expect(WHERES.filter((w) => w.giant).length, 'giants').toBeGreaterThan(0);
    let beside = 0;
    for (const where of WHERES) for (const { seed } of SEEDS) beside += rideOf(where, seed).otherTicks;
    expect(beside, 'ticks another body stood in a fight').toBeGreaterThan(0);
  });

  describe.each(WHERES)('$body, $level', (where) => {
    const body = data.number(where.giant ? GIANT_BODY : BOSS_BODY);
    const hurt = data.number(where.giant ? GIANT_HURT : BOSS_HURT);

    it.each(SEEDS)('$name: the fight is come to, and on every tick of it the body has the two circles its class names', ({ seed }) => {
      const r = rideOf(where, seed);
      expect(r.ticks, 'ticks of the fight ridden').toBeGreaterThan(0);
      expect(['the ride\'s seconds', 'the body is gone'], r.ended).toContain(r.ended);
      expect(r.form, 'the body\'s form').toBe(where.giant ? 'giant' : 'boss');
      expect([...r.own], 'the circles it had, as body/hurt, with their ticks').toEqual([[`${body}/${hurt}`, r.ticks]]);
    });

    it.each(SEEDS)('$name: every other body that stood is smaller in both circles', ({ seed }) => {
      const r = rideOf(where, seed);
      expect(r.otherBody, 'the largest body radius of another').toBeLessThan(body);
      expect(r.otherHurt, 'the largest hurt radius of another').toBeLessThan(hurt);
    });
  });
});
