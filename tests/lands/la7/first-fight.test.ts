// The longer first tell of every fight of the land, the first of its level or not, on the real loop
// (game-plan/boss-cards/LA7-gloaming-glade.md l.15: "The first loop of a boss's first fight in a run plays
// each tell 0.2 s longer (`boss_first_loop_extra_tell_s`, owner `ENEMIES-bosses.md` section 1). Later loops,
// and a second fight with the same boss in the same run, get no extra time. The extra time is a hold on the
// last tell pose (LR79), which keeps its small motion; no extra pose is painted.").
//
// THE BOSSES FILE (game-plan/ENEMIES-bosses.md l.146): "The first loop of a boss's first fight in a run plays
// every tell 0.2 s longer (`boss_first_loop_extra_tell_s` = 0.2 s) ... Later loops get no extra time, and
// neither does a second fight with the same boss in the same run. A revive does not give it again ... A
// stronger form counts as the same boss, since it is the same body (PROPOSAL)."; l.601: the giants run every
// boss rule of section 1.
//
// WHY THIS FILE: the loops' files of this folder hold the longer first loop and the plain later loops, each on
// the fights it rides, and no file read the card's own figure or asked whether a level brings a boss
// twice. A level of the land brings two or three bosses one after another, and each is in its own first
// fight of the run, so the second and the third tell their first loop longer as the first does. MEASURED on
// a copy of the tree, the files run together:
//   - the card's figure or the bosses file's moved to 0.3 s: this file alone fails of eleven (the ten that
//     pass: boss-loop, moth-loop, runner-loop, breaker-loop, giant-loop, giant-pounce, giant-rings,
//     revive-rest, key-poses, kit-by-land);
//   - a level's row made to bring the Spore Duchess a second time: (B) of this file fails (run alone);
//   - every fight that comes after another of its level made to tell plain from its first loop (the frame
//     and the five roles, a fight's `rose` begun as "a fight is done"): this file fails on each such fight,
//     and so do breaker-loop, boss-loop, runner-loop, moth-loop and revive-rest on those they ride; the
//     giants' three files and fights-ride pass, a giant being the first of its level. So (C) is held
//     already where the loops ride; this file holds it on every fight of every level.
//
// WHAT IS HELD:
//   (A) THE FIGURE: the card's "0.2 s" and the bosses file's, twice, are `boss_first_loop_extra_tell_s`, the
//       frame's kit holds that name, and it is a whole count of ticks over none.
//   (B) NO BOSS TWICE IN A LEVEL: every role of the land has one body in each form; in each level the
//       bosses' roles, the giants and the lord come once each. So every fight of the land is its boss's
//       first of the run, and the clause "a second fight with the same boss in the same run" asks nothing
//       of this land's rows as they stand. The day a row brings a boss twice this test falls, and the
//       clause wants a rule: the frame has none (STATED, src/sim/boss/index.ts, tellOf: it reads the loop
//       and the rise alone).
//   (C) ON THE REAL LOOP, every fight of the land's ten levels but the lord's, each seed: from the first
//       tell the body tells to the first strike of that attack is the tell of the attack's kit card, by the
//       name the beat says, and `boss_first_loop_extra_tell_s` over it; and the fights that are not the
//       first of their level are some of them.
//
// PICK of this file (l.15 and l.146 say "in a run" and no line of the two says what ends a run): a run is
// one level ridden, as the frame reads it (src/sim/boss/index.ts l.1925, "each boss of LA1.1 is met once")
// and as game-plan/BALANCE.md l.488 has its model ("one rider in one level"). To undo: (B), which would
// then ask the land's levels together.
//
// THE RIDES: tests/lands/la7/elite-ride.ts's `begin` puts the wave's clock one tick before the fight and
// marks the fights before it done; the bed's far rider rides, and before a Runner the knight keeps to its
// tail, as ./runner-loop.test.ts's does, since a Runner far from him tells nothing; `hands` fill his health
// and the body's before each tick. A ride ends at the strike.
//
// NOT HELD: the later loops (MEASURED: the extra given in the second loop too, in the frame and the roles,
// passes here and fails ./boss-loop, ./moth-loop, ./runner-loop, ./breaker-loop and ./giant-loop where they
// ride); the revive's plain tells (STATED: ./revive-rest holds them where it rides); every tell of the first
// loop after the first; "a hold on the last tell pose ... no extra pose is painted" (the painted look: NOT NOW;
// ./key-poses.test.ts holds that the card's counts add no pose for it); the lord (ENEMIES-lords.md); a
// fight begun again by Resume (the store: not now).
//
// No number of the game is typed: the figures are the data's by their names or read off the plan's lines.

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
import type { InputBody, LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { levelId, NO_TICK, ticksOf } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { begin, hands, HURT, rideTo, SAY, SEEDS } from './elite-ride';
import { LA7_LOOP_MS, LA7_READ_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const EXTRA: SettingName = 'boss_first_loop_extra_tell_s';
/** The Runner's tail, where the knight of ./runner-loop.test.ts keeps: the length of the Horse-Thief's shadow. */
const TAIL: SettingName = 'horsethief.shadow_length_L';
const RUNNER = 'Runner';
/** How near a place is near enough (the test's own, as ./runner-loop.test.ts's). */
const SLACK_L = HURT / 4;

const root = join(__dirname, '..', '..', '..');
const plan = (file: string): string[] => readFileSync(join(root, 'game-plan', file), 'utf8').split('\n');
const CARD = plan(join('boss-cards', 'LA7-gloaming-glade.md'));
const BOSSES = plan('ENEMIES-bosses.md');

/** The figures a line of the plan holds: the one line that matches, and the groups of the match as numbers. */
function figures(lines: string[], line: RegExp): number[] {
  const hits = lines.map((l) => line.exec(l)).filter((m): m is RegExpExecArray => m !== null);
  expect(hits.length, `lines of the plan that say ${line.source}`).toBe(1);
  return hits[0]!.slice(1).map(Number);
}

const FRAME = kitOf(data, land.number);

/** The tells of the kit cards of the land's kits, by the name of each card: every thing of a kit that holds a name and a tell. */
const TELLS: Map<string, Set<number>> = (() => {
  const out = new Map<string, Set<number>>();
  const walk = (x: unknown): void => {
    if (x === null || typeof x !== 'object') return;
    const o = x as Record<string, unknown>;
    const name = o['name'];
    const tellS = o['tellS'];
    if (typeof name === 'string' && typeof tellS === 'number') out.set(name, (out.get(name) ?? new Set<number>()).add(tellS));
    for (const v of Object.values(o)) walk(v);
  };
  for (const kit of [FRAME, bombardierKit(data, land.number), marksmanKit(data, land.number), runnerKit(data, land.number), skylordKit(data, land.number), warlordKit(data, land.number)]) walk(kit);
  return out;
})();

interface Where {
  level: LevelId;
  /** Its place in its level's list, from nought. */
  fight: number;
  atS: number;
  body: string;
  role: string;
  strong: boolean;
  giant: boolean;
  lord: boolean;
}

const WHERES: Where[] = land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  return data.level(level).fights.map((f, fight) => {
    const r = f.row as { body?: string; role?: string; strongerForm?: boolean; giantOf?: unknown; lord?: boolean };
    return { level, fight, atS: f.atS, body: r.body ?? 'the lord', role: r.role ?? '', strong: r.strongerForm === true, giant: r.giantOf !== undefined, lord: r.lord === true };
  });
});
/** The fights the frame's loop tells: every one but the lord's. */
const FOUGHT = WHERES.filter((w) => !w.lord);

