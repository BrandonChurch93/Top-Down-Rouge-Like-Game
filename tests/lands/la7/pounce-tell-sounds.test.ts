// The sounds of the Giant Gloam Hound's Pounce Chain tell, on the real loop: the growl is the first lane's,
// and the Tell has one sound, "a snarl, then three panting breaths", not one for each lane.
//
// THE PLAN:
//   game-plan/sound/cues.tsv, the row of `gloamhound_growl`: "tell of G2 Pounce Chain, first lane; PROPOSAL:
//     also the tell of the inherited Cut-in, which is the same pose (line 226)".
//   The row of the family `pant3` ("a giant pack beast pants before or after its Pounce Chain"): "tell of G2
//     Pounce Chain"; its one take is "Three heavy panting breaths of a very large beast, rough and rhythmic,
//     each shorter than the last."
//   game-plan/ENEMIES-bosses.md, card G2, l.638, Tell: "three Charge lanes (FX6-2, way A), ... shown one after
//     another 0.45 s apart; the first aims at the rider, each next one from the end of the last toward the
//     rider at the moment it appears. ... Sound: a snarl, then three panting breaths."
//   game-plan/boss-cards/LA7-gloaming-glade.md l.228: "Tell 3 for the first lane: drops low; hind legs
//     bunched; ears laid flat along the back (held)."
//
// WHY THIS FILE: MEASURED before it stood (Dec 11, 2026, a copy of main e6621f0f, both seeds of the bed, the
// land's one fight of the giant, three Chains a ride): the loop says a tell beat as EACH lane of a Chain is
// shown, and the data pairs both sounds with that beat, so in a Chain of three lanes the growl is asked three
// times and the take of three breaths three times, each a lane's showing apart: three growls and nine
// breaths where the card writes one snarl and three breaths. The cure is not this file's: no file of src is
// touched here. THE CURE STANDS under this file where it now lies (the keeper's rows O3280, O3281): the data
// builder's pairing of both sounds with a moment of the body's own, and the bosses' builder's saying of that
// moment where a Chain's first lane is told (his head 9b492a15): over it this file passes whole.
//
// THE CURE'S SHAPE, MEASURED with a stand-in of my own on a copy tree, restored, NOT handed (neither file is
// mine): the two pairing lines of this giant's body turned from the tell's beat to a moment of its own, and
// that moment said where a Chain's first lane is told (src/sim/boss/index.ts, startLunges): this file passes
// whole, 6 of 6. Eight changes are each caught: the moment said at the later lanes and not the first (C, D),
// at the first and the later (D), twice on the first lane's tick (D), never (C); the growl alone cured (D of
// the pants), the pants alone (D of the growl); the row's "first lane" and the take's "Three" unwritten (A).
// With the four files of src of the bosses' builder's pending head 9076a244 laid in the copy the file reads
// as on main: the same two tests fail (MEASURED, restored).
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand, each by string, with the kit's own code and name of the card.
//   (B) NOT IDLE: every ride tells its Chains to their recovery; every lane shown is said as a tell beat on
//       the tick it is shown; every ride holds a Chain of more than one lane.
//   (C) GREEN: in every Chain each of the two sounds is asked on the tick its first lane is told.
//   (D) RED on main e6621f0f, green over the cure, one test a sound: it is asked once a Chain: no second asking, on that tick or a later
//       one, to the Chain's recovery.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (the growl; the row's "first lane"): a Chain's first lane is the lane told first, and the tick is
//       the one its tell beat is said on, as today.
//   PICK 2 (the pants; l.638 writes ONE sound for the Tell, "a snarl, then three panting breaths", and the
//       family's take holds three breaths): the take is asked once a Chain. The reading that asks it at each
//       lane makes nine breaths. To undo: take the family's sound out of SOUNDS below.
//   PICK 3 (l.638 "then" names no tick for the breaths after the snarl): both are asked on the first lane's
//       tell tick, as today; the order inside the tell is not held.
//   PICK 4 (the knight): he keeps the middle of the card's When (the kit's `fromL`, `toL`) from the giant, as
//       ./giant-pounce.test.ts's HOLD knight does, so that the card is told.
//
// NOT HELD, each said: the row's PROPOSAL (the growl at the tell of the inherited Cut-in: not ruled; MEASURED
// today: not asked there); the family's sound in the other lands' giants (the same pairing, STATED, not
// ridden here); the sounds of the lunges (`gloamhound_bound`, `gloamhound_land`: both are asked on the
// lunge's first tick by the data's pairing with the strike's beat, the reading the frame marks as its PICK
// of "landing or hit"; a question for the lead, not a test); a (B) that a change of the loop reddens.
//
// No number of the game is typed here: each is asked of the data by its name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import { levelId } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { SoundCounter } from '../../../src/sound/index';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';
import { begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const ROOT = join(__dirname, '..', '..', '..', 'game-plan');
const BOSSES = readFileSync(join(ROOT, 'ENEMIES-bosses.md'), 'utf8');
const CARD = readFileSync(join(ROOT, 'boss-cards', 'LA7-gloaming-glade.md'), 'utf8');

const KIT = kitOf(data, land.number);
const P = KIT.giant.pounce;
/** The regular the giant of the Pounce Chain is made of (ENEMIES-bosses.md l.608). */
const FLANKER = 'Pack Flanker';
/** The Chains a ride tells before it ends: a count of the test bed, not of the game. */
const TIMES = P.lanes;
/** PICK 4: the knight's distance from the giant, and the slack of his place. */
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
/** The two sounds of the Tell: the giant's own growl, and the family's three breaths (PICK 2). */
const GROWL = cueNamed((name) => FIGHTS.some((w) => name === `${w.card} (LA${land.number}): gloamhound_growl`));
const PANTS = cueNamed((name) => name.startsWith('family pant3:'));
const SOUNDS = [
  { cue: GROWL, sound: 'gloamhound_growl' },
  { cue: PANTS, sound: 'pant3' },
];

/** A Chain as the loop told it. */
interface Chain {
  /** The ticks a tell beat of the card was said on: the first is the first lane's. */
  beats: number[];
  /** The ticks a lane's mark was first seen on. */
  shown: number[];
  /** The tick its recovery was said on; under 0: not yet. */
  rest: number;
}
interface Ride {
  w: Where;
  seed: number;
  chains: Chain[];
  /** Every asking of one of the two sounds in the ride, by its tick, in whatever order a tick's events came. */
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
  const seen = new Set<number>();
  let id = -1;
  const done = (): boolean => out.chains.length >= TIMES && out.chains.every((c) => c.rest >= 0);
  for (let steps = 0; state.run.end === null && steps < cap && !done(); steps += 1) {
    hands(state, id);
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    const events: readonly SimEvent[] = sim.step(inputs(state, body?.pos) ?? bed.inputs(state)).events;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === w.fight && fight.stage === 'fight') id = fight.enemyId;
    for (const e of events) {
      const fired = counter.event(e);
      const own = e.type === 'attackBeat' && e.id === id && e.attack === P.name ? e.beat : null;
      let open = out.chains[out.chains.length - 1];
      if (own === 'tell') {
        if (open === undefined || open.rest >= 0) {
          open = { beats: [], shown: [], rest: -1 };
          out.chains.push(open);
        }
        open.beats.push(tick);
      }
      for (const s of SOUNDS) if (fired.includes(s.cue)) out.asked.push({ cue: s.cue, tick });
      if (own === 'recovery' && open !== undefined && open.rest < 0) open.rest = tick;
    }
    for (const h of state.hazards) {
      if (id < 0 || h.owner !== 'boss' || h.ownerId !== id || h.attack !== P.name || seen.has(h.id)) continue;
      seen.add(h.id);
      const open = out.chains[out.chains.length - 1];
      if (open !== undefined && open.rest < 0) open.shown.push(tick);
    }
  }
  return out;
}

