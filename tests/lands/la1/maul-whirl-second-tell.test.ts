// The sound of the Siege-Breaker Ogre's second tell of a Twin Charge, the maul swung wide between the two
// runs: heard in the second lane's tell and in no other, on the real loop of the land's levels that hold the
// Ogre's stronger form (Dread).
//
// THE PLAN:
//   game-plan/sound/cues.tsv, the row of the card's sound `ogre_maul_whirl` (the list's B019), its moment:
//     "Dread form, the second tell of B4 Twin Charge (1.1 s, between the two runs)".
//   game-plan/boss-cards/LA1-borderland-keep.md l.33, the Twin Charge's tell poses: "4 for the first lane, as
//     B1 but with the maul; 4 for the second lane: plants its feet at the end of the first run; wheels round
//     with the maul swinging wide; lowers the maul toward the new lane; coils low (held)"; l.44, Sounds
//     needed: "stronger form adds `ogre_maul_whirl`".
//   game-plan/ENEMIES-bosses.md l.293, card B4, Wind-up: "Between the runs, 1.1 s (the second tell): it
//     plants its feet, wheels round with the maul swinging wide, and lowers it again."; l.296, Recovery: "if
//     the first run reaches the wall, the Ogre takes Wall Stun (1.8 s, open) and the second run is cancelled
//     before its lane shows".
//
// WHY THIS FILE (the keeper's lot NK of Dec 11, 2026, 10:09 PM MT, by the lead's word pm294 (4): "land 1s
// B019, which he says is paired alike (STATED, not run): one failing test of it"): the second lane is told
// between two runs, from where the Ogre stopped; the maul's whirl is how the knight hears that a second run
// comes. Level 1 of a new save is the first ten minutes of the game. The core math's builder found the same
// pairing red on land 7 (tests/lands/la7/twin-lane-sounds.test.ts on the head 13eb854e, row O3278), and
// STATED of land 1 what this file rides.
// MEASURED before it stood (the counts, the clock, the tree, the reds by their clause): written in the
// message of the commit that brought this file, and not here, so that the bytes run are the bytes handed.
// STATED (read, not run against a change): the data pairs the row with the one beat
// `enemy_la1_siege_breaker_ogre|Twin Charge|tell` (src/data/sound-triggers.json), which the rules say for
// each lane and which names no lane. The cure is not this file's: no file of src is touched here.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand: the row's moment, the card's poses of the two tells, the card's added sound,
//       the kit card's second tell and its cancelled second run.
//   (B) NOT IDLE: the land holds the stronger form; in every ride more than one Twin Charge tells two lanes
//       and runs both; none tells more lanes than the card names.
//   (C) THE FIRST LANE'S TELL: the maul's whirl is asked in it not at all.
//   (D) THE SECOND LANE'S TELL: the maul's whirl is asked in it once.
//   (E) the maul's whirl is asked in no moment of the fight outside a Twin Charge's tells.
//
// THE HAND is the land 7 team's (tests/lands/la7/elite-ride.ts: begin, hands, rideTo; it asks the level and
// the second of a fight, of any land), and the shape of the ride and of the reading is that of
// tests/lands/la7/twin-lane-sounds.test.ts (the core math's builder's, head 13eb854e), so that the two lands
// are read one way.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (the row names "the second tell" and the plan gives the poses of a tell no ticks; the la7 file's
//       PICK 1): a sound is in a lane's tell if it is asked from the tick of that lane's tell beat to the
//       tick before its strike beat; where in the tell is not asked.
//   PICK 2 (the tests' own knight; the la7 file's PICK 2): he keeps the ring's radius from the Ogre, across
//       the ring's middle, for SPAN_S seconds of the fight.
//   PICK 3 (the limit of a test that rides the real loop): the land 7 team's LA7_LOOP_MS (the lead's rule of
//       Dec 4, 2026, 1:22 AM MT), a limit of the test bed and no number of the game.
//
// NOT HELD, each said: which take is played; the snort and the boot scrape of the first tell ("Sound: as B1,
// then a second, harsher snort": no row of the list names the Twin Charge for them); the sounds of the runs;
// a Twin Charge whose second lane is told and never run (its tell is read by (E) alone); another land's Twin
// Charge.
//
// No number of the game is typed here: each is asked of the data by its name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { SoundCounter } from '../../../src/sound/index';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';
import { HURT, begin, hands, rideTo } from '../la7/elite-ride';
import { LA7_LOOP_MS } from '../la7/limits';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const PLAN = join(__dirname, '..', '..', '..', 'game-plan');
const CARD = readFileSync(join(PLAN, 'boss-cards', 'LA1-borderland-keep.md'), 'utf8');
const BOSSES = readFileSync(join(PLAN, 'ENEMIES-bosses.md'), 'utf8');

