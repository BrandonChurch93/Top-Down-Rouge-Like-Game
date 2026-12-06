// The four settings of the paint of the Level Up moment (kit/addenda/044, the Level Up paint keeps time): the turn
// of the rays, the breath of the newest pip, and the two times of the sparks that addendum 037 laid and this one
// sets anew. Each is read from the addendum's own line by the addendum's row of pipeline/addenda.where.tsv (the
// lead's mail of Dec 6, 2026, 11:54 AM MT: "YOURS: the where-file's row and the four settings, red first, with its
// own count reading (two new, two set anew)").
// No name and no number of an addendum is typed here: the names are the list's, the counts are the words of the
// addendum's own sentence, the older addendum is the one that sentence names, and the older values are read from
// the older addendum's own lines, which the manifest lists as set anew. A line mended into a value the schedule
// cannot be built on fails here by name.
// The code that reads them: the schedule (the cards and chests builder), the drawers (the effects painter), the
// wiring (the apps builder); the addendum's rule 7.
import { describe, expect, it } from 'vitest';
import { addendum, COUNT_WORDS, held, lines, num, prov, READS_CARRIED_FILES_MS, setAnew, standsAt, WHERE } from './addendum-list';

describe('the settings of the Level Up moment\'s paint (addendum 044)', () => {
  const a = addendum('044');
  /** The lines between the addendum's heading and the next heading. */
  const under = (): string[] => {
    const out: string[] = [];
    for (let i = a.start + 1; a.start >= 0 && i < a.text.length && !/^#{1,6} /.test(a.text[i]!); i++) out.push(a.text[i]!);
    return out;
  };
  // "Four, each a length in seconds. Two are new. Two are settings of addendum 037, set anew here: ..."
  const said = (): RegExpExecArray | null => /^([A-Z][a-z-]+), each a length in seconds\. ([A-Z][a-z-]+) are new\. ([A-Z][a-z-]+) are settings of addendum (\d+), set anew here/.exec(under().find((l) => l.trim() !== '') ?? '');
  const count = (word: string): number => COUNT_WORDS.indexOf(word.toLowerCase()) + 1;
  /** The lines of an older addendum that this addendum's lines set anew, as the manifest lists them. */
  const anewHere = () => setAnew.filter((s) => s.by.file === a.file);

  it('holds every line of the addendum\'s list as one setting of the data, at this addendum\'s own line and writing, and no other setting of that file', () => {
    expect(a.rows, `the one row of ${WHERE} that names addendum 044`).toHaveLength(1);
    expect(a.start, a.heading).toBeGreaterThanOrEqual(0);
    expect(a.listed.length).toBeGreaterThan(0);
    for (const t of under()) if (t.startsWith('- `')) expect(a.listed.some((l) => a.text[l.line - 1] === t), t).toBe(true);
    for (const l of a.listed) {
      const at = prov[l.name], is = held[l.name];
      expect(is, l.name).toBeDefined();
      // new or set anew, the data holds this addendum's line: it is the newest
      expect(standsAt(l, a.file, at, setAnew), l.name).toEqual({ anew: false });
      expect({ source: at!.source, file: at!.file, line: at!.line, heading: at!.heading, where: at!.where }, l.name)
        .toEqual({ source: 'addendum', file: a.file, line: l.line, heading: a.heading, where: { file: WHERE, line: a.rows[0]!.line } });
      expect(is!.raw, l.name).toBe(l.written);
    }
    for (const n of Object.keys(prov)) if (prov[n]!.file === a.file) expect(a.listed.map((l) => l.name), n).toContain(n);
  }, READS_CARRIED_FILES_MS);

  it('holds the addendum\'s own count: so many in all, so many new, so many of the older addendum it names set anew', () => {
    const s = said();
    expect(s, `${a.file}: the sentence of the count under ${a.heading}`).not.toBeNull();
    const [, all, fresh, again, older] = s!;
    expect(count(all!), all).toBeGreaterThan(0);
    expect(a.listed).toHaveLength(count(all!));
    const anew = anewHere();
    expect(anew).toHaveLength(count(again!));
    expect(a.listed.filter((l) => !anew.some((x) => x.name === l.name))).toHaveLength(count(fresh!));
    expect(count(fresh!) + count(again!)).toBe(count(all!));
    for (const x of anew) {
      // each is a line of this list, and the line it set anew is a line of the addendum the sentence names
      expect(a.listed.filter((l) => l.name === x.name && l.line === x.by.line), x.name).toHaveLength(1);
      expect(x.file.split('/').pop()!.startsWith(`${older}-`), `${x.name}: ${x.file}`).toBe(true);
      expect(lines(x.file)[x.line - 1]!.startsWith(`- \`${x.name}\` = `), `${x.file} line ${x.line}`).toBe(true);
    }
    // a new one is no line of any older addendum
    for (const l of a.listed) if (!anew.some((x) => x.name === l.name)) expect(setAnew.filter((x) => x.name === l.name), l.name).toHaveLength(0);
  }, READS_CARRIED_FILES_MS);

  it('holds lengths in seconds ("each a length in seconds"), the unit written in the value and said by the name\'s end; a start may be the first step, a length is above nought', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    for (const l of a.listed) {
      expect(held[l.name]!.kind, l.name).toBe('number');
      expect(held[l.name]!.unitInValue, `${l.name}: ${l.written}`).toBe('s');
      expect(l.name.endsWith('_s'), l.name).toBe(true);
      if (l.name.endsWith('_from_s')) expect(num(l.name), l.name).toBeGreaterThanOrEqual(0);
      else expect(num(l.name), l.name).toBeGreaterThan(0);
    }
  }, READS_CARRIED_FILES_MS);

  it('holds what the addendum says of the older values: each is the older line\'s own writing, and the end it says stays is the same sum before and after', () => {
    const anew = anewHere();
    expect(anew.length).toBeGreaterThan(0);
    const what = under().find((t) => t.startsWith('What each is.'));
    expect(what, 'the sentence "What each is."').toBeDefined();
    const older = said()![4]!;
    const was: Record<string, number> = {};
    for (const x of anew) {
      // "`name`: ... (0.08 s in addendum 037)."
      const m = new RegExp(`\`${x.name}\`: [^\`]*?\\((\\d+(?:\\.\\d+)?) s in addendum ${older}\\)`).exec(what!);
      expect(m, `the older value of ${x.name} in the addendum's words`).not.toBeNull();
      const written = /^- `[^`]+` = (\d+(?:\.\d+)?) s$/.exec(lines(x.file)[x.line - 1]!);
      expect(written, `${x.file} line ${x.line}`).not.toBeNull();
      expect(Number(m![1]), `${x.name}: the older line says ${written![1]} s`).toBe(Number(written![1]));
      was[x.name] = Number(written![1]);
      expect(num(x.name), `${x.name} is set anew to another value`).not.toBe(was[x.name]);
    }
    // "with the later start the last spark dies at 0.78 s, as it did": a start and the length beside it
    const end = /the last spark dies at (\d+(?:\.\d+)?) s, as it did/.exec(what!);
    expect(end, 'the sentence of the end that stays').not.toBeNull();
    const from = anew.find((x) => x.name.endsWith('_from_s')), length = anew.find((x) => from && x.name === from.name.replace(/_from_s$/, '_s'));
    expect(from && length, 'a start set anew with its length set anew beside it').toBeTruthy();
    expect(num(from!.name) + num(length!.name), 'the end today').toBeCloseTo(Number(end![1]), 9);
    expect(was[from!.name]! + was[length!.name]!, 'the end as the older addendum had it').toBeCloseTo(Number(end![1]), 9);
    expect(num(from!.name), 'the later start').toBeGreaterThan(was[from!.name]!);
  }, READS_CARRIED_FILES_MS);

  it('holds each setting named in code marks by a numbered rule of the addendum', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    for (const l of a.listed) {
      expect(a.text.filter((t) => /^\d+\. /.test(t) && t.includes(`\`${l.name}\``)).length, `a rule that names ${l.name}`).toBeGreaterThan(0);
    }
  }, READS_CARRIED_FILES_MS);
});
