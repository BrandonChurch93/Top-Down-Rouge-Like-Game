// Weapon 15, the Censer (game-plan/BALANCE-weapons.md l.799 to l.841; timing l.138). Aim: around the
// knight, always on. A circle of smoke that goes with the knight; a tick every w_censer_tick_s hits each
// foe inside once. Smite from the row. Evolved (Thurible of Judgement): each kill by a tick heals the row's
// amount, under kill_heal_cap_per_s; on a boss the kill effect goes off once for every
// boss_kill_proc_every_share of its health (D14). Attack speed shortens the tick; Area scales the radius;
// a crit rolls for each foe on each tick.
import type { Json } from '../contract/index';
import { beat, cycle, foes, hit, inCircle, killEffects, num, ownList, row, rowFlag, rowHas, show, strikeProps } from './frame';
import type { Fire, WeaponDef } from './frame';
import { payHalo } from './mutation';
import { radial } from './shapes';

/** One paid heal of the rolling second: the tick it was paid and the health restored. */
type Paid = [number, number];

/**
 * The Thurible's heal for `kills` kill effects (BALANCE-build.md l.193, l.200): a rolling one-second ledger
 * of the health actually restored; each heal is min(the row's amount, missing health, the cap less what
 * the ledger holds); nothing is banked and nothing rounded.
 * PICK (BALANCE-build.md l.193, "Combined per-kill weapon heals", names no keeper of the ledger): it is kept
 * in the Censer's own state, since no other weapon's row heals on a kill. To undo: keep it in the frame.
 */
function healFor(f: Fire, kills: number): void {
  // A rate a second: its window is one second, sim_step_hz ticks.
  const window = f.ctx.data.stepHz;
  const ledger = ownList<Paid>(f.own, 'paid').filter((p) => p[0] > f.now - window);
  for (let k = 0; k < kills; k++) {
    const held = ledger.reduce((sum, p) => sum + p[1], 0);
    const rider = f.state.rider;
    const ask = Math.min(row(f, 'heal_per_kill'), rider.maxHp - rider.hp, num('kill_heal_cap_per_s') - held);
    if (ask <= 0) break;
    const healed = f.ctx.modules.rider.heal(f.state, f.ctx, ask, f.id);
    if (healed > 0) ledger.push([f.now, healed]);
  }
  f.own['paid'] = ledger as Json;
}

function tick(f: Fire): void {
  const at = f.state.rider.pos;
  // A rider-centred radial: Area scales it under the radial cap (BALANCE-build.md l.36), as shapes.ts has it.
  const radius = radial(f, row(f, 'radius_L'));
  // For the scene (contract 3, W1): the smoke stands round the knight all the time the weapon is carried.
  show(f, 'smoke', { kind: 'circle', x: at.x, y: at.y, r: radius }, { from: f.slot.since, until: f.now });
  // The circle's tick is no attack's start: it sends no `fire`; the beat `burn` is sent below.
  if (!cycle(f, row(f, 'tick_s'), true, null)) return;
  const damage = row(f, 'damage');
  const smite = rowFlag(f, 'smite');
  const heals = rowHas(f, 'heal_per_kill');
  let kills = 0;
  strikeProps(f, (b) => inCircle(b, at.x, at.y, radius));
  const inside = foes(f.state).filter((b) => inCircle(b, at.x, at.y, radius)).sort((a, b) => a.id - b.id);
  // PICK (game-plan/SOUND.md l.322, "once for the whole circle when it burns, however many foes are inside;
  // no play for each foe and none for each tick of damage"): the beat `burn` is sent once on a tick of the
  // circle that burns one foe or more, and on no tick that burns none. To undo: the test before this `beat`.
  if (inside.length > 0) beat(f, 'burn', at);
  // Stable id order (BALANCE-build.md l.200: deaths are processed in stable id order).
  for (const e of inside) {
    const before = e.hp;
    // For a guard: a field, an area hit; its centre is the knight's place.
    const result = hit(f, e, damage, { smite, from: at, area: true });
    if (!heals) continue;
    // On a boss the kill effect goes off once for each step of its health this tick took it past
    // (BALANCE-weapons.md l.815; ENEMIES-bosses.md l.175): the one count of frame.ts, killEffects.
    kills += killEffects(e, before, result.killed, f.state);
  }
  // "Resolve mutation before weapon on a shared kill" (BALANCE-build.md l.200): Halo first, then the Thurible.
  if (kills > 0) {
    payHalo(f.state, f.ctx);
    healFor(f, kills);
  }
}

export const censer: WeaponDef = {
  id: 'censer', key: 'censer', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult'],
};
