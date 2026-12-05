// ONE DUST TONE FOR A LAND (the lead's ruling of Dec 5, 2026, 8:54 AM MT, on sheet 10, (b)): "YES, ONE DUST
// TONE FOR A LAND, read from that lands road and named once in your numbers (land 1 the tan of this sheet;
// lands 2 to 8 when their floors are built), for the gust, the Foxs trail and any dust your painter raises
// from the ground at a blow. NOT yours to retone: a painted frame of the effects painters pack"; and on the
// Fox's trail, (B)(1): "THE TONE: the lands dust tan as the gusts."
// Written BEFORE the numbers were changed, Dec 5, 2026, 9:06 AM MT (red first; the report says the red's
// figures and every edit made after it). No picture is read; every item is made by hand.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import * as numbers from '../../../src/world/marks/numbers';
import { GUST, TRAIL } from '../../../src/world/marks/numbers';
import { gust } from '../../../src/world/marks/gust';
import { trail } from '../../../src/world/marks/trail';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L, a place, the fronts a gust is asked at.
const POINT_L = 1 / 80;
const AT = { x: 1.3, y: -0.7 };
const FRONTS = [2, 3, 4, 5];
/** "not grey-white" (the ruling of 7:54 AM MT): how much of its strongest channel a tan's weakest falls short by, at the least. */
const TAN_LEAST = 0.45;

/** The land's dust as the numbers name it: asked as a thing that may not be there yet. */
interface Dust { readonly road: number; readonly dust: number; readonly light: number }
const landDust = (numbers as unknown as { landDust?: (land?: string) => Dust }).landDust;
const LAND_DUST = (numbers as unknown as { LAND_DUST?: Record<string, Dust> }).LAND_DUST;

const channels = (rgb: number): [number, number, number] => [(rgb >> 16) & 255, (rgb >> 8) & 255, rgb & 255];
const tonesOf = (parts: readonly Part[]): number[] => [...new Set(parts.map((p) => p.colour))].sort();

function gustTones(): number[] {
  const parts: Part[] = [];
  for (const f of FRONTS) {
    const rec = recorder(POINT_L, 0);
    gust(item('warning', { look: GUST.look, form: 'live', ...AT, size: f, t: 1 }), rec.sink);
    parts.push(...rec.parts);
  }
  const tell = recorder(POINT_L, 0);
  gust(item('warning', { look: GUST.look, form: 'tell', ...AT, size: 0, t: 0.5 }), tell.sink);
  return tonesOf([...parts, ...tell.parts]);
}
function trailTones(): number[] {
  const stride = (settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s')) / settingNumber('sim_step_hz');
  const path = Array.from({ length: Math.round(settingNumber('fox.path_preview_s') * settingNumber('sim_step_hz')) }, (_, k) => ({ x: AT.x + (k + 1) * stride, y: AT.y }));
  const rec = recorder(POINT_L, 0);
  trail({ ...item('warning', { look: TRAIL.look, form: 'tell', ...AT, size: settingNumber('enemy_boss_body_radius_L') }), path } as WorldItem, rec.sink);
  return tonesOf(rec.parts);
}

describe('one dust tone for a land, named once (the lead, Dec 5, 2026, 8:54 AM MT)', () => {
  it('land 1\'s dust is named once in the numbers: read from its road, a tan (red over green over blue, far from a grey), its heart the same dust lit', () => {
    expect(typeof landDust).toBe('function');
    expect(LAND_DUST).toBeDefined();
    const la1 = landDust!('LA1');
    expect(la1).toBe(LAND_DUST!.LA1);
    for (const tone of [la1.road, la1.dust, la1.light]) {
      const [r, g, b] = channels(tone);
      expect(r > g && g > b, `tone ${tone.toString(16)}`).toBe(true);
      expect((r - b) / r, `tone ${tone.toString(16)}`).toBeGreaterThanOrEqual(TAN_LEAST);
    }
    // The dust is paler than the road it is read from, its heart paler than the dust, each channel for channel.
    const [road, dust, light] = [channels(la1.road), channels(la1.dust), channels(la1.light)];
    for (let c = 0; c < 3; c++) {
      expect(dust[c]!).toBeGreaterThan(road[c]!);
      expect(light[c]!).toBeGreaterThanOrEqual(dust[c]!);
    }
    expect(la1.light).not.toBe(la1.dust);
  });

  it('named ONCE: neither the gust\'s numbers nor the trail\'s hold a dust tone of their own', () => {
    for (const name of ['dust', 'light', 'road', 'shade']) {
      expect(name in GUST, `GUST.${name}`).toBe(false);
      expect(name in TRAIL, `TRAIL.${name}`).toBe(false);
    }
  });

  it('the gust is laid in the land\'s dust, its lit heart and the straw\'s tone, and nothing else', () => {
    const la1 = landDust!('LA1');
    expect(gustTones()).toEqual([la1.dust, la1.light, GUST.straw].sort());
  });

  it('the Fox\'s trail is laid in the land\'s dust and its lit heart, and nothing else: the gust\'s tan, no grey-white and no cast shade', () => {
    const la1 = landDust!('LA1');
    expect(trailTones()).toEqual([la1.dust, la1.light].sort());
  });

  it('a land whose floor is not built, and no land said, wear land 1\'s dust until theirs is read from their road: never a throw', () => {
    const la1 = landDust!('LA1');
    for (const land of [undefined, '', 'LA2', 'LA8', 'no land']) {
      expect(() => landDust!(land)).not.toThrow();
      expect(landDust!(land)).toBe(la1);
    }
    expect(Object.keys(LAND_DUST!)).toEqual(['LA1']);
  });
});
