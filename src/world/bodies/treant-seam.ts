import type { WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

export function paintTreantSeam(item: WorldItem, sink: WorldSink): void {
  const thorn = item.look === 'enemy_la7_giant_blackthorn_knight';
  if ((!thorn && item.look !== 'enemy_la2_giant_barkskin_treant') || item.card !== 'G4'
    || item.state !== 'recovery' || !(item.flags & FLAG.open) || item.deadAt !== undefined) return;
  // G4 onShield tests the locked aim, not the mirrored cut. Abeam is
  // shielded; the 90-degree hole in the travelling wave no longer applies.
  const { x, y, size: r } = item;
  const back = item.angle + Math.PI, half = Math.PI / 2 - .001;
  const start = item.stateSince ?? 0, span = Math.max(1, (item.until ?? start) - start);
  const phase = Math.min(1, Math.max(0, ((sink.now ?? start) - start) / span));
  const sap = item.flags & FLAG.reduceMotion ? 1 : Math.sin(Math.PI * phase);
  const bark = 0x372414, amber = thorn ? 0xdec499 : 0xf5ae42, core = thorn ? 0xfff8e4 : 0xfff5b4;
  sink.add('sector', x, y, 1.07 * r, 1.07 * r, back, bark, .96, half, .86);
  sink.add('sector', x, y, 1.03 * r, 1.03 * r, back, amber, 1, half, .93);
  sink.add('sector', x, y, 1.01 * r, 1.01 * r, back, core, .65 + .35 * sap, .67, .96);
  // A split in the bark with a bead of sap at the centre of the open side.
  const bx = x + Math.cos(back) * r, by = y + Math.sin(back) * r;
  sink.add('diamond', bx, by, r * .38, r * .49, back, bark, 1);
  sink.add('diamond', bx, by, r * .25, r * .4, back, amber, 1);
  sink.add('diamond', bx, by, r * (.09 + .07 * sap), r * .29, back, core, 1);
}
