// THE KNIGHT'S OWN HEALTH BAR UNDER HIS MOUNT, A LOOK OF ITS OWN (the lead's row of Dec 5, 2026, 4:23 PM MT:
// "THE KNIGHTS OWN HEALTH BAR UNDER HIS MOUNT (the plans LR10 and D44, settings l.32) ... lying on the back of
// a wolf under the horse it can be taken for that wolfs own mark, since its gold rim, points and red are the
// enemy marks. WANTED: a flag of paintHealth for the knights bar with a look of its own: plain ends, no gold
// points, the red on a dark groove emptying from the right, no number; whether its edge is dark or pale is
// your pick."). The scene lists it as a row of kind `health`, id 0, with the look `mount` (its builder's
// mail of 4:58 PM MT).
//
// WHERE THE LOOK COMES FROM (the plan's own, none of it mine):
//   src/data/ui/kit_parts.json, `made_by_code`: "Mount health bar under the mount": "About 3 pt high: a red
//     rectangle with a dark edge." So: by code, no picture; the edge DARK.
//   src/ui/layouts/hud/hud_chest_arrow_upright_phone.json, "mount health bar track" and "mount health bar
//     fill": a track 33.5 by 5 pt in rgba(12,9,6,.85), a fill 3 pt high one point inside it.
//   public/assets/ui/kit/register.json, `by_code`, `bar.fill.red`: the HUD's health red, two flat bands.
//
// THE LAW ASKED (numbers.ts, MOUNT_BAR; field.ts, paintHealth with the look, and the row `health`):
//   The bar's middle at (x, y); the number handed in the place of a body's radius is HALF THE BAR'S LENGTH
//   in L (the scene's to hand). It lays boxes alone, none turned: no picture, no gold, no point, no digit.
//   First the groove: the whole bar, `fillPt + 2 edgePt` points high, in the groove's dark at its strength.
//   Then the red: from the groove's left end inside its edge, as long as the share left of the length
//   inside the edges, `fillPt` points high, in the HUD's two bands, the upper over the lower. It empties
//   from the right: its left end never moves. Nothing red at a share of 0; the whole inside at 1 and over.
//   With a device pixel handed (`pixelL`) the edge and the red are whole pixels high, the edge one at least.
//   With no point handed (a list drawn for no screen) a point is the bar's length over `longPt`.
//   An alpha thins every part. A length of 0 or less lays nothing. An enemy's row is laid as before.
//
// THE LEVER: NOTHING IS WIRED (the lead, Dec 5, 2026, 3:56 AM MT: a sheet each "TO ME FIRST ...: I look before
// one is wired into the game"). While MOUNT_BAR.inGame is false the game's row of kind `health` with the
// look `mount` is laid as an enemy's mark, as today; the look is laid only where it is asked by hand
// (paintHealth's last word, and paintHealthRow's, which the dev lay and these tests hand). The one flag
// true, and the scene's row wears the look; its `size` is then half the bar's length.
//
// Written BEFORE the painter (red first). No picture is read.
// THE RED, Dec 5, 2026, 9:20 PM MT, on the tree before the painter: 15 failed of 16 (MOUNT_BAR is undefined,
// paintHealthRow is no function); the one green is the enemy's row, which is today's law.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldShape, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import * as numbers from '../../../src/world/marks/numbers';
import * as field from '../../../src/world/marks/field';
import { health, paintHealth } from '../../../src/world/marks/field';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface MountBar { look: string; inGame: boolean; fillPt: number; edgePt: number; longPt: number; groove: number; grooveStrength: number; top: number; bottom: number; split: number }
const BAR = (numbers as unknown as { MOUNT_BAR?: MountBar }).MOUNT_BAR;
type Painted = (sink: WorldSink, x: number, y: number, half: number, share: number, alpha?: number, look?: string) => boolean;
const paint = paintHealth as unknown as Painted;
type RowPainted = (it: WorldItem, sink: WorldSink, mount?: boolean) => void;
const paintRow: RowPainted = (it, sink, mount) => (field as unknown as { paintHealthRow: RowPainted }).paintHealthRow(it, sink, mount);

