// THE SAND-KHAN'S ENTRY TRAILS (Q6; MARKS 209, the lead's order mp165b of Dec 10, 2026, 2:38 AM MT; game-plan/
// boss-cards/LA4-scorched-wastes.md l.157, Outrider Fork: "two paired neutral tan sand-ripple trails race
// inward from the ring wall for `sandkhan.fork_trail_s` = 1.6 s to two entry marks 4.0 L left and right of
// the Khan, forming a readable V-fork"; l.151 "never danger colour"; l.160 "never deals damage from the sand
// trails"; numbers.ts, FORK_TRAIL, PICKS 95 and 96).
//
// It reaches the painter as an item of the row `warning` whose look is the ground's word (src/contracts/
// world.ts, "On a warning whose `look` is the kind of a fight's neutral ground"; the boss roles builder's
// form, STATED in his mail of Dec 10, 2026, 2:37 AM MT): `x`, `y` the wall's point, `x2`, `y2` the arm's
// entry mark, `since` the tick the call locks and `until` the tick the trail is over, of `flags` Reduce
// Motion's bit. One item a trail; the scene lists it for exactly as long as the fight says it.
//
// THE DUST LIES STILL AND THE TRAIL GROWS (LEAD-RULINGS.md, LR328 (2): "A harmless effect that spreads is
// things in motion (puffs, flecks), never a line or band that travels"; (7)). The trail's line wears places
// of its own, a step apart from the wall's point inward, the same at every tick; the front is how far the
// run has come, the share of `since` to `until` that `sink.now` has spent, of the line's whole length. The
// places behind the front are handed to the Fox's dust (trail.ts, dustAlong), nearest the wall first: each
// wears what its own two lengths say, a puff comes thin at the far end and thickens as the trail grows
// beyond it, and nothing once laid moves, goes or weakens. So the trail races in and no thing travels.
// No dust lies behind the wall's point, beyond the entry mark's middle or ahead of the front: the first
// place lies the Fox's bound in from the wall, the last as far short of the front.
// NOT DONE HERE: no cut at the ring wall's face. The scene says none on a ground (model.ts, fightGrounds,
// NOT DONE), so dust of a trail that leaves the wall aslant can lie over the wall's foot beside its point,
// by no more than the Fox's bound to either side of the line.
// REDUCE MOTION (PICK 96): no growth between steps: the front stands at the next of the data's steps of a
// mark, the whole from the last.
// It reads no chance and keeps no memory. It never throws: an item with no two ends lays nothing; one with
// no run of ticks, or under a sink that says no clock, lays the whole trail.
import type { WorldItem, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { FORK_TRAIL, REDUCE_MOTION_BIT, chevronStepAfter, landDust } from './numbers';
import { dustAlong } from './trail';

/** The dust of the Khan's land: its own once its road is read (numbers.ts, LAND_DUST), land 1's tan until then. */
const DUST = landDust('LA4');
/** No measure of the game: a place that lies on the front to this share of a step is behind it. */
const HAIR = 1e-9;

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** The row `warning`, the look `forkTrail`. */
export function forkTrail(it: WorldItem, sink: WorldSink): void {
  const { x, y, x2, y2, since, until } = it;
  if (!finite(x) || !finite(y) || !finite(x2) || !finite(y2)) return;
  const len = Math.hypot(x2 - x, y2 - y);
  if (!(len > 0) || !Number.isFinite(len)) return;
  // The share of its run that is spent; the whole where the item says no run.
  let share = 1;
  const now = sink.now;
  if (finite(since) && finite(until) && until > since && finite(now)) {
    if (now < since) return;
    share = Math.min(1, (now - since) / (until - since));
    if (share < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0) share = chevronStepAfter(share);
  }
  // The places behind the front, from the wall's point inward.
  const n = Math.floor((len * share - 2 * FORK_TRAIL.clearL) / FORK_TRAIL.stepL + HAIR) + 1;
  if (n < 2) return;
  const ux = (x2 - x) / len, uy = (y2 - y) / len;
  const path: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    const d = FORK_TRAIL.clearL + i * FORK_TRAIL.stepL;
    path.push({ x: x + ux * d, y: y + uy * d });
  }
  // Keep the shared puff placement and fade, including its pale hearts
  // and loose flecks. Only the tan lobes become wind-blown sand.
  const sand = 'floor-la4/wind_0';
  const trail = { ...it, size: 0, path };
  if (!frameInfo(sand)) return dustAlong(trail, sink, DUST);
  dustAlong(trail, {
    ...sink,
    add(shape, px, py, a, b, turn, colour, alpha) {
      if (colour === DUST.dust) {
        sink.picture(sand, px, py, 2*a, 2*b, turn, 0xffffff, alpha, .5, .5);
      } else {
        sink.add(shape, px, py, a, b, turn, colour, alpha);
      }
    },
  }, DUST);
}
