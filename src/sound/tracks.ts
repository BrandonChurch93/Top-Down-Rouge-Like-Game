// A track of a place's own and the track that plays in its place.
//
// HIS RULING (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT; game-plan/SOUND.md l.1669, l.1690, l.1691):
// the Dawn Archon's fight plays the lord track S020 where no file is supplied; S021 alone sounds at that ring
// where its file exists; never both.
//
// The pairing gives both cues at the Dawn Archon's ring (S020 for a lord's ring, any lord; S021 for his). Of the
// two, one is fired and counted: this file says which.

/** A track of a place's own, to the track that plays in its place where its file is not supplied. */
export const OWN_TRACKS: Readonly<Record<string, string>> = { S021: 'S020' };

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
