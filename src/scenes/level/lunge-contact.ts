import { seenSpent, type BossFight, type Hazard } from '../../sim/contract/index';

/** Only the current leading cap hurts. The printed lane also stands during the crouch. */
export function lungeContact(fight: BossFight | null, h: Hazard):
  { x: number; y: number; r: number; angle: number } | undefined {
  if (!fight || fight.stage !== 'fight' || fight.own['kind'] !== 'giant' ||
      fight.own['phase'] !== 'strike' || fight.own['hazard'] !== h.id ||
      h.owner !== 'boss' || h.ownerId !== fight.enemyId || h.phase !== 'live' ||
      h.mark?.preview || seenSpent(h)) return;
  const cut = h.attack === 'Giant Cut-in' && h.card === 'Giant Cut-in, inherited giant Pack Flanker move';
  if (!cut && !(h.attack === 'Pounce Chain' && h.card === 'G2')) return;
  const s = h.shape;
  if (s.kind !== 'capsule' || !(s.r > 0)) return;
  let dx = s.x1 - s.x0, dy = s.y1 - s.y0;
  if (dx === 0 && dy === 0) {
    const box = h.mark?.shape;
    if (box?.kind !== 'box' || (box.hx === 0 && box.hy === 0)) return;
    dx = box.hx;
    dy = box.hy;
  }
  return { x: s.x1, y: s.y1, r: s.r, angle: Math.atan2(dy, dx) };
}
