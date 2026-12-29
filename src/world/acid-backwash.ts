import type { WorldPainter } from '../contracts/world';
import type { State } from '../sim/contract/index';
import { MARKSMAN_KEY, marksmanOwn } from '../sim/boss/marksman';
import { ACID_BACKWASH_KEY, acidOwn } from '../sim/boss/marksman-la3';
import { NEUTRAL } from './marks/numbers';
import { cutting } from './marks/hole';
import { frameInfo } from './sheets/pack';

interface Cue {
  look: string; form: string; x2: number; y2: number; state?: string | undefined;
}

export function listAcidBackwash(state: State, add: (id: number, x: number, y: number, size: number) => Cue): void {
  const fight = state.boss;
  if (state.meta.level.land !== 3 || fight?.stage !== 'fight') return;
  if (!fight.own[ACID_BACKWASH_KEY] || !fight.own[MARKSMAN_KEY]) return;
  const bag = marksmanOwn(fight);
  if (bag.phase !== 'tell' && bag.phase !== 'strike') return;
  if (bag.attack === 'fan' && acidOwn(fight).reserved) {
    // The reservation survives until flight expiry, but a hit spends the
    // first glob immediately. Its four neighbours cannot leave this pool.
    const glob = bag.shots.find(s => s.attack === 'fan' && s.nth === 0);
    if (!glob || !state.hazards.some(h => h.id === glob.id && h.phase !== 'spent')) return;
    // The wall endpoint is a radius beyond the actual landing centre.
    const disk = bag.neutral.find(s => s.kind === 'circle');
    if (disk?.kind !== 'circle') return;
    const cue = add(-fight.enemyId, disk.x, disk.y, disk.r);
    cue.look = 'acid-backwash';
    cue.form = 'landing';
  } else if (bag.attack === 'fallback') {
    const body = state.enemies.find(e => e.id === fight.enemyId && !e.gone);
    if (!body) return;
    // The wall and solid props can redirect or shorten the retreat. Never
    // infer a safe lane from the rider's current bearing.
    const { x0, y0, x1, y1 } = bag.leap;
    const cue = add(-fight.enemyId, x1, y1, body.radius);
    cue.look = 'acid-backwash';
    cue.form = 'wake';
    cue.state = bag.phase;
    cue.x2 = bag.phase === 'tell' ? x0 : body.pos.x;
    cue.y2 = bag.phase === 'tell' ? y0 : body.pos.y;
  }
}

export const paintAcidBackwash: WorldPainter = (it, sink) => {
  const { x, y, size: r } = it;
  const stroke = (cx: number, cy: number, length: number, angle: number) => {
    sink.add('box', cx, cy, length, .095, angle, NEUTRAL.outer, 1);
    sink.add('box', cx, cy, length - .04, .045, angle, NEUTRAL.inner, 1);
  };
  if (it.form === 'landing') {
    for (let i = -2; i <= 2; i++) {
      const offset = i * r * .31;
      const shift = offset / Math.SQRT2;
      stroke(x + shift, y + shift, 2 * Math.sqrt((r * .81) ** 2 - offset ** 2), -Math.PI / 4);
    }
  } else {
    const dx = it.x2 - x, dy = it.y2 - y;
    const length = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    // Black water parts at the submerged coil, not during the warning.
    // Keep the ripple inside the coil's width and the remaining retreat,
    // even for the last short step against the bank.
    const water = 'floor-la3/pool_2';
    if (it.state === 'strike' && length > .04 && r > 0 && frameInfo(water)) {
      const span = Math.min(length, 1.6*r);
      const cx = it.x2 - dx * span / (2*length), cy = it.y2 - dy * span / (2*length);
      const width = .38*span;
      if (!cutting(sink, cx, cy, Math.hypot(span, width)/2))
        sink.picture(water, cx, cy, span, width, angle, 0xffffff, .9, .5, .5);
    }
    // The landing ring is the coil's width, not the wake's cutoff. The
    // final fraction inside it can be the only part that crosses acid.
    // Anchor the last dash at the centre; never extend beyond either end.
    for (let d = 0; d < length; d += .42) {
      const span = Math.min(.26, length - d);
      if (span <= .04) break;
      const t = (d + span / 2) / length;
      stroke(x + dx * t, y + dy * t, span, angle);
    }
  }
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5;
    sink.add('sector', x, y, r+.05, r+.05, angle, NEUTRAL.outer, 1, .24, (r-.05)/(r+.05));
    sink.add('sector', x, y, r+.022, r+.022, angle, NEUTRAL.inner, 1, .205, (r-.022)/(r+.022));
  }
};
