// Weapon 17, the Blight Curse (game-plan/BALANCE-weapons.md l.888 to l.935; timing l.140; the shared rules
// of chains l.96 to l.110). Aim: Nearest within aim_reach_nearest_L, then chain; holds when nothing is in
// reach. The cast strikes the nearest foe at the end of its wind-up, then jumps, one jump gap apart, each
// time to the nearest foe this cast has not struck within the jump range of the body last hit. Rot from
// rank 1, renewed by each strike. With nowhere to go the jumps left return to the body last hit (LR78).
// Evolved (Pestilence): a cursed foe that dies bursts into a new curse of the row's share of the damage,
// which strikes the nearest foe within the jump range of the dead foe and jumps w_curse_pest_jumps times.
// Area, Projectile count, Duration and pierce do nothing; a crit rolls for each strike.
import type { Enemy, Json, JsonObject, Tick } from '../contract/index';
import { addRot, aimable, animScale, cycle, foes, hit, nearest, num, ownList, ownNumber, periodS, row, rowHas } from './frame';
import type { Fire, WeaponDef } from './frame';
import { settingFlag } from '../../data/index';

/** One curse: a cast and its jumps, or a Pestilence burst and its jumps; one strike of LR78 with its own list. */
interface Thread extends JsonObject {
  /** The bodies it has struck, and the amount its hit sent to the body it struck last. */
  taken: number[]; amount: number;
  /** The body it struck last (-1 before its first strike) and where that body stood. */
  last: number; x: number; y: number;
  /** Strikes still to make (the first strike of a burst is one of them), and the tick of the next. */
  left: number; nextAt: Tick;
  /** The share of the row's damage it deals; true for a Pestilence burst. */
  share: number; pest: boolean;
  /** While it returns (LR78): the amount of each return; -1 while it does not. */
  back: number;
}

/** A cursed body: struck by this weapon, until its Rot time runs out. */
interface Mark extends JsonObject {
  id: number; until: Tick; x: number; y: number;
  /** For a boss: the whole steps of boss_kill_proc_every_share of its health it had lost at the last look. */
  steps: number;
}

/**
 * A return of LR78 (BALANCE-weapons.md l.103): it rolls nothing, adds no status and takes no bonus, so it
 * does not go through the frame's `hit`.
 * STAND-IN (the frame exports no plain send of a made amount): the amount goes to enemies.damage here and
 * is counted to the weapon as the frame counts a hit.
 */
function sendReturn(f: Fire, e: Enemy, amount: number): void {
  const result = f.ctx.modules.enemies.damage(f.state, f.ctx, { enemyId: e.id, amount, weapon: f.id, crit: false });
  f.state.stats.damageByWeapon[f.id] = (f.state.stats.damageByWeapon[f.id] ?? 0) + result.dealt;
}

const standing = (e: Enemy | undefined): e is Enemy => e !== undefined && !e.gone && e.hp > 0;
const bossSteps = (e: Enemy) => Math.floor((e.maxHp - Math.max(e.hp, 0)) / (num('boss_kill_proc_every_share') * e.maxHp));

/** One strike of a curse on a body: the hit, Rot, the curse's mark. */
function strike(f: Fire, t: Thread, e: Enemy, marks: Mark[]): void {
  t.taken.push(e.id);
  t.last = e.id;
  t.x = e.pos.x;
  t.y = e.pos.y;
  const before = bossSteps(e);
  const result = hit(f, e, row(f, 'damage'), { local: t.share });
  t.amount = result.amount;
  addRot(f, e, row(f, 'rot_s'));
  if (!rowHas(f, 'pestilence_share')) return;
  const at = marks.findIndex((m) => m.id === e.id);
  const old = at >= 0 ? marks.splice(at, 1)[0] : undefined;
  // w_curse_pest_cascade: a foe killed by a Pestilence curse does not burst again (nor does a boss for the
  // steps of its health a Pestilence curse took).
  const quiet = t.pest && !settingFlag('w_curse_pest_cascade');
  if (quiet && result.killed) return;
  // w_curse_pest_window_s is "the Rot timer" (BALANCE-weapons.md l.901): the row's own Rot time.
  marks.push({
    id: e.id, until: f.now + f.ctx.ticks(row(f, 'rot_s')), x: e.pos.x, y: e.pos.y,
    steps: quiet ? bossSteps(e) : old?.steps ?? before,
  });
}

