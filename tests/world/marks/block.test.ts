// THE FALLING BLOCK'S GROWING SHADOW (the lead's rulings of Dec 5, 2026, 3:56 AM MT, point 3: "build each of
// yours red first on a dev lay that hands the word by hand, a sheet each, IN THE ORDER A PLAYER MEETS THEM:
// ... the falling block's growing shadow (level 4)"; card S2, game-plan/ENEMIES-bosses.md l.442: "Tell:
// Landing ring of radius 1.6 L at the rider's position; the block's shadow grows inside it as the fill
// closes, 1.0 s"; l.444 "Strike, 0.15 s: the block lands. Heavy. The block stays where it fell as a solid
// obstacle 1 L across"; game-plan/boss-cards/LA1-borderland-keep.md l.116 "Landing ring FX6-6 with the
// block's shadow growing inside it").
// Written BEFORE the painter (red first): `DROP` and the shadow did not stand when it was first run.
//
// The word that says a round mark's tell wears the falling block's shadow reaches the painter as the item's
// `mark` (numbers.ts, DROP.word): no builder of the scene writes it yet, so every item here carries it by
// hand. No picture is read. The ring's radius and the block's breadth are the kit card's by name, the
// shadow's colour, strength and soft rim the plan's contact shadow's by name (game-plan/BALANCE-feel.md
// l.216: "Contact shadow: neutral sRGB `#101112` ... opacity up to 35%, feathering to zero over `0.052 L`");
// the item's place is the test's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { kitCardNumber, kitNumber, settingNumber, settingWord } from '../../../src/data/index';
import { paintNumbers } from '../../../src/world/marks/index';
import { hazard } from '../../../src/world/marks/paint';
import { DROP } from '../../../src/world/marks/numbers';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L, the item's place, the shares of the tell it looks at, and how
// near two lengths or two strengths are one.
const POINT_L = 1 / 80;
const AT = { x: -2.3, y: 1.9 };
const SHARES = [0, 0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1];
const NEAR = 1e-9;

// The card's, by the names the role reads them by (src/sim/boss/skylord.ts, `drop`).
const R = kitCardNumber(DROP.card, 'Tell', 'radius_L');
const BLOCK_R = kitNumber(DROP.card, 'Strike', 'across_L') / 2;
// The plan's contact shadow, by the data's names.
const SHADE = parseInt(settingWord('contact_shadow_rgb').slice(1), 16);
const FULL = settingNumber('contact_shadow_alpha_pct') / 100;
const FEATHER = settingNumber('contact_shadow_feather_L');

const n = paintNumbers();

function drop(more: Partial<WorldItem> = {}): WorldItem {
  return item('hazard', { x: AT.x, y: AT.y, size: R, look: 'circle.Heavy', form: 'tell', t: 0.5, mark: DROP.word, ...more });
}
function paint(it2: WorldItem, now = 0): Part[] {
  const got = recorder(POINT_L, now);
  hazard(it2, got.sink);
  return got.parts;
}
/** The parts of the shadow's colour, as laid. */
const shadeOf = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === SHADE);
/** How broad the shadow is: the radius of its outermost disc; 0 where there is none. */
const reach = (parts: readonly Part[]): number => shadeOf(parts).reduce((r, p) => Math.max(r, p.sx), 0);
/** How dark its heart is: the strength of its discs laid one on another. */
const heart = (parts: readonly Part[]): number => 1 - shadeOf(parts).reduce((clear, p) => clear * (1 - p.alpha), 1);

