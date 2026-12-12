// The thud of the Briar Boggart's stone, heard wherever the stone is driven in: under the Overhead Smash,
// and at the end of the second Charge that runs in the Smash's place, on the real loop of the land's levels.
//
// THE PLAN:
//   game-plan/sound/cues.tsv, the row of the card's sound `stone_plant_thud` (the list's B283), its moment:
//     "landing of B2 Overhead Smash: the stone is driven into the moss as the ring hurts (also at the end of
//     the second Charge lane when the rider is out of reach, line 48 Overrides)".
//   game-plan/boss-cards/LA7-gloaming-glade.md l.48, the Overhead Smash's Overrides: "none (if the rider is
//     beyond reach the kit's second Charge runs instead, and the stone is driven upright at that lane's end
//     in the same impact pose)"; l.59, Sounds needed: `stone_plant_thud`.
//
// WHY THIS FILE: the planted stone is the Boggart's signature (the strip behind it is where the knight
// rides out the Quake), and the thud is how he hears that it stands. MEASURED before this file stood
// (Dec 11, 2026, a copy of main e6621f0f, both forms, both seeds of the bed, the knight on the ring's
// middle): every stone the Smash drives in is heard; NO stone the second Charge drives in is. STATED (read,
// not run against a change): the data's pairing hangs the row on the Smash's strike alone
// (src/data/sound-triggers.json), and the second Charge is a Breaker Charge, whose strike is the run's
// first tick and not the lane's end. The cure is not this file's: no file of src is touched here.
//
// THE CURE'S SHAPE, MEASURED with stand-ins of my own on a copy tree, each restored, NONE handed: the row
// paired also with a moment of the Boggart's own, said by the signature's file on the tick the second
// Charge's stone comes to stand: this file passes whole. The row paired also with the tell of the Standing
// Stone (said on every tick a stone comes to stand): (C) fails, for the Smash's stone is then heard twice.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand: the row's, the card's override, the card's name of the sound.
//   (B) NOT IDLE: the land holds the Boggart; in every ride more than one stone comes to stand at the end of
//       a second Charge, and no stone comes to stand after another attack than the Smash or the Charge.
//   (C) THE SMASH'S STONE IS HEARD ONCE, and the thud is asked on no tick on which no stone comes to stand.
//   (D) THE SECOND CHARGE'S STONE IS HEARD ONCE (RED today): the thud is asked once on the tick it comes to
//       stand.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (the row: "at the end of the second Charge lane"; l.48: "driven upright at that lane's end in the
//       same impact pose"; neither names a tick): the tick is the one on which the stone comes to stand
//       (the signature's own word of it, standingStoneOwn(fight).solid), which is the tick the Smash's
//       thud is asked on today.
//   PICK 2 (the tests' own knight): he rides to the middle of the ring and stays, for SPAN_S seconds of the
//       fight; from there he is beyond the Smash's reach in most loops.
//   PICK 3 (which attack drove a stone in): the kit card whose beat the Boggart said last before the tick.
//
// NOT HELD, each said: which take of the sound is played; a second Charge that ends in the ring's wall
// (it plants no stone, the signature's own pick; LIVE, said: a stand-in that asks the thud there too passes,
// for no ride of this file holds such a Charge); the glint of the standing stone (the list's B284).
//
// No number of the game is typed here: each is asked of the data by its name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../../src/data/index';
import { standingStoneOwn } from '../../../src/sim/boss/breaker-la7';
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

/** The role of the card's heading, "## Briar Boggart (Breaker)", and the card's name of the sound. */
const ROLE = 'Breaker';
const SOUND = 'stone_plant_thud';
/** The row's own words of its moment (game-plan/sound/cues.tsv). */
const AT_THE_SMASH = 'landing of B2 Overhead Smash: the stone is driven into the moss as the ring hurts';
const AT_THE_CHARGE = '(also at the end of the second Charge lane when the rider is out of reach, line 48 Overrides)';

const B = kitOf(data, land.number).breaker;
/** The kit cards of the loop's places, whose beats say which attack is played. */
const CARDS = [B.charge.name, B.smash.name, B.quake.name, B.twin.name];

/** PICK 2 of the head: the seconds of a fight that are ridden. */
const SPAN_S = 90;
const SPAN = ticksOf(SPAN_S);
const SLACK_L = HURT / 4;

/** The rows of the list whose name is the card's sound: one. */
const CUES: string[] = Object.entries(soundCues as Record<string, Record<string, string | number | null>>)
  .filter(([, row]) => String(row['name']).endsWith(`: ${SOUND}`))
  .map(([cue]) => cue);
const wordsOf = (cue: string): string => String((soundCues as Record<string, Record<string, string | number | null>>)[cue]!['plays_when']);

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  name: string;
}

