// The moment of a body, kept by the scene for a painter of src/world/ (src/contracts/world.ts, WorldItem:
// speed, since, hitAt, deadAt; kit/REQUESTS.md R1, step 2): the way each body looks, held steady; the tick of
// its last hit; and the bodies that died, for as long as a painted death may take. A painter keeps no memory:
// what it needs of a body's past, the scene hands it on the item. Everything here counts in ticks of the
// rules and is moved once a tick, so the same run gives the same pictures at any picture rate.
import { planTable, settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/index';
import type { Enemy, State } from '../../sim/contract/index';

/**
 * How far sideways a body's direction must lean before it turns to that side, as a share of the direction's
 * length, and the seconds from one turn of a body to its next, at the least.
 * PICK (game-plan/BALANCE-feel.md l.519 and l.520 give `facing_flip_deadzone` and `facing_flip_s` for the
 * knight's mount; the plan has no line for an enemy's turn, and src/sim/contract/types.ts l.386 gives an
 * enemy a speed and no facing): an enemy turns by the mount's two settings. A body that comes straight down
 * the screen at the knight then keeps the side it had, where it flipped on every tick its speed crossed zero.
 */
export function facingDeadShare(): number {
  return settingNumber('facing_flip_deadzone');
}
export function facingHoldS(): number {
  return settingNumber('facing_flip_s');
}

const CLIP_TABLE = 'Clip';
const DEATH_ROW = 'Death';
let deathS = -1;

/**
 * The seconds a dead body stays on the scene's list: the longest death of the plan's clip table
 * (game-plan/ENEMIES-behaviours.md l.622, the table `Clip`, the row `Death`: "3 over 0.30 s", "4 over 0.40 s",
 * ...). The scene knows no body's class of clips; a painter does, and draws nothing once its own death is
 * spent (src/contracts/world.ts, WorldItem.deadAt). Throws by name where the table or the row is gone.
 * PICK (game-plan/ENEMIES-behaviours.md l.629 gives a death's length by the class of a body's clips, and the
 * contract gives the scene no word for that class): every dead body is listed for the longest of them.
 */
export function deadBodyListedS(): number {
  if (deathS >= 0) return deathS;
  const table = planTable('ENEMIES-behaviours').tables.find((t) => t.header[0] === CLIP_TABLE);
  if (!table) throw new Error(`The plan's ENEMIES-behaviours has no table whose first column is "${CLIP_TABLE}" (game-plan/ENEMIES-behaviours.md l.622)`);
  const row = table.rows.find((r) => r[0] === DEATH_ROW);
  if (!row) throw new Error(`The plan's table "${CLIP_TABLE}" has no row "${DEATH_ROW}" (game-plan/ENEMIES-behaviours.md l.629)`);
  let longest = -1;
  for (const cell of row.slice(1)) {
    const read = /over ([0-9.]+) s/.exec(cell);
    if (!read) throw new Error(`A death of the plan's table "${CLIP_TABLE}" reads "${cell}": "<keys> over <seconds> s" was expected`);
    longest = Math.max(longest, Number(read[1]));
  }
  if (!(longest > 0)) throw new Error(`The row "${DEATH_ROW}" of the plan's table "${CLIP_TABLE}" gives no death's length`);
  deathS = longest;
  return deathS;
}

/** The side a body looks to with nothing remembered of it: the way it moves; one that stands, to the rider. */
export function facingAtFirst(e: Enemy, riderX: number, x: number = e.pos.x): 1 | -1 {
  const toward = e.vel.x !== 0 ? e.vel.x : riderX - x;
  return toward < 0 ? -1 : 1;
}

interface Memo {
  /** The tick the body was last seen alive on the state's list. */
  seen: number;
  /** 0: not looked at yet (a body hit on the tick it was made). */
  facing: -1 | 0 | 1;
  turnedAt: number;
  hitAt: number | undefined;
  since: number | undefined;
  radius: number;
  body: string;
  form: Enemy['form'];
}

/** A body that died, as the scene lists it for a painter. */
export interface DeadBody {
  id: number;
  /** The tick it died, and the tick it leaves the list. */
  at: number;
  until: number;
  x: number;
  y: number;
  radius: number;
  body: string;
  form: Enemy['form'];
  facing: 1 | -1;
  since: number | undefined;
  hitAt: number | undefined;
}

export class BodyMoments {
  private readonly memo = new Map<number, Memo>();
  private readonly deadShare = facingDeadShare();
  private readonly hold = ticksOf(facingHoldS());
  private readonly listed = ticksOf(deadBodyListedS());
  /** The bodies that died and are still listed, the oldest first. */
  readonly dead: DeadBody[] = [];

  reset(): void {
    this.memo.clear();
    this.dead.length = 0;
  }

  /** A hit of the body that no guard halved, at `tick`. */
  hit(id: number, tick: number): void {
    let m = this.memo.get(id);
    if (!m) {
      m = { seen: tick, facing: 0, turnedAt: tick, hitAt: undefined, since: undefined, radius: 0, body: '', form: 'regular' };
      this.memo.set(id, m);
    }
    m.hitAt = tick;
  }

  /**
   * The body `id` died at `tick`, at `x`, `y`: kept for the death's time. `body` is the state's body where the
   * list still holds it. Nothing is kept of a body the scene never saw alive and the state no longer holds.
   */
  killed(id: number, tick: number, x: number, y: number, body: Enemy | undefined, riderX: number): DeadBody | null {
    const m = this.memo.get(id);
    const known = m && m.body !== '' ? m : undefined;
    if (!known && !body) return null;
    const facing = m && m.facing !== 0 ? m.facing : body ? facingAtFirst(body, riderX) : 1;
    const dead: DeadBody = {
      id, at: tick, until: tick + this.listed, x, y,
      radius: known ? known.radius : body!.radius,
      body: known ? known.body : body!.body,
      form: known ? known.form : body!.form,
      facing,
      since: known ? known.since : body!.onScreenTick >= 0 ? body!.onScreenTick : undefined,
      hitAt: m ? m.hitAt : undefined,
    };
    this.dead.push(dead);
    return dead;
  }

  /** Once a tick, after the tick's events: every living body looked at, the others forgotten. */
  tick(state: State): void {
    const now = state.clock.tick;
    const rider = state.rider.pos;
    for (const e of state.enemies) {
      if (e.gone) continue;
      let m = this.memo.get(e.id);
      if (!m) {
        m = { seen: now, facing: 0, turnedAt: now, hitAt: undefined, since: undefined, radius: e.radius, body: e.body, form: e.form };
        this.memo.set(e.id, m);
      }
      m.seen = now;
      m.radius = e.radius;
      m.body = e.body;
      m.form = e.form;
      m.since = e.onScreenTick >= 0 ? e.onScreenTick : undefined;
      if (m.facing === 0) {
        m.facing = facingAtFirst(e, rider.x);
        // The first look is no turn: the body may turn on its next tick.
        m.turnedAt = now - this.hold;
        continue;
      }
      // The direction it moves in; standing, the direction to the rider.
      const moves = e.vel.x !== 0 || e.vel.y !== 0;
      const dx = moves ? e.vel.x : rider.x - e.pos.x;
      const dy = moves ? e.vel.y : rider.y - e.pos.y;
      const length = Math.hypot(dx, dy);
      if (length <= 0 || Math.abs(dx) < this.deadShare * length) continue;
      const side = dx < 0 ? -1 : 1;
      if (side !== m.facing && now - m.turnedAt >= this.hold) {
        m.facing = side;
        m.turnedAt = now;
      }
    }
    for (const [id, m] of this.memo) if (m.seen !== now) this.memo.delete(id);
    let kept = 0;
    for (const d of this.dead) if (now < d.until) this.dead[kept++] = d;
    this.dead.length = kept;
  }

  /** The side the body looks to at the state's tick; 0 where this tick was not shown to the scene. */
  facingOf(id: number, now: number): -1 | 0 | 1 {
    const m = this.memo.get(id);
    return m && m.seen === now ? m.facing : 0;
  }

  /** The tick of the body's last hit, where it was hit. */
  hitAtOf(id: number): number | undefined {
    return this.memo.get(id)?.hitAt;
  }
}
