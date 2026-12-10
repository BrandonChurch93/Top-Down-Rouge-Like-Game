// NO LIGHT OF THE CHEST'S SHOW ENDS IN A HARD EDGE INSIDE THE WINDOW (G2, Dec 9, 2026, seen on the stills of a walk
// of the look sample, Borderland Keep level 1, the first chest, the computer and the upright phone: while the
// pillar of light rises from the open chest its top is a straight bright edge across its whole breadth, a box of
// light over the chest; kit/addenda/030-the-chests-show.md: "a single light column"). The pure drawer
// (src/ui/chest-show-look.ts) gives each light as corners with a strength; a list's highest corners are where
// its light ends upward. Held here: on every step of every part, for a chest of every count, with and without
// the schedule's flash and under Reduce Motion, the highest corners of every list that stand inside the window
// are dark: a light goes over into nothing there, or it has left the window.
// No number of the game is typed: the window, the boxes and the lengths below are made up for the test.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { settings } from '../../src/data/index';
import { chestShowLook } from '../../src/ui/chest-show-look';
import type { ChestShowLights, ChestShowPart, ChestShowPlaces, ChestShowShares } from '../../src/ui/chest-show-look';
import type { Rect } from '../../src/ui/window-rule';

/** A made-up window and a made-up moment's length in steps: the test's own, not the game's. */
const WINDOW = { width: 1600, height: 900 };
const STEPS = 40;
const TWICE = 2;
/** How near two figures of a look are held (window pixels and shares). */
const NEAR = 1e-6;
/** How many faults a red test shows of all it found. */
const SHOWN = 12;
const PARTS: readonly ChestShowPart[] = ['lands', 'lid', 'rise', 'lock', 'peak', 'calm'];
/** The counts of places a chest may hold, as the data names them. */
const COUNTS = Object.keys(settings.chest_odds.value as Record<string, number>).map(Number).sort((a, b) => a - b);

const rect = (x: number, y: number, width: number, height: number): Rect => ({ x, y, width, height });
/** A made-up page: a chest low in the middle, `n` items in a row over it, the counter's coin in a corner. */
function page(n: number): ChestShowPlaces {
  const wide = WINDOW.width / (n + TWICE);
  const side = wide / TWICE;
  return {
    chest: rect(WINDOW.width / TWICE - side, WINDOW.height - side * TWICE, side * TWICE, side * TWICE * (TWICE + 1) / (TWICE + TWICE)),
    items: Array.from({ length: n }, (_, i) => ({ place: i, rect: rect(wide * (i + 1), WINDOW.height / (TWICE + TWICE), side, side) })),
    coin: rect(WINDOW.width - side, WINDOW.height - side / TWICE, side / (TWICE + TWICE), side / (TWICE + TWICE)),
    window: WINDOW,
  };
}
function shares(part: ChestShowPart, step: number, more: Partial<ChestShowShares> = {}): ChestShowShares {
  return { part, step, steps: STEPS, place: part === 'lock' ? 0 : null, count: 1, sinceFlash: null, rays: false, steady: false, ...more };
}
/** Where a list's light ends upward: the height of its highest corners and the strongest light among them. */
function head(l: ChestShowLights): { y: number; light: number } | null {
  if (l.strength.length === 0) return null;
  const ys = l.strength.map((_, i) => l.positions[i * TWICE + 1]!);
  const y = Math.min(...ys);
  // A list whose corners all stand at one height is a line: it lights no pixel.
  if (Math.max(...ys) - y <= NEAR) return null;
  return { y, light: Math.max(...l.strength.filter((_, i) => ys[i]! <= y + NEAR)) };
}

describe('no light of the chest\'s show ends in a hard edge inside the window', () => {
  it('THE HIGHEST CORNERS of every list are dark where they stand inside the window, on every step of every part', () => {
    const faults: { at: string; light: number }[] = [];
    let looks = 0;
    for (const n of COUNTS) for (const more of [{}, { sinceFlash: 0 }, { rays: true, sinceFlash: 0 }, { steady: true }]) {
      const places = page(n);
      for (const part of PARTS) for (let place = 0; place < (part === 'lock' ? n : 1); place++) for (let step = 0; step < STEPS; step++) {
        const look = chestShowLook(shares(part, step, { count: n, ...(part === 'lock' ? { place } : {}), ...more }), places);
        looks++;
        for (const [name, l] of [['back', look.back], ['front', look.front], ['top', look.top]] as const) {
          const top = head(l);
          if (top !== null && top.y > NEAR && top.light > NEAR) faults.push({ at: `${part} step ${step} of ${STEPS}, a chest of ${n}, ${JSON.stringify(more)}: ${name} ends at ${top.y.toFixed(0)} of ${WINDOW.height}`, light: top.light });
        }
      }
    }
    faults.sort((a, b) => b.light - a.light);
    console.log(`the show's lights: ${looks} looks; ${faults.length} with a light that ends lit inside the window${faults.length === 0 ? '' : `, the strongest ${faults[0]!.light.toFixed(2)} (${faults[0]!.at})`}`);
    expect(looks).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN).map((f) => `${f.at}, light ${f.light.toFixed(2)}`)).toEqual([]);
  });
});
