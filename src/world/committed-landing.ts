import type { WorldPainter } from '../contracts/world';
import type { RunnerOwn } from '../sim/boss/runner';
import type { LandingOwn } from '../sim/boss/runner-la3';
import type { State } from '../sim/contract/index';
import { settingNumber } from '../data/settings';
import { NEUTRAL } from './marks/numbers';

// The catch centre lies on the raw Hit radius, not the visible edge.
// Keep the entire tick beyond the paint, inside the same catch circle.
const tickLength = .45;
const approach = settingNumber('mark_paint_outset_L') + tickLength / 2 + .04;

interface TickItem {
  look: string; form: string; angle: number;
}

// The saddle reacts to the scheduled impact even if the lane spent the Hit.
export function smugglerImpact(state: State): number | undefined {
  const fight = state.boss;
  const bag = fight?.own['runner'] as unknown as RunnerOwn | undefined;
  const sign = fight?.own['runner.la3'] as LandingOwn | undefined;
  if (sign?.marked && bag && !bag.leaving && !bag.shied) return bag.landing?.liveAt;
}

export function listCommittedLanding(state: State, add: (id: number, x: number, y: number, size: number) => TickItem): void {
  const fight = state.boss;
  if (state.meta.level.land !== 3 || fight?.stage !== 'fight') return;
  const sign = fight.own['runner.la3'] as LandingOwn | undefined;
  if (!sign?.marked || sign.caught) return;
  const bag = fight.own['runner'] as unknown as RunnerOwn | undefined;
  if (!bag?.landing || bag.leaving || bag.shied) return;
  const zone = bag.landing.neutral[0];
  if (zone?.kind !== 'circle') return;
  const cue = add(-bag.landing.id, zone.x, zone.y, zone.r);
  cue.look = 'committed-landing';
  cue.angle = Math.atan2(zone.y - bag.lane.y1, zone.x - bag.lane.x1);
  // The standard opening starts on impact. Even if a lane hit spends the
  // hazard early, the catch still waits for the scheduled impact to end.
  cue.form = bag.phase === 'opening' && state.clock.tick >= bag.landing.endAt ? 'catch' : 'tick';
}

export const paintCommittedLanding: WorldPainter = (it, sink) => {
  const { x, y, angle, size: r } = it;
  // Extend inward from the rim, leaving the separately painted Hit disk clear.
  const cx = x + approach * Math.cos(angle), cy = y + approach * Math.sin(angle);
  sink.add('box', cx, cy, tickLength, .17, angle, NEUTRAL.outer, 1);
  sink.add('box', cx, cy, .36, .08, angle, NEUTRAL.inner, 1);
  if (it.form !== 'catch') return;
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    sink.add('sector', x, y, r+.05, r+.05, a, NEUTRAL.outer, 1, .135, (r-.05)/(r+.05));
    sink.add('sector', x, y, r+.022, r+.022, a, NEUTRAL.inner, 1, .11, (r-.022)/(r+.022));
  }
};
