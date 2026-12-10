// CASTELLAN VANE, THE FOUR SINGLE KEYS WHOSE HELM STANDS OVER THE GUARD'S, STILLED IN THE GAME BESIDE THE GUARD
// (assets-src/body-la1-castellan-vane; the mapper's row O1705: a still of the game of each of the four keys beside
// the guard, then the lead's look). Nothing is cut and no key is changed. Whether a head reads too large is a
// picture's matter, judged on the sheets; what is held here is that the keys the sheets show are the keys the helm's
// table names, that each was stilled in the game in both windows after the guard of its card, and that the sheets
// the record names lie in the folder under the kit's most bytes. No number of the game is typed: the line is read
// from the table and the windows from the settings.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..', '..');
const DIR = join(ROOT, 'assets-src', 'body-la1-castellan-vane');
const read = (...p: string[]): any => JSON.parse(readFileSync(join(DIR, ...p), 'utf8'));
/** The lead's rule: no proof over this many bytes (3 MB), a rule of the repo and no number of the game. */
const MOST_BYTES = 3_000_000;
/** The windows the lead named for a lord's stills beside the guard (Dec 5, 2026, 7:06 PM MT): wide and upright phone. */
const WINDOWS = ['wide', 'phoneUpright'];

describe("Castellan Vane, the four single keys whose helm stands over the guard's", () => {
  const table = read('proof', 'helm-table.json');
  const say = read('singles.json');
  const record = read('proof', 'singles-sheet.json');

  it('names as single the keys the table measures at or over its line on a sheet it does not name, and no other', () => {
    const over: string[] = [];
    for (const row of table.rows) {
      if (row.caught) continue;
      for (const [key, factor] of Object.entries(row.each ?? {})) if ((factor as number) >= table.caughtLine) over.push(key);
    }
    expect(over.length).toBeGreaterThan(0);
    expect([...say.single].sort()).toEqual(over.sort());
  });

  it('names each single key, and each key cut by its body, under a card whose keys begin as it does', () => {
    for (const key of [...say.single, ...(say.body ?? [])]) {
      const clip = say.clips.find((c: any) => c.keys.includes(key));
      expect(clip, key).toBeDefined();
      expect(key.startsWith(clip.card), key).toBe(true);
    }
  });

  it("holds a still of the game of each single key in both windows, after its card's guard, whole in the window", () => {
    const windows = JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')).windows;
    for (const name of WINDOWS) {
      const w = record.windows[name];
      expect(w, name).toBeDefined();
      expect([w.width, w.height]).toEqual([windows[name].width, windows[name].height]);
      for (const clip of say.clips) {
        const stills = w.stills.filter((s: any) => s.clip === clip.name);
        expect(stills[0]?.key, `${name} ${clip.name}`).toBe(clip.guard);
        for (const key of clip.keys) {
          const s = stills.find((x: any) => x.key === key);
          expect(s, `${name} ${key}`).toBeDefined();
          expect(s.cellMeetsTheWindowsEdge, `${name} ${key}`).toBe(false);
          if (say.single.includes(key)) expect(s.helmOverTheGuard, `${name} ${key}`).toBe(record.helmOverTheGuard[key]);
          else expect(s.bodyOverTheGuard, `${name} ${key}`).toBe(record.bodyOverTheGuard[key]);
        }
      }
    }
  });

  // THE CUT (the lead's rulings of Dec 6, 2026, 3:17 AM MT): the sheets are made anew after it, and say so
  // THE PIKES' TELL 2 (my pick in the T51 hand-in; the lead, Dec 6, 2026, 4:23 AM MT: "yes, cut by code by its body's factor
  // in T52"): a key cut by its body's factor is stilled and said as the single keys are
  it('says of each single key, and of each key cut by its body, the cut keys.json holds for it, and names the hand-in its bare rows set beside it', () => {
    const spec = read('keys.json');
    const named: string[] = [...say.single, ...(say.body ?? [])];
    expect((say.body ?? []).length).toBeGreaterThan(0);
    const cut: Record<string, number> = {};
    for (const row of Object.values(spec.headOver) as any[]) for (const [k, v] of Object.entries(row.keys ?? {})) if (named.includes(k)) cut[k] = v as number;
    expect(Object.keys(cut).sort()).toEqual([...named].sort());
    expect([...(record.body ?? [])].sort()).toEqual([...say.body].sort());
    const table = read('proof', 'body-table.json');
    for (const k of say.body) expect(record.bodyOverTheGuard?.[k], k).toBe(table.rows.find((r: any) => r.key === k).bodyOverTheGuard);
    expect(record.cutBy).toEqual(cut);
    expect(record.was).toMatch(/^[0-9a-f]{40}$/);
    for (const name of WINDOWS) for (const s of record.windows[name].stills) expect(s.cutBy, `${name} ${s.key}`).toBe(cut[s.key]);
    for (const sheet of record.sheets) expect(sheet.file, sheet.file).toContain('cut smaller by code');
  });

  it('holds every sheet its record names, of the bytes it says, under the most a proof may weigh', () => {
    expect(record.sheets.length).toBeGreaterThan(0);
    for (const sheet of record.sheets) {
      const p = join(DIR, sheet.file);
      expect(existsSync(p), sheet.file).toBe(true);
      expect(statSync(p).size).toBe(sheet.bytes);
      expect(sheet.bytes).toBeLessThan(MOST_BYTES);
      expect(sheet.file.endsWith('.jpg') && sheet.file.includes('Dusk Knight - '), sheet.file).toBe(true);
    }
  });
});
