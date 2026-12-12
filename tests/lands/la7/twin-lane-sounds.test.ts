// The two sounds of the Briar Boggart's Twin Charge, each heard in its own lane's tell: the moss torn as
// the feet dig in for the first lane, the flail stone whirled once for the second, on the real loop of the
// land's levels that hold the stronger form.
//
// THE PLAN:
//   game-plan/sound/cues.tsv, the row of the card's sound `boggart_moss_tear` (the list's B281), its moment:
//     "tell of B1 Breaker Charge, third tell pose (also the first lane tell of B4, `feet dig in`, line 50)".
//   The same list, the row of `flail_chain_whirl` (B288): "Dread form: tell of the second lane of B4 Twin
//     Charge, second pose (the first lane tell has the stone swinging on its chain)".
//   game-plan/boss-cards/LA7-gloaming-glade.md l.50, the Twin Charge's tell poses: "4 for the first lane:
//     drops to its knuckles, the free flail stone swinging on its chain; chain wound twice round the left
//     forearm; feet dig in; coiled (held). 4 for the second lane: it plants its feet where the first run
//     ended; swings the flail stone round its head once; points its head down the new lane; coiled (held)";
//     l.59, Sounds needed: "stronger form adds `flail_chain_whirl`".
//   game-plan/ENEMIES-bosses.md l.292, card B4, Tell: "Sound: as B1, then a second, harsher snort."
//
// WHY THIS FILE: the second lane is told between two runs, "at once from where the Ogre stopped"; its own
// sound is how the knight hears that a second run comes. MEASURED before this file stood (Dec 11, 2026, a
// copy of main e6621f0f, the levels of the stronger form, both seeds of the bed): BOTH sounds are asked on
// the first tick of EACH lane's tell, so the two tells sounded alike, and a Twin Charge whose second lane
// was cancelled whirled the flail all the same: the data paired both rows with the one beat
// `Twin Charge|tell`, which the rules say for each lane and which names no lane.
//
// THE CURE (the lead's word, cm223, Dec 11, 2026, 10:05 PM MT: "YES, by the plans rows as you quote them";
// neither file is mine): each row is paired with a moment of the Boggart's own in the place of the Twin's
// tell beat (the data's lines `bossBeat enemy_la7_briar_boggart|B281` and `...|B288`, the data builder's),
// and the bosses' frame (src/sim/boss/index.ts, the bosses' builder's) says the one as the first lane is
// told and the other as the second is.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand: the two rows', the card's poses of the two tells, the kit card's two sounds.
//   (B) NOT IDLE: the land holds the stronger form; in every ride more than one Twin Charge tells two lanes
//       and runs both; none tells more lanes than the card names; a sound of the two is asked in every tell.
//   (C) THE FIRST LANE'S TELL (red before the cure): the moss tear is asked once in it, the flail's whirl
//       not at all.
//   (D) THE SECOND LANE'S TELL (red before the cure): the flail's whirl is asked once in it, the moss tear
//       not at all.
//   (E) the flail's whirl is asked in no moment of the fight outside a Twin Charge's tells.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (the rows name a pose of the tell, "third tell pose", "second pose", and the plan gives the
//       poses of a tell no ticks): a sound is in a lane's tell if it is asked from the tick of that lane's
//       tell beat to the tick before its strike beat; where in the tell is not asked.
//   PICK 2 (the tests' own knight): the far hand of ./breaker-loop.test.ts: he keeps the ring's radius from
//       the Boggart, across the ring's middle, for SPAN_S seconds of the fight.
//
// NOT HELD, each said: which take is played; the moss tear in the tell of the plain Breaker Charge (the
// same row's first half); the snort and the knuckle thump of the tell; another land's Twin Charge (each
// land's own: STATED, the list's B019 of land 1, "the second tell of B4 Twin Charge", is paired alike).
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
import { HURT, begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const PLAN = join(__dirname, '..', '..', '..', 'game-plan');
const CARD = readFileSync(join(PLAN, 'boss-cards', 'LA7-gloaming-glade.md'), 'utf8');
const BOSSES = readFileSync(join(PLAN, 'ENEMIES-bosses.md'), 'utf8');

/** The role of the card's heading, "## Briar Boggart (Breaker)", and the card's names of the two sounds. */
const ROLE = 'Breaker';
const MOSS = 'boggart_moss_tear';
const WHIRL = 'flail_chain_whirl';
/** The card's own words of the lanes of a Twin Charge (l.50), in their order. */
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
/** The rows of the list whose name is a sound of the card: one each. */
const cuesOf = (sound: string): string[] => Object.entries(soundCues as Rows)
  .filter(([, row]) => String(row['name']).endsWith(`: ${sound}`))
  .map(([cue]) => cue);
const wordsOf = (cue: string): string => String((soundCues as Rows)[cue]!['plays_when']);
const MOSS_CUES = cuesOf(MOSS);
const WHIRL_CUES = cuesOf(WHIRL);

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  name: string;
}

/** Every fight of the land's levels that holds the Boggart's stronger form. */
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
  /** Every tick of the fight on which each sound was asked, once for each asking. */
  moss: number[];
  whirl: number[];
}