const RIDES: Ride[] = [];
beforeAll(() => {
  for (const w of FIGHTS) for (const seed of BED_SEEDS) RIDES.push(ride(w, seed));
});
const nameOf = (r: Ride, n: number): string => `${r.w.card}, ${r.w.level}, seed ${r.seed}, Chain ${n + 1}`;
/** The ticks a sound was asked on in a Chain: from the tick its first lane is told to the tick before its recovery is said. */
const askedOf = (r: Ride, c: Chain, cue: string): number[] => r.asked.filter((a) => a.cue === cue && a.tick >= c.beats[0]! && a.tick < c.rest).map((a) => a.tick);

describe('the plan\'s words of the Pounce Chain\'s tell sounds', () => {
  it('(A) the growl is the first lane\'s; the family\'s take is three breaths at the tell; the card writes one sound for the Tell', () => {
    expect(FIGHTS.length).toBeGreaterThan(0);
    expect(field(GROWL, 'plays_when')).toContain(`tell of ${P.code} ${P.name}, first lane`);
    expect(field(PANTS, 'plays_when')).toBe(`tell of ${P.code} ${P.name}`);
    expect(field(PANTS, 'sounds_like')).toContain('Three heavy panting breaths');
    expect(BOSSES).toContain('the first aims at the rider, each next one from the end of the last toward the rider at the moment it appears');
    expect(BOSSES).toContain('Sound: a snarl, then three panting breaths.');
    expect(CARD).toContain('for the first lane: drops low; hind legs bunched; ears laid flat along the back (held)');
  });
});

describe('the Giant Gloam Hound\'s Pounce Chains on the real loop', () => {
  it('(B) not idle: every ride tells its Chains to their recovery, every lane shown is said as a tell beat on its tick, and every ride holds a Chain of more than one lane', () => {
    expect(RIDES.length).toBe(FIGHTS.length * BED_SEEDS.length);
    for (const r of RIDES) {
      expect(r.chains.length, `${r.w.level}, seed ${r.seed}`).toBe(TIMES);
      r.chains.forEach((c, n) => {
        expect(c.rest, nameOf(r, n)).toBeGreaterThan(c.beats[0]!);
        expect(c.shown, nameOf(r, n)).toEqual(c.beats);
        expect(c.beats.length, nameOf(r, n)).toBeLessThanOrEqual(P.lanes);
      });
      expect(r.chains.some((c) => c.beats.length > 1), `${r.w.level}, seed ${r.seed}`).toBe(true);
    }
  });

  it.each(SOUNDS)('(C) `$sound` ($cue) is asked on the tick the first lane of every Chain is told', (s) => {
    const wrong = RIDES.flatMap((r) => r.chains.flatMap((c, n) => (askedOf(r, c, s.cue).includes(c.beats[0]!) ? [] : [nameOf(r, n)])));
    expect(wrong).toEqual([]);
  });

  it.each(SOUNDS)('(D) `$sound` ($cue) is asked once a Chain, not once a lane: no second asking to the recovery of the Chain', (s) => {
    const wrong = RIDES.flatMap((r) => r.chains.flatMap((c, n) => {
      // Every asking of the Chain but one on the first lane's tell tick.
      const all = askedOf(r, c, s.cue);
      const first = all.indexOf(c.beats[0]!);
      const more = (first < 0 ? all : [...all.slice(0, first), ...all.slice(first + 1)]).map((t) => t - c.beats[0]!);
      return more.length > 0 ? [`${nameOf(r, n)}, ${c.beats.length} lanes: asked again ${more.join(' and ')} ticks after the first lane's tell`] : [];
    }));
    expect(wrong).toEqual([]);
  });
});
