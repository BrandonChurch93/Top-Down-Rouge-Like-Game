// Measuring what a painter of src/world/ lays, where the scene must stand a mark of its own clear of it
// (kit/REQUESTS.md R39: a damage number clear of the painted health mark). The painter is asked to lay the
// thing at the place (0, 0) into a sink that keeps no part and only reads how high the parts reach.
import type { WorldPainter, WorldShape, WorldSink } from '../../contracts/world';
import { asWorldItem } from './kinds';
import type { DrawItem } from './kinds';

/**
 * The share of a unit shape's scale that lies over its middle: a box is one wide and one tall, so half of
 * it; every other unit shape is of radius 1 (src/contracts/world.ts, WorldShape), so the whole of it.
 */
function over(shape: WorldShape): number {
  return shape === 'box' ? 0.5 : 1;
}

class Top implements WorldSink {
  top = 0;

  add(shape: WorldShape, _x: number, y: number, _sx: number, sy: number): void {
    this.reach(y - Math.abs(sy) * over(shape));
  }

  picture(_frame: string, _x: number, y: number, _sx: number, sy: number, _rot: number, _tint: number, _alpha: number, _ax?: number, ay?: number): void {
    // The frame's top lies its anchor's share of its height over the anchor; mirrored top to bottom (a
    // negative height), the rest of it does. With no anchor handed the middle is taken.
    const share = ay ?? 0.5;
    this.reach(y - Math.abs(sy) * (sy < 0 ? 1 - share : share));
  }

  private reach(y: number): void {
    // y runs down the screen: the highest part has the least y.
    if (-y > this.top) this.top = -y;
  }
}

const sink = new Top();

/**
 * How far over the item's place the highest part reaches that `painter` lays for it, in L; 0 where it lays
 * nothing, or nothing over the place. The item is laid at (0, 0) and is the caller's to fill (kind, look,
 * form, size, value). A turned part is measured as if it were not turned.
 */
export function topOver(painter: WorldPainter, it: DrawItem): number {
  it.x = 0;
  it.y = 0;
  sink.top = 0;
  painter(asWorldItem(it), sink);
  return sink.top;
}