/** Every fight of the land's levels that holds the Boggart, in either form. */
const HIS: Where[] = land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  return data.level(level).fights.flatMap((f, fight) => {
    const r = f.row as { role?: string; strongerForm?: boolean; giantOf?: readonly string[]; lord?: boolean };
    if (r.giantOf !== undefined || r.lord === true || r.role !== ROLE) return [];
    return [{ level, fight, atS: f.atS, name: `${f.card} (${ROLE})${r.strongerForm === true ? ', stronger form' : ''}` }];
  });
});

/** A stone that came to stand: the tick, and the kit card whose beat the Boggart said last before it (PICK 3). */
interface Stone {
  tick: number;
  by: string;
}

interface Ride {
  seed: number;
  stones: Stone[];
  /** Every tick of the fight on which the thud was asked, once for each asking. */
  asked: number[];
}

function ride(w: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: w.level, atS: w.atS }, seed);
  const state: State = sim.state;
  const counter = new SoundCounter({ ...start, level: w.level, firstRun: false });
  counter.begin();
  const out: Ride = { seed, stones: [], asked: [] };
  let id = -1;
  let seen = 0;
  let stood = false;
  let last = '';
  for (let steps = 0; state.run.end === null && steps < cap && seen < SPAN; steps += 1) {
    hands(state, id);
    const ring = state.boss === null ? null : state.boss.ring;
    let inputs: InputBody[] = bed.inputs(state);
    if (id >= 0 && ring !== null && state.run.overlay === null) inputs = rideTo(state, { x: ring.x, y: ring.y }, SLACK_L);
    const events: readonly SimEvent[] = sim.step(inputs).events;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === w.fight && fight.stage === 'fight') id = fight.enemyId;
    const before = last;
    for (const e of events) {
      const fired = counter.event(e);
      if (id < 0) continue;
      for (const cue of fired) if (CUES.includes(cue)) out.asked.push(tick);
      if (e.type === 'attackBeat' && e.id === id && CARDS.includes(e.attack)) last = e.attack;
    }
    if (id >= 0 && fight !== null) {
      const stands = standingStoneOwn(fight).solid !== undefined;
      if (stands && !stood) out.stones.push({ tick, by: before });
      stood = stands;
    }
    if (id >= 0) seen += 1;
    if (events.some((e) => e.type === 'bossKilled' || e.type === 'bossEscaped')) break;
  }
  return out;
}

/** How often the thud was asked on a tick. */
const asks = (r: Ride, tick: number): number => r.asked.filter((t) => t === tick).length;

describe('the plan\'s words of the stone\'s thud', () => {
  it('(A) the row says the Smash\'s landing and the end of the second Charge lane; the card drives the stone in at that lane\'s end and names the sound', () => {
    expect(CUES.length).toBe(1);
    const words = wordsOf(CUES[0]!);
    expect(words).toContain(AT_THE_SMASH);
    expect(words).toContain(AT_THE_CHARGE);
    expect(CARD).toContain('(if the rider is beyond reach the kit\'s second Charge runs instead, and the stone is driven upright at that lane\'s end in the same impact pose)');
    expect(CARD).toContain(`\`${SOUND}\``);
    expect(B.smash.name).toBe('Overhead Smash');
  });

  it('the land holds the Boggart', () => {
    expect(HIS.length).toBeGreaterThan(0);
  });
});

describe.each(HIS)('the thud of the stone of $name, heard on the real loop of $level', (w) => {
  const rides: Ride[] = [];
  beforeAll(() => {
    for (const seed of BED_SEEDS) rides.push(ride(w, seed));
  });

  it('(B) not idle: more than one stone comes to stand at the end of a second Charge, and none after another attack than the Smash or the Charge', () => {
    expect(rides.length).toBe(BED_SEEDS.length);
    for (const r of rides) {
      const what = `seed ${r.seed}`;
      expect(r.stones.filter((s) => s.by === B.charge.name).length, what).toBeGreaterThan(1);
      expect(r.stones.filter((s) => s.by !== B.charge.name && s.by !== B.smash.name), what).toEqual([]);
    }
  });

  it('(C) "landing of B2 Overhead Smash: the stone is driven into the moss as the ring hurts": the Smash\'s stone is heard once, and the thud is asked on no tick on which no stone comes to stand', () => {
    for (const r of rides) {
      const what = `seed ${r.seed}`;
      const wrong = r.stones.filter((s) => s.by === B.smash.name && asks(r, s.tick) !== 1).map((s) => `tick ${s.tick}: asked ${asks(r, s.tick)} times`);
      expect(wrong, what).toEqual([]);
      expect(r.asked.filter((t) => !r.stones.some((s) => s.tick === t)), what).toEqual([]);
    }
  });

  it('(D) "also at the end of the second Charge lane when the rider is out of reach": the second Charge\'s stone is heard once, on the tick it comes to stand', () => {
    for (const r of rides) {
      const wrong = r.stones.filter((s) => s.by === B.charge.name && asks(r, s.tick) !== 1).map((s) => `tick ${s.tick}: asked ${asks(r, s.tick)} times`);
      expect(wrong, `seed ${r.seed}`).toEqual([]);
    }
  });
});