interface Box { shape: WorldShape; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number }
function recorder(extra: Partial<WorldSink> = {}): { sink: WorldSink; boxes: Box[] } {
  const boxes: Box[] = [];
  const sink: WorldSink = {
    add(shape, x, y, sx, sy, rot, colour, alpha) { boxes.push({ shape, x, y, sx, sy, rot, colour, alpha }); },
    picture() { throw new Error('the knight\'s bar lays no picture'); },
    ...extra,
  };
  return { sink, boxes };
}
const row = (over: Partial<WorldItem>): WorldItem => ({ kind: 'health', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 0, flags: 0, ...over }) as WorldItem;

// The test's own places and sizes: none is a number of the game.
const X = 3.25;
const Y = -1.5;
const HALF = 0.4;
const POINT_L = 0.0104; // an upright phone's point, about
const PIXEL_L = POINT_L / 3;
const NEAR = 1e-9;
const left = (b: Box): number => b.x - b.sx / 2;
const right = (b: Box): number => b.x + b.sx / 2;
const top = (b: Box): number => b.y - b.sy / 2;
const bottom = (b: Box): number => b.y + b.sy / 2;
function laid(share: number, extra: Partial<WorldSink> = { pointL: POINT_L }, alpha?: number): Box[] {
  const rec = recorder(extra);
  expect(paint(rec.sink, X, Y, HALF, share, alpha, BAR!.look)).toBe(true);
  return rec.boxes;
}

describe('the knight\'s bar: its numbers are the plan\'s', () => {
  it('there is a look of its own, by the scene\'s word', () => {
    expect(BAR).toBeDefined();
    expect(BAR!.look).toBe('mount');
  });

  it('the heights and the length are the HUD layout\'s, wherever it is on disk', () => {
    const file = 'src/ui/layouts/hud/hud_chest_arrow_upright_phone.json';
    if (!existsSync(file)) return;
    const found: Record<string, { box: number[]; fill: string }> = {};
    const walk = (o: unknown): void => {
      if (Array.isArray(o)) { o.forEach(walk); return; }
      if (o === null || typeof o !== 'object') return;
      const at = o as { name?: string; box?: number[]; fill?: string };
      if (at.name !== undefined && at.name.startsWith('mount health bar') && at.box && at.fill) found[at.name] = { box: at.box, fill: at.fill };
      Object.values(o).forEach(walk);
    };
    walk(JSON.parse(readFileSync(file, 'utf8')));
    const track = found['mount health bar track']!;
    const fill = found['mount health bar fill']!;
    expect(track).toBeDefined();
    expect(fill).toBeDefined();
    expect(BAR!.longPt).toBe(track.box[2]);
    expect(BAR!.fillPt).toBe(fill.box[3]);
    expect(BAR!.fillPt + 2 * BAR!.edgePt).toBe(track.box[3]);
    expect(fill.box[0]! - track.box[0]!).toBe(BAR!.edgePt);
    expect(fill.box[1]! - track.box[1]!).toBe(BAR!.edgePt);
    const m = /^rgba\((\d+),(\d+),(\d+),([.\d]+)\)$/.exec(track.fill)!;
    expect(m).not.toBeNull();
    expect(BAR!.groove).toBe((Number(m[1]) << 16) | (Number(m[2]) << 8) | Number(m[3]));
    expect(BAR!.grooveStrength).toBe(Number(m[4]));
  });

  it('the red is the HUD\'s health red, wherever the kit\'s register is on disk', () => {
    const file = 'public/assets/ui/kit/register.json';
    if (!existsSync(file)) return;
    const red = (JSON.parse(readFileSync(file, 'utf8')) as { by_code: Record<string, { kind: string; top: string; bottom: string; flat?: boolean; split?: number; gloss_strength: number }> }).by_code['bar.fill.red']!;
    expect(red.kind).toBe('ramp');
    expect(red.flat).toBe(true);
    expect(red.gloss_strength).toBe(0);
    expect(BAR!.top).toBe(parseInt(red.top.slice(1), 16));
    expect(BAR!.bottom).toBe(parseInt(red.bottom.slice(1), 16));
    expect(BAR!.split).toBe(red.split ?? 0.5);
  });
});

