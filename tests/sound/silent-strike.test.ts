// "No strike sound for two regular enemies: the Night Owlkin (entry 20) and the Gloam Hound (entry 74). STATED
// (`ENEMIES-rosters.md`, lines 213 and 727): their strike is `silent`. Their wind-up sounds still play."
// (game-plan/SOUND.md l.2526, 11.1, "What has no sound, on purpose").
//
// WHAT STOOD BEFORE THIS FILE, read before it was written: the pairing holds no line of a strike for the two
// bodies, and tests/sound/pairing.test.ts holds the pairing to what the maker makes of the plan's map. No test
// said that the two strikes fire NOTHING: were the map's row of the strike to gain either as a member, or a line
// keyed for any body to take the strike of their attack, the pairing would follow and no test of the sound would
// say so.
//
// WHAT IT HOLDS
//   (A) THE PLAN: the sentence stands; each of the two is the roster's entry of that number and name, in the plan's
//       file and in the data; the line of the roster the sentence names is that entry's attack, and holds the
//       sentence's word; one body of the catalogue bears the name.
//   (B) BY THE PAIRING'S LINES: the body has a line of a wind-up (the tell of an attack the roster's line names),
//       and no line of the pairing holds a strike of the body.
//   (C) BY THE SOUND'S OWN SIGNALS, an event of the rules heard by a session: the tell of its attack fires the
//       cues of its wind-up; the strike of the same attack fires nothing, at an elite form's rate neither.
//   (D) THE SILENCE IS THE TWO'S ALONE: every other body of the same wind-up's row fires a cue at its strike, so
//       the reading of (C) can hear a strike.
//   (E) THE JUDGE CAN SAY NO: fed the strike of another body of the row as if it were the silent one's, and fed a
//       made moment that fires a cue, it names the fault; of a moment that fires nothing it says nothing.
//
// THE PICKS, each listed in the report (work/reports/land-7.md); no line of src is turned by this file:
//   "STRIKE" is the beat `strike` of the contract (src/sim/contract/events.ts, "on the tick the hazard goes live or
//       the shot leaves, hit or miss"). What the other beats after the tell fire (recovery, end) the sentence does
//       not say and this file does not ask.
//   THE STRIKE ASKED is that of the attack whose wind-up the body has (the roster's own line names it). The pop
//       of the land's false copy (A062, game-plan/SOUND.md l.1617, keyed for any body at the land rule's own
//       beat) is the land rule's sound, not the body's strike, and is not asked.
//   THE GIANT of the same name is another body of the catalogue, with rows of its own, and is not asked here.
//
// WHAT IT DOES NOT HOLD: that the rules send the strike at the plan's moment (the rules' own tests); how anything
// sounds (no file exists; ElevenLabs is 0).
//
// No number of the game is typed here: the entries and the lines are read from the plan's own sentence.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { catalogue, rosters } from '../../src/data/index';
import { firstRideStart } from '../../src/sim/index';
import type { AttackBeat } from '../../src/sim/index';
import { ANY, KEY_JOIN, SoundSession, pairing } from '../../src/sound/index';
import type { Moves } from '../../src/sound/index';
import { madeFor } from './events';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
const ROSTERS = readFileSync(join(ROOT, 'game-plan/ENEMIES-rosters.md'), 'utf8').split('\n');
/** The plan's own sentence (game-plan/SOUND.md l.2526), with the two names, their entries, their lines and the word. */
const NO_STRIKE = /No strike sound for two regular enemies: the ([A-Z][A-Za-z' -]*?) \(entry (\d+)\) and the ([A-Z][A-Za-z' -]*?) \(entry (\d+)\)\. STATED \(`ENEMIES-rosters\.md`, lines (\d+) and (\d+)\): their strike is `([a-z]+)`\. Their wind-up sounds still play\./;
/** The first line of a file, as an editor counts, and one of a thing. Units of the count, not numbers of the game. */
const FIRST_LINE = 1;
const ONE = 1;
/** The roster's line of a body's attack, in the plan's file and in the data, and the catalogue's column of a name. */
const ATTACK_LINE = 'Attack on this body';
const SHOWN_NAME = 'Shown name';
/** The trigger of an attack's beat, and the two beats the sentence speaks of. */
const ATTACK_BEAT = 'attackBeat';
const TELL: AttackBeat = 'tell';
const STRIKE: AttackBeat = 'strike';

/** One of the two the sentence names. */
interface Silent { name: string; entry: number; line: number }
const said = NO_STRIKE.exec(PLAN);
const [, nameA = '', entryA = '', nameB = '', entryB = '', lineA = '', lineB = '', WORD = ''] = said ?? [];
const SILENT: Silent[] = said === null ? [] : [{ name: nameA, entry: Number(entryA), line: Number(lineA) }, { name: nameB, entry: Number(entryB), line: Number(lineB) }];

/** The bodies of the catalogue that bear a name. */
function bodiesNamed(name: string): string[] {
  return Object.values(catalogue).flatMap((group) => group.order.filter((id) => group.items[id]![SHOWN_NAME]?.raw === name));
}

/** A line of the pairing of an attack's beat: its cue, and the body, the attack and the beat of its key. */
interface BeatLine { cue: string; body: string; attack: string; beat: string }
const BEAT_LINES: BeatLine[] = Object.entries(pairing).flatMap(([cue, lines]) => lines.filter((line) => line.trigger === ATTACK_BEAT).map((line) => {
  const [body = '', attack = '', beat = ''] = line.key.split(KEY_JOIN);
  return { cue, body, attack, beat };
}));

