import type { WorldSink } from '../../contracts/world';

/** Debris under the fall, not the two birth sites. Only the cloth and
 * grit turn in the wind; the heavier halves kick apart and settle. */
export function splitForge(look: string, sink: WorldSink, x: number, y: number, h: number, t: number, fade: number, tough: boolean): void {
  const sand = look === 'enemy_la4_sand_wraith', ice = look === 'enemy_la5_frost_revenant';
  if ((!sand && !ice && look !== 'enemy_la6_ember_husk') || fade <= 0 || h <= 0) return;
  const ink = 0x0d0b10, spread = 1 - (1-t)**3, lift = 4*t*(1-t);
  const chip = (shape: 'tri' | 'diamond' | 'box', u: number, v: number, w: number, d: number, a: number, colour: number) =>
    sink.add(shape, x + h*u, y + h*v, h*w, h*d, a, colour, fade);

  for (const side of [-1, 1]) {
    const far = side < 0;
    const u = side*(.085 + (far ? .21 : .17)*spread);
    const v = (far ? -.08 : .035)*spread - .09*(1-t) - (far ? .075 : .04)*lift;
    if (sand) {
      // EN17-2: a folded hood hem pulls apart into two unequal tails.
      const cloth = tough ? 0xf1e6cc : 0x494569, fold = tough ? 0xa49c92 : 0x888198;
      const a = (far ? Math.PI : 0) + .23 - .55*lift;
      const c = Math.cos(a), s = Math.sin(a);
      chip('tri', u, v, .35, .18, a, ink);
      chip('tri', u-.02*c, v+.066, .235, .117, a+.21*side, ink);
      chip('tri', u-.025*c, v-.025*s, .248, .112, a, cloth);
      chip('tri', u-.043*c, v+.06, .142, .05, a+.21*side, cloth);
      chip('tri', u-.085*c, v-.085*s-.019, .126, .047, a, fold);
      for (let i = 0; i < 3; i++) {
        const angle = a + .97*i + 2.2*t;
        const px = u + .14*Math.cos(angle), py = v + .096*Math.sin(angle) + .025;
        chip('diamond', px, py, .091, .073, angle, ink);
        chip('diamond', px, py, .05, .044, angle, tough ? 0x817672 : 0xf2cb87);
      }
    } else if (ice) {
      // EN19-2: break the blue rib light into cold, bevelled slivers.
      for (let i = 0; i < 2; i++) {
        const px = u + side*(i-.5)*.117, py = v + i*.059;
        const a = side*(.29 + spread*(i ? 1.62 : .65));
        const length = i ? .208 : .288;
        chip('diamond', px, py, .214, length, a, ink);
        chip('diamond', px, py, .142, length-.073, a, tough ? 0xf3f1df : 0x324761);
        chip('tri', px-.016*Math.cos(a), py-.016*Math.sin(a), length-.096, .067, a-Math.PI/2, tough ? 0x547086 : 0x70e4ff);
        chip('diamond', px, py, .038, length-.099, a, 0xe4ffff);
      }
    } else {
      // EN21-2: blunt slabs with the spent fissure on the inward edge.
      const rock = tough ? 0x262328 : 0x655257, ash = tough ? 0xffedd3 : 0xc09d85;
      const a = side*(.11 + .42*spread);
      chip('box', u, v, .205, .149, a, ink);
      chip('diamond', u+.061*side, v-.044, .227, .176, -a, ink);
      chip('box', u, v, .155, .105, a, rock);
      chip('diamond', u+.054*side, v-.043, .155, .109, -a, rock);
      chip('tri', u+.039*side, v-.066, .093, .057, a, ash);
      chip('tri', u-.057*side, v-.013, .126, .054, a+Math.PI/2, tough ? 0xffd98b : 0xd46133);
      chip('tri', u-.025*side, v+.012, .086, .045, far ? Math.PI : 0, ink);
      chip('diamond', u*1.42, v+.057, .14, .114, -a, ink);
      chip('diamond', u*1.42, v+.057, .076, .063, -a, ash);
    }
  }
}
