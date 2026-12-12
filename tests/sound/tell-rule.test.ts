// The tell rule of the sound, against the plan's own rows: no tell sound is longer than its tell
// (game-plan/SOUND.md l.168, section 5.4, a ruling of Project Planner of Dec 2, 12:40 PM: "the tell rule: a
// tell sound starts on the first frame of its tell, or on the pose its row names. It need not fill the tell,
// and it is never longer than its tell; the picture carries the rest, and the strike sound lands on the
// strike.").
//
// WHY THIS FILE: the list gives every sound its seconds (game-plan/sound/cues.tsv, `length_s`; the data's
// src/data/sound.json), and the cards of the enemies give every tell its seconds (the data's views of the
// attack cards and its attack cards themselves, `tell_s`; for a boss or a giant the kit of its land).
// MEASURED before this file stood (Dec 11, 2026): no file of tests/ says the rule's words ("never longer than
// its tell", "the tell rule": a search, no hit), and the list of main breaks it in 14 rows of the elites, at
// the rate of the elite forms in 5 rows of the regulars, and in 18 rows of the bosses and the giants beside
// the four the rule names, with the files that read the list's words or its lengths green (named in the
// record, work/reports/land-7.md, LAND-7 64 and 65).
//
// WHAT IS HELD, plan against plan, no ride:
//   (A) THE PLAN SAYS THE RULE: its words stand in the sound's file.
//   (B) NONE GOES UNREAD: every line of the pairing on the tell of an attack whose cue is a row of the regular
//       enemies (E), of the elites (L), of the lords (D) or of a place (A) has its tell in a card of the data
//       (the views' card of the attack, or the data's attack card where the view names no `tell_s`; where
//       both name it they agree), or its attack is named in UNOWNED below, or its cue is a loop named in
//       LOOPS; the same for the lines of the elite forms; a name of either list that no line needs any more
//       fails here.
//   (C) THE REGULARS' AND THE LAND RULES' TELL SOUNDS ARE NO LONGER THAN THEIR TELLS (rows E and A).
//   (D) THE ELITES' OWN TELL SOUNDS ARE NO LONGER THAN THEIR TELLS (rows L).
//   (E) NOR IS A REGULAR'S TELL SOUND AT THE RATE OF THE ELITE FORM (game-plan/SOUND.md l.157: "the elite form
//       of a regular enemy's move plays the regular's sound one fixed step lower, set once here: a playback
//       rate of ..."), on the tell of the elite card's attack.
//   (F) THE LORDS' TELL SOUNDS ARE NO LONGER THAN THEIR TELLS (rows D).
//   (G) NOR THE BOSSES' AND THE GIANTS' (rows B), SAVE THE ROWS THE RULE NAMES (l.168: "Where a body makes one
//       unbroken sound from its tell into its strike, the row is one file as long as the two together ...
//       There are four such rows, and each says so in its own moment: ..."): every line of the pairing on the
//       tell of a boss's or a giant's attack has its tell in the kit of its land, or in the data's card of
//       the attack (a land's rule a giant lays), or the attack is the body's signature by the data (said, not
//       read: the data names a signature, not its tell); none is a loop.
//   (H) THE ROWS THE RULE NAMES ARE "never longer than the two together": each is a tell sound of a boss, and
//       no longer than the tell and the strike of its attack in the kit of its land.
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
//   PICK 4 (SOUND.md l.168 "a tell sound"; the list's column `loop`): a loop that begins on a tell is no tell
//       sound of the rule: its seconds are one turn of the loop, and what ends it is a line of the ends.
//   PICK 5 (SOUND.md l.168 "its tell", of a boss or a giant): the seconds the kit of the body's land gives the
//       attack of that name (the kits of src/sim/boss, built from the data's kit cards and settings: any
//       thing of a kit with a `name` and a `tellS`; "the two together" adds its `strikeS`). The body's land
//       is read from its id of the plan ("enemy_la7_..."). A card of a boss that tells an attack of its kit
//       for other seconds than the kit is not read here.
//
// NOT HELD, each said: the tell sounds of the bosses' signatures (the data names no tell of a signature);
// the attack of UNOWNED (its card names no `tell_s`); the loop of LOOPS (PICK 4); that a named row of (H)
// peaks where its check says;
// the list's own leave of a take ("length ... +/-0.05" of the column `check`); that the rules ride the cards'
// tells (the owners' files); that a tell sound starts on the first frame of its tell (the sound's own files).
// MEASURED live on a copy of the tree: a card's later tell made shorter than its sound (PICK 2).
//
// No number of the game is typed: the seconds are the list's and the cards', the rate is the data's.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { attackCards, soundCues, views } from '../../src/data/index';
import { bombardierKit } from '../../src/sim/boss/bombardier';
import { kitOf } from '../../src/sim/boss/kit';
import { marksmanKit } from '../../src/sim/boss/marksman';
import { runnerKit } from '../../src/sim/boss/runner';
import { skylordKit } from '../../src/sim/boss/skylord';
import { warlordKit } from '../../src/sim/boss/warlord';
import { ELITE_RATE, KEY_JOIN, eliteLines, isLoop, pairing } from '../../src/sound/index';
import type { TriggerName } from '../../src/sound/index';
import type { Lines } from '../../src/sound/match';
import { data } from '../sim/integration/bed';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS, hookTimeout: SOUND_TEST_LIMIT_MS });