/** A curse's next step: its strike or jump, or a return, or its end (left 0). */
function advance(f: Fire, t: Thread, marks: Mark[]): void {
  const gap = f.ctx.ticks(num('w_curse_jump_gap_s'));
  const last = f.state.enemies.find((e) => e.id === t.last);
  if (t.back >= 0) {
    // The chain stays alive until its returns are drawn; they are dropped when the body is gone (l.104).
    if (!standing(last)) { t.left = 0; return; }
    sendReturn(f, last, t.back);
    t.left -= 1;
    t.nextAt = f.now + gap;
    return;
  }
  // Measured from the body last hit, centre to centre (l.101); where it is gone, from where it stood.
  const from = standing(last) ? last.pos : { x: t.x, y: t.y };
  // A cast's first strike is the nearest in the aim's reach of the knight; every other is a jump.
  const next = t.last < 0 && !t.pest
    ? nearest(aimable(f.state), f.state.rider.pos, num('aim_reach_nearest_L'))
    : nearest(foes(f.state), from, num('w_curse_jump_range_L'), t.taken);
  if (next) {
    strike(f, t, next, marks);
    t.left -= 1;
    t.nextAt = f.now + gap;
    return;
  }
  // PICK (BALANCE-weapons.md l.109, l.920, "0.05 of the first strike, Pestilence included"): a burst with
  // nowhere to go ends; it makes no return of its own, and on a lone target adds nothing to the cast's share.
  if (t.pest || !standing(last)) { t.left = 0; return; }
  // Nowhere to go: the jumps left return to the body last hit, the first now and one a jump gap, and all
  // together deal the lone share of what this cast's hit sent to that body.
  t.back = (t.amount * num('w_curse_lone_return_total_share')) / t.left;
  advance(f, t, marks);
}

/** The bursts of the cursed bodies that died since the last look (Pestilence). */
function bursts(f: Fire, threads: Thread[], marks: Mark[]): Mark[] {
  const kept: Mark[] = [];
  for (const m of marks) {
    const e = f.state.enemies.find((b) => b.id === m.id);
    let born = 0;
    if (m.until <= f.now) {
      // Its Rot time ran out before it died: cursed no more.
    } else if (e === undefined) {
      // PICK (src/sim/contract/types.ts l.368: `gone` is "died or was removed", and step 15 takes a gone body
      // out of the list before the next step 7): a cursed body that has left the list since the last look is
      // read as dead; one that is gone with health left was removed, and does not burst.
      born = 1;
    } else if (e.form === 'boss') {
      // PICK (BALANCE-weapons.md l.112; ENEMIES-bosses.md l.175): a cursed boss bursts once for each whole
      // boss_kill_proc_every_share of its full health it has lost since the last look; its death is the
      // last of those steps.
      const steps = bossSteps(e);
      born = steps - m.steps;
      m.steps = steps;
      m.x = e.pos.x;
      m.y = e.pos.y;
      if (!e.gone) kept.push(m);
    } else if (e.gone) {
      born = e.hp <= 0 ? 1 : 0;
    } else {
      m.x = e.pos.x;
      m.y = e.pos.y;
      kept.push(m);
    }
    for (let i = 0; i < born; i++) {
      // w_curse_max_threads: extra bursts are dropped.
      if (threads.length >= num('w_curse_max_threads')) break;
      // PICK (BALANCE-weapons.md l.899: the plan gives a burst no time of its own): a burst's first strike
      // lands one jump gap after the death is seen, as a jump from the dead foe; the dead foe is on its list.
      threads.push({
        taken: [m.id], amount: 0, last: m.id, x: m.x, y: m.y, left: 1 + row(f, 'pest_jumps'),
        nextAt: f.now + f.ctx.ticks(num('w_curse_jump_gap_s')), share: row(f, 'pestilence_share'), pest: true, back: -1,
      });
    }
  }
  return kept;
}

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  const threads = ownList<Thread>(f.own, 'threads');
  let marks = ownList<Mark>(f.own, 'marks');
  if (rowHas(f, 'pestilence_share')) marks = bursts(f, threads, marks);
  const inReach = nearest(aimable(f.state), f.state.rider.pos, num('aim_reach_nearest_L')) !== undefined;
  if (cycle(f, cooldown, inReach)) {
    const scale = animScale(periodS(f, cooldown), num('w_curse_anim_s'));
    // PICK (BALANCE-weapons.md l.140): the cast chooses its first foe on the tick it strikes, not on the tick
    // the cast starts; a cast whose foes all left reach during the wind-up strikes nothing.
    threads.push({
      taken: [], amount: 0, last: -1, x: f.state.rider.pos.x, y: f.state.rider.pos.y, left: 1 + row(f, 'jumps'),
      nextAt: ownNumber(f.own, 'startAt', f.now) + f.ctx.ticks(num('w_curse_windup_s') * scale), share: 1, pest: false, back: -1,
    });
  }
  for (const t of threads) if (t.left > 0 && f.now >= t.nextAt) advance(f, t, marks);
  f.own['threads'] = threads.filter((t) => t.left > 0) as Json;
  f.own['marks'] = marks as Json;
}

export const blightCurse: WeaponDef = { id: 'blight_curse', key: 'curse', prefix: 'w', tick };