/** The land of this folder, by its code in the data. */
const LAND_CODE = 'LA1';
const land = (() => {
  const row = data.tables.levels.find((l) => l.code === LAND_CODE);
  if (!row) throw new Error(`The data names no land ${LAND_CODE}`);
  return row;
})();

/** The role of the card's heading, "## Siege-Breaker Ogre (Breaker)", and the card's name of the sound. */
const ROLE = 'Breaker';
const WHIRL = 'ogre_maul_whirl';
/** The card's own words of the lanes of a Twin Charge (l.33), in their order. */
const LANES = ['the first lane', 'the second lane'] as const;
/** The beats of an attack (src/sim/contract, the event `attackBeat`). */
const TELL = 'tell';
const STRIKE = 'strike';
const RECOVERY = 'recovery';

const KIT = kitOf(data, land.number);
const B = KIT.breaker;
const CARDS = [B.charge.name, B.smash.name, B.quake.name, B.twin.name];

/** PICK 2 of the head: the seconds of a fight that are ridden, and the knight's keep. */
const SPAN_S = 90;
const SPAN = ticksOf(SPAN_S);
const KEEP_L = KIT.ringR;
const SLACK_L = HURT / 4;

type Rows = Record<string, Record<string, string | number | null>>;
/** The rows of the list whose name is the sound of the card: one. */
const cuesOf = (sound: string): string[] => Object.entries(soundCues as Rows)
  .filter(([, row]) => String(row['name']).endsWith(`: ${sound}`))
  .map(([cue]) => cue);
const wordsOf = (cue: string): string => String((soundCues as Rows)[cue]!['plays_when']);
const WHIRL_CUES = cuesOf(WHIRL);

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  name: string;
}

/** Every fight of the land's levels that holds the Ogre's stronger form. */
const HIS: Where[] = land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  return data.level(level).fights.flatMap((f, fight) => {
    const r = f.row as { role?: string; strongerForm?: boolean; giantOf?: readonly string[]; lord?: boolean };
    if (r.giantOf !== undefined || r.lord === true || r.role !== ROLE || r.strongerForm !== true) return [];
    return [{ level, fight, atS: f.atS, name: `${f.card} (${ROLE}), stronger form` }];
  });
});

/** A lane of a Twin Charge: the tick of its tell's beat, the tick of its strike's (under 0: it never ran). */
interface Lane {
  told: number;
  ran: number;
}
/** A Twin Charge of a ride: its lanes in their order; over once its recovery or another attack's beat is said. */
interface Twin {
  lanes: Lane[];
  over: boolean;
}

interface Ride {
  seed: number;
  twins: Twin[];
  /** Every tick of the fight on which the sound was asked, once for each asking. */
  whirl: number[];
}

function ride(w: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: w.level, atS: w.atS }, seed);
  const state: State = sim.state;
  const counter = new SoundCounter({ ...start, level: w.level, firstRun: false });
  counter.begin();
  const out: Ride = { seed, twins: [], whirl: [] };
  let id = -1;
  let seen = 0;
  for (let steps = 0; state.run.end === null && steps < cap && seen < SPAN; steps += 1) {
    hands(state, id);
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    const ring = state.boss === null ? null : state.boss.ring;
    let inputs: InputBody[] = bed.inputs(state);
    if (body !== undefined && ring !== null && state.run.overlay === null) {
      // Across the middle of the ring; where the Ogre stands on the middle, on the knight's own side.
      const c = Math.hypot(ring.x - body.pos.x, ring.y - body.pos.y);
      const k = state.rider.pos;
      const d = Math.hypot(k.x - body.pos.x, k.y - body.pos.y);
      let ux = d > 0 ? (k.x - body.pos.x) / d : 1;
      let uy = d > 0 ? (k.y - body.pos.y) / d : 0;
      if (c > SLACK_L) {
        ux = (ring.x - body.pos.x) / c;
        uy = (ring.y - body.pos.y) / c;
      }
      inputs = rideTo(state, { x: body.pos.x + ux * KEEP_L, y: body.pos.y + uy * KEEP_L }, SLACK_L);
    }
    const events: readonly SimEvent[] = sim.step(inputs).events;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === w.fight && fight.stage === 'fight') id = fight.enemyId;
    for (const e of events) {
      const fired = counter.event(e);
      if (id < 0) continue;
      for (const cue of fired) if (WHIRL_CUES.includes(cue)) out.whirl.push(tick);
      if (e.type !== 'attackBeat' || e.id !== id || !CARDS.includes(e.attack)) continue;
      let now = out.twins[out.twins.length - 1];
      if (e.attack !== B.twin.name) {
        if (now !== undefined) now.over = true;
        continue;
      }
      if (e.beat === TELL) {
        if (now === undefined || now.over) {
          now = { lanes: [], over: false };
          out.twins.push(now);
        }
        now.lanes.push({ told: tick, ran: -1 });
      }
      const lane = now?.lanes[now.lanes.length - 1];
      if (e.beat === STRIKE && lane !== undefined && lane.ran < 0) lane.ran = tick;
      if (e.beat === RECOVERY && now !== undefined) now.over = true;
    }
    if (id >= 0) seen += 1;
    if (events.some((e) => e.type === 'bossKilled' || e.type === 'bossEscaped')) break;
  }
  return out;
}

