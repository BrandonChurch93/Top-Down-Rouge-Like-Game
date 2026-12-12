// THE LEVEL'S LIGHT IS LAID IN THE GAME (row O2932 of work/OWED.md; the keeper's LOT WF of Dec 12, 2026).
//
// What the kit plans (kit/03-METHOD.md l.152): "the painted field, one light pass over it in which the player's
// weapons light the ground and the bodies near them, coded shadows, and a grade for each land."
// What is built: src/world/light/index.ts, `createLevelLight` (the light of a level, land 1 has its look:
// src/core/look/index.ts, PRESETS); and the scene's slot for it, src/contracts/level-scene.ts, `setLight?`
// ("With none set the picture is as it is without a light pass"), src/scenes/level/view.ts, `setLight`.
// What this file asks: that the GAME hands the one to the other. The scene of a ride is made by src/app
// (game.ts, `createLevelScene()`) and is handed on by src/app alone, so the line that lays the light is a line
// of src/app: one that names `createLevelLight` (by whatever door it is handed out), and one that calls `setLight(`.
//
// It reads the source and boots nothing: a file of src/app is read whole, its comments taken out, and the two
// names are sought in what is left. It does not say WHERE the line belongs nor when the light is set (at boot,
// at a level's start): that is the app's builder's. A test that boots the game and asks the scene for its light
// is the better one and is his to put in this one's place.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const APP = resolve('src/app');

/** Every .ts and .mts file under a folder. */
const filesOf = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  if (statSync(path).isDirectory()) return filesOf(path);
  return /\.m?ts$/.test(name) ? [path] : [];
});

/** A file's text without its comments: the blocks, then what follows `//` to the line's end (a `://` is kept). */
const codeOf = (path: string): string => readFileSync(path, 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|[^:])\/\/.*$/gm, '$1');

const files = filesOf(APP).map((path) => ({ name: relative(resolve('.'), path), code: codeOf(path) }));

describe('the level\'s light is laid in the game (O2932): src/app hands the light of src/world/light to the scene', () => {
  it('reads the files of src/app', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it('a file of src/app makes the light: it names createLevelLight (src/world/light/index.ts)', () => {
    const makers = files.filter((f) => /\bcreateLevelLight\b/.test(f.code)).map((f) => f.name);
    expect(makers, 'no file of src/app names createLevelLight: the light is built and no ride has it').not.toEqual([]);
  });

  it('a file of src/app hands a light to the scene: it calls setLight(', () => {
    const callers = files.filter((f) => /\.setLight\s*(\?\.)?\s*\(/.test(f.code)).map((f) => f.name);
    expect(callers, 'no file of src/app calls setLight(: the scene\'s light stays null in a ride (src/scenes/level/view.ts, `private light`)').not.toEqual([]);
  });
});
