import type { WorldSink } from '../../contracts/world';

// Backwater Submerge: one breach at each of the four original marks.
// The landing stripes and the retreating wake are separate passes.
export function trapLA3(sink: WorldSink, x: number, y: number, r: number, t: number, still: boolean): void {
  const age = still ? .5 : Math.max(0, Math.min(1, t));
  const lift = (1-age) ** 2;
  const oval = (u: number, v: number, w: number, h: number, colour: number, alpha = 1): void =>
    sink.add('disc', x + r*u, y + r*v, r*w, r*h, 0, colour, alpha);

  // Black water spreads under the sinking dome. Leave the striped floor
  // readable through the shallow edges of the acid.
  const spread = .44 + .09*age;
  oval(0, .12, spread, .19, 0x121609, .82);
  oval(-.02, .1, spread-.05, .14, 0x8b9c16, .88);
  oval(.31, .14, .105, .034, 0xe1eb54);

  // Keep the foot in the liquid as the high, round cap flattens.
  const h = .075 + .24*lift;
  const w = .19 + .12*(1-age);
  const top = .14 - h;
  oval(-.05, top, w, h, 0x090804);
  oval(-.05, top, .81*w, .78*h, 0x858311);
  oval(-.05, top-.17*h, .72*w, .58*h, 0xd0df22);
  oval(-.05-.29*w, top-.39*h, .23*w, .21*h, 0xfffbb7);
}
