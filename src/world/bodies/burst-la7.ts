import type { WorldSink } from '../../contracts/world';

// The tall middle bell and its uneven neighbours break together. No stems:
// even the held last pose should read as loose pieces, not another plant.
export function burstLA7(sink: WorldSink, x: number, y: number, h: number, t: number, fade: number, tough: boolean): void {
  if (!(fade > 0 && h > 0)) return;
  const ink = 0x100c12, rind = tough ? 0xe8dcc7 : 0xaa5520;
  const lip = tough ? 0xfff8cf : 0xffbd31, light = tough ? 0xffffff : 0xffef93;
  const out = t*(2 - t), drop = t*t;
  for (let i = -1; i <= 1; i++) {
    const side = i || 1;
    const size = h*(i === 0 ? 1 : i < 0 ? .87 : .76);
    const cx = x + h*(i ? i*(.15 + .29*out) : -.06*out);
    const cy = y + h*((i ? -.28 + .045*i : -.46) - .12*out + .41*drop);
    const turn = i ? i*(.32 + 1.88*out) : .15 - 1.34*out;
    const c = Math.cos(turn), s = Math.sin(turn);
    // Two torn flanks, one still carrying the pointed crown, the other
    // peeling off with its exposed gold gills on the broken lower edge.
    for (const flank of [-1, 1]) {
      const loose = flank === side;
      const u = flank*(.043 + .042*out), v = loose ? .018 + .04*out : -.016;
      const a = turn - Math.PI/2 - flank*(.24 + (loose ? .45 : .1)*out);
      const px = cx + size*(c*u - s*v), py = cy + size*(s*u + c*v);
      const length = (loose ? .145 : .23)*size;
      sink.add('tri', px, py, length, .136*size, a, ink, fade);
      sink.add('tri', px, py, length*.76, .092*size, a, rind, fade);
      const gx = px - .38*length*Math.cos(a), gy = py - .38*length*Math.sin(a);
      sink.add('disc', gx, gy, .077*size, .037*size, a + Math.PI/2, ink, fade);
      sink.add('disc', gx, gy, .057*size, .021*size, a + Math.PI/2, lip, fade);
    }
    // Sparse hot seeds thrown clear of each split, not a second halo.
    for (let j = -1; j <= 1; j++) {
      const dx = side*(.08 + .055*j)*out, dy = j*(.065 + .105*out) + .07*drop;
      const w = size*(j === 0 ? .068 : .046);
      sink.add('diamond', cx + dx*size, cy + dy*size, w, w*1.3, turn + j, ink, fade);
      sink.add('diamond', cx + dx*size, cy + dy*size, w*.64, w*.8, turn + j, light, fade);
    }
  }
}
