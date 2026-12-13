// THE STANDING PALE LINE OF THE TWO BODIES THE KNIGHT'S PAINTER CUT (assets-src/body-la1-brigand-crossbowman and
// assets-src/body-la1-warhorn-herald; kit/addenda/027-the-outlines-pale-line.md, rule 1: `The standing pale line
// goes from every enemy, giant, boss and lord and from the knight, on every land. Its strength is 0: none is laid`;
// rule 2: `The dark edge stays as the plan has it`;
// rule 5: `The bakers lay the band at the value read by name ... Nothing is typed, no body is painted again and no
// take is made. The value can go back to 1 with a bake and no painting`).
// What is held here is read from the frames as they lie in each folder's edge/ and from each folder's derive.py.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { settings } from '../../../src/data/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read some tens of small pictures from the disk and ride no loop of the game.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const BODIES = ['body-la1-brigand-crossbowman', 'body-la1-warhorn-herald'] as const;
const NAME = 'edge_ivory_strength';
const DATA = 'src/data/settings.json';
const held = settings as unknown as Record<string, { value: unknown } | undefined>;
const STRENGTH = held[NAME]!.value as number;
const rgbOf = (name: string): number[] => {
  const h = String(held[name]!.value).replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const DARK = rgbOf('edge_dark_rgb');
const PALE = rgbOf('edge_ivory_rgb');

/**
 * A frame's inked pixels; how many of them stand OFF the dark edge's own colour on any channel, either way (paler
 * or darker: rule 2, and as tests/world/rider/outline.test.ts reads the knight's and the Destrier's); and how many
 * stand off it on the way to the pale line's.
 */
function inkOf(rel: string): { inked: number; off: number; pale: number } {
  const p = decodePng(readFileSync(join(ROOT, rel)), rel) as { width: number; height: number; data: Uint8Array };
  let inked = 0, off = 0, pale = 0;
  for (let i = 0; i < p.data.length; i += 4) {
    if (p.data[i + 3]! === 0) continue;
    inked += 1;
    let away = false, paler = false;
    for (let c = 0; c < 3; c += 1) {
      if (p.data[i + c]! === DARK[c]!) continue;
      away = true;
      if (Math.sign(p.data[i + c]! - DARK[c]!) === Math.sign(PALE[c]! - DARK[c]!)) paler = true;
    }
    if (away) off += 1;
    if (paler) pale += 1;
  }
  return { inked, off, pale };
}

describe.each(BODIES)('%s: the standing pale line of its baked edge frames', (part) => {
  const frames = readdirSync(join(ROOT, 'assets-src', part, 'edge')).filter((n) => n.endsWith('.png')).sort();

  it('is laid at the data\'s named strength in every edge frame: at 0 every inked pixel is the dark edge\'s own colour, above 0 some are paler', () => {
    expect(frames.length).toBeGreaterThan(0);
    const offIn: string[] = [];
    const noPaleIn: string[] = [];
    for (const name of frames) {
      const ink = inkOf(`assets-src/${part}/edge/${name}`);
      expect(ink.inked, `${name}: no edge laid`).toBeGreaterThan(0);
      if (ink.off > 0) offIn.push(`${name.slice(0, -4)}: ${ink.off} px`);
      if (ink.pale === 0) noPaleIn.push(name.slice(0, -4));
    }
    if (STRENGTH === 0) expect(offIn, `${part}: frames that hold pixels off the dark edge's own colour`).toEqual([]);
    else expect(noPaleIn, `${part}: frames with no pale pixel at the strength ${STRENGTH}`).toEqual([]);
  });

  it('its bake reads the strength from the data by its name', () => {
    // rule 5: held to the script's three written lines AS CODE, each a whole line of it (a note in its head or a
    // word it prints that says the same holds nothing): the data loaded, the name given, the strength read by it.
    const lines = readFileSync(join(ROOT, 'assets-src', part, 'derive.py'), 'utf8').split('\n').map((l) => l.trim());
    expect(lines).toContain(`SETTINGS = json.load(open(os.path.join(ROOT, '${DATA}')))`);
    expect(lines).toContain(`PALE_STRENGTH = '${NAME}'`);
    expect(lines).toContain('v = SETTINGS[PALE_STRENGTH][\'value\'] if asked is None else float(asked)');
  });
});
