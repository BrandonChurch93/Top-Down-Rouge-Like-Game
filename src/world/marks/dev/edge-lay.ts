// THE CUT ENDS OF A MARK'S EDGE LINES, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'edge'`):
// the sheet of the fade at a box (the lead's order of Dec 7, 2026, 3:12 AM MT: "one sheet: the knight and a
// maker before and after, palest and darkest floor, computer and upright phone at true size"; numbers.ts,
// EDGE_FADE; box-fade.ts).
//
// HAND-SET, every part: the knight at `place`; a danger disk of a body of the enemies (the pack's hound,
// who stands on its outline: its `maker`) whose outline runs through the knight's picture and through the
// hound's; and ONE cut of the Greatsword over both, laid as the weapon says it (src/sim/weapons/
// greatsword.ts: a sector about the knight, the row's radius, a side cut's arc), turned so that its
// middle looks at the hound. The edges of a mark show over a weapon's look alone: without the cut the two
// lines lie on themselves and no end is seen. Nothing is hit, nothing bleeds: the page shows the picture.
//
// A dev tool: no file of the game reads it. It types no number of the game: the lay's own are named here.
import { proseNumber, settingNumber, settingNumbers } from '../../../data/index';
import { addHazard } from '../../../sim/contract/index';
import type { Enemy, State, Vec } from '../../../sim/contract/index';
import { paintNumbers } from '../numbers';

/**
 * The lay's own, no number of the game: the disk's radius in L; how far up the knight's picture the outline
 * runs through it (L above his feet); where the hound stands on the outline, in turns from the knight's
 * place, up the screen; the tick the disk went live before the still, in ticks (past the first tick's
 * accent); how long the cut and the disk stand on, in ticks.
 */
export const EDGE_LAY = { radius: 1.3, up: 0.3, makerTurn: 0.16, liveFor: 12, on: 60, crowdFrom: 0.14, crowdStep: 0.1, crowdMost: 6 } as const;
// THE CROWD (the lead's order of Dec 7, 2026, 3:12 AM MT, row (2): "both lines are to be left out of the box
// of EVERY body laid in the picture and of every health mark"): `crowd` more hounds, elite ones (an elite
// wears a health mark), stand on the same outline, the first `crowdFrom` of a turn beyond the maker and each
// `crowdStep` on, at most `crowdMost` (the outline holds no more beside the knight). The lay's own.

const DEG = Math.PI / 180;
const TURN = Math.PI * 2;

/** How many ticks the Greatsword's first cut is live, as the weapon reads its window (greatsword.ts, cutWindow) with no haste. */
export function cutTicks(): number {
  const hz = settingNumber('sim_step_hz');
  return Math.max(1, Math.round((proseNumber('w_greatsword_cut1_hit_to_s') - proseNumber('w_greatsword_cut1_hit_from_s')) * hz));
}

export interface EdgeLaid { middle: Vec; maker: Vec; outline: number; cut: { radius: number; dir: number; half: number }; crowd: Vec[] }

/**
 * Lay the disk, the hound's mark, and the cut on the tick `tick`. `place`: the knight's feet. `body` lays
 * the hound at a place and gives him back. `cut` false: no weapon's look (the lines lie on themselves).
 * `since`: how many ticks of the cut's own time are run at the still.
 */
export function layEdge(state: State, place: Vec, tick: number, body: (x: number, y: number, elite?: boolean) => Enemy, ask: { marks: boolean; cut: boolean; since: number; crowd?: number }): EdgeLaid {
  state.rider.pos = { ...place };
  state.rider.prev = { ...place };
  const outline = EDGE_LAY.radius + paintNumbers().outsetL;
  // The disk's middle: left of the knight by the outline's radius, the outline through his picture.
  const middle = { x: place.x - outline, y: place.y - EDGE_LAY.up };
  const a = -EDGE_LAY.makerTurn * TURN;
  const maker = { x: middle.x + Math.cos(a) * outline, y: middle.y + Math.sin(a) * outline };
  const hound = body(maker.x, maker.y);
  const crowd: Vec[] = [];
  for (let k = 0; k < Math.min(EDGE_LAY.crowdMost, Math.max(0, Math.round(ask.crowd ?? 0))); k++) {
    const t = -(EDGE_LAY.makerTurn + EDGE_LAY.crowdFrom + k * EDGE_LAY.crowdStep) * TURN;
    const at = { x: middle.x + Math.cos(t) * outline, y: middle.y + Math.sin(t) * outline };
    body(at.x, at.y, true);
    crowd.push(at);
  }
  if (ask.marks) {
    addHazard(state, {
      ownerId: hound.id, owner: 'enemies', attack: 'edge lay disk', class: 'Hit', phase: 'live',
      shape: { kind: 'circle', x: middle.x, y: middle.y, r: EDGE_LAY.radius }, liveAt: tick - EDGE_LAY.liveFor, endAt: tick + EDGE_LAY.on, once: false, own: {},
    });
  }
  // One side cut of the Greatsword's first rank, as the weapon says it (greatsword.ts, show): its middle at the hound.
  const radius = settingNumbers('w_greatsword_radius_L')[0]!;
  const half = (settingNumbers('w_greatsword_arc_deg')[0]! * DEG) / 2;
  const dir = Math.atan2(maker.y - place.y, maker.x - place.x);
  if (ask.cut) {
    state.shapes.push({
      id: 1, slot: 0, weapon: 'greatsword', form: 'base', from: tick - ask.since, until: tick - ask.since + cutTicks() - 1, phase: 'live',
      shape: { kind: 'sector', x: place.x, y: place.y, rInner: 0, rOuter: radius, dir, halfAngle: half },
    });
  }
  return { middle, maker, outline, cut: { radius, dir, half }, crowd };
}
