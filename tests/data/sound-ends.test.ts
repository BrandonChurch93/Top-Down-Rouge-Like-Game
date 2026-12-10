// What ends each loop of the sound list, as code reads it. Every expected value is read from the made data or
// its provenance; none is typed here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_JOIN, kitCards, soundCues, soundCueIsLoop, soundEndLines, soundEnds, soundTrigger, soundTriggerLines } from '../../src/data/index';
import provenance from '../../src/data/provenance/sound-ends.json';

const prov = provenance as unknown as { where: string; plan: string; cues: Record<string, { file: string; line: number; how: string; plan?: { file: string; line: number; row: string }[] }> };
const facts = soundCues as unknown as Record<string, Record<string, string | number | null>>;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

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
  }, READS_MADE_DATA_MS);

  it('ends a boss\'s lasting thing under words a sender says: a hazard\'s end bears a kit card\'s name and never a cue\'s id, a moment\'s end a cue of the same body or a short name', () => {
    const names = new Set(Object.values(kitCards).map((card) => card.name));
    const bodyOf = (id: string): string => String(facts[id]!['name']).split(':')[0]!;
    let hazards = 0, cueMoments = 0, shortNames = 0;
    for (const id of soundEnds.loops) {
      const starts = soundTriggerLines(id).filter((l) => l.trigger === 'bossBeat');
      for (const l of soundEndLines(id)) {
        const [body, word, ...rest] = l.key.split(SOUND_KEY_JOIN);
        if (l.trigger === 'hazardEnded.owner') {
          hazards += 1;
          expect(rest, id).toEqual([]);
          expect(word! in soundCues, id).toBe(false);
          expect(names.has(word!), id).toBe(true);
          expect(starts.some((s) => s.key.split(SOUND_KEY_JOIN)[0] === body), id).toBe(true);
          // the reading rests on the loop's own row of the plan
          expect(prov.cues[id]!.plan!.some((p) => p.row === id), id).toBe(true);
        }
        if (l.trigger === 'bossBeat' && starts.length > 0 && starts.some((s) => s.key.split(SOUND_KEY_JOIN)[0] === body) && prov.cues[id]!.plan?.some((p) => p.row === word || p.row === id)) {
          expect(rest, id).toEqual([]);
          if (word! in soundCues) {
            cueMoments += 1;
            expect(bodyOf(word!), id).toBe(bodyOf(id));
            expect(soundCueIsLoop(word!), id).toBe(false);
          } else {
            shortNames += 1;
            expect(word, id).toMatch(/^[a-z][A-Za-z]*$/);
          }
        }
      }
      // a loop that starts at a boss's moment still ends with the body, and with the run last
      if (starts.length > 0) {
        const of = soundEndLines(id);
        expect(of.some((l) => l.trigger === 'lastGone.body'), id).toBe(true);
        expect(of[of.length - 1]!.trigger, id).toBe('runEnded');
      }
    }
    expect(hazards).toBe(soundEnds.counts.byTrigger['hazardEnded.owner']);
    expect(hazards).toBeGreaterThan(0);
    expect(cueMoments).toBeGreaterThan(0);
    expect(shortNames).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('ends a loop a count starts also at the moments of the show that the where file names for it, after the count\'s own end', () => {
    // The sound owner's lines of Dec 5, 2026, 1:27 PM MT. The loops and the moments are the ones the rows of the
    // kind endedAtShow of the where file name; no cue, trigger or moment is typed here.
    const rows = readFileSync(join(process.cwd(), prov.where), 'utf8').split('\n').map((l) => l.split('\t')).filter((c) => c[0] === 'endedAtShow');
    expect(rows.length).toBeGreaterThan(0);
    for (const cue of new Set(rows.map((c) => c[1]!))) {
      const moments = rows.filter((c) => c[1] === cue).map((c) => c[3]!);
      const lines = soundEndLines(cue);
      expect(lines.length, cue).toBeGreaterThan(moments.length);
      const added = lines.slice(lines.length - moments.length);
      expect(added.map((l) => l.key), cue).toEqual(moments);
      const show = new Set(added.map((l) => l.trigger));
      expect(show.size, cue).toBe(1);
      const trigger = added[0]!.trigger;
      expect(soundTrigger(trigger).name, cue).toBe(trigger);
      // the lines before them are the ends of the loop's own starts, of other triggers
      for (const l of lines.slice(0, lines.length - moments.length)) expect(l.trigger, cue).not.toBe(trigger);
      // the show's own trigger: one of the moments starts a cue there
      expect(Object.keys(soundCues).some((id) => soundTriggerLines(id).some((l) => l.trigger === trigger && moments.includes(l.key))), cue).toBe(true);
      expect(new Set(lines.map((l) => `${l.trigger} ${l.key}`)).size, cue).toBe(lines.length);
    }
  }, READS_MADE_DATA_MS);

  it('ends no loop on a line that starts it', () => {
    // The kind of fault the Mosquito Queen's wing buzz was (the sound owner's line of Dec 6, 2026, 4:36 PM MT): a
    // loop whose start and whose cut fall together is never heard or never stops. Read here for every loop: no
    // line of its ends is a line of its starts.
    const loops = Object.keys(soundEnds.ends);
    expect(loops.length).toBeGreaterThan(0);
    const both: string[] = [];
    for (const cue of loops) {
      const starts = new Set(soundTriggerLines(cue).map((l) => `${l.trigger} ${l.key}`));
      expect(starts.size, `${cue}: the loop has a start`).toBeGreaterThan(0);
      for (const e of soundEndLines(cue)) if (starts.has(`${e.trigger} ${e.key}`)) both.push(`${cue}: ${e.trigger} ${e.key}`);
    }
    expect(both, 'lines that start a loop and end it').toEqual([]);
  }, READS_MADE_DATA_MS);

  it('throws on a cue that is no loop', () => {
    expect(() => soundEndLines('no such cue of the plan')).toThrow(/hold no loop/);
    const plain = Object.keys(soundCues).find((id) => !soundCueIsLoop(id));
    expect(plain).toBeDefined();
    expect(() => soundEndLines(plain!)).toThrow(/hold no loop/);
  }, READS_MADE_DATA_MS);
});
