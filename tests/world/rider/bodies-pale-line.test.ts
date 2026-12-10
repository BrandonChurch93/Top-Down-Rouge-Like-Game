// THE STANDING PALE LINE OF THE TWO BODIES THE KNIGHT'S PAINTER CUT (assets-src/body-la1-brigand-crossbowman and
// assets-src/body-la1-warhorn-herald; kit/addenda/027-the-outlines-pale-line.md, rule 1: `The standing pale line
// goes from every enemy, giant, boss and lord and from the knight, on every land. Its strength is 0: none is laid`;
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
const held = settings as unknown as Record<string, { value: unknown } | undefined>;
const STRENGTH = held[NAME]!.value as number;
const rgbOf = (name: string): number[] => {
  const h = String(held[name]!.value).replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const DARK = rgbOf('edge_dark_rgb');
const PALE = rgbOf('edge_ivory_rgb');

/** A frame's inked pixels, and how many of them stand off the dark edge's own colour on the way to the pale line's. */
function inkOf(rel: string): { inked: number; pale: number } {
  const p = decodePng(readFileSync(join(ROOT, rel)), rel) as { width: number; height: number; data: Uint8Array };
  let inked = 0, pale = 0;
  for (let i = 0; i < p.data.length; i += 4) {
    if (p.data[i + 3]! === 0) continue;
    inked += 1;
    let off = false;
    for (let c = 0; c < 3; c += 1) if (p.data[i + c]! !== DARK[c]! && Math.sign(p.data[i + c]! - DARK[c]!) === Math.sign(PALE[c]! - DARK[c]!)) off = true;
    if (off) pale += 1;
  }
  return { inked, pale };
}

describe.each(BODIES)('%s: the standing pale line of its baked edge frames', (part) => {
  const frames = readdirSync(join(ROOT, 'assets-src', part, 'edge')).filter((n) => n.endsWith('.png')).sort();

  it('is laid at the data\'s named strength in every edge frame: at 0 every inked pixel is the dark edge\'s own colour, above 0 some are paler', () => {
    expect(frames.length).toBeGreaterThan(0);
    const paleIn: string[] = [];
    const noPaleIn: string[] = [];
    for (const name of frames) {
      const ink = inkOf(`assets-src/${part}/edge/${name}`);
      expect(ink.inked, `${name}: no edge laid`).toBeGreaterThan(0);
      if (ink.pale > 0) paleIn.push(`${name.slice(0, -4)}: ${ink.pale} px`);
      else noPaleIn.push(name.slice(0, -4));
    }
    if (STRENGTH === 0) expect(paleIn, `${part}: frames that still hold pale pixels`).toEqual([]);
    else expect(noPaleIn, `${part}: frames with no pale pixel at the strength ${STRENGTH}`).toEqual([]);
  });

  it('its bake reads the strength from the data by its name', () => {
    const script = readFileSync(join(ROOT, 'assets-src', part, 'derive.py'), 'utf8');
    expect(script).toContain(`'${NAME}'`);
    expect(script).toContain('src/data/settings.json');
  });
});
