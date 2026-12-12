// "The evolved card rests in its moving frame ... the readers propose silence: a loop under a resting card tires
// quickly and would sit under the button sound" and "Evolved card at rest: a spark travels round its frame ...
// the run reader proposes silence: a loop under a resting card tires quickly" (game-plan/SOUND.md l.2531 and
// l.2535, the first and the last row of the table of 11.1, "What has no sound, on purpose"; the plan's map,
// game-plan/sound/coverage.tsv l.863 and l.3620, with the one member under the second, l.3621).
//
// No test of the sound held these two rows: of the table's five, l.2532 and l.2533 are held by
// tests/sound/glamour-pop.test.ts and l.2534 by tests/sound/hud-silent.test.ts. The card rests after every
// evolution of a run, under the button that leaves it.
//
// WHAT IT HOLDS:
//   (A) THE PLAN AND THE MAP: the two rows stand in the table of 11.1, each with the reason, the first with its
//       second reason. The place each row names is the plan's: the line of game-plan/GAME-PLAN-systems.md the
//       first row names says the card rests in a moving frame; the screen and the picture the second names head
//       a section of game-plan/SCREENS-run.md. Each row is one event of the map, at the same place of the plan,
//       left out by the row's own words, with no cue; each member under it is left out by the same words, with
//       no cue.
//   (B) THE LIST AND THE PAIRING: every cue the pairing sets on the evolution (the rules' `evolved`, the app's
//       moments `app.evolveShow`) is a one-shot of the data, and no loop of the list is paired to either. The one
//       cue of the list whose name says the card "rests in its frame" (game-plan/sound/cues.tsv l.1252) is a
//       one-shot, and it is a cue of the app's moments.
//   (C) THROUGH THE SESSION (src/sound/session.ts, no ride): for every evolved arm of the data
//       (tests/sound/arms.ts), a run begun with its base as the starter, then the rules' `evolved` as
//       tests/sound/arms.ts lays it, then each moment of the app's, in the pairing's order. At the evolution the
//       moment is heard; the loops that sound gain none but a carried loop of the evolved weapon's own, no loop
//       is asked for but such a one, and none is lost but a carried loop of the base. At each moment of the app's
//       a cue is heard, none of them a loop, and the loops that sound stand as they stood. So with the card at
//       rest no loop sounds that did not sound before the evolution, save the weapon's own.
//   (D) THE FUSION, a pick: the same at the rules' `fused`, for every fusion of the data from each of its
//       parents as the starter.
//
// PICKS, each the reading that is easiest to undo:
//   PICK (game-plan/SOUND.md l.2531, "a loop under a resting card"): the sounds of the evolution are read as the
//       cues of two triggers, the rules' `evolved` and the app's `app.evolveShow`. The press that leaves the card
//       (the button sound of the row) is the app's and is not ridden here.
//   PICK (l.2531, l.2535, "a loop"): a carried loop of the evolved weapon's own is not the card's: the weapon is
//       in the knight's hand and sounds in play (tests/sound/ends.test.ts: "a carried weapon's loop runs on
//       through its evolution"). Any other loop begun at the evolution is a fault here.
//   PICK (game-plan/GAME-PLAN-systems.md l.311, "Fusion: the same, with two weapons"): the fused card is read as
//       resting in the same frame, so the fusion is held to the same rule, in a test of its own that also holds
//       that the plan's line still says so. To undo: that one test.
//
// WHAT IT DOES NOT HOLD: that the app sends nothing more while the card rests (src/app/sound-signals.ts and its
// own tests, not mine); the picture (the spark, the bead of light: nothing drawn is read); an evolution on the
// real loop (no ride here: the event is made by the test's hand); the engine; how any cue sounds (no file
// exists; ElevenLabs is 0).
//
// Every number is read from the plan, the map or the data. No file of src is turned by this test.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { fusions, soundCues } from '../../src/data/index';
import type { SimEvent } from '../../src/sim/index';
import { LOOP_CUES, SoundSession, isLoop, pairing } from '../../src/sound/index';
import { ARMS, start } from './arms';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { nothingRiddenAtTheRead } from './read';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

// The map's row O1556 (tests/sound/read.ts): this file imports a maker of rides (tests/sound/arms.ts) and rides none.
nothingRiddenAtTheRead();

