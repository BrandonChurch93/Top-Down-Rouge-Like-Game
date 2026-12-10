// The cure's sheet (the lead's order of Dec 4, 2026, 3:55 PM MT: "THE CURE (the rim stroked again above the
// bodies as a thin line, the fill staying under): NOT built yet. A SHEET first, nothing built"; "at most two
// widths of the line"). The sheet's stand-in is of the dev folder alone: src/world/marks/dev/rim.ts lays a
// mark's own rim a second time, and a dev page lays it after the bodies. This test holds that the line laid
// is the mark's own rim, part for part, and no new shape or colour; and that the sheet's thin pack is what
// the order asks ("a thin pack, three to five bodies on a mark, where the line crosses bodies that hide
// little"). No picture is read; every size is the data's by name.
import { describe, expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { WorldItem } from '../../../src/contracts/world';
import { hazard } from '../../../src/world/marks/paint';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { RIM_LINES, rim } from '../../../src/world/marks/dev/rim';
import { packState } from '../../../src/world/marks/dev/pack-state';
import { BAR, THIN, packRing, thinPlaces } from '../../../src/world/marks/dev/pack-places';
import { settingNumber } from '../../../src/data/index';
import { standBodies, tickCover } from '../../../src/world/marks/dev/tick-cover';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L, a lattice's step, the wide window's shape.
const POINT_L = 1 / 80;
const STEP = 0.05;
const WIDE = 16 / 9;
const HALF = 0.5;

const MARKS: readonly WorldItem[] = [
  item('hazard', { look: 'sector.Graze', form: 'tell', x: 1, y: 2, size: 0.75, angle: -1, arc: 0.48, t: 0.5 }),
  item('hazard', { look: 'sector.Heavy', form: 'live', x: 1, y: 2, size: 2.2, angle: 0.4, arc: 0.9, t: 1 }),
  item('hazard', { look: 'capsule.Hit', form: 'tell', x: 0, y: 0, x2: 1.5, y2: 0.4, size: 0.26, t: 0.3, mark: 'lane' }),
  item('hazard', { look: 'capsule.Hit', form: 'live', x: 0, y: 0, x2: 1.5, y2: 0.4, size: 0.26, t: 1, mark: 'lane' }),
  item('hazard', { look: 'circle.Heavy', form: 'tell', x: 3, y: 1, size: 1.4, t: 0.8 }),
  item('hazard', { look: 'ring.Hit', form: 'live', x: 3, y: 1, size: 3, size2: 2, t: 1 }),
];

describe('the cure\'s line is the mark\'s own rim, laid a second time', () => {
  it('two lines are on the sheet and no more (the lead: "at most two widths of the line")', () => {
    expect([...RIM_LINES]).toEqual(['pale', 'whole']);
  });
  for (const mark of MARKS) {
    it(`${mark.look} ${mark.form}: each line is the last parts the mark's painter lays, part for part`, () => {
      const whole = recorder(POINT_L);
      hazard(mark, whole.sink);
      const pale = recorder(POINT_L);
      rim(mark, pale.sink, 'pale');
      const both = recorder(POINT_L);
      rim(mark, both.sink, 'whole');
      expect(pale.parts.length).toBeGreaterThan(0);
      expect(both.parts.length).toBeGreaterThan(pale.parts.length);
      expect(whole.parts.length).toBeGreaterThan(both.parts.length);
      expect(pale.parts).toEqual(whole.parts.slice(-pale.parts.length));
      expect(both.parts).toEqual(whole.parts.slice(-both.parts.length));
      // The pale line is the plan's pale inner edge alone; the whole rim has the dark outer edge under it.
      const n = paintNumbers();
      for (const p of pale.parts) { expect(p.colour).toBe(n.palette.bright); expect(p.alpha).toBe(1); }
      expect(both.parts.slice(0, both.parts.length - pale.parts.length).every((p) => p.colour === n.edge)).toBe(true);
    });
  }
  it('a look the marks have no shape for lays no line and throws nothing (a throw must never stop the picture)', () => {
    const got = recorder(POINT_L);
    expect(() => rim(item('hazard', { look: 'no-such-shape', form: 'live', size: 1 }), got.sink, 'whole')).not.toThrow();
    expect(got.parts).toHaveLength(0);
  });
});

describe('the sheet\'s thin pack', () => {
  const pack = (name: string): PackJson => JSON.parse(readFileSync(fileURLToPath(new URL(`../../../public/assets/${name}/pack.json`, import.meta.url)), 'utf8')) as PackJson;
  it('three to five bodies stand on each mark', () => {
    expect(THIN.bodies).toBeGreaterThanOrEqual(3);
    expect(THIN.bodies).toBeLessThanOrEqual(5);
    expect(thinPlaces('ring', 0, 0)).toHaveLength(THIN.bodies);
    expect(thinPlaces('lane', 0, 0)).toHaveLength(THIN.bodies);
  });
  it('as the measure reads it: every body is on its mark, and each mark is covered under half', () => {
    standBodies([pack('common'), pack('la1')]);
    const { state, tick } = packState({ land: 'LA1', pack: 'free', marks: 'live', lay: 'thin' }, WIDE);
    expect(state.enemies).toHaveLength(THIN.bodies + THIN.bodies);
    const model = new SceneModel();
    model.reset();
    state.clock.tick = 0;
    model.tick(state, []);
    state.clock.tick = tick;
    state.clock.wave = tick;
    state.run.gateTick = tick;
    model.tick(state, []);
    const got = tickCover(model, state, () => null, STEP, POINT_L, HALF);
    expect(got.marks).toHaveLength(2);
    for (const m of got.marks) {
      expect(m.seen.boxed, m.look).toBeGreaterThan(0);
      expect(m.seen.boxed / m.seen.places, m.look).toBeLessThan(HALF);
    }
  });
});

// The lead's ruling of Dec 4, 2026, 4:34 PM MT, owed with the cure: "a still where the line crosses a bar".
// The page of that still: one elite body under the ring's painted line, so that its health mark stands on
// the line, and plain bodies along the line behind the mark, so that the line is seen on bodies up to it.
describe('the page of the bar on the line', () => {
  it('one elite body bears the one health mark, the ring\'s painted line runs through that mark, and bodies stand behind it', () => {
    const { state, tick, at } = packState({ land: 'LA1', pack: 'free', marks: 'live', lay: 'bar' }, WIDE);
    expect(state.hazards).toHaveLength(1);
    expect(state.enemies).toHaveLength(1 + BAR.behind);
    const elite = state.enemies.filter((e) => e.form === 'elite');
    expect(elite).toHaveLength(1);
    const model = new SceneModel();
    model.reset();
    state.clock.tick = 0;
    model.tick(state, []);
    state.clock.tick = tick;
    state.clock.wave = tick;
    state.run.gateTick = tick;
    model.tick(state, []);
    const rows = model.list(state, 1);
    const bars: WorldItem[] = [];
    for (const row of rows) if (row.kind === 'health' && row.look !== 'mount') bars.push({ ...(row as unknown as WorldItem) }); // the knight's own bar under his mount (the scene's look `mount`, mount-bar.ts) is no enemy's mark
    expect(bars).toHaveLength(1);
    const bar = bars[0]!;
    expect(bar.id).toBe(elite[0]!.id);
    // The painted line: the ring's outer radius grown by the paint's outset, by its name.
    const ring = packRing(at[0]!.x, at[0]!.y);
    const line = ring.rOuter + settingNumber('mark_paint_outset_L');
    // The line passes the mark's middle nearer than the body's own radius: it runs through the mark.
    expect(Math.abs(Math.hypot(bar.x - ring.x, bar.y - ring.y) - line)).toBeLessThan(elite[0]!.radius);
    // A plain body stands where the mark is, and one farther along the line than the mark.
    const plain = state.enemies.filter((e) => e.form === 'regular');
    expect(plain.some((e) => Math.abs(e.pos.y - bar.y) <= BAR.apart * e.radius)).toBe(true);
    expect(plain.some((e) => e.pos.y < bar.y)).toBe(true);
    for (const e of plain) expect(Math.abs(Math.hypot(e.pos.x - ring.x, e.pos.y - ring.y) - line)).toBeLessThan(e.radius);
  });
});
