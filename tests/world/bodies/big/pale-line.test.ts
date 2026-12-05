// The standing pale line on the big bodies' baked outline (the lead's ruling of Dec 4, 2026, 2:47 PM MT, "THE
// OUTLINE, RULED": "THE STANDING PALE LINE GOES FROM EVERY BODY AND FROM THE KNIGHT. The dark edge stays as it is";
// point 2: the bakers "lay the pale band at that strength, read by name, nothing typed; the edge frames baked anew").
// The strength is the data's setting `edge_ivory_strength` (the data agent's mail of 3:11 PM MT: "multiply the pale
// band's share of a pixel by it. At 1 a frame is the frame as it was; at 0 it carries no pale line").
// What is said here is said of the pixels of every edge frame of the giants' painter's parts: a frame holds a pixel
// that is not the dark edge's colour if and only if the strength is above nothing. The dark edge itself is asked
// too: every frame still holds it. The bakers are src/world/bodies/big/dev/build.py and the five derive.py named
// below; a part of the bodies' builder's or the knight's is asked by its own owner's test.
// The setting is read from the made data's file by its name and not through src/data's typed door, so that this
// file compiles on a tree the data's sha has not reached; there the first test fails and says why.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import lines from '../../../../src/world/bodies/plan-lines.json';
import { readPng } from '../png';

const ROOT = join(__dirname, '..', '..', '..', '..');
const STRENGTH = 'edge_ivory_strength';
const BUILD = 'src/world/bodies/big/dev/build.py';
/** The parts of the giants' painter that were cut before build.py and are baked by a derive.py of their own folder. */
const OWN_BAKER = [
  'body-la1-giant-boar-raider', 'body-la1-siege-breaker-ogre', 'body-la1-ironclad-captain', 'body-la1-houndmaster',
  'body-la1-battering-rammer',
];

/** The time a test that decodes pictures may take (the lead's rule of Dec 4, 2026, 1:22 AM MT): every edge frame of
 * every big body. A time of the test runner, no number of the game. */
const PICTURES_MS = 240_000;
/** The time a test that reads a carried file may take. A time of the test runner. */
const FILE_MS = 60_000;

const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8')) as Record<string, { value: unknown } | undefined>;
const strength = settings[STRENGTH]?.value;
const dark = (lines.values.edge_dark_rgb.value as string).replace('#', '');
const darkRgb = [0, 2, 4].map((i) => parseInt(dark.slice(i, i + 2), 16));

const parts = readdirSync(join(ROOT, 'assets-src')).filter((name) => {
  const marks = join(ROOT, 'assets-src', name, 'marks.json');
  if (!existsSync(join(ROOT, 'assets-src', name, 'edge'))) return false;
  if (OWN_BAKER.includes(name)) return true;
  return existsSync(marks) && (JSON.parse(readFileSync(marks, 'utf8')) as { made_by?: string[] }).made_by?.includes(BUILD) === true;
}).sort();

describe('the standing pale line on the big bodies\' baked outline', () => {
  it('the data holds its strength by name, a number', () => {
    expect(settings[STRENGTH], `src/data/settings.json holds no ${STRENGTH}: the data's sha is not in this tree`).toBeDefined();
    expect(typeof strength).toBe('number');
  }, FILE_MS);

  it('every part baked by a derive.py of its own stands with its edge frames, and build.py bakes some', () => {
    for (const name of OWN_BAKER) expect(parts, name).toContain(name);
    expect(parts.length).toBeGreaterThan(OWN_BAKER.length);
  }, FILE_MS);

  it.each(parts)('%s: an edge frame holds a pixel off the dark edge\'s colour only if the strength is above nothing; the dark edge stands in every frame', (name) => {
    const dir = join(ROOT, 'assets-src', name, 'edge');
    const files = readdirSync(dir).filter((f) => f.endsWith('.png')).sort();
    expect(files.length).toBeGreaterThan(0);
    const withPale: string[] = [], noDark: string[] = [];
    for (const file of files) {
      const { rgba } = readPng(join(dir, file));
      let pale = 0, darkPx = 0;
      for (let i = 0; i < rgba.length; i += 4) {
        if (rgba[i + 3] === 0) continue;
        if (rgba[i] === darkRgb[0] && rgba[i + 1] === darkRgb[1] && rgba[i + 2] === darkRgb[2]) darkPx++;
        else pale++;
      }
      if (pale > 0) withPale.push(file);
      if (darkPx === 0) noDark.push(file);
    }
    expect(noDark).toEqual([]);
    expect(typeof strength).toBe('number');
    expect(withPale).toEqual((strength as number) > 0 ? files : []);
  }, PICTURES_MS);
});
