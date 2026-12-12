// The tell rule of the sound, against the plan's own rows: no tell sound is longer than its tell
// (game-plan/SOUND.md l.168, section 5.4, a ruling of Project Planner of Dec 2, 12:40 PM: "the tell rule: a
// tell sound starts on the first frame of its tell, or on the pose its row names. It need not fill the tell,
// and it is never longer than its tell; the picture carries the rest, and the strike sound lands on the
// strike.").
//
// WHY THIS FILE: the list gives every sound its seconds (game-plan/sound/cues.tsv, `length_s`; the data's
// src/data/sound.json), and the cards of the enemies give every tell its seconds (the data's views of the
// attack cards, `tell_s`). MEASURED before this file stood (Dec 11, 2026): no file of tests/ says the rule's
// words ("never longer than its tell", "the tell rule": a search, no hit), and the list of main breaks it in
// 14 rows of the elites and, at the rate of the elite forms, in 5 rows of the regulars, with the files that
// read the list's words or its lengths green (named in the record, work/reports/land-7.md, LAND-7 64).
//
// WHAT IS HELD, plan against plan, no ride:
//   (A) THE PLAN SAYS THE RULE: its words stand in the sound's file.
//   (B) NONE GOES UNREAD: every line of the pairing on the tell of an attack whose cue is a row of the regular
//       enemies (E), of the elites (L) or of a place (A) has its tell in a card of the views, or its attack
//       is named in UNOWNED below; the same for the lines of the elite forms; a name of UNOWNED that no line
//       needs any more fails here.
//   (C) THE REGULARS' AND THE LAND RULES' TELL SOUNDS ARE NO LONGER THAN THEIR TELLS (rows E and A).
//   (D) THE ELITES' OWN TELL SOUNDS ARE NO LONGER THAN THEIR TELLS (rows L).
//   (E) NOR IS A REGULAR'S TELL SOUND AT THE RATE OF THE ELITE FORM (game-plan/SOUND.md l.157: "the elite form
//       of a regular enemy's move plays the regular's sound one fixed step lower, set once here: a playback
//       rate of ..."), on the tell of the elite card's attack.
//
// PICKS of this file, each the reading easiest to undo (one getter):
//   PICK 1 (SOUND.md l.168 "a tell sound"): a tell sound is a cue with a line on the beat `tell` of an attack
//       (the data's sound triggers; the rows of the regulars call it "wind-up", and hang on that beat).
//   PICK 2 (SOUND.md l.168 "its tell"): the tell of such a line is the `tell_s` of the attack's card. A card
//       that names later tells of the same attack (`tell2_s`, `returnTell_s`, `secondTell_s` and the like) is
//       read by its first alone: whether the rules say the beat again at a later tell is not read here.
//   PICK 3 (SOUND.md l.157 "a playback rate of"): a sound started at a rate lasts its seconds over the rate
//       (what a playback rate is; src/sound/engine.ts sets the voice's `playbackRate` to it). The plan does
//       not say that the lower sound is the longer one.
//
// NOT HELD, each said: the rows of the bosses, the giants and the lords (B and D: their tells are the kits'
// and the lords' cards, each land's own); the attacks of UNOWNED (their cards name no `tell_s` in the views);
// the list's own leave of a take ("length ... +/-0.05" of the column `check`); that the rules ride the cards'
// tells (the owners' files); that a tell sound starts on the first frame of its tell (the sound's own files).
// MEASURED live on a copy of the tree, each change alone: a card's later tell made shorter than its sound
// (PICK 2), and a boss's tell sound made longer than its tell; the eleven other changes fail here.
//
// No number of the game is typed: the seconds are the list's and the cards', the rate is the data's.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { soundCues, views } from '../../src/data/index';
import { ELITE_RATE, KEY_JOIN, eliteLines, pairing } from '../../src/sound/index';
import type { TriggerName } from '../../src/sound/index';
import type { Lines } from '../../src/sound/match';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS, hookTimeout: SOUND_TEST_LIMIT_MS });

const ROOT = join(__dirname, '..', '..');
const SOUND_FILE = 'game-plan/SOUND.md';
/** The rule's own words (game-plan/SOUND.md l.168). */
const RULE = 'It need not fill the tell, and it is never longer than its tell';

/** The trigger of an attack's beats, the beat a tell sound hangs on, and the cards' name of a tell's seconds. */
const BEAT: TriggerName = 'attackBeat';
const TELL = 'tell';
const TELL_S = 'tell_s';
/** The list's letters of its sections 6.4, 6.5 and 6.11: regular enemies, elites, a place. */
const REGULARS = 'E';
const ELITES = 'L';
const PLACE = 'A';
const READ: readonly string[] = [REGULARS, ELITES, PLACE];

/**
 * The attacks a tell line of those rows names whose tell this file cannot read: the views hold no card of the
 * attack, or its card names no `tell_s`. Names of the plan, no number.
 */
