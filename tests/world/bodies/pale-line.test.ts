// THE STANDING PALE LINE OF A BODY'S BAKED EDGE (the lead's ruling of Dec 4, 2026, 2:47 PM MT, on Brandon's
// question of 2:20 PM MT: "THE STANDING PALE LINE GOES FROM EVERY BODY AND FROM THE KNIGHT. The dark edge stays
// as it is: colour, width, place."; "it is made so that it can come back without a painting"; "your baking
// scripts ... lay the pale band at that strength, read by name, nothing typed").
// The strength is the data's (`edge_ivory_strength` of src/data/settings.json, 0 to 1); derive.py multiplies the
// ivory companion's share of a pixel by it and moves nothing else. What is said here is said of the frames as
// they lie in assets-src/<part>/edge/, pixel by pixel: at 0 no pixel of them is pale; above 0 the pale line stands.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { readPng } from './png';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const BODIES = ['body-la1-boar-raider', 'body-la1-gargoyle-hound', 'body-la1-boar-raider-elite', 'body-la1-gargoyle-hound-elite', 'body-la1-ogre-knight'] as const;
const lines = (JSON.parse(readFileSync(join(ROOT, 'src/world/bodies/plan-lines.json'), 'utf8')) as { values: Record<string, { value: number | string }> }).values;
const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8')) as Record<string, { value: unknown } | undefined>;
const STRENGTH = 'edge_ivory_strength';
const rgbOf = (name: string): [number, number, number] => {
  const hex = String(lines[name]!.value).replace('#', '');
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
};

describe('the standing pale line\'s strength', () => {
  it('is a number of the data, 0 to 1, and the pale line\'s colour and width stay beside it (others read them)', () => {
    const s = settings[STRENGTH]?.value;
    expect(typeof s).toBe('number');
    expect(s as number).toBeGreaterThanOrEqual(0);
    expect(s as number).toBeLessThanOrEqual(1);
    expect(typeof settings['edge_ivory_rgb']?.value).toBe('string');
    expect(settings['edge_ivory_L']?.value as number).toBeGreaterThan(0);
  });
});

describe.each(BODIES)('%s: the standing pale line of its baked edge frames', (partName) => {
  const dir = join(ROOT, 'assets-src', partName);
  const strength = Number(settings[STRENGTH]?.value);
  const dark = rgbOf('edge_dark_rgb');
  const pale = rgbOf('edge_ivory_rgb');
  /** How far a colour stands from the dark edge's on the way to the pale line's: 0 the dark, 1 the pale. */
  const span = pale.map((c, k) => c - dark[k]!);
  const most = span.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);
  const axis = span.indexOf(most);

  it('at the strength 0 every pixel of every edge frame is the dark edge\'s own colour; above 0 the pale line stands in every frame', () => {
    const files = readdirSync(join(dir, 'edge')).filter((n) => n.endsWith('.png')).sort();
    expect(files.length).toBeGreaterThan(0);
    const paleIn: string[] = [];
    const noPaleIn: string[] = [];
    for (const file of files) {
      const edge = readPng(join(dir, 'edge', file));
      let notDark = 0;
      let laid = 0;
      for (let p = 0; p < edge.width * edge.height; p++) {
        if (edge.rgba[p * 4 + 3]! === 0) continue;
        laid++;
        // a pixel's share of pale: its place between the dark edge's colour and the pale line's (derive.py mixes the two by their shares)
        const share = (edge.rgba[p * 4 + axis]! - dark[axis]!) / most;
        if (share > 0) notDark++;
      }
      expect(laid, `${file}: no edge laid`).toBeGreaterThan(0);
      if (notDark > 0) paleIn.push(`${file.slice(0, -4)}: ${notDark} px`);
      else noPaleIn.push(file.slice(0, -4));
    }
    if (strength === 0) expect(paleIn, `${partName}: frames that still hold pale pixels`).toEqual([]);
    else expect(noPaleIn, `${partName}: frames with no pale pixel at the strength ${strength}`).toEqual([]);
  });
});
