import type { WorldSink } from '../../contracts/world';

const pod = 'enemy_la2_bramble_pod';
const brood = 'enemy_la3_leech_broodmother';
const ink = 0x100e0c;

/** Remains at the parent's feet. The actual children and their destinations
 * belong to the spawn, not to these pieces of the fallen body. */
export function splitWood(look: string, sink: WorldSink, x: number, y: number, h: number,
  t: number, fade: number, tough: boolean): void {
  if ((look !== pod && look !== brood) || !(h > 0 && fade > 0)) return;
  const open = 1 - (1-t)**3, lift = 4*t*(1-t);
  const ground = y - .075*h;
  if (look === brood) {
    // The two broken coils uncurl in opposite directions. Keep the wet
    // highlights on the upper edge and a pale band across each fold.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const a = side*(i-1)*(.74 + .45*open) + side*.28*open;
        const px = x + side*h*(.07 + .19*open + (i === 1 ? .103 : 0));
        const py = ground + h*((i-1)*.1 + side*.042*open - .074*lift);
        const w = h*(i === 1 ? .17 : .14), r = .092*h;
        sink.add('disc', px, py, w, r, a, ink, fade);
        sink.add('disc', px, py, .89*w, .79*r, a, tough ? 0x383337 : 0x976122, fade);
        sink.add('disc', px, py, .23*w, .76*r, a, tough ? 0xe0cd91 : 0xd6ab37, fade);
        sink.add('disc', px + .04*h*Math.sin(a), py - .04*h*Math.cos(a),
          .4*w, .013*h, a, tough ? 0xebe9da : 0xffdf94, fade);
      }
    }
    return;
  }

  const edge = tough ? 0xffebaa : 0xff9d32;
  for (const side of [-1, 1]) {
    const px = x + side*h*(.013 + .264*open);
    const py = ground - h*(.06 + .1*lift - .06*t);
    const turn = (side < 0 ? Math.PI : 0) + side*.49*open;
    const c = h*Math.cos(turn), s = h*Math.sin(turn);
    for (const a of [-1, -.36, .34, 1.03]) {
      const dx = h*Math.cos(turn+a), dy = h*Math.sin(turn+a);
      sink.add('tri', px + .215*dx, py + .215*dy, .19*h, .115*h, turn+a, ink, fade);
      sink.add('tri', px + .215*dx, py + .215*dy, .127*h, .06*h, turn+a, tough ? 0xf1e5cc : 0xceaa6d, fade);
    }
    sink.add('half', px, py, .23*h, .21*h, turn, ink, fade);
    sink.add('half', px, py, .208*h, .185*h, turn, tough ? 0x312b28 : 0x6b6026, fade);
    sink.add('half', px, py, .115*h, .17*h, turn, tough ? 0x836138 : 0x954817, fade);
    // A zigzag cut through the orange pith, carried by each rolling half.
    for (let i = -1; i <= 1; i++) {
      const a = turn + (i === 0 ? -.42 : .42);
      const u = px - i*.105*s, v = py + i*.105*c;
      sink.add('box', u, v, .065*h, .139*h, a, ink, fade);
      sink.add('box', u + .013*c, v + .013*s, .031*h, .121*h, a, edge, fade);
    }
  }

  // Three chestnut kernels tumble out and collapse before the live brood.
  const r = h*.083*Math.min(1, (1-t)*4);
  if (r <= 0) return;
  for (let i = -1; i <= 1; i++) {
    const px = x + i*h*(.066 + .088*open);
    const py = ground + h*(i === 0 ? -.114 - .092*lift : .015 + .082*open);
    sink.add('disc', px, py, r, 1.15*r, i*.44, ink, fade);
    sink.add('disc', px, py, .77*r, .93*r, i*.44, 0x874621, fade);
    sink.add('disc', px - .18*r, py - .38*r, .39*r, .21*r, -.6, 0xe3ad6a, fade);
  }
}
