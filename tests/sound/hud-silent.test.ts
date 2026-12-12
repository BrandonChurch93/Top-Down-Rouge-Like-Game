// "No sound for a tick of damage, for the counters of the HUD, or under an ad" and its row of the table, "HUD
// bars, counters and markers change during play ... the counters of the HUD are silent (lead, 11:18 AM); the
// pickup and hurt sounds already mark them" (game-plan/SOUND.md l.2524 and l.2534, 11.1, "What has no sound, on
// purpose"; the plan's map, game-plan/sound/coverage.tsv l.3466, with its twenty members, l.3467 to l.3486).
// With them the count the plan writes over the table (l.2527): "29 things are left out, the 5 events of this
// table and the 24 named members that stand under them".
//
// No test of the sound held the HUD's half of l.2524: the tick of damage is held by tests/sound/ticks.test.ts,
// the ad by tests/sound/gate-wait.test.ts. The gold counter, the XP bar and the health bar move in the first
// minute of every run.
//
// WHAT IT HOLDS:
//   (A) THE PLAN: the sentence and the row stand under the heading of 11.1, the row with its two halves. The
//       count of l.2527 is the map's own: as many rows of coverage.tsv are left out as the sentence says, as many
//       of them events and as many members; none of them has a cue; the table's rows are the map's events, each
//       with its place in the plan and its reason. The row of the HUD has its members, each left out with the
//       row's own words, and among them the five counters this file rides.
//   (B) ON THE REAL LOOP: a whole run of the first level (createSim and the modules of today, the integration
//       bed's scripted rider and its first seed, as tests/sound/ride.ts rides), with the sound's session beside
//       it. At every step the five counters are read from the rules' state before and after, and the session is
//       handed each event the step sent.
//       - The run ends by a named end, and each of the five counters moved in it.
//       - SILENT: the one event that tells a counter and nothing else, `xpGained` (the XP bar filling), fires no
//         cue, ends none, cuts none and lowers none, at each of its sendings in the run.
//       - THE PICKUP SOUNDS MARK THEM: on every step at which the gold counter or the XP bar rose or the health
//         bar rose, each thing taken on that step (`pickupCollected`) fires a cue at its taking. Gold rose by a
//         taking and the XP bar rose by a gem at least once in the run.
//       - THE HURT SOUNDS MARK THEM: on every step at which the health bar fell, each hit that took health
//         (`riderHit`) fires a cue. Health fell by a hit at least once in the run.
//
// PICKS, each the reading that is easiest to undo:
//   PICK (game-plan/SOUND.md l.2534, "the counters of the HUD"): the counters ridden are the five the rules' state
//       carries and the row's members name: the gold counter, the XP bar filling, the kill counter, the run clock,
//       the health bar. The fifteen other members (the HUDs of the four screens, the slots, the pips, the stick,
//       the arrows, the chevrons, the markers, the gate marks, the mutations, Screens 25 and 26) are drawn by the
//       scene and the app and are not ridden here.
//   PICK (l.2534, "are silent"): silent is read of the event that tells a counter ALONE. An event that tells a
//       thing of the fight and moves a counter beside (a kill moves the kill counter; a taking moves the gold)
//       sounds as that thing, and is the second half of the plan's sentence, not a sound of the counter.
//   PICK (l.2534, "the pickup and hurt sounds already mark them"): read of the takings and the hits alone. A
//       counter that moved by another road (the gold of a chest, the experience of a hand passed over, a heal
//       that is no taking, a loss that is no hit) is counted and printed, not judged.
//
// WHAT IT DOES NOT HOLD: that a step with no event makes no sound (the session is handed events alone,
// src/sound/session.ts: the clock cannot reach it; the count of such steps is printed); which cue a taking or a
// hit fires, and how it sounds (no file exists; ElevenLabs is 0); the app's own signals (a press, a screen); the
// rider who steers every tick; any level but the first.
//
// Every number is read from the plan, the map or the rules' state. No file of src is turned by this test.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { buildModules, createSim } from '../../src/sim/index';
import type { SimEvent, State } from '../../src/sim/index';
import { SoundSession } from '../../src/sound/index';
import { BED_SEEDS, CAP_STEPS, ScriptedRider } from '../sim/integration/bed';
import { start } from './ride';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { nothingRiddenAtTheRead, once, rideBegun } from './read';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