const ROOT = join(__dirname, '..', '..');
const SOUND_FILE = 'game-plan/SOUND.md';
/** The rule's own words (game-plan/SOUND.md l.168). */
const RULE = 'It need not fill the tell, and it is never longer than its tell';
/** The rule's words of the rows that run from the tell into the strike, and of their ids. */
const TOGETHER = 'It starts on the first frame of the tell and is never longer than the two together.';
const NAMED = /There are \w+ such rows, and each says so in its own moment: ([A-Z]\d+(?:, [A-Z]\d+)*) \(/;

/** The trigger of an attack's beats, the beat a tell sound hangs on, and the cards' name of a tell's seconds. */
const BEAT: TriggerName = 'attackBeat';
const TELL = 'tell';
const TELL_S = 'tell_s';
/** The list's letters of its sections 6.4, 6.5, 6.7 and 6.11: regular enemies, elites, lords, a place. */
const REGULARS = 'E';
const ELITES = 'L';
const LORDS = 'D';
const PLACE = 'A';
const READ: readonly string[] = [REGULARS, ELITES, LORDS, PLACE];
/** The list's letter of its section of the bosses and the giants. */
const BOSSES = 'B';
/** PICK 5 of the head: a body's land in its id of the plan, and the kits' names of an attack's seconds. */
const LAND_OF = /^enemy_la(\d+)_/;
const KIT_NAME = 'name';
const KIT_TELL = 'tellS';
const KIT_STRIKE = 'strikeS';
const KITS = [kitOf, marksmanKit, bombardierKit, skylordKit, warlordKit, runnerKit];
/** The set of the data's attack cards that holds the kit cards of the bosses: each land's own, not read here. */
const KIT = 'kit';

/**
 * The attacks a tell line of those rows names whose tell this file cannot read: no card of the data names a
 * `tell_s` for it. Names of the plan, no number.
 */
const UNOWNED: readonly string[] = ['Crow Sweep'];
/** The same for the lines of the elite forms: none. */
const UNOWNED_LOW: readonly string[] = [];
/** PICK 4 of the head: the loops that begin on a tell, by their ids of the list. */
const LOOPS: readonly string[] = ['E096'];
const LOOPS_LOW: readonly string[] = [];

/** A card of an attack: its heading, and its tell's seconds as the view's card and the data's attack card name them. */
interface Card {
  heading: string;
  ofView: number | undefined;
  ofCard: number | undefined;
}

/**
 * Every attack card of the data outside the kits, by its attack's name: the words of its heading before the
 * first comma, a lord's card without its code ("G1. ").
 */
const CARDS: ReadonlyMap<string, Card> = (() => {
  const out = new Map<string, Card>();
  const at = (heading: string, code: string | undefined): Card => {
    const attack = (code === undefined ? heading : heading.slice(`${code}. `.length)).split(',')[0]!.trim();
    const held = out.get(attack);
    if (held !== undefined && held.heading !== heading) throw new Error(`two cards of the data are of the attack ${attack}`);
    const card = held ?? { heading, ofView: undefined, ofCard: undefined };
    out.set(attack, card);
    return card;
  };
  for (const card of attackCards.cards) if (card.set !== KIT) at(card.card, card.code).ofCard = card.tell_s;
  const all = [views.behaviourAttacks, views.enemyAttacks, views.eliteAttacks, views.landRuleAttacks, views.inheritedAttacks];
  for (const view of all) {
    for (const [heading, card] of Object.entries(view.cards as unknown as Record<string, { numbers: Record<string, number | undefined> }>)) {
      at(heading, undefined).ofView = card.numbers[TELL_S];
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
      out.set(`${cue}${KEY_JOIN}${attack}`, { cue, group: String(row['group']), lengthS: Number(row['length_s']), attack, card: card?.heading, tellS: card?.ofView ?? card?.ofCard });
    }
  }
  return [...out.values()];
}

const ALL_OWN = tellSounds(pairing).filter((row) => READ.includes(row.group));
const ALL_LOW = tellSounds(eliteLines);
/** PICK 4 of the head: the tell sounds are the rows that are no loops. */
const OWN = ALL_OWN.filter((row) => !isLoop(row.cue));
const LOW = ALL_LOW.filter((row) => !isLoop(row.cue));

const said = (row: Row, lasts: number): string => `${row.cue} (${String(cueOf(row.cue)['name'])}): ${lasts} s on the tell of ${row.attack}, ${row.tellS} s (${row.card})`;
/** The rows longer than their tells, each said; `lasts` is what a row's sound lasts as it is started. */
const longer = (rows: readonly Row[], lasts: (row: Row) => number): string[] =>
  rows.filter((row) => row.tellS !== undefined && lasts(row) > row.tellS).map((row) => said(row, lasts(row)));
const asListed = (row: Row): number => row.lengthS;
/** PICK 3 of the head: at a rate a sound lasts its seconds over the rate. */
const atTheRate = (row: Row): number => row.lengthS / ELITE_RATE;

/** The seconds a kit gives an attack: its tell and, where the kit names one, its strike. */
interface KitTell {
  tellS: number;
  strikeS: number | undefined;
}

/** PICK 5 of the head: every attack the kits of a land name with a tell, by its name. */
const kitTells = (() => {
  const lands = new Map<number, Map<string, KitTell>>();
  const walk = (thing: unknown, out: Map<string, KitTell>): void => {
    if (thing === null || typeof thing !== 'object') return;
    const fields = thing as Record<string, unknown>;
    const name = fields[KIT_NAME];
    const tellS = fields[KIT_TELL];
    if (typeof name === 'string' && typeof tellS === 'number') {
      const held = out.get(name);
      if (held !== undefined && held.tellS !== tellS) throw new Error(`the kits tell ${name} for ${held.tellS} s and for ${tellS} s`);
      const strikeS = fields[KIT_STRIKE];
      out.set(name, { tellS, strikeS: typeof strikeS === 'number' ? strikeS : held?.strikeS });
    }
    for (const value of Object.values(fields)) walk(value, out);
  };
  return (land: number): Map<string, KitTell> => {
    let out = lands.get(land);
    if (out === undefined) {
      out = new Map<string, KitTell>();
      for (const kit of KITS) walk(kit(data, land), out);
      lands.set(land, out);
    }
    return out;
  };
})();

/** One tell sound of a boss or a giant on one attack of one body. */
interface KitRow extends Row {
  body: string;
  strikeS: number | undefined;
  signature: boolean;
}

/** PICK 1 and PICK 5 of the head: the tell sounds of the bosses and the giants, each cue once a body's attack. */
const KIT_ROWS: readonly KitRow[] = (() => {
  const out = new Map<string, KitRow>();
  const signatures = views.bossSignatures.bosses as unknown as Record<string, { name: string } | undefined>;
  for (const [cue, pairs] of Object.entries(pairing as Lines)) {
    const row = cueOf(cue);
    if (String(row['group']) !== BOSSES) continue;
    for (const pair of pairs) {
      if (pair.trigger !== BEAT) continue;
      const parts = pair.key.split(KEY_JOIN);
      if (parts[parts.length - 1] !== TELL) continue;
      const body = parts[0]!;
      const attack = parts[1]!;
      const land = LAND_OF.exec(body);
      const kit = land === null ? undefined : kitTells(Number(land[1])).get(attack);
      const card = CARDS.get(attack);
      out.set(pair.key + KEY_JOIN + cue, {
        cue, group: BOSSES, lengthS: Number(row['length_s']), attack, body,
        card: kit !== undefined ? `the kit of ${body}` : card?.heading,
        tellS: kit?.tellS ?? card?.ofView ?? card?.ofCard,
        strikeS: kit?.strikeS,
        signature: signatures[body]?.name === attack,
      });
    }
  }
  return [...out.values()];
})();

/** The ids of the rows the rule names, read from the rule's own line. */
const NAMED_ROWS: readonly string[] = (() => {
  const found = NAMED.exec(readFileSync(join(ROOT, SOUND_FILE), 'utf8'));
  if (found === null) throw new Error(`${SOUND_FILE} names no rows that run from the tell into the strike`);
  return found[1]!.split(', ');
})();

describe('the tell rule: no tell sound is longer than its tell (game-plan/SOUND.md l.168)', () => {
  it('(A) the plan says the rule', () => {
    expect(readFileSync(join(ROOT, SOUND_FILE), 'utf8')).toContain(RULE);
  });

  it('(B) none goes unread: every tell sound of the regulars, the elites, the lords and the places has its tell in a card, or its attack or its loop is named', () => {
    for (const [all, rows, unowned, loops] of [[ALL_OWN, OWN, UNOWNED, LOOPS], [ALL_LOW, LOW, UNOWNED_LOW, LOOPS_LOW]] as const) {
      const lacking = [...new Set(rows.filter((row) => row.tellS === undefined).map((row) => row.attack))];
      expect([...lacking].sort()).toEqual([...unowned].sort());
      expect([...new Set(all.filter((row) => isLoop(row.cue)).map((row) => row.cue))].sort()).toEqual([...loops].sort());
      expect(rows.filter((row) => row.tellS !== undefined).length).toBeGreaterThan(lacking.length);
      for (const row of rows) expect(Number.isFinite(row.lengthS) && row.lengthS > 0, row.cue).toBe(true);
    }
    for (const group of READ) expect(OWN.some((row) => row.group === group && row.tellS !== undefined), group).toBe(true);
    // Where the view's card and the data's attack card both name a tell, they name the same.
    const both = [...CARDS.values()].filter((card) => card.ofView !== undefined && card.ofCard !== undefined);
    expect(both.length).toBeGreaterThan(0);
    expect(both.filter((card) => card.ofView !== card.ofCard).map((card) => card.heading)).toEqual([]);
    expect(ELITE_RATE).toBe(views.eliteMoveSounds.rate);
  });

  it('(C) no tell sound of a regular enemy or of a land rule is longer than its tell', () => {
    expect(longer(OWN.filter((row) => row.group === REGULARS || row.group === PLACE), asListed)).toEqual([]);
  });

  it('(D) no tell sound of an elite is longer than its tell', () => {
    expect(longer(OWN.filter((row) => row.group === ELITES), asListed)).toEqual([]);
  });

  it('(E) no tell sound of a regular is longer, at the rate of the elite form, than the tell of the elite card', () => {
    expect(longer(LOW, atTheRate)).toEqual([]);
  });

  it('(F) no tell sound of a lord is longer than its tell', () => {
    expect(longer(OWN.filter((row) => row.group === LORDS), asListed)).toEqual([]);
  });

  it('(G) nor a tell sound of a boss or a giant, save the rows the rule names; none goes unread but a signature', () => {
    expect(KIT_ROWS.filter((row) => isLoop(row.cue)).map((row) => row.cue)).toEqual([]);
    expect(KIT_ROWS.filter((row) => row.tellS === undefined && !row.signature).map((row) => `${row.cue} on ${row.attack} of ${row.body}`)).toEqual([]);
    const read = KIT_ROWS.filter((row) => row.tellS !== undefined);
    expect(read.length).toBeGreaterThan(KIT_ROWS.length - read.length);
    for (const row of KIT_ROWS) expect(Number.isFinite(row.lengthS) && row.lengthS > 0, row.cue).toBe(true);
    expect(longer(read.filter((row) => !NAMED_ROWS.includes(row.cue)), asListed)).toEqual([]);
  });

  it('(H) a row the rule names is a tell sound of a boss, never longer than its tell and its strike together', () => {
    expect(readFileSync(join(ROOT, SOUND_FILE), 'utf8')).toContain(TOGETHER);
    expect(NAMED_ROWS.length).toBeGreaterThan(0);
    for (const cue of NAMED_ROWS) {
      const rows = KIT_ROWS.filter((row) => row.cue === cue);
      expect(rows.length, cue).toBeGreaterThan(0);
      for (const row of rows) {
        expect(row.tellS, `${cue}: the tell of ${row.attack}`).toBeDefined();
        expect(row.strikeS, `${cue}: the strike of ${row.attack}`).toBeDefined();
        expect(row.lengthS, `${cue} on ${row.attack} of ${row.body}`).toBeLessThanOrEqual(row.tellS! + row.strikeS!);
      }
    }
  });
});