/** The wind-ups of a body: its lines of a tell. */
const windUps = (body: string): BeatLine[] => BEAT_LINES.filter((line) => line.body === body && line.beat === TELL);

/** The other bodies of a body's wind-ups' rows: the tells of the same cue and attack, a line keyed for any body left out. */
const othersOf = (body: string, mine: readonly BeatLine[]): BeatLine[] =>
  BEAT_LINES.filter((row) => row.beat === TELL && row.body !== body && row.body !== ANY && mine.some((wind) => wind.cue === row.cue && wind.attack === row.attack));

/** What a session of its own says at a beat of a body's attack, the run begun first. */
function at(body: string, attack: string, beat: AttackBeat): Moves {
  const made = madeFor(ATTACK_BEAT, [body, attack, beat].join(KEY_JOIN), firstRideStart());
  if (made === null) throw new Error(`No event of today carries ${ATTACK_BEAT}`);
  const session = new SoundSession();
  session.runBegins(made.start);
  let moves: Moves | null = null;
  for (const event of made.events) moves = session.event(event);
  if (moves === null) throw new Error(`No event was made for ${body}, ${attack}, ${beat}`);
  return moves;
}

/** THE JUDGE OF (C): what the moves at a body's strike say against the plan's sentence. */
function faultsAt(name: string, moves: Pick<Moves, 'fire' | 'low'>): string[] {
  return [...moves.fire.map((cue) => `the strike of the ${name} fires ${cue}`), ...moves.low.map((cue) => `the strike of the ${name} fires ${cue} at an elite form's rate`)];
}

describe('no strike sound for the two regular enemies the plan names; their wind-ups still play (game-plan/SOUND.md 11.1)', () => {
  it('(A) the plan: the sentence stands, and each of the two is the roster\'s entry, in the plan\'s file and in the data', () => {
    expect(said, 'the plan\'s sentence').not.toBeNull();
    expect(SILENT.map((one) => one.name)).toEqual([...new Set(SILENT.map((one) => one.name))]);
    for (const one of SILENT) {
      const line = ROSTERS[one.line - FIRST_LINE] ?? '';
      expect(line.startsWith(`- ${ATTACK_LINE}:`), `${one.name}: line ${one.line} of the roster is the attack's`).toBe(true);
      expect(line, `${one.name}: line ${one.line}`).toContain(` ${WORD} `);
      const heads = ROSTERS.slice(0, one.line).filter((text) => text.startsWith('#### '));
      expect(heads[heads.length - ONE], `${one.name}: the entry over line ${one.line}`).toBe(`#### ${one.entry}. ${one.name}`);
      const rows = rosters.flatMap((land) => land.bodies).filter((body) => body.number === one.entry);
      expect(rows.map((row) => row.name), `entry ${one.entry} of the data`).toEqual([one.name]);
      expect(rows[0]!.lines[ATTACK_LINE]!.raw, `${one.name}: the data's line of the attack`).toContain(` ${WORD} `);
      expect(bodiesNamed(one.name), `${one.name}: one body of the catalogue`).toHaveLength(ONE);
    }
  });

  for (const one of SILENT) {
    const [body = ''] = bodiesNamed(one.name);
    const mine = windUps(body);

    it(`(B) by the pairing's lines: the ${one.name} has a wind-up of an attack its roster line names, and no line of a strike`, () => {
      expect(mine, `${body}: a wind-up`).not.toEqual([]);
      const line = ROSTERS[one.line - FIRST_LINE] ?? '';
      for (const wind of mine) expect(line, `${body}: the roster's line names ${wind.attack}`).toContain(wind.attack);
      expect(BEAT_LINES.filter((row) => row.body === body && row.beat === STRIKE).map((row) => `${row.cue}: ${row.attack}`)).toEqual([]);
    });

    it(`(C) by the sound's own signals: the tell of the ${one.name} fires its wind-up, its strike fires nothing`, () => {
      for (const attack of new Set(mine.map((wind) => wind.attack))) {
        const cues = mine.filter((wind) => wind.attack === attack).map((wind) => wind.cue);
        expect(at(body, attack, TELL).fire, `${body}, ${attack}, the tell`).toEqual(expect.arrayContaining(cues));
        expect(faultsAt(one.name, at(body, attack, STRIKE)), `${body}, ${attack}, the strike`).toEqual([]);
      }
    });

    it(`(D) the silence is the ${one.name}'s alone: every other body of its wind-up's row fires a cue at its strike`, () => {
      const others = othersOf(body, mine);
      expect(others, `${body}: the wind-up's row has other bodies`).not.toEqual([]);
      for (const other of others) expect(at(other.body, other.attack, STRIKE).fire, `${other.body}, ${other.attack}, the strike`).not.toEqual([]);
    });

    it(`(E) the judge can say no: the strike of another body of the row, read as the ${one.name}'s, is a fault`, () => {
      const other = othersOf(body, mine)[0]!;
      expect(faultsAt(one.name, at(other.body, other.attack, STRIKE))).not.toEqual([]);
      const [wind] = mine;
      expect(faultsAt(one.name, { fire: [wind!.cue], low: [] })).toEqual([`the strike of the ${one.name} fires ${wind!.cue}`]);
      expect(faultsAt(one.name, { fire: [], low: [wind!.cue] })).toHaveLength(ONE);
      expect(faultsAt(one.name, { fire: [], low: [] })).toEqual([]);
    });
  }

  it('the two are found: a test of each stands above', () => {
    expect(SILENT.map((one) => bodiesNamed(one.name).length)).toEqual(SILENT.map(() => ONE));
    expect(SILENT).not.toEqual([]);
  });
});