describe('the tell of a round mark with the word of the falling block wears the block\'s shadow (card S2, l.442)', () => {
  it('the shadow falls on the mark\'s wash and under all else of it: the wash first, then the shadow, then the front and both edges; and less the shadow the mark is its own, part for part (no line of it is shaded)', () => {
    for (const t of SHARES) {
      const parts = paint(drop({ t }));
      const plain = paint(drop({ t, mark: undefined }));
      const isShade = (p: Part): boolean => p.colour === SHADE;
      const first = parts.findIndex(isShade);
      const k = shadeOf(parts).length;
      expect(k, `at the share ${t}`).toBeGreaterThan(0);
      expect(shadeOf(plain).length).toBe(0);
      // The shadow's parts lie together.
      expect(parts.slice(first, first + k).every(isShade), `at the share ${t}: the shadow's parts lie together`).toBe(true);
      // Before it the wash alone, and the whole wash; after it no part of the wash.
      expect(first, `at the share ${t}`).toBeGreaterThan(0);
      for (const p of parts.slice(0, first)) expect(p.colour, `at the share ${t}: before the shadow the wash alone`).toBe(n.palette.fill);
      for (const p of parts.slice(first + k)) expect(p.colour === n.palette.fill && p.alpha === parts[0]!.alpha, `at the share ${t}: no wash over the shadow`).toBe(false);
      expect(parts.length - first - k, `at the share ${t}: the front and the edges lie over it`).toBeGreaterThan(0);
      expect(parts.filter((p) => !isShade(p)), `at the share ${t}`).toEqual(plain);
    }
  });

  it('it is the game\'s contact shadow (BALANCE-feel l.216): its colour by name, no colour of the danger palette', () => {
    const danger = [n.palette.fill, n.palette.core, n.palette.bright, n.edge];
    expect(danger).not.toContain(SHADE);
    expect(shadeOf(paint(drop())).length).toBeGreaterThan(0);
  });

  it('round discs alone about the ring\'s middle (the ground is not foreshortened: the ring itself is a circle), and no more of them than the steps named', () => {
    for (const t of SHARES) {
      const shade = shadeOf(paint(drop({ t })));
      expect(shade.length).toBeLessThanOrEqual(DROP.steps);
      for (const p of shade) {
        expect(p.shape).toBe('disc');
        expect(p.x).toBeCloseTo(AT.x, 9);
        expect(p.y).toBeCloseTo(AT.y, 9);
        expect(p.sx).toBeCloseTo(p.sy, 9);
        expect(p.sx).toBeGreaterThan(0);
      }
    }
  });

  it('it grows over the tell (l.442 "grows inside it"): from the share named of the block to the block\'s own footprint, never smaller at a later share, never broader than the block (l.444 "1 L across")', () => {
    let last = 0;
    for (const t of SHARES) {
      const r = reach(paint(drop({ t })));
      expect(r, `at the share ${t}`).toBeGreaterThanOrEqual(last - NEAR);
      expect(r, `at the share ${t}`).toBeLessThanOrEqual(BLOCK_R + NEAR);
      last = r;
    }
    expect(reach(paint(drop({ t: 0 })))).toBeCloseTo(BLOCK_R * DROP.from, 9);
    expect(reach(paint(drop({ t: 1 })))).toBeCloseTo(BLOCK_R, 9);
    expect(DROP.from).toBeGreaterThan(0);
    expect(DROP.from).toBeLessThan(1);
    // It stays inside the ring it falls into.
    expect(BLOCK_R).toBeLessThan(R);
  });

  it('it darkens as the block nears: its heart from the share named of the contact shadow\'s strength to that strength whole, never above it (l.216 "opacity up to 35%")', () => {
    let last = 0;
    for (const t of SHARES) {
      const a = heart(paint(drop({ t })));
      expect(a, `at the share ${t}`).toBeGreaterThanOrEqual(last - NEAR);
      expect(a, `at the share ${t}`).toBeLessThanOrEqual(FULL + NEAR);
      last = a;
    }
    expect(heart(paint(drop({ t: 0 })))).toBeCloseTo(FULL * DROP.faintFrom, 9);
    expect(heart(paint(drop({ t: 1 })))).toBeCloseTo(FULL, 9);
    expect(DROP.faintFrom).toBeGreaterThan(0);
    expect(DROP.faintFrom).toBeLessThanOrEqual(1);
  });

  it('its rim is soft: the discs step in from its edge over the contact shadow\'s feather by name, each of one strength', () => {
    const shade = shadeOf(paint(drop({ t: 1 })));
    expect(shade.length).toBe(DROP.steps);
    const radii = shade.map((p) => p.sx).sort((a, b) => b - a);
    expect(radii[0]! - radii[radii.length - 1]!).toBeCloseTo(FEATHER, 9);
    for (let i = 1; i < radii.length; i++) expect(radii[i - 1]! - radii[i]!).toBeCloseTo(FEATHER / (DROP.steps - 1), 9);
    for (const p of shade) expect(p.alpha).toBeCloseTo(shade[0]!.alpha, 9);
  });

  it('a share out of its bounds is the nearest bound, and it reads no clock: the same parts at any tick', () => {
    expect(paint(drop({ t: -3 }))).toEqual(paint(drop({ t: 0 })));
    expect(paint(drop({ t: 7 }))).toEqual(paint(drop({ t: 1 })));
    expect(paint(drop({ t: 0.4 }), 12345)).toEqual(paint(drop({ t: 0.4 }), 0));
    expect(paint(drop({ t: 0.4, liveAt: 99 }), 12345)).toEqual(paint(drop({ t: 0.4, liveAt: 99 }), 0));
  });
});

