// The music gives way to what must be heard (game-plan/SOUND.md l.187: "PROPOSAL: the music drops 6 dB under a
// warning and the level-up hand, and further under the chest. STATED for the starting value: the default of a
// common tool is -6 dB with one second to recover"; l.188: "while the Pause panel is open the music turns down and
// stays on. The drop is 6 dB, the value under the level-up hand"). And before a lord: "The two drum beats sound,
// then the lord's own entrance sound alone, with no music under it" (l.186).
//
// HIS ORDER (the lead's mail of Dec 12, 2026, Q7): "no number is typed in src. ... the music drops 6 dB under a
// warning and the level-up hand and further under the chest (l.187); 6 dB on the Pause (l.188). Where the plan
// gives no number, a working pick in work/PICKS.md, marked for the first listening stop."
//
// This file holds no number of the game. It says which moments of the count begin a drop of the music and which
// end one, and keeps, for one engine, which drops are on and how far the music stands under its own level; the
// decibels and the time to recover are the budget's (src/sound/budget.ts), the volume is the engine's (src/sound/
// engine.ts). It reads no chance and no clock of the machine: the one time it is handed is the audio context's own.
import type { SoundBudget } from './budget';
import type { Signal, TriggerName } from './triggers';
import { shareOfDb } from './vary';

/** What the music drops under: a boss's warning, the level-up hand, the chest, the Pause; and a lord's entrance, under which it is silent. */
export const DROPS = ['warning', 'hand', 'chest', 'pause', 'entrance'] as const;
export type Drop = (typeof DROPS)[number];

// PICK (l.187 and l.188 say "under a warning and the level-up hand", "under the chest", "while the Pause panel is
// open", and name no moment of the rules or the app): a warning lasts from the warning's event to the ring's lock,
// which the rules send the warning's whole length after it (src/sim/boss/index.ts: "the ring locks boss_warning_s
// after the warning's start"); the hand from the hand that opens to its pick or its skip; the chest from the chest
// that opens to its collecting; the Pause from the press of Pause to the press of Resume, the two moves the app
// tells the count (src/app/core.ts). For the first listening stop. To undo: these two tables.
// PICK (l.186 names no moment either; the lords' builder's mail of Dec 12, 2026, 3:00 AM MT: the entrance begins
// with `bossBeat`, `lordEnters`, "sent on the first tick of his warning, right after `bossWarning` with `role:
// 'lord'` on the same tick", and "the lock is the rules' end of the entrance"): a lord's entrance lasts from his
// warning, the moment his entrance sound itself is paired at, to the lock of his ring. To undo: the two lines of
// `entrance`.
/** The triggers each drop begins with. */
export const DROP_BEGINS: Readonly<Record<Drop, readonly TriggerName[]>> = {
  warning: ['bossWarning'],
  hand: ['handOpened'],
  chest: ['chestOpened'],
  pause: ['app.pause'],
  entrance: ['bossWarning.lord'],
};
/** The triggers each drop ends with. */
export const DROP_ENDS: Readonly<Record<Drop, readonly TriggerName[]>> = {
  warning: ['ringLocked.land'],
  hand: ['handPicked', 'handSkipped'],
  chest: ['chestCollected'],
  pause: ['app.resume'],
  entrance: ['ringLocked.lord'],
};
// PICK (the plan says not what becomes of a drop whose end never comes: a ride left from the Pause, a knight who
// falls under a warning): a run that begins or ends ends every drop, so that none stands over the menus or the
// next ride. To undo: this list.
/** The triggers that end every drop. */
export const DROPS_OVER: readonly TriggerName[] = ['runBegins', 'runEnded'];

// PICK (the lead's mail cm227 of Dec 12, 2026, (a): "the music turns down while the Pause panel is open, however it
// was opened; so a Pause the app opens by itself (src/app/core.ts l.2347) owes the count the same word as a pressed
// one"; the app's builder's pick, his mail of 2:56 AM MT: "the music drops and the Pause's own sound is NOT heard
// (nobody pressed), so give the count a word of its own for it"): no new trigger. The app says the same move with
// this key (`sounds.app('pause', UNPRESSED)`, `sounds.app('resume', UNPRESSED)`): the Pause's and Resume's sounds
// are paired with the empty key alone, so neither is heard, and a drop reads the trigger and no key. If the lead
// rules the sound is heard there too, the app drops the key and nothing here turns. To undo: this word.
/** The key of a Pause, and of its end, that nobody pressed: the app laid or lifted it by itself. */
export const UNPRESSED = 'unpressed';

/** The drops of the music that the signals of one moment begin (`drop`) and end (`lift`), each once, in the order of DROPS. */
export function dropsOf(signals: readonly Signal[]): { drop: Drop[]; lift: Drop[] } {
  const told = (triggers: readonly TriggerName[]): boolean => signals.some((signal) => triggers.includes(signal.trigger));
  const over = told(DROPS_OVER);
  return { drop: DROPS.filter((drop) => told(DROP_BEGINS[drop])), lift: DROPS.filter((drop) => over || told(DROP_ENDS[drop])) };
}