const ROOT = join(import.meta.dirname, '..', '..');
const linesOf = (file: string): string[] => readFileSync(join(ROOT, file), 'utf8').split('\n');
const PLAN = linesOf('game-plan/SOUND.md');
const MAP_FILE = 'game-plan/sound/coverage.tsv';
const MAP = linesOf(MAP_FILE);
const SYSTEMS = linesOf('game-plan/GAME-PLAN-systems.md');
const SCREENS = linesOf('game-plan/SCREENS-run.md');

/** The heading the table stands under. */
const HEADING = /^### [\d.]+ What has no sound, on purpose$/;
/** What the table and the map call the two things. */
const RESTS = 'The evolved card rests in its moving frame';
const SPARK = 'Evolved card at rest: a spark travels round its frame';
/** The reason both rows give, and the first row's second. */
const REASON = 'a loop under a resting card tires quickly';
const UNDER_THE_BUTTON = 'would sit under the button sound';
/** Where the first row says the plan has it: the line it names; and that line's words for the card at rest. */
const SYSTEMS_REF = /^GAME-PLAN-systems\.md section \d+ Evolution and fusion \(line (\d+)\)$/;
const SYSTEMS_WORDS = 'rests in a moving frame';
/** The line after it, of the fusion (the third pick). */
const FUSION_WORDS = '- Fusion: the same';
/** Where the second row says the plan has it: the screen and its picture. */
const SCREENS_REF = /^SCREENS-run\.md, Screen (\d+) \((UI[\d-]+)\)$/;
/** How the map writes that a thing is left out: the first words of its note. */
const LEFT_OUT = 'left out: ';
/** The map's two kinds of row. */
const EVENT = 'event';
const MEMBER = 'member';
/** The first line of a file, as an editor counts; one of a thing; nothing of a thing. Units of the count, not numbers of the game. */
const FIRST_LINE = 1;
const ONE = 1;
const NOTHING = 0;
/** The tick the made events carry: the run's first. The session reads no tick. */
const FIRST_TICK = 0;
/** The triggers of the evolution, of the fusion, and of a weapon in the knight's hand (src/sound/triggers.ts). */
const EVOLVED = 'evolved';
const SHOW = 'app.evolveShow';
const FUSED = 'fused';
const CARRIED = 'weaponCarried';
/** The words of the cue list's name for the cue of the card that comes to rest. */
const RESTS_IN_ITS_FRAME = 'rests in its frame';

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
const rowsOf = (what: string): typeof TABLE => TABLE.filter((row) => row.what === what);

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

/** The cues the pairing sets on a trigger, in the data's order. */
const cuesOn = (trigger: string): string[] => Object.keys(pairing).filter((cue) => pairing[cue]!.some((line) => line.trigger === trigger));
/** The loops the pairing gives a weapon in the knight's hand, by the word the pairing names it by. */
const carriedLoops = (word: string): string[] => LOOP_CUES.filter((cue) => (pairing[cue] ?? []).some((line) => line.trigger === CARRIED && line.key === word));
/** The moments of the app's, by the keys of the pairing's lines, each once, in the data's order. */
const MOMENTS = [...new Set(Object.values(pairing).flatMap((lines) => lines.filter((line) => line.trigger === SHOW).map((line) => line.key)))];
const without = (all: readonly string[], these: readonly string[]): string[] => all.filter((cue) => !these.includes(cue));
/** A run begun with a weapon as its starter, and the loops that sound then. */
const begun = (starter: string): { session: SoundSession; before: string[] } => {
  const session = new SoundSession();
  session.runBegins({ ...start, loadout: { ...start.loadout, starter } });
  return { session, before: session.loops() };
};