// The map's row O1556 (tests/sound/read.ts): the ride of this file is ridden in a test, not where it is read.
nothingRiddenAtTheRead();

const ROOT = join(import.meta.dirname, '..', '..');
const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8').split('\n');
const MAP_FILE = 'game-plan/sound/coverage.tsv';
const MAP = readFileSync(join(ROOT, MAP_FILE), 'utf8').split('\n');

/** The heading the sentence and the table stand under. */
const HEADING = /^### [\d.]+ What has no sound, on purpose$/;
/** The plan's sentence of the three silences, and its words for this one. */
const SENTENCE = /^- No sound for a tick of damage, for the counters of the HUD, or under an ad\b/;
/** What the table and the map call the thing, and the two halves of the reason. */
const THING = 'HUD bars, counters and markers change during play';
const SILENT = 'the counters of the HUD are silent';
const MARKED = 'the pickup and hurt sounds already mark them';
/** The plan's count over the table: the things left out, the events among them, the members among them. */
const COUNT = /MEASURED from `coverage\.tsv`: (\d+) things are left out, the (\d+) events of this table and the (\d+) named members that stand under them/;
/** How the map writes that a thing is left out: the first words of its note. */
const LEFT_OUT = 'left out: ';
/** The map's two kinds of row. */
const EVENT = 'event';
const MEMBER = 'member';
/** The five counters this file rides, by the map's own names of the row's members. */
const GOLD = 'gold counter';
const XP = 'XP bar filling';
const KILLS = 'kill counter';
const CLOCK = 'run clock';
const HEALTH = 'health bar and the thin bar under the mount';
const RIDDEN = [GOLD, XP, KILLS, CLOCK, HEALTH];
/** The first line of a file, as an editor counts; one of a thing; nothing of a thing. Units of the count, not numbers of the game. */
const FIRST_LINE = 1;
const ONE = 1;
const NOTHING = 0;
/** The rules' word for a gem among the things taken (src/sim/field/index.ts, `pickupCollected`, kind). */
const GEM = 'gem';

const HEAD_AT = PLAN.findIndex((line) => HEADING.test(line));
const NEXT_HEAD = PLAN.findIndex((line, i) => i > HEAD_AT && line.startsWith('#'));
/** The lines of 11.1, each with its place. */
const SECTION = PLAN.map((text, i) => ({ text, i })).filter((line) => HEAD_AT >= NOTHING && line.i > HEAD_AT && line.i < NEXT_HEAD);
const cells = (row: string): string[] => row.split('|').slice(ONE, -ONE).map((cell) => cell.trim());
/** The rows of the table of 11.1 under its head and its rule: what, where the plan has it, why. */
const [, , ...TABLE_LINES] = SECTION.filter((line) => line.text.startsWith('|'));
const TABLE = TABLE_LINES.map((line) => {
  const [what = '', where = '', why = ''] = cells(line.text);
  return { what, where, why, at: line.i + FIRST_LINE };
});

interface MapRow { thing: string; kind: string; where: string; reader: string; cues: string; note: string; at: number }
/** The map's rows by the names of its own head. */
const MAP_ROWS: MapRow[] = (() => {
  const head = (MAP[NOTHING] ?? '').split('\t');
  const at = (name: string): number => {
    const found = head.indexOf(name);
    if (found < NOTHING) throw new Error(`${MAP_FILE} has no column ${name}`);
    return found;
  };
  const [thing, kind, where, reader, cues, note] = [at('thing'), at('kind'), at('plan_ref'), at('reader_row'), at('cue_ids'), at('note')];
  return MAP.map((line, i) => ({ c: line.split('\t'), i })).filter((row) => row.i > NOTHING && row.c.length === head.length)
    .map(({ c, i }) => ({ thing: c[thing]!, kind: c[kind]!, where: c[where]!, reader: c[reader]!, cues: c[cues]!, note: c[note]!, at: i + FIRST_LINE }));
})();
const LEFT = MAP_ROWS.filter((row) => row.note.startsWith(LEFT_OUT));
/** The map's row of the HUD and the rows that stand under it: the same row of the same reader. */
const HUD_EVENTS = LEFT.filter((row) => row.kind === EVENT && row.thing === THING);
const HUD_MEMBERS = LEFT.filter((row) => row.kind === MEMBER && HUD_EVENTS.some((event) => event.reader === row.reader));

