// THE LEVEL'S LIGHT IS LAID IN THE GAME WHEN IT IS OFFERED, AND NOT BEFORE (row O3350 of work/OWED.md; the
// lead's ruling sa123 (7) of Dec 12, 2026, 6:11 AM MT: the row stands HELD ON THE OFFER).
//
// What the kit plans (kit/03-METHOD.md l.152): "the painted field, one light pass over it in which the player's
// weapons light the ground and the bodies near them, coded shadows, and a grade for each land."
// What is built: src/world/light/index.ts, `createLevelLight`; and the scene's slot for it, src/contracts/
// level-scene.ts, `setLight?` ("With none set the picture is as it is without a light pass").
// WHY NO FILE OF src/app CALLS THEM TODAY, ON PURPOSE: the floors' seat offers no light. Its offer is the file
// tests/world/light/the-offer.json, whose `offered` is false (tests/world/light/flash-offer.test.ts holds why:
// no light tried holds the lead's bar on every stretch without laying a blink). The plan's own way back is
// kit/03-METHOD.md l.154.
// WHAT THIS FILE HOLDS, either way the offer reads: the game hands the light to the scene exactly when a light
// is offered. Offered and not laid is the fault floor reader 7 found (his file of Dec 12, the form of the two
// seekers below is his); laid and not offered is a light in the game that no measure let in.
//
// It reads the source and boots nothing: a file of src/app is read whole, its comments taken out, and the two
// names are sought in what is left. It does not say WHERE the line belongs nor when the light is set.
import '../ui/fit/limit-loop';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const APP = resolve('src/app');
const OFFER = resolve('tests/world/light/the-offer.json');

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
const offered = (JSON.parse(readFileSync(OFFER, 'utf8')) as { offered: unknown }).offered;
const makers = files.filter((f) => /\bcreateLevelLight\b/.test(f.code)).map((f) => f.name);
const callers = files.filter((f) => /\.setLight\s*(\?\.)?\s*\(/.test(f.code)).map((f) => f.name);

describe('the level\'s light is laid in the game when it is offered, and not before (O3350)', () => {
  it('reads the files of src/app and the offer', () => {
    expect(files.length).toBeGreaterThan(0);
    expect(typeof offered, 'the-offer.json says whether a light is offered, yes or no').toBe('boolean');
  });

  it('a file of src/app makes the light (it names createLevelLight) exactly when a light is offered', () => {
    expect(makers.length > 0, `offered: ${String(offered)}; the files of src/app that name createLevelLight: ${makers.join(', ') || 'none'}`).toBe(offered);
  });

  it('a file of src/app hands a light to the scene (it calls setLight) exactly when a light is offered', () => {
    expect(callers.length > 0, `offered: ${String(offered)}; the files of src/app that call setLight(: ${callers.join(', ') || 'none'}`).toBe(offered);
  });
});