describe('the knight\'s bar: what it lays', () => {
  it('boxes alone, none turned: no picture, no gold, no point, no digit; the groove first, then the red\'s two bands', () => {
    for (const share of [1, 0.5, 0.1]) {
      const boxes = laid(share);
      expect(boxes).toHaveLength(3);
      for (const b of boxes) {
        expect(b.shape).toBe('box');
        expect(b.rot).toBe(0);
      }
      expect(boxes.map((b) => b.colour)).toEqual([BAR!.groove, BAR!.top, BAR!.bottom]);
      expect(boxes.map((b) => b.alpha)).toEqual([BAR!.grooveStrength, 1, 1]);
    }
  });

  it('the groove is the whole bar about its middle, as high as the red and its two edges', () => {
    const [groove] = laid(0.5);
    expect(groove!.x).toBeCloseTo(X, 9);
    expect(groove!.y).toBeCloseTo(Y, 9);
    expect(groove!.sx).toBeCloseTo(2 * HALF, 9);
    expect(groove!.sy).toBeCloseTo((BAR!.fillPt + 2 * BAR!.edgePt) * POINT_L, 9);
  });

  it('the red lies inside the dark edge on every side, the upper band on the lower, and is as long as the share left', () => {
    const edge = BAR!.edgePt * POINT_L;
    const inside = 2 * HALF - 2 * edge;
    for (const share of [1, 0.75, 0.5, 0.1, 0.01]) {
      const [groove, upper, lower] = laid(share);
      for (const band of [upper!, lower!]) {
        expect(left(band)).toBeCloseTo(left(groove!) + edge, 9);
        expect(band.sx).toBeCloseTo(inside * share, 9);
      }
      expect(top(upper!)).toBeCloseTo(top(groove!) + edge, 9);
      expect(bottom(lower!)).toBeCloseTo(bottom(groove!) - edge, 9);
      expect(bottom(upper!)).toBeCloseTo(top(lower!), 9);
      expect(upper!.sy).toBeCloseTo(BAR!.fillPt * POINT_L * BAR!.split, 9);
      expect(upper!.sy + lower!.sy).toBeCloseTo(BAR!.fillPt * POINT_L, 9);
    }
  });

  it('it empties from the right: the red\'s left end never moves, its right end falls with the share', () => {
    const full = laid(1);
    let was = right(full[1]!);
    for (const share of [0.9, 0.6, 0.3, 0.05]) {
      const boxes = laid(share);
      expect(left(boxes[1]!)).toBeCloseTo(left(full[1]!), 9);
      expect(right(boxes[1]!)).toBeLessThan(was - NEAR);
      was = right(boxes[1]!);
    }
  });

  it('nothing red at a share of 0 or under; the whole inside at 1 and over', () => {
    for (const share of [0, -0.5]) {
      const boxes = laid(share);
      expect(boxes).toHaveLength(1);
      expect(boxes[0]!.colour).toBe(BAR!.groove);
    }
    expect(laid(7)).toEqual(laid(1));
  });

  it('with a device pixel handed, the edge and the red\'s bands are whole pixels high, the edge one at least', () => {
    // A pixel a point and a quarter: three points are no whole number of them.
    for (const pixelL of [PIXEL_L, POINT_L, POINT_L * 1.25, POINT_L * 4]) {
      const [groove, upper, lower] = laid(0.5, { pointL: POINT_L, pixelL });
      const edge = top(upper!) - top(groove!);
      for (const high of [edge, upper!.sy, lower!.sy, groove!.sy]) {
        expect(Math.abs(high / pixelL - Math.round(high / pixelL))).toBeLessThan(1e-6);
      }
      expect(Math.round(edge / pixelL)).toBeGreaterThanOrEqual(1);
      expect(Math.round((upper!.sy + lower!.sy) / pixelL)).toBeGreaterThanOrEqual(1);
      expect(bottom(groove!) - bottom(lower!)).toBeCloseTo(edge, 9);
      expect(left(upper!) - left(groove!)).toBeCloseTo(edge, 9);
    }
  });

  it('with no point handed, a point is the bar\'s length over the layout\'s', () => {
    const [groove, upper, lower] = laid(1, {});
    const point = (2 * HALF) / BAR!.longPt;
    expect(groove!.sy).toBeCloseTo((BAR!.fillPt + 2 * BAR!.edgePt) * point, 9);
    expect(upper!.sy + lower!.sy).toBeCloseTo(BAR!.fillPt * point, 9);
  });

  it('an alpha thins every part; a length of 0 or less lays nothing', () => {
    expect(laid(0.5, { pointL: POINT_L }, 0.4).map((b) => b.alpha)).toEqual([BAR!.grooveStrength * 0.4, 0.4, 0.4]);
    for (const half of [0, -1]) {
      const rec = recorder({ pointL: POINT_L });
      expect(paint(rec.sink, X, Y, half, 0.5, 1, BAR!.look)).toBe(false);
      expect(rec.boxes).toHaveLength(0);
    }
  });
});

