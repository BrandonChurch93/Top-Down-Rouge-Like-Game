// The Title's painting, WORKING PICTURES (O1228; the lead's rulings of Dec 4, 2026, 11:29 and 11:30 PM MT): four
// cuts, one a judged window, made by assets-src/ui-kit/title/make.py from the takes under original/takes/. Held
// here: a cut is its window's shape, none wider or taller than the most a side may be, each what the script
// gives; and NONE IS BOUND: no row of the kit's record or of its binds names one, so no window of the game
// fetches or decodes one, until the lead's word (a row gets a word of its window's family first).
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, SIDE_MOST, SRC, sizeOf } from '../../../pipeline/art/ui_kit.mjs';

/** The limit of a test that reads carried files and decodes pictures (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
const TITLE = 'title';
const TRIAL = 'trial.json';
/** A cut's name by its window of config/showcase.json (make.py, `NAMES`). */
const NAMES: Record<string, string> = { wide: 'wide', ipad: 'ipad', phoneUpright: 'upright', phoneSideways: 'sideways' };

type Window = { width: number; height: number };
type Row = { file: string; size: [number, number]; frame: { x: number; y: number; w: number; h: number }; kind: string; status: string; from: string };

const read = (path: string): unknown => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const windows = (read('config/showcase.json') as { windows: Record<string, Window | string> }).windows;
const trial = read(`${SRC}/${TITLE}/${TRIAL}`) as { note: string; parts: Record<string, Row> };

describe('the Title\'s painting, working pictures bound in no row', { timeout: READS_MS }, () => {
  it('holds one cut a judged window, of the window\'s shape and no side over the most a side may be', () => {
    expect(Object.keys(trial.parts).sort()).toEqual(Object.values(NAMES).map((n) => `art.title.${n}`).sort());
    for (const [key, name] of Object.entries(NAMES)) {
      const win = windows[key] as Window;
      const row = trial.parts[`art.title.${name}`]!;
      const by = Math.min(1, SIDE_MOST / Math.max(win.width, win.height));
      expect(row.size, name).toEqual([Math.round(win.width * by), Math.round(win.height * by)]);
      expect(Math.max(...row.size), name).toBeLessThanOrEqual(SIDE_MOST);
      expect(row.frame, name).toEqual({ x: 0, y: 0, w: row.size[0], h: row.size[1] });
      expect(row.from, name).toBe(`${SRC}/${TITLE}/art.title.${name}.webp`);
      // the file's own header says the size the row says
      expect(sizeOf(readFileSync(join(ROOT, row.from)), row.from), name).toEqual(row.size);
      expect(row.status, name).toBe('not approved');
    }
  });

  it('binds none of them: no row of the kit\'s record, of its binds or of the register that ships names a Title cut', () => {
    for (const file of [`${SRC}/kit.json`, `${SRC}/binds.json`, `${SRC}/part.json`, 'public/assets/ui/kit/register.json']) {
      const text = readFileSync(join(ROOT, file), 'utf8');
      expect(text.includes('art.title'), file).toBe(false);
      expect(text.includes(`${TITLE}/art.`), file).toBe(false);
    }
    // the trial's rows say what they are, and their files lie in a folder no row of the pack names
    expect(trial.note).toContain('bound in NO row of the game');
    for (const row of Object.values(trial.parts)) expect(row.file.startsWith('trial/'), row.file).toBe(true);
  });

  it('holds in the folder what the scripts write and nothing else', () => {
    const walk = (dir: string): string[] => readdirSync(join(ROOT, SRC, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
    const guides = [...readFileSync(join(ROOT, SRC, TITLE, 'guide.py'), 'utf8').matchAll(/'out': '([^']+)'/g)].map((m) => `${TITLE}/guides/${m[1]}`);
    expect(guides.length).toBeGreaterThan(0);
    expect(walk(TITLE).sort()).toEqual([`${TITLE}/${TRIAL}`, `${TITLE}/make.py`, `${TITLE}/guide.py`, `${TITLE}/standin.py`, ...Object.values(NAMES).map((n) => `${TITLE}/art.title.${n}.webp`), ...guides].sort());
  });

  const pillow = spawnSync('python3', ['-c', 'import PIL'], { encoding: 'utf8' }).status === 0;
  it.skipIf(!pillow)('the kit\'s own scripts find every cut and every guide what the takes give now, where python3 with Pillow answers', () => {
    for (const script of ['make.py', 'guide.py']) {
      const ran = spawnSync('python3', [join(ROOT, SRC, TITLE, script), '--check'], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
      expect(ran.status, `${script}: ${ran.stdout}${ran.stderr}`).toBe(0);
      expect(ran.stdout, script).not.toContain('WRONG');
    }
  });
});
