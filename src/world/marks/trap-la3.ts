import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// The fan's pink glob sinks into the same black water as the retreat.
// Only the bubbles subside; the striped damage radius never contracts.
export function backwashLA3(sink: WorldSink, x: number, y: number, r: number, t: number, still: boolean): void {
  const age = still ? .5 : Math.max(0, Math.min(1, t));
  const foam = r * Math.min(1, (1 - age) * 5);
  trapLA3(sink, x, y, foam, Math.min(1, age * 5), still);
  const drop = foam * (.10 + .09 * Math.max(0, 1 - age * 8));
  const cx = x + foam * .24, cy = y - drop;
  sink.add('disc', cx, cy, drop, drop, 0, 0xb31b60, 1);
  sink.add('disc', cx, cy, .76*drop, .76*drop, 0, 0xff65af, 1);
  sink.add('disc', cx-.25*drop, cy-.3*drop, .29*drop, .18*drop, -.5, 0xffe6ef, 1);
}

// Backwater Submerge: one breach at each of the four original marks.
// The landing stripes and the retreating wake are separate passes.
export function trapLA3(sink: WorldSink, x: number, y: number, r: number, t: number, still: boolean): void {
  if (!(r > 0)) return;
  const age = still ? .5 : Math.max(0, Math.min(1, t));
  const lift = (1-age) ** 2;
  const spread = .44 + .09*age;
  // Keep the splash inside the original black-water footprint. Only the
  // central foam sinks; the surrounding damage stripes remain visible.
  const key = age < .25 ? 'fx-rot/splash-whole' : age < .65 ? 'fx-rot/splash-burst' : 'fx-rot/splash-sink';
  const splash = frameInfo(key);
  if (splash) {
    const width = 2 * spread * r, height = width * splash.hL / splash.wL;
    const cy = y + (.12 - .19 * lift) * r;
    if (!cutting(sink, x, cy, Math.hypot(width, height) / 2)) {
      sink.picture(key, x, cy, width, height, 0, 0xffffff, .95, .5, .5);
      return;
    }
  }
  const oval = (u: number, v: number, w: number, h: number, colour: number, alpha = 1): void =>
    sink.add('disc', x + r*u, y + r*v, r*w, r*h, 0, colour, alpha);

  // Black water spreads under the sinking dome. Leave the striped floor
  // readable through the shallow edges of the acid.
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