describe('the strike (l.444 "the block lands")', () => {
  it('in the strike the shadow lies whole, as broad as the block and at the contact shadow\'s strength, on the wash and under the strike\'s lines; less the shadow the strike is its own, part for part', () => {
    const live = { form: 'live', t: 0 } as const;
    const parts = paint(drop(live));
    const plain = paint(drop({ ...live, mark: undefined }));
    const first = parts.findIndex((p) => p.colour === SHADE);
    const k = shadeOf(parts).length;
    expect(k).toBeGreaterThan(0);
    expect(first).toBeGreaterThan(0);
    expect(parts.length - first - k).toBeGreaterThan(0);
    expect(parts.filter((p) => p.colour !== SHADE)).toEqual(plain);
    expect(reach(parts)).toBeCloseTo(BLOCK_R, 9);
    expect(heart(parts)).toBeCloseTo(FULL, 9);
  });
});

describe('what the word of the falling block does not change', () => {
  it('a ring, a lane and a wedge with the word are painted as they are with none (the shadow is a whole round mark\'s)', () => {
    const ring = { look: 'ring.Heavy', size: 3, size2: 2 };
    expect(paint(drop(ring))).toEqual(paint(drop({ ...ring, mark: undefined })));
    const lane = { look: 'capsule.Heavy', x2: AT.x + 2, y2: AT.y + 1, size: 0.3 };
    expect(shadeOf(paint(drop(lane))).length).toBe(0);
    const wedge = { look: 'sector.Heavy', size: 3, size2: 0, angle: 0.4, arc: 0.6 };
    expect(paint(drop(wedge))).toEqual(paint(drop({ ...wedge, mark: undefined })));
  });

  it('a mark smaller than the block wears no shadow broader than itself', () => {
    const small = BLOCK_R / 2;
    for (const t of SHARES) expect(reach(paint(drop({ size: small, t })))).toBeLessThanOrEqual(small + NEAR);
  });

  it('the pale line above the bodies (R123) is the mark\'s pale edge alone: no shadow is laid a second time', () => {
    expect(paint(drop({ line: true }))).toEqual(paint(drop({ line: true, mark: undefined })));
  });

  it('a share that is no number, a mark of no size: nothing is thrown (a throw must never stop the picture)', () => {
    expect(() => paint(drop({ t: Number.NaN }))).not.toThrow();
    expect(() => paint(drop({ size: 0 }))).not.toThrow();
    expect(() => paint(drop({ size: Number.NaN }))).not.toThrow();
    expect(shadeOf(paint(drop({ size: 0 }))).length).toBe(0);
  });
});
