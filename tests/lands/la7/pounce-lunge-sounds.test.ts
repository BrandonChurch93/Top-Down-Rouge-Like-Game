// The sounds of the Giant Gloam Hound's lunges, on the real loop: the bound is heard as a lunge of its Pounce
// Chain leaves, the landing where the body lands, at the lunge's end.
//
// THE PLAN:
//   game-plan/sound/cues.tsv, the row of `gloamhound_bound`: "release or travel of G2"; the row of
//     `gloamhound_land`: "landing or hit of G2", its sound "A hound lands on turf".
//   game-plan/ENEMIES-bosses.md, card G2, l.641: "Between lunges it lands and crouches for 0.15 s"; the
//     Strike: each lane's lunge takes the card's own time.
//   THE LEAD'S RULING of Dec 11, 2026, 11:36 PM MT (cm224 (5), Q4 of LAND-7 70): "the landing sound belongs
//     at the end of the lunge, where the body lands; the bound at the release. It is a row for the boss
//     builder (bb92), your failing test first."
//
// WHY THIS FILE: MEASURED before it stood (Dec 11, 2026, a copy of main e6621f0f, both seeds of the bed, the
// land's one fight of the giant): the data pairs both sounds with the strike's beat, which the loop says on
// a lunge's first tick, so the hound is heard landing on the tick it leaves the ground, a whole lunge before
// it lands. The cure is not this file's: no file of src and none of the data is touched here. THE CURE
// STANDS under this file where it now lies (the keeper's row O3298): the data builder's pairing of the
// landing with a moment of the body's own, and the bosses' builder's saying of it at the end of the strike
// of a lunge (his head 9b492a15): over it this file passes whole.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand, each by string, with the kit's own code of the card.
//   (B) NOT IDLE: every ride tells its Chains to their recovery; every lane told is lunged along; every
//       lunge leaves on the tick its strike's beat is said and lands after it, no later than the card's time
//       of a lunge; every ride holds a Chain of more than one lunge.
//   (C) GREEN: the bound is asked once a lunge, on the tick the lunge leaves.
//   (D) RED on main e6621f0f, green over the cure: the landing is asked once a lunge, on the tick the body lands, and on no tick before it.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (the release): the tick the strike's beat of the card is said on, the lunge's first, as today.
//   PICK 2 (the landing; l.641 "it lands and crouches" names no tick): the first tick on which the body is
//       no longer in its strike (the contract's Enemy.act, E15): the crouch's first tick between two lunges,
//       the recovery's first after the last. A lunge the ring's wall cuts short lands the sooner.
//   PICK 3 (the knight): he keeps the middle of the card's When from the giant, as
//       ./pounce-tell-sounds.test.ts's knight does, so that the card is told.
//
// NOT HELD, each said: the same two sounds at the inherited Cut-in's lunge (the rows name G2 alone; not
// ruled); "or travel", "or hit" (the lead's ruling names the release and the landing); the sounds of the
// Chain's tell (./pounce-tell-sounds.test.ts); the entry keys the map names for both sounds (row O3296).
//
// No number of the game is typed here: each is asked of the data by its name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { SoundCounter } from '../../../src/sound/index';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';
import { begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const ROOT = join(__dirname, '..', '..', '..', 'game-plan');
const BOSSES = readFileSync(join(ROOT, 'ENEMIES-bosses.md'), 'utf8');

const KIT = kitOf(data, land.number);
const P = KIT.giant.pounce;
/** The regular the giant of the Pounce Chain is made of (ENEMIES-bosses.md l.608). */
const FLANKER = 'Pack Flanker';
/** The Chains a ride tells before it ends: a count of the test bed, not of the game. */
const TIMES = P.lanes;
/** PICK 3: the knight's distance from the giant, and the slack of his place. */
const HOLD_L = (P.fromL + P.toL) / 2;
const SLACK_L = P.wideL / 8;

/** The land's fights of a giant made of the Pack Flanker. */
interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  card: string;
}
const FIGHTS: Where[] = land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  return data.level(level).fights.flatMap((f, fight) => ((f.row as { giantOf?: readonly string[] }).giantOf?.[0] === FLANKER ? [{ level, fight, atS: f.atS, card: f.card }] : []));
});

