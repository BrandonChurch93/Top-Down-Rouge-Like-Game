// HOW MANY SHAPES OF ITS OWN A MARK ASKS OF THE SCENE OVER ITS LIFE (the lead's ruling of Dec 5, 2026, 5:37
// AM MT, point 6: "say in the report whether the caltrop patch's arc or any other mark of yours asks the
// scene the same way, by a count and not by reading").
//
// The scene keeps a shape for every pair of numbers a piece of a circle is asked with
// (src/scenes/level/view.ts, `dynamicShape`: the key `<shape>:<p0>:<p1>` of an `annulus` and a `sector`),
// and lets them all go, to make them again, once it holds more than it keeps (its DYNAMIC_SHAPES_KEPT). A
// mark whose pieces of a circle change their numbers with the time asks a new shape at every picture: the
// fuse marks' first cut did (fuse.test.ts). Here every mark of this part is laid at many moments of its
// life, cut coarsely and ten times finer: where the count of the shapes asked grows with the fineness, the
// mark asks by the moment.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { kitCardNumber } from '../../../src/data/index';
import { ENTRY_LOOK, NEUTRAL_LOOK, NEUTRAL_WORDS, SOLID_LOOK, arena, hazard, warning } from '../../../src/world/marks/paint';
import { FUSE, PATCH } from '../../../src/world/marks/numbers';
import { item, recorder } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L, a place, the ticks of a life, and how finely it is cut.
const POINT_L = 1 / 80;
const AT = { x: -2.3, y: 1.9 };
const LIVE_AT = 400;
const END_AT = 880;
const COARSE = 157;
const FINE = 1571;
/** The scene's own word of how many such shapes it keeps before it lets all go (src/scenes/level/view.ts l.64, read Dec 5, 2026; no door hands it). */
const SCENE_KEEPS = 96;

type Painter = (it: WorldItem, sink: WorldSink) => void;
/** A mark over its life: the painter, and the item and the tick of the picture at the share `s` of that life. */
interface Life { readonly by: Painter; readonly at: (s: number) => { it: WorldItem; now: number } }

/** A tell from its first moment to its strike: `t` runs, and the tick with it. */
const tell = (by: Painter, kind: WorldItem['kind'], more: Partial<WorldItem>): Life => ({
  by, at: (s) => ({ it: item(kind, { form: 'tell', ...AT, liveAt: LIVE_AT, endAt: END_AT, ...more, t: s }), now: LIVE_AT * s }),
});
/** A strike, or a thing that lies live, from its first tick to its last. */
const live = (by: Painter, kind: WorldItem['kind'], more: Partial<WorldItem>): Life => ({
  by, at: (s) => ({ it: item(kind, { form: 'live', ...AT, liveAt: LIVE_AT, endAt: END_AT, ...more, t: s }), now: LIVE_AT + (END_AT - LIVE_AT) * s }),
});

const R_PATCH = kitCardNumber('M3', 'Tell', 'radius_L');
const CAST = [0, 1, 2, 3].map((k) => ({ x: AT.x + k * R_PATCH * 2, y: AT.y, r: R_PATCH }));
const R_BARREL = kitCardNumber(FUSE.card, 'Tell', 'radius_L');