/** The whole of a volume, and no decibels: units, not numbers of the game. */
const WHOLE = 1;
const NO_DB = 0;
/** The decibels of a drop to silence: more than any number, so no number of the game. */
const SILENCE_DB = Infinity;

/** How the music's volume stands from a time on: at a share of its own level, or on its way there in a straight line. */
export interface MusicShare {
  /** The share it stands at now. */
  share: number;
  /** The share it is on its way to, and the time of the audio context it is reached at; absent: it stands. */
  to?: number;
  until?: number;
}

/**
 * The decibels a drop takes off the music by a budget; none where the budget hands none for it.
 */
// PICK (l.187, "and further under the chest", gives no number, and the data holds none): the budget has a place
// for the chest's own decibels that the data owes a number (src/sound/budget.ts, BUDGET_OWED); until it holds
// one, the music drops under the chest as it does under the hand. For the first listening stop. To undo: the line
// of `chest`.
// PICK (l.186, "with no music under it", is silence and not a drop of so many decibels): a lord's entrance has no
// number, the data owes none and the budget holds none, so the music is silent under it whatever the budget
// hands; it comes back at the lock as from any drop, over the budget's time to recover. For the first listening
// stop. To undo: the line of `entrance`.
function decibelsOf(drop: Drop, budget: SoundBudget): number | undefined {
  switch (drop) {
    case 'entrance': return SILENCE_DB; // PICK
    case 'pause': return budget.musicPauseDropDb;
    case 'chest': return budget.musicChestDropDb ?? budget.musicDropDb; // PICK
    default: return budget.musicDropDb;
  }
}

/**
 * The drops of the music of one engine: which are on, and the share of its own level the music stands at.
 */
// PICK (the plan gives each drop its decibels and says not what two of them at once do): the deepest of the drops
// that are on holds, and they are not added. To undo: `asked`.
// PICK (l.187 gives a time "to recover" and none to fall, and names no curve): the music falls at once; it rises,
// to its own level or to a drop less deep, over the whole time to recover, in a straight line of the volume on
// the audio context's own time, from wherever it stands (as a loop's ramp does: src/sound/engine.ts, `end`). With
// no time to recover, or no time of the context, it rises at once. To undo: `take`.
export class MusicDrop {
  private readonly on = new Set<Drop>();
  /** The last move of the share: from `from` at the time `at` to `to` at the time `until`; with no times it stands at `to`. */
  private from = WHOLE;
  private to = WHOLE;
  private at: number | undefined = undefined;
  private until: number | undefined = undefined;

  constructor(private readonly budget: SoundBudget) {}

  /** The share the drops that are on ask for: that of the deepest. */
  private get asked(): number {
    let deepest = NO_DB;
    for (const drop of this.on) deepest = Math.max(deepest, decibelsOf(drop, this.budget) ?? NO_DB); // PICK
    return shareOfDb(-deepest);
  }

  /** True while a drop is on. */
  has(drop: Drop): boolean {
    return this.on.has(drop);
  }

  /** The music's volume from a time of the audio context on (none: the context tells no time). */
  shareAt(now: number | undefined): MusicShare {
    const { from, to, at, until } = this;
    if (now === undefined || at === undefined || until === undefined || now >= until) return { share: to };
    return { share: from + (to - from) * (now - at) / (until - at), to, until };
  }

  /**
   * The drops a moment ends and begins, at a time of the audio context: those that end are taken first, so a
   * moment that ends one and begins it leaves it on. True where the music's volume moves.
   */
  take(drop: readonly Drop[], lift: readonly Drop[], now: number | undefined): boolean {
    const before = this.shareAt(now).share;
    for (const name of lift) this.on.delete(name);
    for (const name of drop) this.on.add(name);
    const asked = this.asked;
    if (asked === this.to) return false;
    const recoverS = this.budget.musicRecoverS;
    const rises = asked > before && recoverS !== undefined && now !== undefined;
    this.from = rises ? before : asked;
    this.to = asked;
    this.at = rises ? now : undefined;
    this.until = rises ? now + recoverS : undefined;
    return true;
  }
}

/**
 * The share of its own volume a track stands at under a stinger the music list says the music dips under
 * (game-plan/SOUND.md l.1708: "The reveal view opens; the menu or victory music dips under it"; src/sound/engine.ts,
 * `dip`). None where the budget hands no decibels.
 */
// PICK (l.1708 says "dips" and gives no number, and the data holds none): the music dips under such a stinger as
// it drops under the level-up hand, the plan's one number for music that gives way to a sound that must be heard
// (l.187); a budget that hands no such number dips nothing. For the first listening stop. To undo: the line of
// `dB`.
export function dipShare(budget: SoundBudget): number | undefined {
  const dB = budget.musicDropDb; // PICK
  return dB === undefined ? undefined : shareOfDb(-dB);
}
