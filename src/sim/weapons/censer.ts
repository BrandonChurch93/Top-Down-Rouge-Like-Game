// Weapon 15, the Censer (game-plan/BALANCE-weapons.md l.799 to l.841; timing l.138). Aim: around the
// knight, always on. A circle of smoke that goes with the knight; a tick every w_censer_tick_s hits each
// foe inside once. Smite from the row. Evolved (Thurible of Judgement): each kill by a tick heals the row's
// amount, under kill_heal_cap_per_s; on a boss the kill effect goes off once for every
// boss_kill_proc_every_share of its health (D14). Attack speed shortens the tick; Area scales the radius;
// a crit rolls for each foe on each tick.
import type { Json } from '../contract/index';
import { cycle, foes, hit, inCircle, num, ownList, row, rowFlag, rowHas } from './frame';
import type { Fire, WeaponDef } from './frame';
import { radial } from './shapes';

/** One paid heal of the rolling second: the tick it was paid and the health restored. */
type Paid = [number, number];

/**
 * The Thurible's heal for `kills` kill effects (BALANCE-build.md l.193, l.200): a rolling one-second ledger
 * of the health actually restored; each heal is min(the row's amount, missing health, the cap less what
 * the ledger holds); nothing is banked and nothing rounded.
 * STAND-IN (BALANCE-build.md l.193, "combined per-kill weapon heals"): the ledger is kept in the Censer's
 * own state, since no other weapon's row heals on a kill; a second such weapon needs it in the frame.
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

/**
 * The whole steps of boss_kill_proc_every_share of its full health a boss has lost, counted by whole numbers.
 * PICK (ENEMIES-bosses.md l.175; BALANCE-weapons.md l.112): the share is read as one part of a whole count of
 * parts (the count is the nearest whole number to one over the share), and a step is passed when the health
 * lost times that count reaches a whole multiple of the full health. Health lost over (share times full
 * health) rounds twice, and at an exact step, the death among them, comes out one short for some healths.
 */
function bossSteps(maxHp: number, hp: number): number {
  const parts = Math.round(1 / num('boss_kill_proc_every_share'));
  return Math.floor(((maxHp - Math.max(hp, 0)) * parts) / maxHp);
}

function tick(f: Fire): void {
  if (!cycle(f, row(f, 'tick_s'))) return;
  const at = f.state.rider.pos;
  // A rider-centred radial: Area scales it under the radial cap (BALANCE-build.md l.36), as shapes.ts has it.
  const radius = radial(f, row(f, 'radius_L'));
  const damage = row(f, 'damage');
  const smite = rowFlag(f, 'smite');
  const heals = rowHas(f, 'heal_per_kill');
  let kills = 0;
  // Stable id order (BALANCE-build.md l.200: deaths are processed in stable id order).
  for (const e of foes(f.state).filter((b) => inCircle(b, at.x, at.y, radius)).sort((a, b) => a.id - b.id)) {
    const before = e.hp;
    const result = hit(f, e, damage, { smite });
    if (!heals) continue;
    if (e.form === 'boss') {
      // PICK (BALANCE-weapons.md l.815; ENEMIES-bosses.md l.175): on a boss the kill effect goes off once for
      // each whole boss_kill_proc_every_share of its full health that this tick took it past; its death is
      // the last of those steps, not one more.
      kills += bossSteps(e.maxHp, before - result.dealt) - bossSteps(e.maxHp, before);
    } else if (result.killed) {
      kills += 1;
    }
  }
  if (kills > 0) healFor(f, kills);
}

export const censer: WeaponDef = { id: 'censer', key: 'censer', prefix: 'w', tick };
