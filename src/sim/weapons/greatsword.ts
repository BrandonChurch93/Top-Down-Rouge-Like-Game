// Weapon 1, the Greatsword (game-plan/BALANCE-weapons.md l.144 to l.187). Aim: Facing; fires on every cooldown.
// Each attack is two side cuts, left then right, each crossing the front by half of w_greatsword_overlap_deg;
// a foe takes at most one side cut in one attack, the first that reaches it (LR82). Evolved (Crimson Oath):
// a third cut, a full circle, a hit of its own. Every cut that lands adds Bleed. Area scales the radius, not
// the arc; a crit rolls for each cut on each foe.
import { proseNumber } from '../../data/index';
import type { AnyShape, Json } from '../contract/index';
import { addBleed, animScale, cycle, DEG, facingAngle, foes, hit, inSector, inWindow, LEFT, num, ownList, ownNumber, periodS, row, rowFlag, show, strikeProps, TURN } from './frame';
import type { Fire, WeaponDef } from './frame';
import { radial } from './shapes';

/**
 * The window of cut `i` (from 0) in seconds from the attack's start, at its authored length: the words of the
 * timing table (BALANCE-weapons.md l.124: "hit from 0.12 to 0.27 s", "hit from 0.40 to 0.55 s", the circle
 * "hit from 0.70 to 0.95 s"), read through the data's views (w_greatsword_cut<n>_hit_from_s, _hit_to_s).
 */
function cutWindow(i: number): [number, number] {
  const cut = CUTS[i];
  if (!cut) throw new Error(`the Greatsword has no times for cut ${i + 1} (BALANCE-weapons.md l.124)`);
  return [proseNumber(cut[0]), proseNumber(cut[1])];
}

/** The names of the cuts' times in the data, in the order of the cuts. */
const CUTS = [
  ['w_greatsword_cut1_hit_from_s', 'w_greatsword_cut1_hit_to_s'],
  ['w_greatsword_cut2_hit_from_s', 'w_greatsword_cut2_hit_to_s'],
  ['w_greatsword_cut3_hit_from_s', 'w_greatsword_cut3_hit_to_s'],
] as const;

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  const sideCuts = num('w_greatsword_cuts');
  const circle = rowFlag(f, 'circle_cut');
  if (cycle(f, cooldown)) {
    f.own['side'] = [];
    f.own['circle'] = [];
  }
  const startAt = ownNumber(f.own, 'startAt', -1);
  if (startAt < 0) return;
  // The attack's end: the authored end for the side cuts; the circle's own end when it follows (l.124).
  const endS = circle ? proseNumber('w_greatsword_cut3_end_s') : num('w_greatsword_anim_s');
  const scale = animScale(periodS(f, cooldown), endS);
  const at = f.state.rider.pos;
  const facing = facingAngle(f.state);
  const radius = radial(f, row(f, 'radius_L'));
  const arc = row(f, 'arc_deg') * DEG;
  const over = (num('w_greatsword_overlap_deg') * DEG) / 2;
  const damage = row(f, 'damage');
  const side = ownList<number>(f.own, 'side');
  const round = ownList<number>(f.own, 'circle');
  const cuts = sideCuts + (circle ? 1 : 0);
  // The tick the wind-up of a cut begins: the attack's start for the first, the end of the cut before for the rest.
  let waitsFrom = startAt;
  for (let i = 0; i < cuts; i++) {
    const [from, to] = cutWindow(i);
    const hitFrom = startAt + f.ctx.ticks(from * scale);
    const tellFrom = waitsFrom;
    waitsFrom = startAt + f.ctx.ticks(to * scale);
    const told = f.now >= tellFrom && f.now < hitFrom;
    if (!told && !inWindow(f, startAt, from * scale, to * scale)) continue;
    const isCircle = i >= sideCuts;
    // Cut 1 is the left side, cut 2 the right, and so on by turns (l.124). A side cut reaches from half the
    // overlap past the facing to (arc - half the overlap) on its own side: the plan's angles, positive to
    // the knight's left (l.120), turned into the state's by LEFT. `grows` is true for the cut whose own side
    // is the side of the growing angle.
    // PICK (BALANCE-weapons.md l.124, "a full circle starting on the facing and turning clockwise"): the
    // circle's whole round is live for its window, as a side cut's whole arc is for its own, so no body is
    // hit sooner or later by the turn's way; the turn is the picture's (the contract's CLOCKWISE).
    const grows = (i % 2 === 0 ? 1 : -1) * LEFT > 0;
    const lo = isCircle ? facing : grows ? facing - over : facing - arc + over;
    const hi = isCircle ? facing + TURN : grows ? facing + arc - over : facing + over;
    const taken = isCircle ? round : side;
    const arcOf: AnyShape = { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: radius, dir: (lo + hi) / 2, halfAngle: (hi - lo) / 2 };
    if (told) {
      // THE TELL (the lead's ruling of Dec 6, 2026, 5:41 PM MT: "one show ... as the Lance has it, in the place
      // and shape the strike takes, from the first tick of the wind-up; where the place can still move in the
      // wind-up the show goes with it"): the arc this cut will be, as it lies round the knight on his facing on
      // this tick. A shape of its own beside the cut's (`tell<cut>@`, phase `tell` for its whole life): no rule
      // reads it and the cut keeps its start. To undo: this one `show`.
      // PICK (BALANCE-weapons.md l.124 gives each cut its window, "hit from 0.12 to 0.27 s; cut 2 ...", and no
      // wind-up of its own to the later cuts): the first cut is told from the attack's start; each later cut
      // from the tick the cut before it ends, so one arc is told at a time, each on its own side.
      show(f, `tell${i}@${startAt}`, arcOf, { from: tellFrom, until: hitFrom - 1, phase: 'tell' });
      continue;
    }
    // For the scene (contract 3, W1): the cut's whole arc for its whole window, one sector a cut.
    show(f, `cut${i}@${startAt}`, arcOf, { from: hitFrom, until: startAt + f.ctx.ticks(to * scale) - 1 });
    strikeProps(f, (b) => inSector(b, at.x, at.y, radius, lo, hi));
    for (const e of foes(f.state)) {
      if (taken.includes(e.id) || !inSector(e, at.x, at.y, radius, lo, hi)) continue;
      taken.push(e.id);
      // For a guard: a cut made from the knight's place, direct, no pierce.
      const result = hit(f, e, damage, { from: at });
      addBleed(f, e, result.basis, row(f, 'bleed_s'), num('w_greatsword_bleed_stacks_per_hit'));
    }
  }
  f.own['side'] = side as Json;
  f.own['circle'] = round as Json;
}

export const greatsword: WeaponDef = {
  id: 'greatsword', key: 'greatsword', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult'],
};