const LIVES: Readonly<Record<string, Life>> = {
  'a disk, its tell': tell(hazard, 'hazard', { look: 'circle.Hit', size: 3.4 }),
  'a disk, its strike': live(hazard, 'hazard', { look: 'circle.Hit', size: 3.4 }),
  'a ring, its tell': tell(hazard, 'hazard', { look: 'ring.Heavy', size: 6.2, size2: 1.1 }),
  'a ring, its strike': live(hazard, 'hazard', { look: 'ring.Heavy', size: 6.2, size2: 1.1 }),
  'a cone, its tell': tell(hazard, 'hazard', { look: 'sector.Hit', size: 5.1, angle: 0.5, arc: 0.6 }),
  'a cone, its strike': live(hazard, 'hazard', { look: 'sector.Hit', size: 5.1, angle: 0.5, arc: 0.6 }),
  'a ring with its gap, its tell': tell(hazard, 'hazard', { look: 'sector.Heavy', size: 6.2, size2: 1.1, angle: 2.2, arc: 2.75 }),
  'a lane with square ends, its tell': tell(hazard, 'hazard', { look: 'capsule.Heavy', x2: AT.x + 5.2, y2: AT.y + 1.9, size: 0.8, mark: 'lane' }),
  'a lane with round ends, its tell': tell(hazard, 'hazard', { look: 'capsule.Hit', x2: AT.x + 5.2, y2: AT.y + 1.9, size: 0.8, mark: 'boltLine' }),
  "an event's ring with its gap, its tell": tell(warning, 'warning', { look: 'ring', size: 5.4, size2: 4.6, angle: 1, arc: 0.4 }),
  "an event's landing ring, its tell": tell(warning, 'warning', { look: 'circle', size: 1.2 }),
  'the pale line of a disk above the bodies, its tell': tell(hazard, 'hazard', { look: 'circle.Hit', size: 3.4, line: true } as Partial<WorldItem>),
  'the pale line of a cone above the bodies, its tell': tell(hazard, 'hazard', { look: 'sector.Hit', size: 5.1, angle: 0.5, arc: 0.6, line: true } as Partial<WorldItem>),
  'a caltrop patch, lying': live(hazard, 'hazard', { look: 'circle.Graze', size: R_PATCH, mark: PATCH.word }),
  'a caltrop patch of a cast of four, lying': live(hazard, 'hazard', { look: 'circle.Graze', size: R_PATCH, mark: PATCH.word, cast: CAST } as Partial<WorldItem>),
  "the Great Barrel's ring with its fuse marks, its tell": tell(hazard, 'hazard', { look: 'circle.Heavy', size: R_BARREL, mark: FUSE.word }),
  'an entry mark': tell(warning, 'warning', { look: ENTRY_LOOK, size: 0.5 }),
  "a solid's tell, a disk": tell(warning, 'warning', { look: SOLID_LOOK, shape: 'circle', size: 1.4 }),
  "a solid's tell, a lane": tell(warning, 'warning', { look: SOLID_LOOK, shape: 'capsule', x2: AT.x + 3, y2: AT.y + 1, size: 0.5 }),
  'a neutral mark, its plain rim, a tell': tell(warning, 'warning', { look: NEUTRAL_LOOK, shape: 'circle', size: 2.2 }),
  'a neutral mark, its plain rim, live': live(warning, 'warning', { look: NEUTRAL_LOOK, shape: 'circle', size: 2.2 }),
  ...Object.fromEntries(NEUTRAL_WORDS.flatMap((word) => {
    const more = word === 'bracket' ? { shape: 'capsule', x2: AT.x + 3, y2: AT.y + 1, size: 0.5 } : { shape: 'circle', size: 2.2 };
    return [
      [`a neutral ${word}, a tell`, tell(warning, 'warning', { look: NEUTRAL_LOOK, mark: word, ...more } as Partial<WorldItem>)],
      [`a neutral ${word}, live`, live(warning, 'warning', { look: NEUTRAL_LOOK, mark: word, ...more } as Partial<WorldItem>)],
    ];
  })),
  "a boss's ring, its warning": tell(arena, 'arena', { size: 6, form: 'warning' }),
  "a boss's ring, the fight": live(arena, 'arena', { size: 6, form: 'fight', flags: 128 }),
  "a boss's ring, dead": live(arena, 'arena', { size: 6, form: 'dead', flags: 128 }),
};

/** The shapes of its own a life asks of the scene, laid at `moments` + 1 moments from its first to its last. */
function asked(life: Life, moments: number): Set<string> {
  const keys = new Set<string>();
  for (let i = 0; i <= moments; i++) {
    const { it, now } = life.at(i / moments);
    const rec = recorder(POINT_L, now);
    life.by(it, rec.sink);
    for (const p of rec.parts) if (p.shape === 'sector' || p.shape === 'annulus') keys.add(`${p.shape}:${p.p0}:${p.p1}`);
  }
  return keys;
}

describe('the shapes of its own a mark asks of the scene over its life', () => {
  const counts = Object.entries(LIVES).map(([name, life]) => ({ name, coarse: asked(life, COARSE).size, fine: asked(life, FINE).size }));

  it('says the count of every mark (the report reads it from here)', () => {
    console.info(counts.map((c) => `SHAPES ASKED | ${c.name} | ${c.coarse} at ${COARSE + 1} moments | ${c.fine} at ${FINE + 1} moments`).join('\n'));
    expect(counts.length).toBe(Object.keys(LIVES).length);
  });

  it('every life here lays paint at its middle: none is counted for laying nothing', () => {
    for (const [name, life] of Object.entries(LIVES)) {
      const { it: thing, now } = life.at(0.5);
      const rec = recorder(POINT_L, now);
      life.by(thing, rec.sink);
      expect(rec.parts.length, name).toBeGreaterThan(0);
    }
  });

  for (const c of counts) {
    it(`${c.name}: no more shapes cut ten times finer, and fewer than the scene keeps`, () => {
      expect(c.fine, `${c.coarse} shapes at ${COARSE + 1} moments, ${c.fine} at ${FINE + 1}`).toBe(c.coarse);
      expect(c.fine).toBeLessThan(SCENE_KEEPS);
    });
  }
});
