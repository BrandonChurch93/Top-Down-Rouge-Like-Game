import { ticksOf, type State } from '../sim/contract/index';

// The Sovereign's ring has contracted, but the tracking view still follows
// the knight south. Fit the floor between the boss bar and the bottom edge.
// Only the presentation gets this view; keep spawn, aim rules and replay state intact.
export function avalancheCamera(state: State, still = false): State {
  const { boss, view } = state;
  if (state.meta.start.level !== 'LA5.10' || boss?.stage !== 'fight' ||
      boss.own['card'] !== 'F6' || !boss.ring?.locked || view.w <= view.h) return state;
  const { ring, own } = boss;
  const step = own['step'];
  if (step !== 'tell' && step !== 'strike' && step !== 'recovery') return state;
  const strip = view.base.hudTop * view.zoom;
  if (view.h - strip < 2 * ring.r) return state;

  // Settle early in the tell, hold through the moving banks, release
  // during recovery. Reduced motion uses a single cut on either end.
  const span = ticksOf(.3);
  const elapsed = step === 'tell' ? state.clock.tick - Number(own['from'])
    : step === 'recovery' ? Number(own['until']) - state.clock.tick : span;
  const t = still ? 1 : Math.max(0, Math.min(1, elapsed / span));
  const target = ring.y - strip / 2;
  const y = view.y + (target - view.y) * t * t * (3 - 2 * t);
  return y === view.y ? state : { ...state, view: { ...view, y } };
}
