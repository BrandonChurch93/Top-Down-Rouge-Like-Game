import { seenSpent, type BossFight, type Hazard } from '../../sim/contract/index';

function flanker(h: Hazard): boolean {
  return (h.attack === 'Giant Cut-in' && h.card === 'Giant Cut-in, inherited giant Pack Flanker move') ||
    (h.attack === 'Pounce Chain' && h.card === 'G2');
}

/** The swept core, not the printed lane. A run shorter than its leading depth can hurt as a box. */
export function lungeFront(fight: BossFight | null, h: Hazard) {
  if (!fight || fight.stage !== 'fight' || fight.own['kind'] !== 'giant' ||
      fight.own['phase'] !== 'strike' || fight.own['hazard'] !== h.id ||
      h.owner !== 'boss' || h.ownerId !== fight.enemyId || h.phase !== 'live' ||
      h.mark?.preview || seenSpent(h)) return;
  const ram = h.attack === 'Giant Ram' && h.card === 'Giant Ram, inherited giant Telegraphed Charger move';
  if (!flanker(h) && !ram && !(h.attack === 'Wall Breaker' && h.card === 'G3')) return;
  const s = h.shape;
  if (s.kind === 'capsule' && s.r > 0) return s;
  if (s.kind === 'box' && s.w > 0 && (s.hx !== 0 || s.hy !== 0)) return s;
}

/** Only the current leading cap hurts. The printed lane also stands during the crouch. */
export function lungeContact(fight: BossFight | null, h: Hazard):
  { x: number; y: number; r: number; angle: number } | undefined {
  if (!flanker(h)) return;
  const s = lungeFront(fight, h);
  if (s?.kind !== 'capsule') return;
  let dx = s.x1 - s.x0, dy = s.y1 - s.y0;
  if (dx === 0 && dy === 0) {
    const box = h.mark?.shape;
    if (box?.kind !== 'box' || (box.hx === 0 && box.hy === 0)) return;
    dx = box.hx;
    dy = box.hy;
  }
  return { x: s.x1, y: s.y1, r: s.r, angle: Math.atan2(dy, dx) };
}
