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
// THE WALK (the lead's order of Dec 7, 2026, 4:25 AM MT: "one strip of 12 steps of the clock of the game ...
// of a crowd WALKING across a rim"): with `walk`, plain hounds stand below the knight on the outline, under
// the cut's look (the cut's middle looks at the middle one), and walk straight toward the disk's middle at
// the data's walking speed, so that each crosses the outline at the middle of `walkOver` steps; `walk` is
// the step asked, and the clock of the state is so many ticks on. The cut's own time does NOT run with the
// walk (its look is held at `since`), so that what changes from a step to the next is the bodies and the
// edges alone: HAND-SET, and the strip says so.
//
// A dev tool: no file of the game reads it. It types no number of the game: the lay's own are named here.
import { kitCardNumber, proseNumber, settingNumber, settingNumbers } from '../../../data/index';
import { enemyCardNumber } from '../../../data/enemy-card-measures';
import { addHazard } from '../../../sim/contract/index';
import type { Enemy, State, Vec } from '../../../sim/contract/index';
import { paintNumbers } from '../numbers';
import { laneCardOf } from './lane-lay';

/**
 * The lay's own, no number of the game: the disk's radius in L; how far up the knight's picture the outline
 * runs through it (L above his feet); where the hound stands on the outline, in turns from the knight's
 * place, up the screen; the tick the disk went live before the still, in ticks (past the first tick's
 * accent); how long the cut and the disk stand on, in ticks.
 */
export const EDGE_LAY = { radius: 1.3, up: 0.3, makerTurn: 0.16, liveFor: 12, on: 60, crowdFrom: 0.14, crowdStep: 0.1, crowdMost: 6, walkTurns: [0.1, 0.17, 0.24], walkOver: 12 } as const;
// `walkTurns`: where the walkers cross the outline, in turns from the disk's right, down the screen (the
// knight stands a little under the right); `walkOver`: how many steps the walk is laid over. The lay's own.
// THE CROWD (the lead's order of Dec 7, 2026, 3:12 AM MT, row (2): "both lines are to be left out of the box
// of EVERY body laid in the picture and of every health mark"): `crowd` more hounds, elite ones (an elite
// wears a health mark), stand on the same outline, the first `crowdFrom` of a turn beyond the maker and each
// `crowdStep` on, at most `crowdMost` (the outline holds no more beside the knight). The lay's own.

// A LANE'S ROUND END (the row of MARKS 121 and 122: "a still of a body on a lane's round end before and
// after"): with `lane`, no disk: a lane as broad as the Pack Flanker's Cut-in (its card's breadth, read by
// name: dev/lane-lay.ts, laneCardOf; painted grown by the plan's outset, as every mark is), from middle to
// middle of its ends `laneLong` of that breadth long, lies level with the screen, its right end toward the
// knight. THE END STANDS CLEAR OF THE KNIGHT AND OF ITS MAKER (the first lay of Dec 7, 2026 ran the end's
// outline through the knight's picture and stood the hound on it, as the disk's: an end of a lane is no
// broader than a body, the knight's box and the hounds' took the whole round between them, nothing of it
// was laid and the stills showed no end at all: MEASURED on those stills, thrown away): the end's outmost
// place lies `knightOff` of the Greatsword's reach left of the knight, so the cut's look covers the end and
// his box does not; the hound that made the lane stands in its midst, halfway along, clear of both lines;
// and ONE plain hound, the middle walker of the disk's three, walks in over the end on his own radius of
// it. `round`: the hazard says the footprint of a Bolt line
// (paint.ts, ROUND_SHAPE: the one footprint whose lane is round at both ends); `square`: it says none, so
// its ends are square and its four corners round (paint.ts, laneCard). Laid LIVE: it is NOT the Cut-in's
// own mark (that one is printed with chevrons and a front), nobody charges and no bolt flies. HAND-SET,
// every part. The lay's own.
export const LANE_END_LAY = { laneLong: 4, footprint: 'boltLine', knightOff: 0.6 } as const;
export type LaneEnd = 'round' | 'square';