describe('the row `health`', () => {
  it('THE LEVER: nothing is wired. The game\'s row with his look is laid as an enemy\'s mark, as before (MOUNT_BAR.inGame false): no box', () => {
    expect(BAR!.inGame).toBe(false);
    const rec = recorder({ pointL: POINT_L });
    health(row({ look: BAR!.look, x: X, y: Y, size: HALF, value: 0.5 }), rec.sink);
    expect(rec.boxes).toHaveLength(0);
  });

  it('asked by hand, a row with the look of the knight\'s bar is laid as that bar: its `size` the half length, its `value` the share', () => {
    const rec = recorder({ pointL: POINT_L });
    paintRow(row({ look: BAR!.look, x: X, y: Y, size: HALF, value: 0.5 }), rec.sink, true);
    expect(rec.boxes).toEqual(laid(0.5));
  });

  it('and faint where the row says he cannot be aimed at, as an enemy\'s is', () => {
    const rec = recorder({ pointL: POINT_L });
    paintRow(row({ look: BAR!.look, x: X, y: Y, size: HALF, value: 0.5, flags: FLAG.untargetable }), rec.sink, true);
    expect(rec.boxes).toHaveLength(3);
    expect(rec.boxes[1]!.alpha).toBeLessThan(1);
    expect(rec.boxes[0]!.alpha).toBeCloseTo(BAR!.grooveStrength * rec.boxes[1]!.alpha, 9);
  });

  it('an enemy\'s row lays no box by the game\'s way: with no pack held, nothing at all (as before)', () => {
    for (const look of ['', 'wolf', 'elite']) {
      const rec = recorder({ pointL: POINT_L });
      health(row({ id: 7, look, x: X, y: Y, size: HALF, value: 0.5 }), rec.sink);
      expect(rec.boxes).toHaveLength(0);
    }
  });

  it('asked by hand, an enemy\'s row is still an enemy\'s: no box', () => {
    for (const look of ['', 'wolf', 'elite']) {
      const rec = recorder({ pointL: POINT_L });
      paintRow(row({ id: 7, look, x: X, y: Y, size: HALF, value: 0.5 }), rec.sink, true);
      expect(rec.boxes).toHaveLength(0);
    }
  });
});
