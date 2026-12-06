// THE FACING AID BY HAND, a lay of the marks' dev page of a pack (dev/pack.ts, dev/pack-state.ts, `lay: 'aid'`):
// the sheet of a quiet mark on the ground at the horse's feet that points where the forward weapons will
// strike (the lead's order of Dec 5, 2026, 4:54 PM MT, on Brandon's word of 4:36 PM MT: "your three best ways
// of that mark, laid by hand on the games own stills (main c2535c66), each at the eight directions and one
// aslant between them; standing still and at the gallop; on the palest and the darkest floor of land 1;
// alone and inside a pack of about 60 bodies with a danger mark near ...; one row where the Greatswords sweep
// is drawn turned to the same direction beside the mark"). NOTHING OF THE GAME IS BUILT: the plan has no
// such mark, the rules know no facing but left and right (src/sim/contract/types.ts, Rider.facing), and no
// file of the game reads this one.
//
// What is laid into a state, every number the page's own and no number of the game but the ones read by name:
//   the rider at `place` (in L from where the fixture put him), the window's middle on him; standing, or at
//     the gallop: his speed the data's (`mount_speed_L_s`) along `way`, his last place a tick behind;
//     his picture's side is the rules' own word, right or left, by the way's side (straight up and down:
//     the side he had, right);
//   THE AID'S OWN ROW: one tiny hazard in its tell at his shown feet, the FIRST of the state's hazards, which
//     no painter of the game is handed: the page's painter (dev/aid-hand.ts) lays the aid in its place, so
//     the aid lies where the first danger mark of a picture lies: on the ground, under every other danger
//     mark and under every body;
//   `mark`: a danger mark near him, a Heavy circle in its tell, half run, across the aid's reach on his right;
//   `pack`: about sixty bodies of land 1's pack about him, some standing on the aid's reach;
//   `sweep`: the Greatsword's two side cuts as the weapon says them to the scene (src/sim/weapons/greatsword.ts,
//     l.68: one sector a cut), about `way` in the place of the rules' left or right: the cut asked, at the
//     middle of its window, by the data's names.
import { proseNumber, settingNumber, settingNumbers } from '../../../data/index';
import { addHazard } from '../../../sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../sim/contract/index';
import { placeBoar, placeHound } from './pack-state';

/** The lay's own, no number of the game. */
const AID = {
  /** The danger mark near: its middle from the rider and its radius, in L. */
  mark: { x: 1.15, y: 0.5, r: 1.05 },
  /** The pack: how many bodies, the nearest and the farthest feet from the rider in L, every which one a boar. */
  bodies: 60, near: 0.7, far: 3.4, boarEvery: 5,
  /** The golden angle, in turns: a spiral that fills a disc evenly. */
  turn: 0.381966,
  /** The aid's own row: a hazard too small to see were it ever drawn, in L. */
  speck: 0.01,
  /**
   * The bar sheet's bodies, their feet from the rider's in L (the lead's row of Dec 5, 2026, 4:23 PM MT: "over a
   * wolf and beside an ELITES own mark in the same cell"): a plain wolf whose back lies where the bar under
   * the mount lies, and an elite one beside, whose own health mark the scene lays.
   */
  wolf: { x: 0.12, y: 0.5 }, elite: { x: 1.25, y: 0.95 },
} as const;

export interface AidAsk {
  /** Where the rider stands, in L from the fixture's place of him. */
  place: { x: number; y: number };
  /** The way the forward weapons would strike, in radians of the state (0 right, a quarter turn down the screen). */
  way: number;
  gallop: boolean;
  /** The danger mark near, and the pack. */
  mark: boolean;
  pack: boolean;
  /** The Greatsword's cut: 0 none, 1 the left side's, 2 the right side's, 3 both at once (by hand: the rules lay one after the other). */
  sweep: 0 | 1 | 2 | 3;
  tick: number;
  /** The bar sheet's: a plain wolf under the horse, an elite beside (left out: neither). */
  wolf?: boolean;
  elite?: boolean;
  /**
   * THE BUILT MARK's sheet (dev/blade-still.mjs; the lead's row of Dec 5, 2026, 10:01 PM MT: "A sheet of the
   * BUILT mark in the game (not by hand)"): nothing is laid by hand. No row of the aid's own is laid (`row` is
   * then -1), and the way is told as the rules tell it: the rider's `dir`, a Vec of length 1 (the lead's ruling
   * of 10:10 PM MT), from which the scene lays the mark through the painter it registered.
   */
  built?: boolean;
  /** The danger mark UNDER him (its middle at his feet) and not beside him. */
  on?: boolean;
}