const DEG = Math.PI / 180;
const TURN = Math.PI * 2;

// THE WORST RIM (the lead's order of Dec 7, 2026, 4:25 AM MT: "on the worst rim of the game (name it: the
// largest mark with the cap of bodies standing on it) count the parts and the indices with and without the
// fade"): with `worst`, no disk, no hound and no cut: the band of the Quake Stomp's tell (kit card B3: from
// its inner radius to the ring wall, with its gap), laid LIVE about `place`, where the window looks; the
// knight stands in the gap, clear of every line; and so many plain hounds stand along the outer outline,
// evenly, or with `over` in `worstRows` rows from the inner outline to the outer (as tests/world/marks/
// edge-fade-worst.test.ts lays its boxes). HAND-SET, every part; a body outside the window is not drawn and
// cuts nothing. `worstTurn`: where the band's middle looks, in turns (its gap to the right). The lay's own.
// With `elite` the hounds are elite ones, each with his health mark (the row of MARKS 109 held plain hounds
// alone, who wear none): the view's list then holds a box more a body.
export const WORST_LAY = { card: 'B3', worstTurn: 0.5, worstRows: 6 } as const;

// THE CLOSING WEDGE (the lead's word of Dec 7, 2026, 8:09 AM MT: "the fade on a closing wedge as ONE part"):
// with `closing`, no hound's disk: a disk with a notch, the shape the Drowned Baron lays for the Toll
// Returns (src/sim/boss/lords/baron.ts, tollReturns: `gapped(ring, 0, reach, dir, notch)`; its reach and
// its notch are read by name from the card of that heading), laid LIVE as a plain danger mark so that the
// place where its two grown sides meet lies at `place`, where the window looks: there the mark's two lines
// hold a kite, no piece of a line. The notch looks up the screen and the knight stands in it, `knightOver`
// of the Greatsword's reach from that place; ONE cut of the Greatsword about him looks at the place, as the
// lay above lays it (the edges of a mark show over a weapon's look alone), its time held. ONE plain hound
// walks straight down the screen across the place at the data's walking speed, his feet `feetUnder` under
// it at the middle of `closingOver` steps; `walk` is the step. It is NOT the lord's own mark (his is
// printed with a front that moves: baron.ts) and no lord stands in it: HAND-SET, every part. `notchTurn`:
// where the notch looks, in turns. The lay's own. `walk` may be under nothing: the hound is then still
// above the place and walks toward it (the walk INTO the join), and the mark is as long live at each such
// step as at the step 0 (from the step 0 on its time runs with the clock, as it did).
export const CLOSING_LAY = { heading: 'B5. The Toll Returns, The Drowned Baron', notchTurn: -0.25, knightOver: 0.7, closingOver: 16, feetUnder: 0.42 } as const;
// THE HOUND'S WAYS across the place (MARKS 114's sheets walked him down the notch alone): `turn`, where he
// walks, in turns from the screen's right, down the screen; `under`, how far under the place his feet stand
// at the middle of the walk, in L (above it where it is under nothing). `down`: as it was, out of the notch
// onto the join and on into the mark. `up`: the same places the other way, out of the mark onto the tip from
// under it. `across`: from the left across the join itself, his box on it at the middle. `side`: from the
// left across the two sides above the join, his box clear of the join's kite. The lay's own.
// THE WAYS BESIDE A LINE (the lead's order of Dec 7, 2026, 11:01 AM MT: "one body passing BESIDE a rim
// without touching it"; 11:53 AM: "the flat side of a body leaving a rim square on; the nearest place of a
// box inside a ring passing from a corner to a side"). `aside`: how far right of the place his feet stand at
// the middle of the walk, in L. `lean`: by how many halves of the notch the mark is turned, so that with 1
// one side of the notch stands upright from the place (the knight and the cut turn with it). `under`: from
// the left under the join, inside the mark, his box clear of the join: the nearest place of his box to the
// join passes from a corner to its top side and on to the other corner (a disk with a notch, no ring: the
// same passing). `square`: from the left across the upright side above the join: the flat sides of his box
// meet the line and leave it square on. `beside`: down the screen beside the upright side, inside the mark,
// his box clear of the line all the way.
export const CLOSING_WAYS = {
  down: { turn: 0.25, under: CLOSING_LAY.feetUnder, aside: 0, lean: 0 },
  up: { turn: -0.25, under: CLOSING_LAY.feetUnder, aside: 0, lean: 0 },
  across: { turn: 0, under: CLOSING_LAY.feetUnder, aside: 0, lean: 0 },
  side: { turn: 0, under: -0.45, aside: 0, lean: 0 },
  under: { turn: 0, under: 0.58, aside: 0, lean: 0 },
  square: { turn: 0, under: -0.45, aside: 0, lean: 1 },
  beside: { turn: 0.25, under: -0.3, aside: -0.5, lean: 1 },
} as const;
export type ClosingWay = keyof typeof CLOSING_WAYS;

