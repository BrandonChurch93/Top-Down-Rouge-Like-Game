// The count of the Spore Duchess's Great Cap, heard: the sound of a fissure is asked once as each fissure
// lights, on the real loop of the land's levels that hold her stronger form.
//
// THE PLAN:
//   game-plan/sound/cues.tsv, the row of the card's sound `great_cap_fissure` (the list's B308), its moment:
//     "Dread form: tell of Bo4 Great Cap (2.4 s): played three times, once as each of the three fissures
//     lights, 0.8 s apart; the three plays fill the tell".
//   game-plan/boss-cards/LA7-gloaming-glade.md l.106, the Great Cap's Mark: "One large Landing ring with three
//     fissure marks lighting in turn"; l.115, Sounds needed: `great_cap_fissure`.
//   game-plan/ENEMIES-bosses.md l.409, card Bo4, Tell: "three fuse marks on its rim burn down one after
//     another, 0.8 s each, so the rider can count ... Sound: three separate fuse hisses and a deep slosh of
//     powder."
//
// WHY THIS FILE: the count is what the rider reads the Great Cap by ("so the rider can count"), and its sound
// is the half of it he hears. MEASURED before this file stood (Dec 11, 2026, main e6621f0f, both levels of
// her stronger form, both seeds of the bed): the sound is asked ONCE in each tell of the Great Cap, on the
// tell's first tick, and not again before the burst. STATED (read, not run against a change): the pairing of
// the data hangs the row on the tell's beat alone (src/data/sound-triggers.json), and the rules say the
// counted ticks of a Great Barrel as a moment the data pairs with another land's body alone
// (src/sim/boss/bombardier.ts, the jar tick). The cure is not this file's: no file of src is touched here.
//
// THE CURE'S SHAPE, MEASURED with stand-ins of my own on a copy tree, each restored, NONE handed (the files
// are not mine): the row keyed to a moment of her own that the role says on its counted ticks of the barrel,
// beside the jar tick: this file passes whole. The row keyed to the jar tick itself: (B) fails, for she arms
// jars in her other attacks too and the fissure would sound there.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand, and the kit's count and seconds are the row's: as many plays as the kit
//       counts marks, the kit's seconds of a mark apart, and together as long as the kit's tell.
//   (B) NOT IDLE: the land holds her stronger form; in every ride she tells more than one Great Cap that
//       runs to its burst; the fissure's sound is asked in every such tell, and in no other moment of the
//       fight.
//   (C) THE COUNT IS HEARD (RED today): in every Great Cap that runs to its burst the fissure's sound is
//       asked as often as the kit counts marks, each the kit's seconds of a mark after the one before, the
//       first not before the tell and the last a mark's seconds or more before the burst.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (the row: "once as each of the three fissures lights"; the plan names no tick of a lighting in a
//       tell a first loop plays longer, ENEMIES-bosses l.146): no tick of the first play is asked, only the
//       count, the step from play to play and that all of them lie between the tell's first tick and the
//       burst, the last with a mark's seconds left to burn. LIVE BY THIS PICK, said: a count begun on the
//       tell's first tick passes as one counted back from the burst does (the rules' own pick today).
//   PICK 2 (the tests' own knight, ./mirror-ride.ts's hand, which is not on main yet and is not imported):
//       he rides a round about her, the length of the Horse-Thief's stretched shadow from her, for SPAN_S
//       seconds of the fight.
//
// NOT HELD, each said: that the three plays are three takes or one; the "deep slosh of powder" (the card of
// the land names no sound of it); what the count looks like (the scene's files); the same row of another
// land's Bombardier (each land's own).
//
// No number of the game is typed here: each is asked of the data by its name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../../src/data/index';
import { bombardierKit } from '../../../src/sim/boss/bombardier';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { SoundCounter } from '../../../src/sound/index';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';
import { HURT, begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const PLAN = join(__dirname, '..', '..', '..', 'game-plan');
const CARD = readFileSync(join(PLAN, 'boss-cards', 'LA7-gloaming-glade.md'), 'utf8');
const BOSSES = readFileSync(join(PLAN, 'ENEMIES-bosses.md'), 'utf8');

/** The role of the card's heading, "## Spore Duchess (Bombardier)", and the card's name of the sound. */
const ROLE = 'Bombardier';
const SOUND = 'great_cap_fissure';
/** The row's own words of its moment (game-plan/sound/cues.tsv). */
const PLAYED = 'played three times, once as each of the three fissures lights';
/** The beats of an attack (src/sim/contract, the event `attackBeat`). */
const TELL = 'tell';
const STRIKE = 'strike';

const BARREL = bombardierKit(data, land.number).barrel;
/** The kit's seconds of one mark, in ticks. */
const EACH = ticksOf(BARREL.markS);

/** PICK 2 of the head: the seconds of a fight that are ridden, and how far from her the knight rides. */
const SPAN_S = 90;
const SPAN = ticksOf(SPAN_S);
const ROUND_L = data.number('horsethief.shadow_length_L');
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

/** Every fight of the land's levels that holds her stronger form. */
const HERS: Where[] = land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  return data.level(level).fights.flatMap((f, fight) => {
    const r = f.row as { role?: string; strongerForm?: boolean };
    return r.role === ROLE && r.strongerForm === true ? [{ level, fight, atS: f.atS, name: `${f.card} (${ROLE}), stronger form` }] : [];
  });
});

/** A Great Cap of a ride: the tick of its tell's beat, the tick of its burst (under 0: the ride ended first). */
interface Cap {
  from: number;
  burst: number;
}

