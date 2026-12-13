// Weapon 8, the Frost Horn (game-plan/BALANCE-weapons.md l.467 to l.509; timing l.131). Aim: Facing; fires on
// every cooldown. One gust an attack: a cone on the facing he has on the attack's first tick (kept for its
// tell and its gust), from his place of every tick, half its angle each side, live from the wind-up for the
// hit span; each foe in it once a gust. A hit lays the row's Chill stacks; the evolved form (Horn of
// the Long Winter) Freezes outright by the class rules of the frame. Area scales the cone's length, not its
// angle; a crit rolls for each foe.
import type { AnyShape, Json } from '../contract/index';
import {
  addChill, animScale, cycle, DEG, facingAngle, foes, freeze, hit, inSector, inWindow, num, ownList, ownNumber,
  periodS, row, rowFlag, show, strikeProps,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { radial } from './shapes';

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  if (cycle(f, cooldown)) {
    f.own['gust'] = [];
    // THE WAY OF THE GUST, TAKEN ONCE (kit/addenda/051-at-a-let-go-his-picture-goes-back-whole-and-a-tell-is-
    // the-firing.md l.29, rule 5: "a weapon fires on the tick its tell is born. What that firing brings, the cut and
    // every shape of it, falls where the tell lay and goes the way he had on the tell's tick"; l.31, rule 7: "nothing
    // is turned after its firing"; the lead's ruling of Dec 12, 2026, 11:05 PM MT, el69 (2), the keeper's row
    // O3387: "it takes the way once, on the first tick of its tell, and keeps it for the tell and the gust of
    // that attack; its place still follows the knight on every tick"). The attack starts on this tick and its
    // tell stands from this tick (below, `from: startAt`), so this is the tell's tick: the facing he has now
    // is kept in the slot for the whole attack. To undo: this line and the read of `facing` below.
    f.own['facing'] = facingAngle(f.state);
  }
  const startAt = ownNumber(f.own, 'startAt', -1);
  if (startAt < 0) return;
  const scale = animScale(periodS(f, cooldown), num('w_horn_anim_s'));
  const from = num('w_horn_windup_s') * scale;
  const hitFrom = startAt + f.ctx.ticks(from);
  const live = inWindow(f, startAt, from, from + num('w_horn_hit_s') * scale);
  if (!live && f.now >= hitFrom) return;
  const at = f.state.rider.pos;
  // The facing kept at this attack's start (above), on every tick of its tell and of its gust: the shapes, the
  // foes and the props. The cone's place is the knight's on every tick (game-plan/BALANCE-weapons.md l.131).
  // PICK (the addendum 051 named above, l.29 and l.31, says nothing of an attack that began before the facing
  // was kept: a state made before this key): such an attack takes the facing of the tick, as it did. To undo:
  // the second word of `ownNumber`.
  const facing = ownNumber(f.own, 'facing', facingAngle(f.state));
  // The cone is a rider-centred shape: its length takes the Area and the local cap (BALANCE-build.md l.36).
  const length = radial(f, row(f, 'length_L'));
  const half = (row(f, 'angle_deg') * DEG) / 2;
  const cone: AnyShape = { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: length, dir: facing, halfAngle: half };
  if (!live) {
    // THE TELL (the lead's ruling of Dec 6, 2026, 5:41 PM MT: "one show ... as the Lance has it, in the place
    // and shape the strike takes, from the first tick of the wind-up; where the place can still move in the
    // wind-up the show goes with it"; BALANCE-weapons.md l.131 names the wind-up's time): the cone the gust
    // will be, as it lies from the knight's place of this tick on the facing kept, from the attack's start to
    // the tick before the hit span opens. A shape of its own beside the gust's (`tell@`, phase `tell` for its whole
    // life): no rule reads it and the gust keeps its start. To undo: this one `show`.
    show(f, `tell@${startAt}`, cone, { from: startAt, until: hitFrom - 1, phase: 'tell' });
    return;
  }
  const damage = row(f, 'damage');
  const stacks = row(f, 'chill_stacks');
  const outright = rowFlag(f, 'freeze');
  const taken = ownList<number>(f.own, 'gust');
  strikeProps(f, (b) => inSector(b, at.x, at.y, length, facing - half, facing + half));
  // For the scene (contract 3, W1): the cone for its window.
  show(f, `gust@${startAt}`, cone, { from: hitFrom, until: startAt + f.ctx.ticks(from + num('w_horn_hit_s') * scale) - 1 });
  for (const e of foes(f.state)) {
    if (taken.includes(e.id) || !inSector(e, at.x, at.y, length, facing - half, facing + half)) continue;
    taken.push(e.id);
    // For a guard: a gust made from the knight's place, direct, no pierce.
    hit(f, e, damage, { from: at });
    // After the damage, on the survivor (BALANCE-build.md l.45): the frame's statuses refuse a dead body.
    if (outright) freeze(f, e);
    else if (stacks > 0) addChill(f, e, stacks);
  }
  f.own['gust'] = taken as Json;
}

export const frostHorn: WeaponDef = {
  id: 'frost_horn', key: 'horn', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult'],
};