/** The five counters, as the rules' state carries them. */
interface Counters { gold: number; xp: number; level: number; kills: number; clock: number; health: number }
const read = (state: State): Counters => ({
  gold: state.gold.collected, xp: state.xp.current, level: state.xp.level, kills: state.stats.kills, clock: state.clock.tick, health: state.rider.hp,
});
type Moves = ReturnType<SoundSession['event']>;
interface Told { event: SimEvent; moves: Moves }
/** A step of the run at which an event was sent or a counter other than the clock moved. */
interface Step { before: Counters; after: Counters; told: Told[] }
interface Run {
  steps: Step[];
  ended: boolean;
  /** The steps the run took, those at which the clock moved, and those of them at which no event was sent. */
  taken: number;
  clockMoved: number;
  clockAlone: number;
}

const SEED = BED_SEEDS[NOTHING];

/** The whole run, ridden once, when a test first asks for it. */
const run = once((): Run => {
  rideBegun();
  const sim = createSim(start, SEED, 'computer', buildModules());
  const rider = new ScriptedRider(SEED);
  const session = new SoundSession();
  session.runBegins(start);
  const out: Run = { steps: [], ended: false, taken: NOTHING, clockMoved: NOTHING, clockAlone: NOTHING };
  for (let step = NOTHING; step < CAP_STEPS && !out.ended; step++) {
    const before = read(sim.state);
    const report = sim.step(rider.inputs(sim.state));
    const told = report.events.map((event) => ({ event, moves: session.event(event) }));
    const after = read(sim.state);
    out.taken += ONE;
    if (after.clock !== before.clock) {
      out.clockMoved += ONE;
      if (told.length === NOTHING) out.clockAlone += ONE;
    }
    if (told.some((one) => one.event.type === 'runEnded')) out.ended = true;
    const moved = after.gold !== before.gold || after.xp !== before.xp || after.level !== before.level || after.kills !== before.kills || after.health !== before.health;
    if (told.length > NOTHING || moved) out.steps.push({ before, after, told });
  }
  return out;
});

const xpRose = (step: Step): boolean => step.after.level > step.before.level || (step.after.level === step.before.level && step.after.xp > step.before.xp);
const goldRose = (step: Step): boolean => step.after.gold > step.before.gold;
const healthRose = (step: Step): boolean => step.after.health > step.before.health;
const healthFell = (step: Step): boolean => step.after.health < step.before.health;
const takings = (step: Step): Told[] => step.told.filter((one) => one.event.type === 'pickupCollected');
const kindOf = (one: Told): string => (one.event.type === 'pickupCollected' ? one.event.kind : '');
const hits = (step: Step): Told[] => step.told.filter((one) => one.event.type === 'riderHit' && one.event.taken > NOTHING);
const mute = (one: Told): boolean => one.moves.fire.length === NOTHING;
const names = (step: Step): string => [...new Set(step.told.map((one) => one.event.type))].sort().join(', ') || 'no event';
const tally = (words: string[]): string => {
  const count: Record<string, number> = {};
  for (const word of words) count[word] = (count[word] ?? NOTHING) + ONE;
  return Object.keys(count).sort().map((word) => `${word} ${count[word]}`).join(', ') || 'none';
};