export interface AidLaid {
  /** The id of the aid's own row among the hazards. */
  row: number;
  /** His feet as the picture shows them (between two ticks at the gallop), and his place in the rules. */
  feet: { x: number; y: number };
  rider: { x: number; y: number };
  /** The danger mark's middle and radius, or null. */
  mark: { x: number; y: number; r: number } | null;
  bodies: { x: number; y: number }[];
}

/** Lay the facing aid's scene into a state. `shownAt`: the share of a tick the page's picture is drawn at. */
export function layAid(state: State, ask: AidAsk, shownAt: number): AidLaid {
  const hz = settingNumber('sim_step_hz');
  const u = { x: Math.cos(ask.way), y: Math.sin(ask.way) };
  const rider = { x: state.rider.pos.x + ask.place.x, y: state.rider.pos.y + ask.place.y };
  const step = ask.gallop ? state.build.derived.mountSpeed / hz : 0;
  state.rider.pos = { ...rider };
  state.rider.prev = { x: rider.x - u.x * step, y: rider.y - u.y * step };
  state.rider.vel = { x: u.x * step * hz, y: u.y * step * hz };
  // The rules' word of his side: right or left by the way's side; straight up and down keeps the side he had.
  if (Math.abs(u.x) > 1e-6) state.rider.facing = u.x > 0 ? 1 : -1;
  state.view.x = rider.x;
  state.view.y = rider.y;
  const feet = { x: rider.x - u.x * step * (1 - shownAt), y: rider.y - u.y * step * (1 - shownAt) };
  // The built mark: the rules' own word of the way he rides (Rider.dir), which the scene reads.
  if (ask.built) (state.rider as { dir?: { x: number; y: number } }).dir = { x: u.x, y: u.y };
  // The aid's own row, the first hazard of the state (none for the built mark).
  const row = ask.built ? { id: -1 } : addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'the facing aid by hand', class: 'Graze', phase: 'tell', shape: { kind: 'circle', x: feet.x, y: feet.y, r: AID.speck } as AnyShape, liveAt: ask.tick * 2, endAt: ask.tick * 4, once: false, own: {} });
  let mark: AidLaid['mark'] = null;
  if (ask.mark) {
    mark = ask.on ? { x: feet.x, y: feet.y, r: AID.mark.r } : { x: rider.x + AID.mark.x, y: rider.y + AID.mark.y, r: AID.mark.r };
    addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'a mark near the aid', class: 'Heavy', phase: 'tell', shape: { kind: 'circle', x: mark.x, y: mark.y, r: mark.r } as AnyShape, liveAt: ask.tick * 2, endAt: ask.tick * 4, once: false, own: {} });
  }
  const bodies: { x: number; y: number }[] = [];
  for (const [on, at, form] of [[ask.wolf === true, AID.wolf, 'regular'], [ask.elite === true, AID.elite, 'elite']] as const) {
    if (!on) continue;
    const p = { x: rider.x + at.x, y: rider.y + at.y };
    bodies.push(p);
    placeHound(state, p.x, p.y, form);
  }
  if (ask.pack) {
    for (let k = 0; k < AID.bodies; k++) {
      const r = AID.near + (AID.far - AID.near) * Math.sqrt((k + 0.5) / AID.bodies);
      const a = k * AID.turn * Math.PI * 2;
      const p = { x: rider.x + Math.cos(a) * r, y: rider.y + Math.sin(a) * r };
      bodies.push(p);
      if (k % AID.boarEvery === AID.boarEvery - 1) placeBoar(state, p.x, p.y);
      else placeHound(state, p.x, p.y);
    }
  }
  if (ask.sweep !== 0) {
    const DEG = Math.PI / 180;
    const radius = settingNumbers('w_greatsword_radius_L')[0]!;
    const arc = settingNumbers('w_greatsword_arc_deg')[0]! * DEG;
    const over = (settingNumber('w_greatsword_overlap_deg') * DEG) / 2;
    const shapes: WeaponShape[] = [];
    for (const cut of [1, 2] as const) {
      if (ask.sweep !== 3 && ask.sweep !== cut) continue;
      // greatsword.ts l.57 to l.66: cut 1 is the left side, cut 2 the right; the state's angles grow with the
      // clock on the screen, so the knight's left is the falling angle.
      const left = cut === 1;
      const lo = left ? ask.way - arc + over : ask.way - over;
      const hi = left ? ask.way + over : ask.way + arc - over;
      const from = proseNumber(`w_greatsword_cut${cut}_hit_from_s`);
      const to = proseNumber(`w_greatsword_cut${cut}_hit_to_s`);
      const span = Math.max(2, Math.round((to - from) * hz));
      shapes.push({
        id: cut, slot: 0, weapon: 'greatsword', form: 'base', from: ask.tick - Math.floor(span / 2), until: ask.tick - Math.floor(span / 2) + span - 1, phase: 'live',
        shape: { kind: 'sector', x: feet.x, y: feet.y, rInner: 0, rOuter: radius, dir: (lo + hi) / 2, halfAngle: (hi - lo) / 2 },
      } as WeaponShape);
    }
    state.shapes = shapes;
  }
  return { row: row.id, feet, rider, mark, bodies };
}