const UNOWNED: readonly string[] = [
  'Shield Shove', 'Acid Glob and Puddle', 'Crow Sweep', 'Geometric Formation',
  'Lingering Bile', 'Sand Ridges', 'Shatter Shards', 'Cinder Fall',
];
/** The same for the lines of the elite forms. */
const UNOWNED_LOW: readonly string[] = ['Braced Shove'];

interface Card {
  heading: string;
  numbers: Readonly<Record<string, number | undefined>>;
}

/** Every attack card of the views, by its attack's name: the words of its heading before the first comma. */
const CARDS: ReadonlyMap<string, Card> = (() => {
  const out = new Map<string, Card>();
  const all = [views.behaviourAttacks, views.enemyAttacks, views.eliteAttacks, views.landRuleAttacks, views.inheritedAttacks];
  for (const view of all) {
    for (const [heading, card] of Object.entries(view.cards as unknown as Record<string, { numbers: Record<string, number | undefined> }>)) {
      const attack = heading.split(',')[0]!.trim();
      if (out.has(attack)) throw new Error(`two cards of the views are of the attack ${attack}`);
      out.set(attack, { heading, numbers: card.numbers });
    }
  }
  return out;
})();

const cueOf = (cue: string): Record<string, string | number | null> => (soundCues as Record<string, Record<string, string | number | null>>)[cue]!;

/** One tell sound on one attack: the cue, its group and seconds, the attack, its card and its tell's seconds. */
interface Row {
  cue: string;
  group: string;
  lengthS: number;
  attack: string;
  card: string | undefined;
  tellS: number | undefined;
}

/** PICK 1 and PICK 2 of the head: the tell sounds of some lines, each cue once an attack. */
function tellSounds(lines: Lines): Row[] {
  const out = new Map<string, Row>();
  for (const [cue, pairs] of Object.entries(lines)) {
    for (const pair of pairs) {
      if (pair.trigger !== BEAT) continue;
      const parts = pair.key.split(KEY_JOIN);
      const attack = parts[1]!;
      if (parts[parts.length - 1] !== TELL) continue;
      const card = CARDS.get(attack);
      const row = cueOf(cue);
      out.set(`${cue}${KEY_JOIN}${attack}`, { cue, group: String(row['group']), lengthS: Number(row['length_s']), attack, card: card?.heading, tellS: card?.numbers[TELL_S] });
    }
  }
  return [...out.values()];
}

const OWN = tellSounds(pairing).filter((row) => READ.includes(row.group));
const LOW = tellSounds(eliteLines);

const said = (row: Row, lasts: number): string => `${row.cue} (${String(cueOf(row.cue)['name'])}): ${lasts} s on the tell of ${row.attack}, ${row.tellS} s (${row.card})`;
/** The rows longer than their tells, each said; `lasts` is what a row's sound lasts as it is started. */
const longer = (rows: readonly Row[], lasts: (row: Row) => number): string[] =>
  rows.filter((row) => row.tellS !== undefined && lasts(row) > row.tellS).map((row) => said(row, lasts(row)));
const asListed = (row: Row): number => row.lengthS;
/** PICK 3 of the head: at a rate a sound lasts its seconds over the rate. */
const atTheRate = (row: Row): number => row.lengthS / ELITE_RATE;

describe('the tell rule: no tell sound is longer than its tell (game-plan/SOUND.md l.168)', () => {
  it('(A) the plan says the rule', () => {
    expect(readFileSync(join(ROOT, SOUND_FILE), 'utf8')).toContain(RULE);
  });

  it('(B) none goes unread: every tell sound of the regulars, the elites and the places has its tell in a card, or its attack is named', () => {
    for (const [rows, unowned] of [[OWN, UNOWNED], [LOW, UNOWNED_LOW]] as const) {
      const lacking = [...new Set(rows.filter((row) => row.tellS === undefined).map((row) => row.attack))];
      expect([...lacking].sort()).toEqual([...unowned].sort());
      expect(rows.filter((row) => row.tellS !== undefined).length).toBeGreaterThan(lacking.length);
      for (const row of rows) expect(Number.isFinite(row.lengthS) && row.lengthS > 0, row.cue).toBe(true);
    }
    for (const group of READ) expect(OWN.some((row) => row.group === group && row.tellS !== undefined), group).toBe(true);
    expect(ELITE_RATE).toBe(views.eliteMoveSounds.rate);
  });

  it('(C) no tell sound of a regular enemy or of a land rule is longer than its tell', () => {
    expect(longer(OWN.filter((row) => row.group !== ELITES), asListed)).toEqual([]);
  });

  it('(D) no tell sound of an elite is longer than its tell', () => {
    expect(longer(OWN.filter((row) => row.group === ELITES), asListed)).toEqual([]);
  });

  it('(E) no tell sound of a regular is longer, at the rate of the elite form, than the tell of the elite card', () => {
    expect(longer(LOW, atTheRate)).toEqual([]);
  });
});
