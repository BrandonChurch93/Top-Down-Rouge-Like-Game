// What fires each sound cue, as code reads it. Every expected value is read from the made data or its
// provenance; none is typed here.
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_ANY, SOUND_KEY_JOIN, soundCues, soundCueIsLoose, soundTrigger, soundTriggerLines, soundTriggers } from '../../src/data/index';
import provenance from '../../src/data/provenance/sound-triggers.json';

const prov = provenance as unknown as { where: string; map: string; triggers: Record<string, { file: string; line: number }>; cues: Record<string, { file: string; line: number; field: string; how: string }> };

describe('the sound triggers', () => {
  it('gives every cue of the sound list at least one line of a listed trigger, with its plan file and line', () => {
    const ids = Object.keys(soundCues);
    expect(ids.length).toBeGreaterThan(0);
    expect(Object.keys(soundTriggers.cues).sort()).toEqual([...ids].sort());
    expect(soundTriggers.counts.cues).toBe(ids.length);
    let lines = 0;
    for (const id of ids) {
      const of = soundTriggerLines(id);
      expect(of.length, id).toBeGreaterThan(0);
      lines += of.length;
      for (const l of of) expect(soundTrigger(l.trigger).name, id).toBe(l.trigger);
      expect(prov.cues[id]!.line, id).toBeGreaterThan(0);
      expect(prov.cues[id]!.how.length, id).toBeGreaterThan(0);
    }
    expect(soundTriggers.counts.lines).toBe(lines);
    for (const t of soundTriggers.triggers) expect(prov.triggers[t.name]!.file).toBe(prov.where);
  });

  it('throws on a cue or a trigger the data does not hold, and says which cues are keyed by their own words', () => {
    expect(() => soundTriggerLines('no such cue of the plan')).toThrow(/hold no cue/);
    expect(() => soundTrigger('no such trigger')).toThrow(/hold no trigger/);
    expect(soundTriggers.loose.length).toBe(soundTriggers.counts.loose);
    for (const id of soundTriggers.loose) expect(soundCueIsLoose(id)).toBe(true);
    expect(soundCueIsLoose('no such cue of the plan')).toBe(false);
    expect(SOUND_KEY_ANY).toBe(soundTriggers.any);
    expect(SOUND_KEY_JOIN).toBe(soundTriggers.join);
    expect(SOUND_KEY_ANY).not.toBe(SOUND_KEY_JOIN);
  });
});
