import { soundCues, type SoundCueId } from '../data/sound';
import type { Moves } from '../sound/count';
import type { ContextLike, LoopPoints, SoundEngine } from '../sound/engine';
import { isLoop } from '../sound/loops';
import { isTrack } from '../sound/tracks';

/** Explicit local File/Blob inputs only, keyed by the plan (e.g. S027 for Title). */
export type SuppliedCues = Readonly<Partial<Record<SoundCueId, {
  file: Pick<Blob, 'arrayBuffer'>;
  points?: LoopPoints;
}>>>;

type Decode = (bytes: ArrayBuffer) => Promise<unknown>;

export class LocalTracks extends Set<string> {
  pending: { id: string; fallback: string; switchTo(track: string): void } | undefined;
}

export function suppliedCues(files: SuppliedCues, engine: SoundEngine) {
  type Entry = NonNullable<SuppliedCues[SoundCueId]> & { failed?: () => void };
  const entries = new Map<string, Entry>(Object.entries(files).filter(([id]) => Object.hasOwn(soundCues, id)));
  const tracks = new LocalTracks([...entries.keys()].filter(isTrack));
  const wanted = new Set<string>();
  const reading = new Set<string>();
  let decode: Decode | undefined;
  const needed = (id: string) => !isLoop(id) || wanted.has(id) || tracks.pending?.id === id;

  async function load(id: string) {
    const entry = entries.get(id);
    if (!entry || !decode || reading.has(id) || engine.has(id)) return;
    reading.add(id);
    try {
      const buffer = await decode(await entry.file.arrayBuffer());
      const pending = tracks.pending;
      if (pending?.id === id) {
        tracks.pending = undefined;
        if (wanted.has(pending.fallback)) pending.switchTo(id);
      }
      // A slow read must not bring back the music of a screen we already left.
      if (!isLoop(id) || wanted.has(id)) engine.hold(id, buffer, entry.points);
    } catch {
      // Keep the current ring eligible for a same-name retry. A late failed
      // replacement must not restart a fallback that is already running.
      entries.delete(id);
      tracks.delete(id);
      const pending = tracks.pending;
      if (pending?.id === id && wanted.has(id)) pending.switchTo(pending.fallback);
      entry.failed?.();
    } finally {
      reading.delete(id);
    }
  }

  return {
    tracks,
    addFiles(dropped: Iterable<Pick<File, 'name' | 'arrayBuffer'>>, failed?: () => void) {
      const counts = { accepted: 0, present: 0, duplicate: 0, unknown: 0 };
      const seen = new Set<string>();
      for (const file of dropped) {
        const id = /^([a-z]\d{3})\.(?:mp3|wav|m4a|ogg|flac)$/i.exec(file.name)?.[1]?.toUpperCase();
        if (!id || !Object.hasOwn(soundCues, id)) { counts.unknown++; continue; }
        if (seen.has(id)) { counts.duplicate++; continue; }
        seen.add(id);
        if (entries.has(id)) { counts.present++; continue; }
        entries.set(id, { file, failed });
        counts.accepted++;
        if (isTrack(id)) tracks.add(id);
        if (decode && needed(id)) void load(id);
      }
      return counts;
    },
    start(context: ContextLike & { decodeAudioData?: Decode }) {
      if (decode || typeof context.decodeAudioData !== 'function') return;
      decode = context.decodeAudioData.bind(context);
      // One-shots must be ready before their event; never replay missed presses.
      for (const id of entries.keys()) if (needed(id)) void load(id);
    },
    hear({ end, fire }: Moves) {
      for (const id of end) {
        if (wanted.delete(id) && engine.has(id)) engine.holdTakes(id, []);
      }
      for (const id of fire) {
        // A screen may already be asking for its loop when the file arrives.
        if (!isLoop(id) || wanted.has(id)) continue;
        wanted.add(id);
        if (decode && entries.has(id)) void load(id);
      }
    },
  };
}
