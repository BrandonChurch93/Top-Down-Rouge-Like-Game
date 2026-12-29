// Weapon 17, the Blight Curse (game-plan/BALANCE-weapons.md l.888 to l.935; timing l.140; the shared rules
// of chains l.96 to l.110). Aim: Nearest within aim_reach_nearest_L, then chain; holds when nothing is in
// reach. The cast strikes the nearest foe at the end of its wind-up, then jumps, one jump gap apart, each
// time to the nearest foe this cast has not struck within the jump range of the body last hit. Rot from
// rank 1, renewed by each strike. With nowhere to go the jumps left return to the body last hit (LR78).
// Evolved (Pestilence): a cursed foe that dies bursts into a new curse of the row's share of the damage,
// which strikes the nearest foe within the jump range of the dead foe and jumps w_curse_pest_jumps times.
// Area, Projectile count, Duration and pierce do nothing; a crit rolls for each strike.
import { atan2 } from '../../core/math';
import type { Enemy, Json, JsonObject, Slot, State, Tick, Vec } from '../contract/index';
import {
  addRot, aimable, animScale, beat, bossSteps, cycle, flash, foes, hit, nearest, num, ownList, ownNumber, periodS, row,
  rotUntilBy, rowHas, send, stepped,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { settingFlag } from '../../data/index';
import { THREAD } from './shape_hits';

/** One curse: a cast and its jumps, or a Pestilence burst and its jumps; one strike of LR78 with its own list. */
interface Thread extends JsonObject {
  form: Slot['form'];
  damage: number; gain: number; rotS: number;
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

// BALANCE-build.md:30. Each burst is a new curse; targeting and crit rolls stay live per strike.
function launch(f: Fire) {
  return { form: f.sourceForm ?? f.slot.form, damage: row(f, 'damage'), gain: f.d.damageMult, rotS: row(f, 'rot_s') };
}

/** A cursed body: struck by this weapon, until its Rot time runs out. */
interface Mark extends JsonObject {
  id: number; until: Tick; x: number; y: number;
  /** For a boss: the whole steps of boss_kill_proc_every_share of its health it had lost at the last look. */
  steps: number;
  /** For a boss: the steps of its whole health (its death is the last of them). */
  all: number;
}

const standing = (e: Enemy | undefined): e is Enemy => e !== undefined && !e.gone && e.hp > 0;

/** Collect keeps living Curse victims inside their original Rot window.
 * Blight Veins and Mire are not Curse hits. Don't replay earlier boss steps. */
export function carryCurses(state: State, slot: Slot): void {
  // A checkpoint from before threads recorded their form can reach Collect before another fire step.
  for (const t of ownList<Thread>(slot.own, 'threads')) t.form ??= 'base';
  const marks: Mark[] = [];
  for (const e of state.enemies) {
    if (!standing(e)) continue;
    const until = rotUntilBy(e, slot.item);
    if (until === undefined || until <= state.clock.tick) continue;
    marks.push({ id: e.id, until, x: e.pos.x, y: e.pos.y, steps: bossSteps(e), all: bossSteps(e, 0) });
  }
  slot.own['marks'] = marks;
}

/** A thread has no width of its own (the PICK below). */
const NO_WIDTH = 0;

/**
 * For the scene (contract 3, W1; game-plan/BALANCE-weapons.md l.102, "Each return is drawn leaving and coming
 * back"; l.924, "The curse jumps from the nearest outward, so the player sees where it goes"): one strike of a
 * curse as a thread, from where it leaves to the body it strikes, live on the tick of the strike alone. `n`
 * is the curse's place among the live ones on this tick: a curse strikes once a tick at most.
 * PICK (game-plan/BALANCE-weapons.md l.888 to l.935 give a curse's thread no width): the thread is a capsule
 * of no radius, its two ends alone; a return's two ends are both on the one body. To undo: a width of the
 * data in `r`.
 */
function thread(f: Fire, n: number, from: Vec, previous: number, to: Enemy): void {
  flash(f, `${THREAD}${n}@${f.now}`, { kind: 'capsule', x0: from.x, y0: from.y, x1: to.pos.x, y1: to.pos.y, r: NO_WIDTH },
    undefined, { from: previous < 0 ? null : previous, to: to.id });
}

/** One strike of a curse on a body: the hit, Rot, the curse's mark. */
function strike(f: Fire, t: Thread, e: Enemy, marks: Mark[], arrowWay?: number): void {
  t.taken.push(e.id);
  t.last = e.id;
  t.x = e.pos.x;
  t.y = e.pos.y;
  const before = bossSteps(e);
  // For a guard: a curse, a direct hit with no place on the ground, on its first strike and on its jumps: it
  // passes (the lead's pick of Dec 2, 2026, 10:47 PM MT).
  const result = hit(f, e, t.damage, { gain: t.gain, local: t.share, from: null, arrowWay, castForm: t.form });
  t.amount = result.amount;
  addRot(f, e, t.rotS);
  if (!rowHas(f, 'pestilence_share')) return;
  const at = marks.findIndex((m) => m.id === e.id);
  const old = at >= 0 ? marks.splice(at, 1)[0] : undefined;
  // w_curse_pest_cascade: a foe killed by a Pestilence curse does not burst again (nor does a boss for the
  // steps of its health a Pestilence curse took).
  const quiet = t.pest && !settingFlag('w_curse_pest_cascade');
  if (quiet && result.killed) return;
  // w_curse_pest_window_s is "the Rot timer" (BALANCE-weapons.md l.901): the row's own Rot time.
  marks.push({
    id: e.id, until: f.now + f.ctx.ticks(t.rotS), x: e.pos.x, y: e.pos.y,
    steps: quiet ? bossSteps(e) : old?.steps ?? before, all: bossSteps(e, 0),
  });
}

/** A curse's next step: its strike or jump, or a return, or its end (left 0). `n`: its place among the live ones. */
function advance(f: Fire, t: Thread, marks: Mark[], n: number): void {
  const gap = f.ctx.ticks(num('w_curse_jump_gap_s'));
  const last = f.state.enemies.find((e) => e.id === t.last);
  if (t.back >= 0) {
    // The chain stays alive until its returns are drawn; they are dropped when the body is gone (l.104).
    if (!standing(last)) { t.left = 0; return; }
    // The beat `jump` (game-plan/SOUND.md l.329, "with no other foe in reach the jumps return to the same body").
    beat(f, 'jump', last.pos);
    thread(f, n, last.pos, last.id, last);
    send(f, last, t.back, t.form);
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
    // The beat `jump` (game-plan/SOUND.md l.329): every strike of a thread after its first is a jump. The
    // first is the cast's own strike (`fire`), or the strike of a Pestilence burst (`burst`).
    const opening = t.pest ? t.left === 1 + row(f, 'pest_jumps') : t.last < 0;
    if (!opening) beat(f, 'jump', next.pos);
    // A cast's first strike leaves the knight; a jump, and a burst's first strike, the body last hit.
    const first = t.last < 0 && !t.pest;
    thread(f, n, first ? f.state.rider.pos : from, t.last, next);
    // Use the painted jump before strike replaces the previous target.
    // The opening cast and coincident endpoints have no new bearing.
    const dx = next.pos.x - from.x, dy = next.pos.y - from.y;
    strike(f, t, next, marks, !first && (dx || dy) ? atan2(dy, dx) : undefined);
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
  advance(f, t, marks, n);
}

/** The bursts of the cursed bodies that died since the last look (Pestilence). */
function bursts(f: Fire, threads: Thread[], marks: Mark[]): Mark[] {
  const kept: Mark[] = [];
  for (const m of marks) {
    const e = f.state.enemies.find((b) => b.id === m.id);
    // The contract's revision 1: a death is read from state.departed, the record of the tick before (each
    // record is so read once, whichever step the body died in), and bursts only if the rider earned it.
    const left = f.state.departed.find((d) => d.enemyId === m.id && d.tick === f.now - 1);
    let born = 0;
    if (left) {
      // Dead inside its Rot time: one burst; a removal (credit false) bursts into nothing. For a boss
      // (BALANCE-weapons.md l.112; ENEMIES-bosses.md l.175) its death is the last of its steps, not one more.
      if (left.credit && left.tick < m.until) born = stepped(left) ? m.all - m.steps : 1;
    } else if (m.until <= f.now) {
      // Its Rot time ran out before it died: cursed no more.
    } else if (e === undefined) {
      // It left the list with no record of the tick before: nothing to burst from.
    } else if (stepped(e, f.state) && !e.gone) {
      // A cursed boss bursts once for each whole boss_kill_proc_every_share of its full health it has lost
      // since the last look (the one count of frame.ts, bossSteps).
      const steps = bossSteps(e);
      born = steps - m.steps;
      m.steps = steps;
      m.x = e.pos.x;
      m.y = e.pos.y;
      kept.push(m);
    } else {
      // Standing, or gone on this very tick: its record is read at the next look.
      if (!e.gone) {
        m.x = e.pos.x;
        m.y = e.pos.y;
      }
      kept.push(m);
    }
    for (let i = 0; i < born; i++) {
      // w_curse_max_threads: extra bursts are dropped.
      if (threads.length >= num('w_curse_max_threads')) break;
      // The beat `burst` (game-plan/SOUND.md l.330, "a foe that dies within its Rot time bursts").
      // An earlier slot can kill a moving foe before this tick's mark update.
      // Use its actual death point for both the burst and the next jump.
      const origin = left?.pos ?? m;
      beat(f, 'burst', origin);
      // PICK (BALANCE-weapons.md l.899: the plan gives a burst no time of its own): a burst's first strike
      // lands one jump gap after the death is seen, as a jump from the dead foe; the dead foe is on its list.
      threads.push({
        ...launch(f),
        taken: [m.id], amount: 0, last: m.id, x: origin.x, y: origin.y, left: 1 + row(f, 'pest_jumps'),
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
      ...launch(f),
      taken: [], amount: 0, last: -1, x: f.state.rider.pos.x, y: f.state.rider.pos.y, left: 1 + row(f, 'jumps'),
      nextAt: ownNumber(f.own, 'startAt', f.now) + f.ctx.ticks(num('w_curse_windup_s') * scale), share: 1, pest: false, back: -1,
    });
  }
  threads.forEach((t, n) => {
    // Collect carries the first victim's Rot, not an upgrade to a chain already in flight.
    t.form ??= f.slot.form;
    const cast = t.form === f.slot.form ? f : { ...f, sourceForm: t.form, evolved: t.form === 'evolved' };
    // Older checkpoints have only the remaining jump count and damage share.
    if (t.damage === undefined) Object.assign(t, launch(cast));
    // A moving target can die between jumps. Its departure record expires
    // before the gap is over, so keep the final origin for aim and paint.
    if (t.last >= 0 && t.back < 0) {
      const left = f.state.departed.find(d => d.enemyId === t.last);
      if (left) { t.x = left.pos.x; t.y = left.pos.y; }
    }
    if (t.left > 0 && f.now >= t.nextAt) advance(cast, t, marks, n);
  });
  f.own['threads'] = threads.filter((t) => t.left > 0) as Json;
  f.own['marks'] = marks as Json;
}

export const blightCurse: WeaponDef = {
  id: 'blight_curse', key: 'curse', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct'],
};