/** How often the sound was asked in a lane's tell (PICK 1): from its tell's beat to the tick before its strike's. */
const within = (asked: number[], l: Lane): number => asked.filter((t) => t >= l.told && t < l.ran).length;
/** The lanes of a ride that ran, each with its place in its Twin Charge. */
const lanesOf = (r: Ride): { l: Lane; place: number }[] => r.twins.flatMap((t) => t.lanes.map((l, place) => ({ l, place })).filter((x) => x.l.ran >= 0));

describe('the plan\'s words of the sound of the Twin Charge\'s second tell', () => {
  it('(A) the maul\'s whirl is the second tell\'s; the card poses the two tells apart and adds the sound to the stronger form; the kit card has the second tell between the runs, and none where the first run ends in the wall', () => {
    expect(WHIRL_CUES.length).toBe(1);
    expect(wordsOf(WHIRL_CUES[0]!)).toContain('Dread form, the second tell of B4 Twin Charge');
    expect(wordsOf(WHIRL_CUES[0]!)).toContain('between the two runs');
    expect(CARD).toContain('## Siege-Breaker Ogre (Breaker)');
    expect(CARD).toContain('4 for the first lane, as B1 but with the maul; 4 for the second lane: plants its feet at the end of the first run; wheels round with the maul swinging wide; lowers the maul toward the new lane; coils low (held)');
    expect(CARD).toContain(`stronger form adds \`${WHIRL}\``);
    expect(BOSSES).toContain('(the second tell): it plants its feet, wheels round with the maul swinging wide, and lowers it again.');
    expect(BOSSES).toContain('the second run is cancelled before its lane shows');
    expect(B.twin.name).toBe('Twin Charge');
  });

  it('the land holds the Ogre\'s stronger form', () => {
    expect(HIS.length).toBeGreaterThan(0);
  });
});

describe.each(HIS)('the maul\'s whirl in the Twin Charge of $name, heard on the real loop of $level', (w) => {
  const rides: Ride[] = [];
  beforeAll(() => {
    for (const seed of BED_SEEDS) rides.push(ride(w, seed));
  });

  it('(B) not idle: more than one Twin Charge tells two lanes and runs both; none tells more', () => {
    expect(rides.length).toBe(BED_SEEDS.length);
    for (const r of rides) {
      const what = `seed ${r.seed}`;
      expect(r.twins.filter((t) => t.lanes.length === LANES.length && t.lanes.every((l) => l.ran >= 0)).length, what).toBeGreaterThan(1);
      expect(r.twins.filter((t) => t.lanes.length > LANES.length), what).toEqual([]);
    }
  });

  it('(C) "the second tell of B4 Twin Charge": in the first lane\'s tell the maul\'s whirl is asked not at all', () => {
    for (const r of rides) {
      const wrong = lanesOf(r).filter((x) => x.place === 0).flatMap(({ l }) => {
        const got = within(r.whirl, l);
        return got === 0 ? [] : [`the tell of tick ${l.told}: ${WHIRL} asked ${got} times`];
      });
      expect(wrong, `seed ${r.seed}`).toEqual([]);
    }
  });

  it('(D) "between the two runs": in the second lane\'s tell the maul\'s whirl is asked once', () => {
    for (const r of rides) {
      const wrong = lanesOf(r).filter((x) => x.place > 0).flatMap(({ l }) => {
        const got = within(r.whirl, l);
        return got === 1 ? [] : [`the tell of tick ${l.told}: ${WHIRL} asked ${got} times`];
      });
      expect(wrong, `seed ${r.seed}`).toEqual([]);
    }
  });

  it('(E) the maul\'s whirl is asked in no moment of the fight outside a Twin Charge\'s tells', () => {
    for (const r of rides) {
      const told = r.twins.flatMap((t) => t.lanes);
      const last = told[told.length - 1];
      const inATell = (t: number): boolean => told.some((l) => t >= l.told && (l.ran < 0 ? l === last : t < l.ran));
      expect(r.whirl.filter((t) => !inATell(t)), `seed ${r.seed}`).toEqual([]);
    }
  });
});