interface Ride {
  steps: number;
  /** The tick the fight began; the tick of the body's first tell and the attack it told; the tick of that attack's first strike. */
  fought: number;
  tell: number;
  attack: string;
  strike: number;
  /** The fights marked done as the ride began. */
  done: number;
  ended: string;
}

function ride(where: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const out: Ride = { steps: 0, fought: NO_TICK, tell: NO_TICK, attack: '', strike: NO_TICK, done: state.fightsDone.length, ended: 'the level\'s length' };
  let id = -1;
  while (state.run.end === null && out.steps < cap) {
    hands(state, id);
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    let inputs: InputBody[] = bed.inputs(state);
    if (where.role === RUNNER && body !== undefined && state.boss !== null && state.run.overlay === null) {
      const k = state.rider.pos;
      const d = Math.hypot(k.x - body.pos.x, k.y - body.pos.y);
      const tail = data.number(TAIL);
      inputs = rideTo(state, { x: body.pos.x + (d > 0 ? (k.x - body.pos.x) / d : 1) * tail, y: body.pos.y + (d > 0 ? (k.y - body.pos.y) / d : 0) * tail }, SLACK_L);
    }
    const events: readonly SimEvent[] = sim.step(inputs).events;
    out.steps += 1;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === where.fight && fight.stage === 'fight') {
      id = fight.enemyId;
      out.fought = tick;
    }
    for (const e of events) {
      if (e.type !== 'attackBeat' || e.id !== id) continue;
      if (e.beat === 'tell' && out.tell === NO_TICK) {
        out.tell = tick;
        out.attack = e.attack;
      }
      if (e.beat === 'strike' && out.tell !== NO_TICK && e.attack === out.attack && out.strike === NO_TICK) out.strike = tick;
    }
    if (out.strike !== NO_TICK) {
      out.ended = 'the strike';
      break;
    }
  }
  if (state.run.end !== null) out.ended = `run ${JSON.stringify(state.run.end)}`;
  if (SAY) console.log(JSON.stringify({ level: where.level, fight: where.fight, body: where.body, seed, ...out }));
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