/** Lay the disk with a notch, the meeting of its grown sides at `place` (see CLOSING_LAY). */
function layClosing(state: State, place: Vec, tick: number, body: (x: number, y: number, elite?: boolean) => Enemy, walk: number, cut: boolean, since: number, way: ClosingWay): EdgeLaid {
  const reach = enemyCardNumber(CLOSING_LAY.heading, 'Strike', 'radius_L');
  const notch = enemyCardNumber(CLOSING_LAY.heading, 'When', 'angle_deg') * DEG;
  const { turn, under, aside, lean } = CLOSING_WAYS[way];
  const dir = CLOSING_LAY.notchTurn * TURN + (lean * notch) / 2;
  const outset = paintNumbers().outsetL;
  // The grown sides meet out along the notch from the disk's middle by the outset over the sine of half the notch.
  const out = outset / Math.sin(notch / 2);
  const middle = { x: place.x - Math.cos(dir) * out, y: place.y - Math.sin(dir) * out };
  const radius = settingNumbers('w_greatsword_radius_L')[0]!;
  const half = (settingNumbers('w_greatsword_arc_deg')[0]! * DEG) / 2;
  const stand = { x: place.x + Math.cos(dir) * radius * CLOSING_LAY.knightOver, y: place.y + Math.sin(dir) * radius * CLOSING_LAY.knightOver };
  state.rider.pos = { ...stand };
  state.rider.prev = { ...stand };
  addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'edge lay disk with a notch', class: 'Hit', phase: 'live',
    shape: { kind: 'sector', x: middle.x, y: middle.y, rInner: 0, rOuter: reach, dir: dir + TURN / 2, halfAngle: TURN / 2 - notch / 2 }, liveAt: Math.min(tick, tick + walk) - EDGE_LAY.liveFor, endAt: tick + EDGE_LAY.on, once: false, own: {},
  });
  const hz = settingNumber('sim_step_hz');
  const step = (settingNumber('speed_walk') * settingNumber('knight_ride_speed_L_s')) / hz;
  const toward = { x: Math.cos(turn * TURN), y: Math.sin(turn * TURN) };
  const gone = step * (walk - (CLOSING_LAY.closingOver - 1) / 2);
  const feet = { x: place.x + aside + toward.x * gone, y: place.y + under + toward.y * gone };
  const walker = body(feet.x, feet.y);
  walker.prev = { x: feet.x - toward.x * step, y: feet.y - toward.y * step };
  walker.vel = { x: toward.x * step * hz, y: toward.y * step * hz };
  // The cut, as the lay below lays it: about the knight, its middle looking at the place; its time held over the walk.
  const now = tick + walk;
  if (cut) {
    state.shapes.push({
      id: 1, slot: 0, weapon: 'greatsword', form: 'base', from: now - since, until: now - since + cutTicks() - 1, phase: 'live',
      shape: { kind: 'sector', x: stand.x, y: stand.y, rInner: 0, rOuter: radius, dir: dir + TURN / 2, halfAngle: half },
    });
  }
  return { middle, maker: stand, outline: reach + outset, cut: { radius, dir: dir + TURN / 2, half }, crowd: [feet] };
}