type Rows = Record<string, Record<string, string | number | null>>;
const field = (cue: string, name: string): string => String((soundCues as Rows)[cue]?.[name] ?? '');
const cueNamed = (test: (name: string) => boolean): string => {
  const found = Object.keys(soundCues as Rows).filter((cue) => test(field(cue, 'name')));
  if (found.length !== 1) throw new Error(`${found.length} rows of the sound list for a name this file asks one of`);
  return found[0]!;
};
/** The two sounds of a lunge, by the names of their rows. */
const own = (sound: string): string => cueNamed((name) => FIGHTS.some((w) => name === `${w.card} (LA${land.number}): ${sound}`));
const BOUND = own('gloamhound_bound');
const LAND = own('gloamhound_land');
/** The card's time of one lunge, in ticks. */
const LUNGE = ticksOf(P.strikeS ?? Number.NaN);

/** A lunge as the loop played it. */
interface Lunge {
  /** The tick the strike's beat was said on (PICK 1). */
  left: number;
  /** The first tick the body was no longer in its strike (PICK 2); under 0: not yet. */
  landed: number;
}
/** A Chain as the loop told it. */
interface Chain {
  /** The ticks a tell beat of the card was said on: one a lane. */
  told: number[];
  lunges: Lunge[];
  /** The tick its recovery was said on; under 0: not yet. */
  rest: number;
}
interface Ride {
  w: Where;
  seed: number;
  chains: Chain[];
  /** Every asking of one of the two sounds in the ride, by its tick. */
  asked: { cue: string; tick: number }[];
}

function inputs(state: State, giant: Vec | undefined): InputBody[] | null {
  if (state.run.overlay !== null || giant === undefined) return null;
  const at = state.rider.pos;
  const d = Math.hypot(at.x - giant.x, at.y - giant.y);
  const ux = d > 0 ? (at.x - giant.x) / d : 1;
  const uy = d > 0 ? (at.y - giant.y) / d : 0;
  return rideTo(state, { x: giant.x + ux * HOLD_L, y: giant.y + uy * HOLD_L }, SLACK_L);
}

function ride(w: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: w.level, atS: w.atS }, seed);
  const state: State = sim.state;
  const counter = new SoundCounter({ ...start, level: w.level, firstRun: false });
  counter.begin();
  const out: Ride = { w, seed, chains: [], asked: [] };
  let id = -1;
  const done = (): boolean => out.chains.length >= TIMES && out.chains.every((c) => c.rest >= 0 && c.lunges.every((l) => l.landed >= 0));
  for (let steps = 0; state.run.end === null && steps < cap && !done(); steps += 1) {
    hands(state, id);
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    const events: readonly SimEvent[] = sim.step(inputs(state, body?.pos) ?? bed.inputs(state)).events;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === w.fight && fight.stage === 'fight') id = fight.enemyId;
    for (const e of events) {
      const fired = counter.event(e);
      const beat = e.type === 'attackBeat' && e.id === id && e.attack === P.name ? e.beat : null;
      let open = out.chains[out.chains.length - 1];
      if (beat === 'tell') {
        if (open === undefined || open.rest >= 0) {
          open = { told: [], lunges: [], rest: -1 };
          out.chains.push(open);
        }
        open.told.push(tick);
      }
      if (beat === 'strike' && open !== undefined && open.rest < 0) open.lunges.push({ left: tick, landed: -1 });
      for (const cue of [BOUND, LAND]) if (fired.includes(cue)) out.asked.push({ cue, tick });
      if (beat === 'recovery' && open !== undefined && open.rest < 0) open.rest = tick;
    }
    // PICK 2: a lunge in the air has landed on the first tick its body is no longer in its strike.
    const now = id < 0 ? undefined : state.enemies.find((e) => e.id === id);
    const last = out.chains[out.chains.length - 1]?.lunges.at(-1);
    if (last !== undefined && last.landed < 0 && tick > last.left && now?.act?.state !== 'strike') last.landed = tick;
  }
  return out;
}

