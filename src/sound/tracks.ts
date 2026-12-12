// A track of a place's own and the track that plays in its place.
//
// HIS RULING (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT; game-plan/SOUND.md l.1669, l.1690, l.1691):
// the Dawn Archon's fight plays the lord track S020 where no file is supplied; S021 alone sounds at that ring
// where its file exists; never both.
//
// The pairing names both cues at `ringLocked.lord` (S020 at `*`, any lord; S021 at the Dawn Archon). At his
// ring the pairing fires his own alone (src/sound/pairing.ts, `cuesOf` and `OWN_TRACKS`: the order of 5:17 AM
// MT). This file says which of the two then sounds and is counted: his own where its file is supplied, the
// track that gave way to it where it is not. No cue id is typed here: the two are read from the pairing.
import { musicList } from '../data/index';
import { OWN_TRACKS } from './pairing';

/** The word of the music list's column `kind` for a track (game-plan/SOUND.md section 7): a stinger is the other. */
const TRACK = 'track';

/**
 * True for a track of the music list, not a stinger and no other cue: "one track plays at a time" (l.184), which
 * the engine holds as a track gets its voice (src/sound/engine.ts, `only`).
 */
export const isTrack = (cue: string): boolean => (musicList as Record<string, Record<string, string | number | null>>)[cue]?.['kind'] === TRACK;

/**
 * The tracks of their own whose file is supplied. None today: the repo holds no file of sound (kit/08: "silent
 * until a file exists"). The day a file of music is laid in, the data names it and this list reads the data.
 */
export const TRACKS_SUPPLIED: ReadonlySet<string> = new Set<string>();

/**
 * Of the cues of one moment, those that sound: a track of its own whose file is supplied takes the place of the
 * track that stands in for it; one whose file is not supplied gives way to that track. Never both.
 */
export function oneTrack(cues: readonly string[], supplied: ReadonlySet<string> = TRACKS_SUPPLIED): string[] {
  let out = [...cues];
  for (const [own, inPlace] of Object.entries(OWN_TRACKS)) {
    if (!out.includes(own)) continue;
    if (supplied.has(own)) out = out.filter((cue) => cue !== inPlace);
    else out = out.includes(inPlace) ? out.filter((cue) => cue !== own) : out.map((cue) => (cue === own ? inPlace : cue));
  }
  return out;
}

/** The music list by cue, as the data reads it. */
const rows = musicList as Record<string, Record<string, string | number | null>>;

/** True for a stinger of the music list (game-plan/SOUND.md section 7): a row of it that is no track. */
export const isStinger = (cue: string): boolean => Object.hasOwn(rows, cue) && !isTrack(cue);

/** The words of the music list's column `where` for a track that plays after a stinger ("after the clear stinger"). */
const AFTER_A_STINGER = /\bafter the [a-z]+ stinger\b/;

/**
 * True for a track the music list puts after a stinger: "After the stinger the screen's own piece plays and keeps
 * playing while the screen is up" (game-plan/SOUND.md l.189). The engine gives such a track no voice while a
 * stinger sounds (src/sound/engine.ts, `sting`).
 */
// PICK (l.189 names the two tracks of today by id; the list says it of each in its own row, "While the Victory
// screen is up, after the clear stinger"): the row's words are read and no id is typed, so a track the list puts
// after a stinger tomorrow waits too. To undo: this reader, and its line in the engine's `loopVoice`.
export const afterStinger = (cue: string): boolean => isTrack(cue) && AFTER_A_STINGER.test(String(rows[cue]?.['where']));

/** The words of the music list's column `where` for a stinger the music dips under ("the menu or victory music dips under it"). */
const MUSIC_DIPS = /\bmusic dips under it\b/;

/**
 * True for a stinger the music list says the music dips under: "The reveal view opens; the menu or victory music
 * dips under it" (game-plan/SOUND.md l.1708, the row of the stinger of a mount won). While its voice sounds the
 * engine holds the track that sounds under it (src/sound/engine.ts, `dip`; src/sound/drop.ts, `dipShare`).
 */
// PICK (the list says it of one row today, and no line of the plan names that row's part in it by id): the row's
// words are read and no id is typed, so a stinger the list says it of tomorrow is dipped under too. To undo: this
// reader, and its lines in the engine's `fire` and `voice`.
export const dipsMusic = (cue: string): boolean => isStinger(cue) && MUSIC_DIPS.test(String(rows[cue]?.['where']));
