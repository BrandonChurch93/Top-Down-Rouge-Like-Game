// Weapon 17, the Blight Curse (game-plan/BALANCE-weapons.md l.888 to l.935; timing l.140; the shared rules
// of chains l.96 to l.110). Aim: Nearest within aim_reach_nearest_L, then chain; holds when nothing is in
// reach. The cast strikes the nearest foe at the end of its wind-up, then jumps, one jump gap apart, each
// time to the nearest foe this cast has not struck within the jump range of the body last hit. Rot from
// rank 1, renewed by each strike. With nowhere to go the jumps left return to the body last hit (LR78).
// Evolved (Pestilence): a cursed foe that dies bursts into a new curse of the row's share of the damage,
// which strikes the nearest foe within the jump range of the dead foe and jumps w_curse_pest_jumps times.
// Area, Projectile count, Duration and pierce do nothing; a crit rolls for each strike.
import type { Enemy, Json, JsonObject, Tick } from '../contract/index';
import { addRot, aimable, animScale, cycle, foes, hit, nearest, num, ownList, ownNumber, periodS, row, rowHas, send } from './frame';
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
  /**
   * As it stood at the end of the weapon's last tick: dead in the list (its death is seen at the next look),
   * out where the far removal takes a body, a helper of a fight.
   */
  dead: boolean; far: boolean; helper: boolean;
}

const standing = (e: Enemy | undefined): e is Enemy => e !== undefined && !e.gone && e.hp > 0;

/**
 * The whole steps of boss_kill_proc_every_share of its full health a boss has lost, counted by whole numbers.
 * PICK (ENEMIES-bosses.md l.175; BALANCE-weapons.md l.112): the share is read as one part of a whole count of
 * parts (the count is the nearest whole number to one over the share), and a step is passed when the health
 * lost times that count reaches a whole multiple of the full health. Health lost over (share times full
 * health) rounds twice, and at an exact step, the death among them, comes out one short for some healths.
 */
const bossSteps = (e: Enemy) => {
  const parts = Math.round(1 / num('boss_kill_proc_every_share'));
  return Math.floor(((e.maxHp - Math.max(e.hp, 0)) * parts) / e.maxHp);
};

/** Whether a body lies where the far removal takes it (BALANCE-feel.md l.400): past the view's edge by more than the margin. */
function isFar(f: Fire, e: Enemy): boolean {
  const view = f.state.view;
  const dx = Math.abs(e.pos.x - view.x) - view.w / 2 - e.radius;
  const dy = Math.abs(e.pos.y - view.y) - view.h / 2 - e.radius;
  return Math.max(dx, dy) > num('despawn_far_margin_L');
}

/**
 * Whether a cursed body that stood at the end of the weapon's last tick and has left the list since is read
 * as dead.
 * PICK (src/sim/contract/types.ts, Enemy.gone "died or was removed"; steps.ts: step 15 takes a gone body out
 * of the list before the next step 7): the contract keeps no death across a tick, so a body that left
 * between two looks is read by what the state still shows. It was removed, and does not burst, when no death
 * was counted since the last look (stats.kills stands as it stood); when it lay where the far removal takes
 * a body (BALANCE-feel.md l.400); when it was a helper and its boss died since (it faded, ENEMIES-bosses.md
 * l.111: "no kill, no on-kill effect"). Otherwise it is read as dead.
 */
function leftDead(f: Fire, m: Mark): boolean {
  if (f.state.stats.kills === ownNumber(f.own, 'kills', f.state.stats.kills)) return false;
  if (m.far) return false;
  const seen = ownNumber(f.own, 'seen', f.now);
  if (m.helper && f.state.stats.bossKillTicks.some((t) => t >= seen)) return false;
  return true;
}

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
    dead: false, far: false, helper: e.form === 'helper',
  });
}

/** A curse's next step: its strike or jump, or a return, or its end (left 0). */
function advance(f: Fire, t: Thread, marks: Mark[]): void {
  const gap = f.ctx.ticks(num('w_curse_jump_gap_s'));
  const last = f.state.enemies.find((e) => e.id === t.last);
  if (t.back >= 0) {
    // The chain stays alive until its returns are drawn; they are dropped when the body is gone (l.104).
    if (!standing(last)) { t.left = 0; return; }
    send(f, last, t.back);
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
      // It has left the list since the last look: dead if it lay dead in the list at the end of the weapon's
      // last tick (step 15 took it out), else by leftDead's reading.
      born = m.dead || leftDead(f, m) ? 1 : 0;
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
  // How each cursed body stands as the weapon leaves it, for the next look (leftDead).
  for (const m of marks) {
    const e = f.state.enemies.find((b) => b.id === m.id);
    if (e === undefined) continue;
    m.dead = e.gone && e.hp <= 0;
    m.far = isFar(f, e);
  }
  f.own['marks'] = marks as Json;
  f.own['kills'] = f.state.stats.kills;
  f.own['seen'] = f.now;
}

export const blightCurse: WeaponDef = { id: 'blight_curse', key: 'curse', prefix: 'w', tick };