function ride(w: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: w.level, atS: w.atS }, seed);
  const state: State = sim.state;
  const counter = new SoundCounter({ ...start, level: w.level, firstRun: false });
  counter.begin();
  const out: Ride = { seed, twins: [], moss: [], whirl: [] };
  let id = -1;
  let seen = 0;
  for (let steps = 0; state.run.end === null && steps < cap && seen < SPAN; steps += 1) {
    hands(state, id);
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    const ring = state.boss === null ? null : state.boss.ring;
    let inputs: InputBody[] = bed.inputs(state);
    if (body !== undefined && ring !== null && state.run.overlay === null) {
      // Across the middle of the ring; where the Boggart stands on the middle, on the knight's own side.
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
      for (const cue of fired) {
        if (MOSS_CUES.includes(cue)) out.moss.push(tick);
        if (WHIRL_CUES.includes(cue)) out.whirl.push(tick);
      }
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

/** How often a sound was asked in a lane's tell (PICK 1): from its tell's beat to the tick before its strike's. */
const within = (asked: number[], l: Lane): number => asked.filter((t) => t >= l.told && t < l.ran).length;
/** The lanes of a ride that ran, each with its place in its Twin Charge. */
const lanesOf = (r: Ride): { l: Lane; place: number }[] => r.twins.flatMap((t) => t.lanes.map((l, place) => ({ l, place })).filter((x) => x.l.ran >= 0));

describe('the plan\'s words of the two sounds of the Twin Charge', () => {
  it('(A) the moss tear is the first lane tell\'s, the flail\'s whirl the second lane\'s; the card poses the two tells apart; the kit card sounds them apart', () => {
    expect(MOSS_CUES.length).toBe(1);
    expect(WHIRL_CUES.length).toBe(1);
    expect(wordsOf(MOSS_CUES[0]!)).toContain('(also the first lane tell of B4, `feet dig in`, line 50)');
    expect(wordsOf(WHIRL_CUES[0]!)).toContain('Dread form: tell of the second lane of B4 Twin Charge, second pose');
    expect(CARD).toContain('4 for the first lane: drops to its knuckles, the free flail stone swinging on its chain; chain wound twice round the left forearm; feet dig in; coiled (held).');
    expect(CARD).toContain('4 for the second lane: it plants its feet where the first run ended; swings the flail stone round its head once; points its head down the new lane; coiled (held)');
    expect(CARD).toContain(`stronger form adds \`${WHIRL}\``);
    expect(CARD).toContain(`\`${MOSS}\``);
    expect(BOSSES).toContain('Sound: as B1, then a second, harsher snort.');
    expect(B.twin.name).toBe('Twin Charge');
  });

  it('the land holds the Boggart\'s stronger form', () => {
    expect(HIS.length).toBeGreaterThan(0);
  });
});

describe.each(HIS)('the two sounds of the Twin Charge of $name, heard on the real loop of $level', (w) => {
  const rides: Ride[] = [];
  beforeAll(() => {
    for (const seed of BED_SEEDS) rides.push(ride(w, seed));
  });

  it('(B) not idle: more than one Twin Charge tells two lanes and runs both; none tells more; a sound of the two is asked in every tell', () => {
    expect(rides.length).toBe(BED_SEEDS.length);
    for (const r of rides) {
      const what = `seed ${r.seed}`;
      expect(r.twins.filter((t) => t.lanes.length === LANES.length && t.lanes.every((l) => l.ran >= 0)).length, what).toBeGreaterThan(1);
      expect(r.twins.filter((t) => t.lanes.length > LANES.length), what).toEqual([]);
      for (const { l } of lanesOf(r)) expect(within(r.moss, l) + within(r.whirl, l), `${what}, the tell of tick ${l.told}`).toBeGreaterThan(0);
    }
  });

  it('(C) "also the first lane tell of B4, `feet dig in`": in the first lane\'s tell the moss tear is asked once and the flail\'s whirl not at all', () => {
    for (const r of rides) {
      const wrong = lanesOf(r).filter((x) => x.place === 0).flatMap(({ l }) => {
        const got = [within(r.moss, l), within(r.whirl, l)];
        return got[0] === 1 && got[1] === 0 ? [] : [`the tell of tick ${l.told}: ${MOSS} asked ${got[0]} times, ${WHIRL} ${got[1]} times`];
      });
      expect(wrong, `seed ${r.seed}`).toEqual([]);
    }
  });

  it('(D) "tell of the second lane of B4 Twin Charge": in the second lane\'s tell the flail\'s whirl is asked once and the moss tear not at all', () => {
    for (const r of rides) {
      const wrong = lanesOf(r).filter((x) => x.place > 0).flatMap(({ l }) => {
        const got = [within(r.moss, l), within(r.whirl, l)];
        return got[0] === 0 && got[1] === 1 ? [] : [`the tell of tick ${l.told}: ${MOSS} asked ${got[0]} times, ${WHIRL} ${got[1]} times`];
      });
      expect(wrong, `seed ${r.seed}`).toEqual([]);
    }
  });

  it('(E) the flail\'s whirl is asked in no moment of the fight outside a Twin Charge\'s tells', () => {
    for (const r of rides) {
      const told = r.twins.flatMap((t) => t.lanes);
      const last = told[told.length - 1];
      const inATell = (t: number): boolean => told.some((l) => t >= l.told && (l.ran < 0 ? l === last : t < l.ran));
      expect(r.whirl.filter((t) => !inATell(t)), `seed ${r.seed}`).toEqual([]);
    }
  });
});
