// THE NEXT BALL'S SPOT, READ BY A TEST (the lead's ruling of Dec 7, 2026, 11:53 AM MT, on game-plan/
// BALANCE-weapons.md l.346, "each Quiver extra throws one more ball at the next densest spot", with the number
// the plan gives the phrase at l.953, the Mire's: "Each extra ball of a cast goes to the densest spot at least 1.5
// times the blast radius from every ball of that cast before it; if no such spot holds a foe, the densest again,
// the search as built"). Shared by the tests of the Fireball's Quiver: the rides of real crowds
// (fireball_quiver_spots.test.ts) and the laid beds (fireball_quiver_far.test.ts). No number of the game is typed.
import { hypot } from '../../../src/core/math';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { State, Vec } from '../../../src/sim/index';
import { aimable } from '../../../src/sim/weapons/frame';

const grid = settingNumber('aim_densest_grid_L');
const reach = settingNumber('aim_reach_densest_L');
/** How far apart the balls of one cast land, in radii of the ball: the plan's one number of "the next densest spot" (l.953, the Mire's). */
export const gapRadii = proseNumber('w_mire_place_gap_radii');

const far = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);

/** A foe the Fireball's search may aim at: where it stands, and whether it is a plain body (one foe centre of the search). */
export interface Seen { id: number; x: number; y: number; plain: boolean }

/**
 * The foes a weapon may aim at now (frame.ts, aimable). A giant, a boss and a part are no plain bodies: the
 * frame's search may count one as boss_crowd_count centres (frame.ts, crowdCount), a rule these tests do not
 * write out a second time.
 */
export function seenBy(state: State): Seen[] {
  return aimable(state).map((e) => ({ id: e.id, x: e.pos.x, y: e.pos.y, plain: e.form !== 'giant' && e.form !== 'boss' && e.form !== 'part' }));
}

/** One cast as the bars read it: the knight's place, the ball's radius, the foes as the Fireball's tick found them, the balls in the order thrown. */
export interface CastRead { tick: number; radius: number; at: Vec; seen: Seen[]; balls: Vec[] }

/** Every spot of the search's grid round the knight within the search's reach (frame.ts, densestSpot walks the same). */
export function gridSpots(at: Vec): Vec[] {
  const n = Math.floor(reach / grid);
  const out: Vec[] = [];
  for (let iy = -n; iy <= n; iy++) {
    for (let ix = -n; ix <= n; ix++) {
      const spot = { x: at.x + ix * grid, y: at.y + iy * grid };
      if (far(spot, at) <= reach) out.push(spot);
    }
  }
  return out;
}

/** What the bars found on a list of casts. */
export interface Judged { faults: string[]; apart: number; fellBack: number; densestRead: number }

/**
 * THE BARS (the lead's ruling of Dec 7, 2026, 11:53 AM MT: "Each extra ball of a cast goes to the densest spot at
 * least 1.5 times the blast radius from every ball of that cast before it; if no such spot holds a foe, the
 * densest again, the search as built"), on the foes exactly as the Fireball's own tick found them:
 *   an extra ball lands no nearer than the plan's gap to any ball of its cast before it WHERE a spot of the grid
 *   that far from them all held a foe, and on the fullest of those spots; where none did, it lands as the search
 *   was built: on a spot no ball before it took that holds a foe, the fullest of them.
 * "The fullest" is read only on a cast whose every foe is a plain body: a boss counts as boss_crowd_count
 * centres by the frame's own rule (frame.ts, crowdCount), which this test does not write out a second time.
 */
export function judge(casts: readonly CastRead[]): Judged {
  const out: Judged = { faults: [], apart: 0, fellBack: 0, densestRead: 0 };
  for (const c of casts) {
    if (c.balls.length < 2) continue;
    const gap = gapRadii * c.radius;
    const plain = c.seen.every((e) => e.plain);
    const spots = gridSpots(c.at).map((s) => ({ ...s, count: c.seen.filter((e) => far(e, s) <= c.radius).length })).filter((s) => s.count > 0);
    c.balls.slice(1).forEach((b, i) => {
      const earlier = c.balls.slice(0, i + 1);
      const said = `tick ${c.tick}, extra ball ${i + 1} at (${b.x}, ${b.y})`;
      const nearest = Math.min(...earlier.map((e) => far(e, b)));
      const open = spots.filter((s) => earlier.every((e) => far(e, s) >= gap));
      const left = open.length > 0 ? open : spots.filter((s) => !earlier.some((e) => e.x === s.x && e.y === s.y));
      if (open.length > 0) {
        out.apart += 1;
        if (nearest < gap) out.faults.push(`${said}: it lands ${(nearest / c.radius).toFixed(3)} radii from a ball before it, though ${open.length} spots at least ${gapRadii} radii from them all held a foe`);
      } else {
        out.fellBack += 1;
      }
      const on = left.find((s) => s.x === b.x && s.y === b.y);
      if (on === undefined) {
        if (!(open.length > 0 && nearest < gap)) out.faults.push(`${said}: it lands on no spot of the ${left.length} the rule leaves it`);
      } else if (plain) {
        out.densestRead += 1;
        const most = Math.max(...left.map((s) => s.count));
        if (on.count !== most) out.faults.push(`${said}: its spot holds ${on.count} foes and the fullest of the spots the rule leaves it holds ${most}`);
      }
    });
  }
  return out;
}
