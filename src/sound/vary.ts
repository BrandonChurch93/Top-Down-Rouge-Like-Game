// A sound heard often is not the same every time (game-plan/SOUND.md section 5.2, l.136: "PROPOSAL, done in code
// at no credit: ... hits, shots and footfalls play at a random rate between 0.94 and 1.06 ... and within about 2 dB
// of loudness"; l.137: "a sound that carries meaning has one take and no change of pitch or loudness").
//
// HIS ORDER (the lead's mail of Dec 12, 2026, Q7): "no number is typed in src. ... rate 0.94 to 1.06 and about 2 dB
// (SOUND.md l.136); a sound that carries meaning has one take and no change (l.137) ... The chance is never drawn
// from the sim, so that no stored ride moves."
//
// This file holds no number of the game. It says which rows of the list vary, from the list's own columns, and
// draws for each new voice of such a row its rate and its loudness inside what the budget hands (src/sound/
// budget.ts; the engine, src/sound/engine.ts, starts the voice so). It reads no chance and no clock of the machine
// and no draw of the rules: the chance is a hash of the cue's name and of the count of its voices (src/core/rng.ts).
import { hashString, hashUnit } from '../core/rng';
import { musicList, soundCues } from '../data/index';
import type { SoundBudget } from './budget';
import { isLoop } from './loops';

const cueRows = soundCues as Readonly<Record<string, Record<string, string | number | null> | undefined>>;

/** The list's columns of a row's takes, its name and when it plays. */
const TAKES_COLUMN = 'takes';
const NAME_COLUMN = 'name';
const WHEN_COLUMN = 'plays_when';
/** One take: a row that has no other (l.137, "has one take"). A count, not a number of the game. */
const ONE_TAKE = 1;

// PICK (l.133: a set's "take is the only take of its surface, so it is a first take and not a further take";
// l.138: "A row with more than 5 takes in the list is a set of different surfaces under one name ... its name says
// so"; and the list has one more row whose takes are one a thing, the bell of two banks, game-plan/sound/cues.tsv,
// "one take for each of the TWO banks, so that the ear knows the bank"): a row whose takes are one a thing is told
// by its own words, in any case of letters, by no id and no number of takes: these words in its name, or these in
// when it plays. To undo: the two lines marked.
const SET_NAME_WORDS = ', one a '; // PICK
const SET_WHEN_WORDS = 'one take for each'; // PICK

const wordsOf = (cue: string, column: string): string => String(cueRows[cue]?.[column] ?? '').toLowerCase();

/** True for a row whose takes are one a thing (a wall, a ground, a bank): each is the only take of its thing. */
export function oneAThing(cue: string): boolean {
  return wordsOf(cue, NAME_COLUMN).includes(SET_NAME_WORDS) || wordsOf(cue, WHEN_COLUMN).includes(SET_WHEN_WORDS);
}

const known = new Map<string, boolean>();

/**
 * True for a row whose voices vary in rate and loudness: it is played once, is no track of the music, has more
 * than one take and is no row whose takes are one a thing.
 */
// PICK (l.136 names "hits, shots and footfalls" and the list has no column for them; it has `takes`, which the
// plan gives by how often a sound is heard, l.133: "a sound heard many times a second has up to 5 takes ... A sound
// heard about once a second has up to 3. A rare sound has 1", and it ties one take to no change, l.137): the rows
// of more than one take that are played once vary; a loop has one voice that runs on and is left as it is. For the
// first listening stop. To undo: this function.
export function varies(cue: string): boolean {
  const found = known.get(cue);
  if (found !== undefined) return found;
  const is = !(cue in musicList) && !isLoop(cue) && Number(cueRows[cue]?.[TAKES_COLUMN]) > ONE_TAKE && !oneAThing(cue);
  known.set(cue, is);
  return is;
}

/** How a new voice is started: at a rate (none: the browser's own) and at a loudness, a share of its file's own (none: all of it). */
export interface Turn {
  rate?: number;
  loudness?: number;
}

/** The decibel's own measure: twenty of them to a tenfold of loudness. Units, not numbers of the game. */
const TENFOLD = 10;
const DB_OF_A_TENFOLD = 20;
/** The first count of a cue's voices, and the step to the next: counts, not numbers of the game. */
const FIRST_VOICE = 0;
const NEXT_VOICE = 1;
/** The two draws of a voice, each told from the other by its own word. */
const RATE_DRAW = /* @__PURE__ */ hashString('rate');
const LOUDNESS_DRAW = /* @__PURE__ */ hashString('loudness');

/** The share of a loudness that so many decibels over it are (under it: a number below nothing). */
export const shareOfDb = (dB: number): number => Math.pow(TENFOLD, dB / DB_OF_A_TENFOLD);

/** A number between two others, at a share of the way from the first: the share is in [0, 1). */
const between = (from: number, to: number, share: number): number => from + (to - from) * share;

/** The rate at a share of the way between the budget's two bounds; none where the budget hands not both. */
function rateOf(budget: SoundBudget, share: number): number | undefined {
  const { rateMin, rateMax } = budget;
  return rateMin === undefined || rateMax === undefined ? undefined : between(rateMin, rateMax, share);
}

/** The loudness at a share of the way through the budget's decibels; none where the budget hands none. */
// PICK (l.136, "within about 2 dB of loudness", says not on which side of the take's own level): from as many
// decibels under the take's own level to as many over it, evenly. For the first listening stop. To undo: `under`.
function loudnessOf(budget: SoundBudget, share: number): number | undefined {
  const over = budget.loudnessDb;
  if (over === undefined) return undefined;
  const under = -over; // PICK
  return shareOfDb(between(under, over, share));
}

/**
 * The draws of one engine: for each new voice of a row that varies, its rate and its loudness.
 */
// PICK (the lead's order: "The chance is never drawn from the sim, so that no stored ride moves"; the engine reads
// no chance of the machine): each draw is a hash of the cue's name, of the count of the voices the cue has started
// in this engine and of the draw's own word, so a row's draws are its own and every sitting starts a row on the
// same ones. It is asked only where a voice starts: a firing that starts none moves nothing on. To undo: `next`.
export class Varier {
  private readonly counts = new Map<string, number>();

  constructor(private readonly budget: SoundBudget) {}

  /** True where the budget hands a rate or a loudness to vary by. */
  private get held(): boolean {
    const { rateMin, rateMax, loudnessDb } = this.budget;
    return (rateMin !== undefined && rateMax !== undefined) || loudnessDb !== undefined;
  }

  /** How the next voice of a cue is started; null for a row that does not vary and under a budget that hands nothing to vary by. */
  next(cue: string): Turn | null {
    if (!this.held || !varies(cue)) return null;
    const nth = this.counts.get(cue) ?? FIRST_VOICE;
    this.counts.set(cue, nth + NEXT_VOICE);
    const name = hashString(cue);
    const turn: Turn = {};
    const rate = rateOf(this.budget, hashUnit(name, nth, RATE_DRAW));
    const loudness = loudnessOf(this.budget, hashUnit(name, nth, LOUDNESS_DRAW));
    if (rate !== undefined) turn.rate = rate;
    if (loudness !== undefined) turn.loudness = loudness;
    return turn;
  }
}