describe('the evolved card at rest has no sound of its own: no loop under it (game-plan/SOUND.md l.2531, l.2535)', () => {
  it('(A) the plan: the two rows stand in the table of 11.1, each with its reason', () => {
    expect(HEAD_AT, 'the heading "What has no sound, on purpose" of game-plan/SOUND.md').toBeGreaterThanOrEqual(NOTHING);
    for (const what of [RESTS, SPARK]) {
      const rows = rowsOf(what);
      expect(rows.length, `the rows of the table of 11.1 that name "${what}"`).toBe(ONE);
      expect(rows[NOTHING]!.why, `the reason of the row at l.${rows[NOTHING]!.at}`).toContain(REASON);
    }
    expect(rowsOf(RESTS)[NOTHING]!.why).toContain(UNDER_THE_BUTTON);
  });

  it('(A) the places the two rows name are the plan\'s: the line of the card at rest, the screen of the moving frame', () => {
    const line = SYSTEMS_REF.exec(rowsOf(RESTS)[NOTHING]?.where ?? '');
    expect(line, `where the row "${RESTS}" says the plan has it`).not.toBeNull();
    expect(SYSTEMS[Number(line![ONE]) - FIRST_LINE] ?? '', `game-plan/GAME-PLAN-systems.md l.${line![ONE]}`).toContain(SYSTEMS_WORDS);
    const screen = SCREENS_REF.exec(rowsOf(SPARK)[NOTHING]?.where ?? '');
    expect(screen, `where the row "${SPARK}" says the plan has it`).not.toBeNull();
    const [, number, picture] = screen!;
    const heads = SCREENS.filter((text) => text.startsWith(`## Screen ${number}:`));
    expect(heads.length, `the headings of Screen ${number} in game-plan/SCREENS-run.md`).toBe(ONE);
    expect(heads[NOTHING]!).toContain(picture!);
  });

  it('(A) the map: each row is one event of the map, left out by the row\'s own words, with no cue; so is each member under it', () => {
    let members = NOTHING;
    for (const what of [RESTS, SPARK]) {
      const row = rowsOf(what)[NOTHING]!;
      const events = MAP_ROWS.filter((of) => of.kind === EVENT && of.thing === what);
      expect(events.length, `the events of ${MAP_FILE} named "${what}"`).toBe(ONE);
      const event = events[NOTHING]!;
      expect(event.where, `${MAP_FILE} l.${event.at}, where the plan has it`).toBe(row.where);
      expect(event.note, `${MAP_FILE} l.${event.at}, its note`).toBe(LEFT_OUT + row.why);
      expect(event.cues, `${MAP_FILE} l.${event.at}, its cues`).toBe('');
      const under = MAP_ROWS.filter((of) => of.kind === MEMBER && of.reader === event.reader);
      for (const member of under) {
        expect(member.note, `${MAP_FILE} l.${member.at}, the note of the member "${member.thing}"`).toBe(event.note);
        expect(member.cues, `${MAP_FILE} l.${member.at}, the cues of the member "${member.thing}"`).toBe('');
      }
      members += under.length;
      console.log(`evolved-rest: "${what}": the plan l.${row.at}; the map l.${event.at}, ${under.length} members under it (${under.map((of) => `l.${of.at}`).join(', ')})`);
    }
    expect(members, 'the members that stand under the two events').toBeGreaterThan(NOTHING);
  });

  it('(B) every cue the pairing sets on the evolution is a one-shot, and no loop of the list is paired to it', () => {
    expect(LOOP_CUES.length, 'the loops of the sound list').toBeGreaterThan(NOTHING);
    for (const trigger of [EVOLVED, SHOW]) {
      const cues = cuesOn(trigger);
      expect(cues.length, `the cues the pairing sets on ${trigger}`).toBeGreaterThan(NOTHING);
      expect(cues.filter(isLoop), `the loops the pairing sets on ${trigger}`).toEqual([]);
      console.log(`evolved-rest: ${trigger}: ${cues.join(', ')}, each a one-shot`);
    }
    const facts = soundCues as Readonly<Record<string, Record<string, unknown>>>;
    const resting = Object.keys(facts).filter((cue) => String(facts[cue]!['name']).includes(RESTS_IN_ITS_FRAME));
    expect(resting.length, `the cues of the list whose name says the card "${RESTS_IN_ITS_FRAME}"`).toBe(ONE);
    expect(resting.filter(isLoop), 'the cue of the card that comes to rest, as a loop').toEqual([]);
    expect(cuesOn(SHOW)).toContain(resting[NOTHING]!);
  });

  it('(C) through the session: an evolution leaves no loop sounding but the weapon\'s own, and the app\'s moments start none', () => {
    const arms = ARMS.filter((arm) => arm.form === 'evolved');
    expect(arms.length, 'the evolved arms of the data').toBeGreaterThan(NOTHING);
    expect(MOMENTS.length, `the moments of ${SHOW} the pairing names`).toBeGreaterThan(NOTHING);
    const faults: string[] = [];
    let withOwn = NOTHING;
    for (const arm of arms) {
      const { session, before } = begun(arm.item);
      const own = carriedLoops(arm.word);
      if (own.length > NOTHING) withOwn += ONE;
      const evolved: SimEvent = { type: 'evolved', item: arm.item, into: arm.word, tick: FIRST_TICK };
      const moves = session.event(evolved);
      const after = session.loops();
      if (!moves.fire.some((cue) => cuesOn(EVOLVED).includes(cue))) faults.push(`${arm.word}: the evolution fired no cue of ${EVOLVED} (${moves.fire.join(', ')})`);
      for (const cue of without(moves.fire.filter(isLoop), own)) faults.push(`${arm.word}: the evolution asked for the loop ${cue}, no carried loop of its own`);
      for (const cue of without(without(after, before), own)) faults.push(`${arm.word}: the loop ${cue} sounds after the evolution and did not before`);
      for (const cue of without(without(before, after), carriedLoops(arm.item))) faults.push(`${arm.word}: the loop ${cue} ended at the evolution, no carried loop of ${arm.item}`);
      for (const key of MOMENTS) {
        const shown = session.signal({ trigger: SHOW, key });
        if (shown.fire.length === NOTHING) faults.push(`${arm.word}: the moment ${key} fired no cue`);
        for (const cue of shown.fire.filter(isLoop)) faults.push(`${arm.word}: the moment ${key} asked for the loop ${cue}`);
        if (session.loops().join() !== after.join()) faults.push(`${arm.word}: the loops moved at the moment ${key}: ${after.join(', ')} became ${session.loops().join(', ')}`);
      }
    }
    console.log(`evolved-rest: ${arms.length} evolved arms through the session, ${withOwn} with a carried loop of their own; the moments ${MOMENTS.join(', ')}; ${faults.length} faults`);
    expect(withOwn, 'the evolved arms that carry a loop of their own').toBeGreaterThan(NOTHING);
    expect(faults, `loops under the evolved card:\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('(D) the fusion, a pick: the plan calls it the same, its cues are one-shots, and it leaves no loop sounding but the weapon\'s own', () => {
    const line = SYSTEMS_REF.exec(rowsOf(RESTS)[NOTHING]?.where ?? '');
    expect(line).not.toBeNull();
    expect(SYSTEMS[Number(line![ONE])] ?? '', `the line after game-plan/GAME-PLAN-systems.md l.${line![ONE]}`).toContain(FUSION_WORDS);
    expect(cuesOn(FUSED).length, `the cues the pairing sets on ${FUSED}`).toBeGreaterThan(NOTHING);
    expect(cuesOn(FUSED).filter(isLoop), `the loops the pairing sets on ${FUSED}`).toEqual([]);
    const arms = ARMS.filter((arm) => arm.form === 'fusion');
    expect(arms.length, 'the fusions of the data').toBeGreaterThan(NOTHING);
    const faults: string[] = [];
    let rides = NOTHING;
    for (const arm of arms) {
      const parents = [...(fusions[arm.item]?.parents ?? [])];
      if (parents.length === NOTHING) faults.push(`${arm.word}: the data names no parent`);
      const own = carriedLoops(arm.word);
      const theirs = parents.flatMap(carriedLoops);
      for (const starter of parents) {
        rides += ONE;
        const { session, before } = begun(starter);
        const fused: SimEvent = { type: 'fused', parents, into: arm.word, tick: FIRST_TICK };
        const moves = session.event(fused);
        const after = session.loops();
        if (!moves.fire.some((cue) => cuesOn(FUSED).includes(cue))) faults.push(`${arm.word} from ${starter}: the fusion fired no cue of ${FUSED} (${moves.fire.join(', ')})`);
        for (const cue of without(moves.fire.filter(isLoop), own)) faults.push(`${arm.word} from ${starter}: the fusion asked for the loop ${cue}, no carried loop of its own`);
        for (const cue of without(without(after, before), own)) faults.push(`${arm.word} from ${starter}: the loop ${cue} sounds after the fusion and did not before`);
        for (const cue of without(without(before, after), theirs)) faults.push(`${arm.word} from ${starter}: the loop ${cue} ended at the fusion, no carried loop of a parent`);
      }
    }
    console.log(`evolved-rest: ${arms.length} fusions through the session, ${rides} runs (each parent the starter); ${faults.length} faults`);
    expect(faults, `loops under the fused card:\n${faults.join('\n')}\n`).toEqual([]);
  });
});