/** The ticks from the first tell to its strike that l.15 asks of a fight's first attack, by the attack's name. */
function longer(attack: string): number {
  const tells = [...(TELLS.get(attack) ?? [])];
  expect(tells.length, `tells the land's kits hold for the card named "${attack}"`).toBe(1);
  return ticksOf(tells[0]! + data.number(EXTRA));
}

describe('l.15, the figure: "plays each tell 0.2 s longer (`boss_first_loop_extra_tell_s` ...)"', () => {
  it('the card\'s figure and the bosses file\'s, twice, are the name; the frame\'s kit holds it; it is a whole count of ticks over none', { timeout: LA7_READ_MS }, () => {
    const [card] = figures(CARD, /^- The first loop of a boss's first fight in a run plays each tell ([\d.]+) s longer \(`boss_first_loop_extra_tell_s`, owner/);
    const [said, named] = figures(BOSSES, /^- The first loop of a boss's first fight in a run plays every tell ([\d.]+) s longer \(`boss_first_loop_extra_tell_s` = ([\d.]+) s\)/);
    expect([card, said, named], 'the card, the bosses file twice').toEqual([data.number(EXTRA), data.number(EXTRA), data.number(EXTRA)]);
    expect(FRAME.firstLoopExtraTellS, 'the frame\'s kit').toBe(data.number(EXTRA));
    expect(ticksOf(data.number(EXTRA)), 'ticks of the extra').toBeGreaterThan(0);
  });
});

describe('l.15, "a second fight with the same boss in the same run": no level of the land brings a boss twice', () => {
  it('every role of the land has one body in each form, and every giant and the lord one row', { timeout: LA7_READ_MS }, () => {
    const bosses = WHERES.filter((w) => !w.giant && !w.lord);
    expect(bosses.length, 'fights of the six bosses').toBeGreaterThan(0);
    for (const w of bosses) {
      expect(w.role, `${w.level}, fight ${w.fight + 1}: its role`).not.toBe('');
      const same = new Set(bosses.filter((o) => o.role === w.role && o.strong === w.strong).map((o) => o.body));
      expect([...same], `the bodies of the ${w.strong ? 'stronger ' : ''}${w.role}`).toEqual([w.body]);
    }
  });

  it.each(land.levels.map((row) => ({ level: levelId({ land: land.number, level: row.level }) })))('$level: the bosses\' roles, the giants and the lord come once each', { timeout: LA7_READ_MS }, ({ level }) => {
    const here = WHERES.filter((w) => w.level === level);
    expect(here.length, 'fights of the level').toBeGreaterThan(0);
    const who = here.map((w) => (w.lord ? 'the lord' : w.giant ? w.body : w.role));
    expect([...new Set(who)], `who is fought in ${level}: ${who.join(', ')}`).toEqual(who);
  });
});

describe('l.15 on the real loop: each fight of the land tells its first tell longer, the first of its level or not', () => {
  it('the fights after the first of their level are some of the land\'s, and each ride of one begins with a fight done', () => {
    const later = FOUGHT.filter((w) => w.fight > 0);
    expect(later.length, 'fights that are not the first of their level').toBeGreaterThan(0);
    expect(FOUGHT.length - later.length, 'fights that are the first of their level').toBeGreaterThan(0);
    for (const w of later) for (const { seed } of SEEDS) expect(rideOf(w, seed).done, `${w.level}, fight ${w.fight + 1}, seed ${seed}: fights done as it began`).toBe(w.fight);
  });

  describe.each(FOUGHT.map((w) => ({ ...w, nth: w.fight + 1 })))('$level, fight $nth of its level, the $body', (where) => {
    it.each(SEEDS)('$name: from its first tell to that attack\'s first strike is the kit card\'s tell and `boss_first_loop_extra_tell_s`', ({ seed }) => {
      const r = rideOf(where, seed);
      expect(r.ended, 'how the ride ended').toBe('the strike');
      expect(r.fought, 'the tick the fight began').not.toBe(NO_TICK);
      expect(r.done, 'fights done as it began').toBe(where.fight);
      expect(r.strike - r.tell, `the ${r.attack}: tell at tick ${r.tell}, strike at tick ${r.strike}`).toBe(longer(r.attack));
    });
  });
});
