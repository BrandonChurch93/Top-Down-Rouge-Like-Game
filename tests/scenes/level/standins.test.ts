import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { LAND_STAND_INS } from '../../../src/scenes/level/lands';
import { STAND_INS, standInsMarkdown } from '../../../src/scenes/level/standins';
import { STAND_IN_FLAG_COLOUR as TEST_SCENE_FLAG } from '../../../src/scenes/test/standins';
import { STAND_IN_FLAG_COLOUR } from '../../../src/scenes/level/standin-style';

const FOLDER = 'src/scenes/level';

function files(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...files(path));
    else out.push(path);
  }
  return out;
}

/**
 * A test that reads the files of the tree: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own).
 * No number of the game.
 */
const FILES_TEST_MS = 60_000;

describe('the stand-ins of a level\'s scene', () => {
  it('lists each stand-in once, with what it stands for and what ends it', () => {
    const ids = STAND_INS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of STAND_INS) {
      // Words in small letters; a land's floor ends in the land's own code of the data.
      const land = LAND_STAND_INS.includes(s) ? s.id.slice(s.id.lastIndexOf('.') + 1) : '';
      if (land !== '') expect(levels.some((l) => l.code === land), s.id).toBe(true);
      expect(land === '' ? s.id : s.id.slice(0, -land.length - 1)).toMatch(/^level(\.[a-z]+)+$/);
      expect(s.what.trim().length).toBeGreaterThan(0);
      expect(s.endsWhen.trim().length).toBeGreaterThan(0);
      expect(`${s.what}${s.endsWhen}`).not.toMatch(/[|\n]/);
    }
  });

  it('holds STAND-INS.md equal to the list of the code', () => {
    expect(readFileSync(`${FOLDER}/STAND-INS.md`, 'utf8')).toBe(standInsMarkdown());
  }, FILES_TEST_MS);

  it('flags in the one flag colour of the build', () => {
    expect(STAND_IN_FLAG_COLOUR).toBe(TEST_SCENE_FLAG);
  });
});

describe('the folder of a level\'s scene', () => {
  const all = files(FOLDER);
  const code = all.filter((f) => /\.(ts|mjs|js|html)$/.test(f));
  const text = (f: string) => readFileSync(f, 'utf8');
  /** A file's code with its comments taken out. */
  const strip = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1').replace(/<!--[\s\S]*?-->/g, '');
  const bare = (f: string) => strip(text(f));

  it('keeps the model, the kinds and the table free of PixiJS', () => {
    for (const name of ['model.ts', 'kinds.ts', 'table.ts', 'standins.ts', 'standin-style.ts']) {
      expect(bare(`${FOLDER}/${name}`), name).not.toMatch(/from\s+['"]pixi\.js['"]|import\(['"]pixi\.js/);
      expect(bare(`${FOLDER}/${name}`), name).not.toMatch(/from\s+['"]\.\/(view|shapes)['"]/);
    }
  }, FILES_TEST_MS);

  it('holds no picture file, no typeface and no outside address', () => {
    for (const f of all) expect(f, 'a file of the scene').toMatch(/\.(ts|mjs|md|html)$/);
    for (const f of code) {
      const src = bare(f);
      // The still script serves the dev page on this machine alone: its own address is no outside address.
      expect(src, f).not.toMatch(/https?:\/\/(?!127\.0\.0\.1[:/`'"$])/);
      expect(src, f).not.toMatch(/\b(BitmapText|HTMLText|TextStyle|fontFamily|FontFace|fillText|strokeText)\b|font-family|@font-face|new Text\(/);
      // The still script writes PNG stills under out/work/scene/ and reads none; no other file names a picture.
      if (f !== `${FOLDER}/dev/still.mjs`) expect(src, f).not.toMatch(/\.(png|jpe?g|webp|gif|svg|avif|woff2?|ttf|otf)['"`]/);
      expect(src, f).not.toMatch(/\b(fetch|XMLHttpRequest|WebSocket|localStorage|sessionStorage|indexedDB)\b/);
    }
  }, FILES_TEST_MS);

  it('keeps its dev page out of the built site: nothing outside the folder names it', () => {
    const outside = [...files('src').filter((f) => !f.startsWith(FOLDER)), 'index.html', 'vite.config.ts'].filter((f) => /\.(ts|mjs|js|html)$/.test(f));
    // What is held: no file outside the folder reaches the dev folder, by an import, a dynamic import, a
    // glob, an address or an entry of the page or the build. So the path may stand in no code of theirs;
    // a comment that names it reaches nothing and is not read.
    const NAMES_DEV = /scenes\/level\/dev|level\/dev\//;
    for (const f of outside) expect(bare(f), relative('.', f)).not.toMatch(NAMES_DEV);
    // The reading itself: each way of reaching the folder is seen, a comment that names it is not.
    for (const reach of [
      "import { rideInputs } from '../scenes/level/dev/ride';",
      "import type { Dev } from './level/dev/demo-state';",
      "const page = await import('./scenes/level/dev/main');",
      "const all = import.meta.glob('./scenes/level/dev/*.ts');",
      "const at = new URL('./scenes/level/dev/index.html', import.meta.url);",
      '<script type="module" src="./src/scenes/level/dev/main.ts"></script>',
    ]) expect(strip(reach), reach).toMatch(NAMES_DEV);
    for (const word of [
      '// The dev page is src/scenes/level/dev/ride.ts: not built.',
      '/* see src/scenes/level/dev/ */ const n = 0;',
      ' * a row of level/dev/demo-state.ts',
      '<!-- src/scenes/level/dev/index.html is no entry -->',
    ]) expect(strip(word.startsWith(' *') ? `/**\n${word}\n */` : word), word).not.toMatch(NAMES_DEV);
    // The scene itself does not reach into its dev folder.
    for (const f of code.filter((c) => !c.startsWith(`${FOLDER}/dev/`))) expect(bare(f), f).not.toMatch(/from\s+['"]\.\/dev\//);
  }, FILES_TEST_MS);
});
