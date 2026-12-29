import { soundCues, type SoundCueId } from '../data/sound';
import type { Moves } from '../sound/count';
import type { ContextLike, LoopPoints, SoundEngine } from '../sound/engine';
import { isLoop } from '../sound/loops';

/** Explicit local File/Blob inputs only, keyed by the plan (e.g. S027 for Title). */
export type SuppliedCues = Readonly<Partial<Record<SoundCueId, {
  file: Pick<Blob, 'arrayBuffer'>;
  points?: LoopPoints;
}>>>;

type Decode = (bytes: ArrayBuffer) => Promise<unknown>;

export function suppliedCues(files: SuppliedCues, engine: SoundEngine) {
  const entries = new Map(Object.entries(files).filter(([id]) => Object.hasOwn(soundCues, id)));
  const wanted = new Set<string>();
  const reading = new Set<string>();
  let decode: Decode | undefined;

  async function load(id: string) {
    const entry = entries.get(id);
    if (!entry || !decode || reading.has(id) || engine.has(id)) return;
    reading.add(id);
    try {
      const buffer = await decode(await entry.file.arrayBuffer());
      // A slow read must not bring back the music of a screen we already left.
      if (!isLoop(id) || wanted.has(id)) engine.hold(id, buffer, entry.points);
    } catch {
      // An unavailable or undecodable local file leaves only this cue silent.
    } finally {
      reading.delete(id);
    }
  }

  return {
    start(context: ContextLike & { decodeAudioData?: Decode }) {
      if (decode || typeof context.decodeAudioData !== 'function') return;
      decode = context.decodeAudioData.bind(context);
      // One-shots must be ready before their event; never replay missed presses.
      for (const id of entries.keys()) if (!isLoop(id) || wanted.has(id)) void load(id);
    },
    hear({ end, fire }: Moves) {
      for (const id of end) {
        if (wanted.delete(id) && engine.has(id)) engine.holdTakes(id, []);
      }
      for (const id of fire) {
        if (!entries.has(id) || !isLoop(id) || wanted.has(id)) continue;
        wanted.add(id);
        if (decode) void load(id);
      }
    },
  };
}