/** The Greatsword's side cuts of a ride by hand: the tick an attack begins, and its way then. */
export interface AidRide { way: number; gallop: boolean; sweep: boolean }

/**
 * THE RIDE BY HAND, a tick on (dev/aid-clip.mjs: the clip of the aid turning with the stick; the lead's word
 * of Dec 5, 2026, 6:03 PM MT: "the pick turning with the stick through a full turn and a halt, beside the
 * Greatswords cut"). The state is one `layAid` laid, its clock already moved a tick on by the page. No rule
 * of the game runs: the rider is moved by hand a tick's ride along `way` at the data's mount speed (or
 * stands), his picture's side the rules' own word as in `layAid`, the window's middle on him; the aid's row
 * is held in its tell at his shown feet; and with `sweep` the Greatsword's two side cuts are listed as the
 * weapon lists them (src/sim/weapons/greatsword.ts l.55 to l.70: a sector a cut, for its window of the
 * attack, about the rider's place and his facing ON EACH TICK), `way` in the place of the rules' left or
 * right, an attack beginning every `w_greatsword_cooldown_s` from the ride's first tick. PICK (the page's
 * own): the windows are the data's as written, not scaled to the period as the weapon scales them
 * (greatsword.ts, animScale), which changes nothing while the attack is shorter than its period.
 * Returns his shown feet.
 */
export function rideAid(state: State, row: number, since: number, ask: AidRide, shownAt: number): { x: number; y: number } {
  const hz = settingNumber('sim_step_hz');
  const tick = state.clock.tick;
  const u = { x: Math.cos(ask.way), y: Math.sin(ask.way) };
  const step = ask.gallop ? state.build.derived.mountSpeed / hz : 0;
  const from = { ...state.rider.pos };
  const to = { x: from.x + u.x * step, y: from.y + u.y * step };
  state.rider.prev = from;
  state.rider.pos = to;
  state.rider.vel = { x: u.x * step * hz, y: u.y * step * hz };
  if (Math.abs(u.x) > 1e-6) state.rider.facing = u.x > 0 ? 1 : -1;
  state.view.x = to.x;
  state.view.y = to.y;
  const feet = { x: from.x + (to.x - from.x) * shownAt, y: from.y + (to.y - from.y) * shownAt };
  const own = state.hazards.find((h) => h.id === row);
  if (own && own.shape.kind === 'circle') {
    own.shape.x = feet.x;
    own.shape.y = feet.y;
    // Held in its tell: its strike is always as far off as the lay put it.
    own.liveAt = tick + hz;
    own.endAt = tick + hz * 3;
  }
  const shapes: WeaponShape[] = [];
  if (ask.sweep) {
    const DEG = Math.PI / 180;
    const radius = settingNumbers('w_greatsword_radius_L')[0]!;
    const arc = settingNumbers('w_greatsword_arc_deg')[0]! * DEG;
    const over = (settingNumber('w_greatsword_overlap_deg') * DEG) / 2;
    const period = Math.max(1, Math.round(settingNumbers('w_greatsword_cooldown_s')[0]! * hz));
    const nth = Math.floor((tick - since) / period);
    const began = since + nth * period;
    for (const cut of [1, 2] as const) {
      const first = began + Math.round(proseNumber(`w_greatsword_cut${cut}_hit_from_s`) * hz);
      const last = began + Math.round(proseNumber(`w_greatsword_cut${cut}_hit_to_s`) * hz) - 1;
      if (tick < first || tick > last) continue;
      const left = cut === 1;
      const lo = left ? ask.way - arc + over : ask.way - over;
      const hi = left ? ask.way + over : ask.way + arc - over;
      shapes.push({
        id: nth * 2 + cut, slot: 0, weapon: 'greatsword', form: 'base', from: first, until: last, phase: 'live',
        shape: { kind: 'sector', x: to.x, y: to.y, rInner: 0, rOuter: radius, dir: (lo + hi) / 2, halfAngle: (hi - lo) / 2 },
      } as WeaponShape);
    }
  }
  state.shapes = shapes;
  return feet;
}
