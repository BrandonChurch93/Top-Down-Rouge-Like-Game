// What ends each loop of the sound list, as code reads it. Every expected value is read from the made data or
// its provenance; none is typed here.
import { describe, expect, it } from 'vitest';
import { soundCues, soundCueIsLoop, soundEndLines, soundEnds, soundTrigger, soundTriggerLines } from '../../src/data/index';
import provenance from '../../src/data/provenance/sound-ends.json';

const prov = provenance as unknown as { where: string; plan: string; cues: Record<string, { file: string; line: number; how: string }> };
const facts = soundCues as unknown as Record<string, Record<string, string | number | null>>;

describe('the sound ends', () => {
  it('gives every loop of the sound list, and no other cue, at least one line of a listed trigger, with its plan file and line', () => {
    const ids = Object.keys(soundCues);
    const loopWords = new Set(soundEnds.loops.map((id) => facts[id]!['loop']));
    expect(loopWords.size).toBe(1);
    const loops = ids.filter((id) => loopWords.has(facts[id]!['loop'] ?? null));
    expect(loops.length).toBeGreaterThan(0);
    expect([...soundEnds.loops].sort()).toEqual([...loops].sort());
    expect(soundEnds.counts.loops).toBe(loops.length);
    let lines = 0;
    for (const id of ids) {
      expect(soundCueIsLoop(id), id).toBe(loops.includes(id));
      if (!soundCueIsLoop(id)) continue;
      const of = soundEndLines(id);
      expect(of.length, id).toBeGreaterThan(0);
      lines += of.length;
      for (const l of of) expect(soundTrigger(l.trigger).name, id).toBe(l.trigger);
      // a loop has a start too
      expect(soundTriggerLines(id).length, id).toBeGreaterThan(0);
      expect(prov.cues[id]!.line, id).toBeGreaterThan(0);
      expect(prov.cues[id]!.how.length, id).toBeGreaterThan(0);
    }
    expect(soundEnds.counts.lines).toBe(lines);
  });

  it('throws on a cue that is no loop', () => {
    expect(() => soundEndLines('no such cue of the plan')).toThrow(/hold no loop/);
    const plain = Object.keys(soundCues).find((id) => !soundCueIsLoop(id));
    expect(plain).toBeDefined();
    expect(() => soundEndLines(plain!)).toThrow(/hold no loop/);
  });
});
