// The sounds of the Giant Gargoyle Hound's Pounce Chain tell, on the real loop of land 1: the Tell has one
// sound, "a snarl, then three panting breaths", not one for each lane of the Chain.
//
// THE PLAN:
//   game-plan/sound/cues.tsv, the row of the family `pant3` ("a giant pack beast pants before or after its
//     Pounce Chain", the list's B441): "tell of G2 Pounce Chain"; its one take is "Three heavy panting
//     breaths of a very large beast, rough and rhythmic, each shorter than the last."
//   The row of the giant's own `hound_snarl` (the list's B069): "warning (tell) of G2".
//   game-plan/ENEMIES-bosses.md, card G2 ("Giant Pack Flanker; Keep: Giant Gargoyle Hound"), l.638, Tell:
//     "three Charge lanes (FX6-2, way A), ... shown one after another 0.45 s apart; the first aims at the
//     rider, each next one from the end of the last toward the rider at the moment it appears. ... Sound: a
//     snarl, then three panting breaths."
//   game-plan/boss-cards/LA1-borderland-keep.md l.208: "Tell 3 for the first lane: drops low; hind legs
//     bunched; chain collar swinging (held)."
//
// WHY THIS FILE (the keeper's lot NK of Dec 11, 2026, 10:09 PM MT, by the lead's word pm294 (4)): the core
// math's builder found on land 7 that the loop says a tell beat as EACH lane of a Chain is shown and that the
// data pairs the family's three breaths with that beat, so a Chain of three lanes asks nine breaths
// (tests/lands/la7/pounce-tell-sounds.test.ts on the head c0f4c13f, row O3281), and STATED, not ridden, that
// the family's row is paired alike with the giants of lands 1, 2, 4 and 5. Land 1's giant is met in the
// land's second level, among the first fights of a new save.
// MEASURED before it stood (the counts, the clock, the tree, the reds by their clause): written in the
// message of the commit that brought this file, and not here, so that the bytes run are the bytes handed.
// STATED (read, not run against a change): the data pairs both rows with the one beat
// `enemy_la1_giant_gargoyle_hound|Pounce Chain|tell` (src/data/sound-triggers.json). The cure is not this
// file's: no file of src is touched here.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand, each by string, with the kit's own code and name of the card.
//   (B) NOT IDLE: every ride tells its Chains to their recovery; every lane shown is said as a tell beat on
//       the tick it is shown; every ride holds a Chain of more than one lane.
//   (C) in every Chain each of the two sounds is asked on the tick its first lane is told.
//   (D) one test a sound: it is asked once a Chain: no second asking, on that tick or a later one, to the
//       Chain's recovery.
//
// THE HAND is the land 7 team's (tests/lands/la7/elite-ride.ts: begin, hands, rideTo; it asks the level and
// the second of a fight, of any land), and the shape of the ride and of the reading is that of
// tests/lands/la7/pounce-tell-sounds.test.ts (the core math's builder's, head c0f4c13f), so that the two
// lands are read one way.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (the pants; l.638 writes ONE sound for the Tell, "a snarl, then three panting breaths", and the
//       family's take holds three breaths; the la7 file's PICK 2): the take is asked once a Chain. The
//       reading that asks it at each lane makes nine breaths.
//   PICK 2 (the snarl; its row says "warning (tell) of G2" and names no lane, where land 7's growl row says
//       "first lane"; l.638 writes "a snarl", one): it is asked once a Chain, at the first lane's tell. To
//       undo: take the giant's own sound out of SOUNDS below; the family's stands without it.
//   PICK 3 (l.638 "then" names no tick for the breaths after the snarl; the la7 file's PICK 3): both are
//       asked on the first lane's tell tick, as today; the order inside the tell is not held.
//   PICK 4 (the knight; the la7 file's PICK 4): he keeps the middle of the card's When (the kit's `fromL`,
//       `toL`) from the giant, so that the card is told.
//   PICK 5 (the limit of a test that rides the real loop): the land 7 team's LA7_LOOP_MS (the lead's rule of
//       Dec 4, 2026, 1:22 AM MT), a limit of the test bed and no number of the game.
//
// NOT HELD, each said: which take is played; the family's sound in the giants of lands 2, 4 and 5 (the same
// pairing, STATED, not ridden here); the sounds of the lunges (`hound_lunge`, `hound_land`); the card's
// `hound_pant` and `chain_clatter` (no row of the list is read for them here); the inherited Cut-in.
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
import { begin, hands, rideTo } from '../la7/elite-ride';
import { LA7_LOOP_MS } from '../la7/limits';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const ROOT = join(__dirname, '..', '..', '..', 'game-plan');
const BOSSES = readFileSync(join(ROOT, 'ENEMIES-bosses.md'), 'utf8');
const CARD = readFileSync(join(ROOT, 'boss-cards', 'LA1-borderland-keep.md'), 'utf8');

/** The land of this folder, by its code in the data. */
const LAND_CODE = 'LA1';
const land = (() => {
  const row = data.tables.levels.find((l) => l.code === LAND_CODE);
  if (!row) throw new Error(`The data names no land ${LAND_CODE}`);
  return row;
})();

const KIT = kitOf(data, land.number);
const P = KIT.giant.pounce;
/** The regular the giant of the Pounce Chain is made of (the card's heading, "giant of the Pack Flanker"). */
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
/** The two sounds of the Tell: the family's three breaths (PICK 1), and the giant's own snarl (PICK 2). */
const PANTS = cueNamed((name) => name.startsWith('family pant3:'));
const SNARL = cueNamed((name) => FIGHTS.some((w) => name === `${w.card} (${LAND_CODE}): hound_snarl`));
const SOUNDS = [
  { cue: PANTS, sound: 'pant3' },
  { cue: SNARL, sound: 'hound_snarl' },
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

describe('the plan\'s words of the Pounce Chain\'s tell sounds, land 1', () => {
  it('(A) the family\'s take is three breaths at the tell; the snarl is the tell\'s; the card writes one sound for the Tell and names the Keep\'s giant', () => {
    expect(FIGHTS.length).toBeGreaterThan(0);
    expect(field(PANTS, 'plays_when')).toBe(`tell of ${P.code} ${P.name}`);
    expect(field(PANTS, 'sounds_like')).toContain('Three heavy panting breaths');
    expect(field(SNARL, 'plays_when')).toBe(`warning (tell) of ${P.code}`);
    expect(BOSSES).toContain(`**Card ${P.code}: ${P.name}** (Giant ${FLANKER}; Keep: ${FIGHTS[0]!.card})`);
    expect(BOSSES).toContain('the first aims at the rider, each next one from the end of the last toward the rider at the moment it appears');
    expect(BOSSES).toContain('Sound: a snarl, then three panting breaths.');
    expect(CARD).toContain(`## ${FIGHTS[0]!.card} (giant of the ${FLANKER})`);
    expect(CARD).toContain('for the first lane: drops low; hind legs bunched; chain collar swinging (held)');
    expect(CARD).toContain('`hound_snarl`');
  });
});

describe('the Giant Gargoyle Hound\'s Pounce Chains on the real loop', () => {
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