describe('the counters of the HUD are silent; the pickup and hurt sounds already mark them (game-plan/SOUND.md 11.1)', () => {
  it('(A) the plan: the sentence and the row stand under the heading of what has no sound, the row with its two halves', () => {
    expect(HEAD_AT, 'the heading "What has no sound, on purpose" stands in game-plan/SOUND.md').toBeGreaterThanOrEqual(NOTHING);
    expect(SECTION.filter((line) => SENTENCE.test(line.text)).length, 'the sentence of the three silences stands once under the heading').toBe(ONE);
    const rows = TABLE.filter((row) => row.what === THING);
    expect(rows.length, `the table has one row of "${THING}"`).toBe(ONE);
    for (const row of rows) {
      expect(row.why, `l.${row.at}`).toContain(SILENT);
      expect(row.why, `l.${row.at}`).toContain(MARKED);
    }
  });

  it('(A) the plan\'s count over the table is the map\'s own: the things left out, the events and the members among them; none has a cue; the table\'s rows are the map\'s events', () => {
    const counts = SECTION.flatMap((line) => {
      const found = COUNT.exec(line.text);
      return found === null ? [] : [{ things: Number(found[1]), events: Number(found[2]), members: Number(found[3]), at: line.i + FIRST_LINE }];
    });
    expect(counts.length, 'the plan writes its count once under the heading').toBe(ONE);
    const events = LEFT.filter((row) => row.kind === EVENT);
    const members = LEFT.filter((row) => row.kind === MEMBER);
    for (const count of counts) {
      expect(LEFT.length, `l.${count.at}: the things the map leaves out`).toBe(count.things);
      expect(events.length, `l.${count.at}: the events among them`).toBe(count.events);
      expect(members.length, `l.${count.at}: the members among them`).toBe(count.members);
      expect(count.events + count.members, `l.${count.at}: the two kinds are the whole`).toBe(count.things);
    }
    expect(LEFT.filter((row) => row.cues !== '').map((row) => `${MAP_FILE} l.${row.at}: ${row.thing} has ${row.cues}`), 'a thing left out has no cue').toEqual([]);
    const word = (thing: string, where: string, why: string): string => [thing, where, why].join(' | ');
    expect(TABLE.map((row) => word(row.what, row.where, row.why)).sort(), 'the table of 11.1 and the map\'s events left out, each with its place and its reason')
      .toEqual(events.map((row) => word(row.thing, row.where, row.note.slice(LEFT_OUT.length))).sort());
    console.log(`SOUND hud: ${MAP_FILE} leaves out ${LEFT.length} things, ${events.length} events (${events.map((row) => `l.${row.at}`).join(', ')}) and ${members.length} members; none has a cue`);
  });

  it('(A) the map\'s row of the HUD has its members, each left out with the row\'s own words; the five counters ridden here are among them', () => {
    expect(HUD_EVENTS.length, `${MAP_FILE} has one row of "${THING}"`).toBe(ONE);
    expect(HUD_MEMBERS.length, 'the row has members').toBeGreaterThan(NOTHING);
    for (const event of HUD_EVENTS) {
      expect(event.note, `l.${event.at}`).toContain(SILENT);
      expect(event.note, `l.${event.at}`).toContain(MARKED);
      expect(HUD_MEMBERS.filter((row) => row.note !== event.note || row.where !== event.where).map((row) => `l.${row.at}: ${row.thing}`), 'a member whose words are not the row\'s').toEqual([]);
    }
    const members = HUD_MEMBERS.map((row) => row.thing);
    expect(RIDDEN.filter((name) => members.filter((thing) => thing === name).length !== ONE), 'a counter ridden here that is no one member of the row').toEqual([]);
    console.log(`SOUND hud: the row of the HUD (${MAP_FILE} l.${HUD_EVENTS.map((row) => row.at).join(', ')}) has ${HUD_MEMBERS.length} members; ridden: ${RIDDEN.join('; ')}; `
      + `not ridden: ${members.filter((thing) => !RIDDEN.includes(thing)).join('; ')}`);
  });

  it('(B) the whole run of the first level ends by a named end, and each of the five counters moved in it', () => {
    const { steps, ended, taken, clockMoved, clockAlone } = run();
    expect(ended, `the run ended by a named end within the bed's cap of ${CAP_STEPS} steps`).toBe(true);
    const moved: Record<string, number> = {
      [GOLD]: steps.filter((step) => step.after.gold !== step.before.gold).length,
      [XP]: steps.filter((step) => step.after.xp !== step.before.xp || step.after.level !== step.before.level).length,
      [KILLS]: steps.filter((step) => step.after.kills !== step.before.kills).length,
      [CLOCK]: clockMoved,
      [HEALTH]: steps.filter((step) => step.after.health !== step.before.health).length,
    };
    expect(RIDDEN.filter((name) => !((moved[name] ?? NOTHING) > NOTHING)), 'a counter that never moved in the run').toEqual([]);
    console.log(`SOUND hud: the scripted rider, seed ${SEED}: ${taken} steps, ${steps.reduce((sum, step) => sum + step.told.length, NOTHING)} events; the steps at which each counter moved: `
      + `${RIDDEN.map((name) => `${name} ${moved[name]}`).join('; ')}; the clock moved at ${clockAlone} steps with no event (no cue can fire there: the session is handed events alone)`);
  });

  it('(B) silent: what tells a counter alone, the experience gained, fires no cue and ends, cuts and lowers none, at each of its sendings', () => {
    const told = run().steps.flatMap((step) => step.told.filter((one) => one.event.type === 'xpGained').map((one) => ({ one, tick: step.after.clock })));
    expect(told.length, 'the run sent the gain of experience').toBeGreaterThan(NOTHING);
    const loud = told.filter(({ one }) => [one.moves.fire, one.moves.end, one.moves.cut, one.moves.low].some((list) => list.length > NOTHING));
    expect(loud.map(({ one, tick }) => `tick ${tick}: fired ${one.moves.fire.join(', ') || 'none'}, ended ${one.moves.end.join(', ') || 'none'}, cut ${one.moves.cut.join(', ') || 'none'}, lowered ${one.moves.low.join(', ') || 'none'}`),
      'a gain of experience that moved a sound').toEqual([]);
    console.log(`SOUND hud: ${told.length} gains of experience sent (${tally(told.map(({ one }) => (one.event.type === 'xpGained' ? one.event.source : '')))}), ${loud.length} of them moved a sound`);
  });

  it('(B) the pickup sounds mark them: at every step the gold counter, the XP bar or the health bar rose, each thing taken there fires a cue at its taking', () => {
    const { steps } = run();
    const rose = steps.filter((step) => goldRose(step) || xpRose(step) || healthRose(step));
    const taken = rose.flatMap((step) => takings(step).map((one) => ({ one, tick: step.after.clock })));
    expect(taken.filter(({ one }) => mute(one)).map(({ one, tick }) => `tick ${tick}: a ${kindOf(one)} was taken and no cue fired`), 'a taking that moved a counter in silence').toEqual([]);
    const goldByTaking = steps.filter((step) => goldRose(step) && takings(step).some((one) => kindOf(one) !== GEM));
    const xpByGem = steps.filter((step) => xpRose(step) && takings(step).some((one) => kindOf(one) === GEM));
    expect(goldByTaking.length, 'the gold counter rose by a taking in the run').toBeGreaterThan(NOTHING);
    expect(xpByGem.length, 'the XP bar rose by a gem in the run').toBeGreaterThan(NOTHING);
    // PICK (l.2534): the rises by another road are counted and printed, not judged.
    const other = (list: Step[]): string => tally(list.filter((step) => takings(step).length === NOTHING).map(names));
    console.log(`SOUND hud: ${taken.length} takings at the ${rose.length} steps a counter rose (${tally(taken.map(({ one }) => kindOf(one)))}); their cues: ${tally(taken.flatMap(({ one }) => one.moves.fire))}. `
      + `Rises with no taking on the step, by the events of the step, not judged: gold ${other(steps.filter(goldRose))}; XP ${other(steps.filter(xpRose))}; health ${other(steps.filter(healthRose))}`);
  });

  it('(B) the hurt sounds mark them: at every step the health bar fell, each hit that took health fires a cue', () => {
    const { steps } = run();
    const fell = steps.filter(healthFell);
    const hurt = fell.flatMap((step) => hits(step).map((one) => ({ one, tick: step.after.clock })));
    expect(hurt.length, 'the health bar fell by a hit in the run').toBeGreaterThan(NOTHING);
    expect(hurt.filter(({ one }) => mute(one)).map(({ one, tick }) => `tick ${tick}: a hit of ${one.event.type === 'riderHit' ? one.event.attack : ''} took health and no cue fired`), 'a hit that took health in silence').toEqual([]);
    // PICK (l.2534): the falls by another road are counted and printed, not judged.
    console.log(`SOUND hud: ${hurt.length} hits took health at the ${fell.length} steps the health bar fell; their cues: ${tally(hurt.flatMap(({ one }) => one.moves.fire))}. `
      + `Falls with no such hit on the step, by the events of the step, not judged: ${tally(fell.filter((step) => hits(step).length === NOTHING).map(names))}`);
  });
});