const RIDES: Ride[] = [];
beforeAll(() => {
  for (const w of FIGHTS) for (const seed of BED_SEEDS) RIDES.push(ride(w, seed));
});
const nameOf = (r: Ride, n: number): string => `${r.w.card}, ${r.w.level}, seed ${r.seed}, Chain ${n + 1}`;
/** The ticks a sound was asked on in a Chain: from the tick its first lane is told to the tick its last lunge lands. */
const askedOf = (r: Ride, c: Chain, cue: string): number[] => r.asked.filter((a) => a.cue === cue && a.tick >= c.told[0]! && a.tick <= c.lunges.at(-1)!.landed).map((a) => a.tick);

describe('the plan\'s words of the sounds of a lunge of the Pounce Chain', () => {
  it('(A) the bound is the release\'s, the landing the landing\'s; between lunges the body lands and crouches', () => {
    expect(FIGHTS.length).toBeGreaterThan(0);
    expect(field(BOUND, 'plays_when')).toBe(`release or travel of ${P.code}`);
    expect(field(LAND, 'plays_when')).toBe(`landing or hit of ${P.code}`);
    expect(field(LAND, 'sounds_like')).toContain('lands on turf');
    expect(BOSSES).toContain('Between lunges it lands and crouches for');
    expect(Number.isFinite(LUNGE) && LUNGE > 0).toBe(true);
  });
});

describe('the Giant Gloam Hound\'s lunges on the real loop', () => {
  it('(B) not idle: every Chain is told to its recovery and every lane told is lunged along; a lunge lands after it leaves, no later than the card\'s time; every ride holds a Chain of more than one lunge', () => {
    expect(RIDES.length).toBe(FIGHTS.length * BED_SEEDS.length);
    for (const r of RIDES) {
      expect(r.chains.length, `${r.w.level}, seed ${r.seed}`).toBe(TIMES);
      r.chains.forEach((c, n) => {
        expect(c.rest, nameOf(r, n)).toBeGreaterThan(c.told[0]!);
        expect(c.lunges.length, nameOf(r, n)).toBe(c.told.length);
        for (const l of c.lunges) {
          expect(l.landed, nameOf(r, n)).toBeGreaterThan(l.left);
          expect(l.landed - l.left, nameOf(r, n)).toBeLessThanOrEqual(LUNGE);
        }
      });
      expect(r.chains.some((c) => c.lunges.length > 1), `${r.w.level}, seed ${r.seed}`).toBe(true);
    }
  });

  it('(C) `gloamhound_bound` is asked once a lunge, on the tick the lunge leaves', () => {
    const wrong = RIDES.flatMap((r) => r.chains.flatMap((c, n) => {
      const want = c.lunges.map((l) => l.left);
      const got = askedOf(r, c, BOUND);
      return got.join() === want.join() ? [] : [`${nameOf(r, n)}: asked on [${got.join(', ')}], the lunges leave on [${want.join(', ')}]`];
    }));
    expect(wrong).toEqual([]);
  });

  it('(D) `gloamhound_land` is asked once a lunge, on the tick the body lands, and on no tick before it', () => {
    const wrong = RIDES.flatMap((r) => r.chains.flatMap((c, n) => {
      const want = c.lunges.map((l) => l.landed);
      const got = askedOf(r, c, LAND);
      return got.join() === want.join() ? [] : [`${nameOf(r, n)}: asked on [${got.join(', ')}], the lunges land on [${want.join(', ')}] (they left on [${c.lunges.map((l) => l.left).join(', ')}])`];
    }));
    expect(wrong).toEqual([]);
  });
});