/** Lay the worst rim about `place` (see WORST_LAY). */
function layWorst(state: State, place: Vec, tick: number, body: (x: number, y: number, elite?: boolean) => Enemy, bodies: number, over: boolean, elite: boolean): EdgeLaid {
  const inner = kitCardNumber(WORST_LAY.card, 'Tell', 'inside_L');
  const outer = kitCardNumber(WORST_LAY.card, 'Strike', 'to_L');
  const half = ((360 - kitCardNumber(WORST_LAY.card, 'Tell', 'wide_deg')) / 2) * DEG;
  const dir = WORST_LAY.worstTurn * TURN;
  const outset = paintNumbers().outsetL;
  // The knight in the middle of the gap, halfway out along the band.
  const stand = { x: place.x - Math.cos(dir) * (inner + outer) / 2, y: place.y - Math.sin(dir) * (inner + outer) / 2 };
  state.rider.pos = { ...stand };
  state.rider.prev = { ...stand };
  addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'edge lay worst rim', class: 'Hit', phase: 'live',
    shape: { kind: 'sector', x: place.x, y: place.y, rInner: inner, rOuter: outer, dir, halfAngle: half }, liveAt: tick - EDGE_LAY.liveFor, endAt: tick + EDGE_LAY.on, once: false, own: {},
  });
  const crowd: Vec[] = [];
  const along = (n: number, r: number): void => {
    for (let i = 0; i < n; i++) {
      const t = dir - half + ((i + 0.5) / n) * 2 * half;
      const at = { x: place.x + Math.cos(t) * r, y: place.y + Math.sin(t) * r };
      body(at.x, at.y, elite);
      crowd.push(at);
    }
  };
  if (!over) along(bodies, outer + outset);
  else {
    const radii = Array.from({ length: WORST_LAY.worstRows }, (_, k) => inner - outset + ((outer + outset - (inner - outset)) * k) / (WORST_LAY.worstRows - 1));
    const whole = radii.reduce((s, r) => s + r, 0);
    let left = bodies;
    radii.forEach((r, k) => {
      const share = k === WORST_LAY.worstRows - 1 ? left : Math.min(left, Math.round((bodies * r) / whole));
      left -= share;
      along(share, r);
    });
  }
  return { middle: place, maker: stand, outline: outer + outset, cut: { radius: 0, dir, half }, crowd };
}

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
export function layEdge(state: State, place: Vec, tick: number, body: (x: number, y: number, elite?: boolean) => Enemy, ask: { marks: boolean; cut: boolean; since: number; crowd?: number; walk?: number; worst?: number; over?: boolean; elite?: boolean; closing?: boolean; closingWay?: ClosingWay; lane?: LaneEnd }): EdgeLaid {
  if (ask.closing === true) return layClosing(state, place, tick, body, Math.round(ask.walk ?? 0), ask.cut, ask.since, ask.closingWay ?? 'down');
  if (ask.worst !== undefined) return layWorst(state, place, tick, body, Math.max(0, Math.round(ask.worst)), ask.over === true, ask.elite === true);
  state.rider.pos = { ...place };
  state.rider.prev = { ...place };
  // The radius of the disk, or of the lane (half the Cut-in's breadth).
  const radius0 = ask.lane !== undefined ? laneCardOf('charge').wideL / 2 : EDGE_LAY.radius;
  const outline = radius0 + paintNumbers().outsetL;
  // The disk's middle: left of the knight by the outline's radius, the outline through his picture. A lane's
  // end: further left by a share of the Greatsword's reach, clear of his box (LANE_END_LAY).
  const off = ask.lane !== undefined ? settingNumbers('w_greatsword_radius_L')[0]! * LANE_END_LAY.knightOff : 0;
  const middle = { x: place.x - outline - off, y: place.y - EDGE_LAY.up };
  const a = -EDGE_LAY.makerTurn * TURN;
  // The maker on the disk's outline; a lane's in its midst, halfway along.
  const maker = ask.lane !== undefined ? { x: middle.x - radius0 * LANE_END_LAY.laneLong, y: middle.y } : { x: middle.x + Math.cos(a) * outline, y: middle.y + Math.sin(a) * outline };
  const hound = body(maker.x, maker.y);
  const crowd: Vec[] = [];
  for (let k = 0; k < Math.min(EDGE_LAY.crowdMost, Math.max(0, Math.round(ask.crowd ?? 0))); k++) {
    const t = -(EDGE_LAY.makerTurn + EDGE_LAY.crowdFrom + k * EDGE_LAY.crowdStep) * TURN;
    const at = { x: middle.x + Math.cos(t) * outline, y: middle.y + Math.sin(t) * outline };
    body(at.x, at.y, true);
    crowd.push(at);
  }
  if (ask.marks) {
    const lane = ask.lane === undefined ? null : { kind: 'capsule', x0: middle.x - radius0 * 2 * LANE_END_LAY.laneLong, y0: middle.y, x1: middle.x, y1: middle.y, r: radius0 } as const;
    addHazard(state, {
      ownerId: hound.id, owner: 'enemies', attack: 'edge lay disk', class: 'Hit', phase: 'live',
      shape: lane ?? { kind: 'circle', x: middle.x, y: middle.y, r: EDGE_LAY.radius },
      liveAt: tick - EDGE_LAY.liveFor, endAt: tick + EDGE_LAY.on, once: false, own: {},
      ...(lane !== null && ask.lane === 'round' ? { mark: { kind: LANE_END_LAY.footprint, shape: lane, from: tick - EDGE_LAY.liveFor } } : {}),
    });
  }
  // The walkers: each on his own radius of the disk, inward, crossing the outline at the middle of the walk.
  const walk = ask.walk === undefined ? undefined : Math.max(0, Math.round(ask.walk));
  let aim = maker;
  if (walk !== undefined) {
    const hz = settingNumber('sim_step_hz');
    const step = (settingNumber('speed_walk') * settingNumber('knight_ride_speed_L_s')) / hz;
    // On a lane's end the middle walker alone (LANE_END_LAY).
    const turns: readonly number[] = ask.lane !== undefined ? [EDGE_LAY.walkTurns[Math.floor(EDGE_LAY.walkTurns.length / 2)]!] : EDGE_LAY.walkTurns;
    turns.forEach((turn, k) => {
      const t = turn * TURN;
      const out = { x: Math.cos(t), y: Math.sin(t) };
      const r = outline + step * ((EDGE_LAY.walkOver - 1) / 2 - walk);
      const walker = body(middle.x + out.x * r, middle.y + out.y * r);
      walker.prev = { x: middle.x + out.x * (r + step), y: middle.y + out.y * (r + step) };
      walker.vel = { x: -out.x * step * hz, y: -out.y * step * hz };
      crowd.push({ x: middle.x + out.x * outline, y: middle.y + out.y * outline });
      if (k === Math.floor(turns.length / 2)) aim = { x: middle.x + out.x * outline, y: middle.y + out.y * outline };
    });
  }
  // One side cut of the Greatsword's first rank, as the weapon says it (greatsword.ts, show): its middle at
  // the hound, or at the middle walker. With a walk the state's clock is `walk` ticks on and the cut's time is held.
  const now = tick + (walk ?? 0);
  const radius = settingNumbers('w_greatsword_radius_L')[0]!;
  const half = (settingNumbers('w_greatsword_arc_deg')[0]! * DEG) / 2;
  const dir = Math.atan2(aim.y - place.y, aim.x - place.x);
  if (ask.cut) {
    state.shapes.push({
      id: 1, slot: 0, weapon: 'greatsword', form: 'base', from: now - ask.since, until: now - ask.since + cutTicks() - 1, phase: 'live',
      shape: { kind: 'sector', x: place.x, y: place.y, rInner: 0, rOuter: radius, dir, halfAngle: half },
    });
  }
  return { middle, maker, outline, cut: { radius, dir, half }, crowd };
}