interface Ride {
  seed: number;
  caps: Cap[];
  /** Every tick of the fight on which the fissure's sound was asked. */
  asked: number[];
}

/** The place an eighth of a round on from where the knight is, ROUND_L from the body. */
function round(state: State, body: Vec): Vec {
  const dx = state.rider.pos.x - body.x;
  const dy = state.rider.pos.y - body.y;
  const d = Math.hypot(dx, dy);
  const ux = d > 0 ? dx / d : 1;
  const uy = d > 0 ? dy / d : 0;
  return { x: body.x + (ux - uy) * Math.SQRT1_2 * ROUND_L, y: body.y + (ux + uy) * Math.SQRT1_2 * ROUND_L };
}

function ride(w: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: w.level, atS: w.atS }, seed);
  const state: State = sim.state;
  const counter = new SoundCounter({ ...start, level: w.level, firstRun: false });
  counter.begin();
  const out: Ride = { seed, caps: [], asked: [] };
  let id = -1;
  let seen = 0;
  for (let steps = 0; state.run.end === null && steps < cap && seen < SPAN; steps += 1) {
    hands(state, id);
    const was = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    let inputs: InputBody[] = bed.inputs(state);
    if (was !== undefined && state.boss !== null && state.run.overlay === null) inputs = rideTo(state, round(state, was.pos), SLACK_L);
    const events: readonly SimEvent[] = sim.step(inputs).events;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === w.fight && fight.stage === 'fight') id = fight.enemyId;
    for (const e of events) {
      const fired = counter.event(e);
      if (id < 0) continue;
      for (const cue of fired) if (CUES.includes(cue)) out.asked.push(tick);
      if (e.type !== 'attackBeat' || e.id !== id || e.attack !== BARREL.name) continue;
      if (e.beat === TELL) out.caps.push({ from: tick, burst: -1 });
      const last = out.caps[out.caps.length - 1];
      if (e.beat === STRIKE && last !== undefined && last.burst < 0) last.burst = tick;
    }
    if (id >= 0) seen += 1;
    if (events.some((e) => e.type === 'bossKilled' || e.type === 'bossEscaped')) break;
  }
  return out;
}

/** The Great Caps of a ride that ran to their burst. */
const whole = (r: Ride): Cap[] => r.caps.filter((c) => c.burst >= 0);
/** The ticks of a Great Cap's tell on which the fissure's sound was asked. */
const plays = (r: Ride, c: Cap): number[] => r.asked.filter((t) => t >= c.from && t < c.burst);

describe('the plan\'s words of the Great Cap\'s count', () => {
  it('(A) the row says three plays, once as each fissure lights; the card and the kit card count three marks; the kit\'s count and seconds are the row\'s', () => {
    expect(CUES.length).toBe(1);
    const words = wordsOf(CUES[0]!);
    expect(words).toContain(PLAYED);
    expect(words).toContain(`(${BARREL.tellS} s)`);
    expect(words).toContain(`${BARREL.markS} s apart; the three plays fill the tell`);
    expect(CARD).toContain('One large Landing ring with three fissure marks lighting in turn');
    expect(CARD).toContain(`\`${SOUND}\``);
    expect(BOSSES).toContain(`three fuse marks on its rim burn down one after another, ${BARREL.markS} s each, so the rider can count`);
    expect(BOSSES).toContain('Sound: three separate fuse hisses and a deep slosh of powder.');
    expect(BARREL.marks).toBeGreaterThan(1);
    expect(BARREL.marks * EACH).toBe(ticksOf(BARREL.tellS));
  });

  it('the land holds her stronger form', () => {
    expect(HERS.length).toBeGreaterThan(0);
  });
});

describe.each(HERS)('the count of the Great Cap of $name, heard on the real loop of $level', (w) => {
  const rides: Ride[] = [];
  beforeAll(() => {
    for (const seed of BED_SEEDS) rides.push(ride(w, seed));
  });

  it('(B) not idle: she tells more than one Great Cap that runs to its burst; the fissure\'s sound is asked in each, and in no other moment of the fight', () => {
    expect(rides.length).toBe(BED_SEEDS.length);
    for (const r of rides) {
      const what = `seed ${r.seed}`;
      expect(whole(r).length, what).toBeGreaterThan(1);
      for (const c of whole(r)) {
        expect(c.burst - c.from, `${what}, tick ${c.from}: the tell's ticks`).toBeGreaterThanOrEqual(BARREL.marks * EACH);
        expect(plays(r, c).length, `${what}, tick ${c.from}`).toBeGreaterThan(0);
      }
      const last = r.caps[r.caps.length - 1]!;
      const inATell = (t: number): boolean => r.caps.some((c) => t >= c.from && (c.burst < 0 ? c === last : t < c.burst));
      expect(r.asked.filter((t) => !inATell(t)), what).toEqual([]);
    }
  });

  it('(C) "played three times, once as each of the three fissures lights, 0.8 s apart": the fissure\'s sound is asked once a mark, a mark\'s seconds apart, the last with a mark\'s seconds before the burst', () => {
    for (const r of rides) {
      const wrong = whole(r).flatMap((c) => {
        const at = plays(r, c);
        const steps = at.slice(1).map((t, i) => t - at[i]!);
        const fits = at.length === BARREL.marks && steps.every((s) => s === EACH) && at[at.length - 1]! + EACH <= c.burst;
        return fits ? [] : [`the tell of tick ${c.from} (burst ${c.burst}): asked on ${at.map((t) => t - c.from).join(', ')} of the tell, for ${BARREL.marks} plays ${EACH} ticks apart`];
      });
      expect(wrong, `seed ${r.seed}`).toEqual([]);
    }
  });
});
