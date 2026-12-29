// The Plunderer's leaving through a gate, in the scene alone (the lead's order of Dec 5, 2026, 3:53 AM MT,
// O1082: "the Plunderer's leaving through a gate is shown (he is drawn until he has crossed the threshold,
// thinning under the gate over his last steps, on the escape beat the rules send)").
//
// The rules (game-plan/ENEMIES-behaviours.md l.488, "only crossing an authored gate on a walled field ...
// finishes the escape"; src/sim/enemies/plunderer.ts, escapes; src/sim/enemies/index.ts, heldByBounds): on
// the tick his middle is past the bound's line inside a gate's opening the beat `escape` of the event
// enemyBeat is sent and his body leaves the list, so that "no tick ends with it past a wall". The event names
// his id and his body and no place. So the scene keeps, at each tick of a walled field, where each living
// body stood that is near enough to a bound's line to be past it at the next tick; on the beat it goes on
// with him from there, straight out, until the whole of him is past the line. No rule reads any of it.
// Everything here moves in ticks of the rules: the same run gives the same list at any picture rate.
//
// PICK (the order names the beat and the threshold and no way, no speed and no end; ENEMIES-behaviours.md
// l.488 names "crossing" by his middle):
//  - the way: at a right angle to the bound he stood nearest, out of the legal ground. He stood in the
//    gate's opening with his whole circle clear of its two jambs (plunderer.ts, gatePass), so straight out
//    meets nothing;
//  - the speed: the speed the rules moved him at on his last tick; where they had him standing, the Run
//    class, which is his (l.488, "Light, Run"; kinds.ts, eliteGoing, the same reading);
//  - the end: his middle one radius past the line, the whole of his circle across the threshold. `t` is the
//    share of that way that is spent, and the scene thins him by it (table.ts, layItem): whole where he
//    stood, nothing where he has crossed.
// To undo: drop the model's three calls (start, tick, the block of list()).
//
// AND THE BOSS'S RUNNER OUT OF HIS RING (found by the floors' builder on the real loop, Dec 10, 2026, 4:25 AM
// MT: tests/scenes/level/gate-leaving-game.test.ts; game-plan/ENEMIES-bosses.md l.543, "If it gets away: it
// rides through the gate and is gone"). The rules take him off their list on the tick his rim stands on the
// ring's line in the gate (src/sim/boss/runner.ts, gateStand; src/sim/boss/index.ts, leave) and say it by
// the event bossEscaped, which names the fight and a place and no body; no beat `escape` is sent. So the
// scene keeps, at each tick of a ring, the fight's own body as he stood, the pose the fight said of him and
// his ring; on bossEscaped he goes on from the event's place as the Plunderer does from his.
// PICK (the plan's line names the gate and no way, no speed and no end; the boss roles' builder's pick of
// Dec 10, 2026, 4:37 AM MT, the keeper's O2632, is the same way):
//  - the way: straight out from the ring's middle through the event's place (he stood in the gate), not
//    along his last heading, which may lie aslant to the gap;
//  - the speed and the end: as the Plunderer's, above; his pose goes with him (the Runner's `gate`), so that
//    his painter draws him on as it drew him;
//  - only a body whose rim was within one step of the ring's line is drawn on: a boss that leaves from
//    elsewhere in his ring (none today) is not marched across it.
// To undo: drop the model's call of startBoss.
//
// PICK (the same order; src/sim/contract/events.ts names no role in the beat): the scene keeps the place of
// every body near a bound, and reads no role's name; the beat says which one left. A body the beat names
// that the scene did not see at the tick before (a state it was not ticked with) is not shown.
import { stepSeconds } from '../../sim/contract/index';
import type { Bounds, Enemy, State } from '../../sim/contract/index';
import { arenaBandL } from './kinds';

/** A body near a bound, as it stood at a tick. */
interface Place {
  tick: number;
  x: number; y: number; radius: number;
  body: string; form: Enemy['form']; facing: -1 | 1; gold: boolean; since: number;
  /** Whether it carries the word of a body that came in its tougher form (Enemy.tougher, read bare). */
  tougher: boolean;
  /** The speed the rules moved it at, in L a second. */
  speed: number;
  /** The way out of the legal ground at the bound it is nearest, and how far inside that line its middle is. */
  dx: number; dy: number; inside: number;
  /** The pose a fight said of its own body and the tick his act began, where he is a fight's (noteBoss). */
  state: string | undefined; stateSince: number | undefined;
}

/** A body that left through a gate and is drawn on: between (px, py), the tick before, and (x, y), this one. */
export interface GateLeaver {
  id: number;
  x: number; y: number; px: number; py: number;
  dx: number; dy: number;
  radius: number; body: string; form: Enemy['form']; facing: -1 | 1; gold: boolean; since: number;
  /** Whether he lived in his tougher form (Enemy.tougher), as he stood at the tick before the beat: he leaves in the picture he lived with. */
  tougher: boolean;
  speed: number;
  /** A fight's own body: the pose the fight said of him at the tick before he left, and the tick his act began. Undefined for every other. */
  state: string | undefined; stateSince: number | undefined;
  /**
   * Started at his place of this very tick (a fight's own body, at the event's place): the tick he starts in
   * steps him no farther. False for the one started from his place of the tick before (the Plunderer).
   */
  fresh: boolean;
  /** The whole way, from where he stood to a radius past the line, and how much of it is gone at the tick before and at this one. */
  far: number; gone: number; goneBefore: number;
}

export class GateLeavers {
  private readonly places = new Map<number, Place>();
  /** The fight's own body as he stood in his ring at a tick (noteBoss), his id with it: `tick` -1 for none. */
  private readonly boss: Place & { id: number; rx: number; ry: number; rr: number } = {
    id: -1, rx: 0, ry: 0, rr: 0, tick: -1, x: 0, y: 0, radius: 0, body: '', form: 'boss', tougher: false, facing: 1, gold: false, since: -1, speed: 0, dx: 0, dy: 0, inside: 0,
    state: undefined, stateSince: undefined,
  };
  /** The ones drawn on, in the order they left. */
  readonly leaving: GateLeaver[] = [];

  reset(): void {
    this.places.clear();
    this.leaving.length = 0;
    this.boss.tick = -1;
  }

  /** On the beat `escape`: he goes on from where he stood at the tick before. `runLs`: the Run class, in L a second. */
  start(id: number, tick: number, runLs: number): void {
    const p = this.places.get(id);
    if (!p || p.tick !== tick - 1) return;
    this.places.delete(id);
    this.go(id, p, runLs);
  }

  /**
   * On the event bossEscaped, with its place: the fight's own body goes on from there, straight out of his
   * ring. Between the tick before and this one he is drawn from where the scene saw him to the event's
   * place, as a living body is. Nothing where the scene did not see him at the tick before, or where his rim
   * at the event's place is farther than one step of his from the ring's line.
   */
  startBoss(tick: number, pos: { x: number; y: number }, runLs: number): void {
    const p = this.boss;
    if (p.tick !== tick - 1) return;
    p.tick = -1;
    const ox = pos.x - p.rx;
    const oy = pos.y - p.ry;
    const d = Math.hypot(ox, oy);
    const inside = Math.max(0, p.rr - d);
    if (inside > p.radius + p.speed * stepSeconds()) return;
    // On the ring's very middle the place says no way out: the way kept at the tick before.
    const dx = d > 0 ? ox / d : p.dx;
    const dy = d > 0 ? oy / d : p.dy;
    this.leaving.push({
      id: p.id, x: pos.x, y: pos.y, px: p.x, py: p.y, dx, dy,
      radius: p.radius, body: p.body, form: p.form, tougher: p.tougher, gold: p.gold, since: p.since,
      facing: dx < 0 ? -1 : dx > 0 ? 1 : p.facing,
      speed: p.speed > 0 ? p.speed : runLs,
      state: p.state, stateSince: p.stateSince, fresh: true,
      // These mounted exits must clear the outer face of the gate,
      // not fade inside the wall band reserved by runnerGateBlind.
      far: inside + p.radius + (p.body === 'enemy_la8_treasury_chariot' || p.body === 'enemy_la6_ashen_tithe_rider' ||
        p.body === 'enemy_la1_fox_plunder_rider' || p.body === 'enemy_la7_hob_horse_thief' ? arenaBandL() : 0),
      gone: 0, goneBefore: 0,
    });
  }

  private go(id: number, p: Place, runLs: number): void {
    this.leaving.push({
      id, x: p.x, y: p.y, px: p.x, py: p.y, dx: p.dx, dy: p.dy,
      radius: p.radius, body: p.body, form: p.form, tougher: p.tougher, gold: p.gold, since: p.since,
      facing: p.dx < 0 ? -1 : p.dx > 0 ? 1 : p.facing,
      speed: p.speed > 0 ? p.speed : runLs,
      state: p.state, stateSince: p.stateSince, fresh: false,
      far: p.inside + p.radius, gone: 0, goneBefore: 0,
    });
  }

  /** The fight's own body in his ring at this tick: his place, his pose and the way out of the ring there. */
  private noteBoss(state: State, facingOf: (e: Enemy) => -1 | 1): void {
    const fight = state.boss;
    if (fight === null || fight.ring === null) return;
    const e = state.enemies.find((o) => o.id === fight.enemyId && !o.gone);
    if (!e) return;
    const p = this.boss;
    const ox = e.pos.x - fight.ring.x;
    const oy = e.pos.y - fight.ring.y;
    const d = Math.hypot(ox, oy);
    p.id = e.id;
    p.rx = fight.ring.x;
    p.ry = fight.ring.y;
    p.rr = fight.ring.r;
    p.tick = state.clock.tick;
    p.x = e.pos.x;
    p.y = e.pos.y;
    p.radius = e.radius;
    p.body = e.body;
    p.form = e.form;
    p.tougher = e.tougher === true;
    p.gold = e.carriesGold;
    p.since = e.onScreenTick;
    p.speed = Math.hypot(e.vel.x, e.vel.y);
    p.facing = facingOf(e);
    // On the ring's very middle no way out is said by the place: the side he is drawn with.
    p.dx = d > 0 ? ox / d : p.facing;
    p.dy = d > 0 ? oy / d : 0;
    p.inside = Math.max(0, fight.ring.r - d);
    p.state = fight.pose !== undefined && fight.pose !== '' ? fight.pose : e.act ? e.act.state : undefined;
    p.stateSince = e.act ? e.act.since : undefined;
  }

  /**
   * After each tick of the rules, after the tick's events: the ones whose way was done at the tick before
   * leave the list, each of the others goes his step, and the place of each living body near a bound is
   * kept for the tick it may leave at. `facingOf`: the side a body is drawn with at this tick.
   */
  tick(state: State, facingOf: (e: Enemy) => -1 | 1): void {
    const now = state.clock.tick;
    let kept = 0;
    for (const g of this.leaving) if (g.gone < g.far) this.leaving[kept++] = g;
    this.leaving.length = kept;
    const dt = stepSeconds();
    for (const g of this.leaving) {
      // The event's place is his place of this tick: he stands there, come from where the scene saw him.
      if (g.fresh) {
        g.fresh = false;
        continue;
      }
      const left = g.far - g.gone;
      const stride = g.speed * dt;
      const step = Math.min(left, stride);
      g.px = g.x;
      g.py = g.y;
      g.goneBefore = g.gone;
      // The last step ends on the whole way itself, with no float's rest.
      g.gone = left <= stride ? g.far : g.gone + step;
      g.x += g.dx * step;
      g.y += g.dy * step;
    }
    this.noteBoss(state, facingOf);
    const b = state.field.bounds;
    if (b === undefined || b === null) {
      if (this.places.size > 0) this.places.clear();
      return;
    }
    for (const e of state.enemies) {
      if (e.gone) continue;
      const speed = Math.hypot(e.vel.x, e.vel.y);
      const reach = e.radius + speed * dt;
      if (!this.near(b, e, reach)) continue;
      const p = this.places.get(e.id)!;
      p.tick = now;
      p.x = e.pos.x;
      p.y = e.pos.y;
      p.radius = e.radius;
      p.body = e.body;
      p.form = e.form;
      p.tougher = e.tougher === true;
      p.gold = e.carriesGold;
      p.since = e.onScreenTick;
      p.speed = speed;
      p.facing = facingOf(e);
    }
    for (const [id, p] of this.places) if (p.tick !== now) this.places.delete(id);
  }

  /**
   * Whether the body's middle is within `reach` of a bound's line; where it is, its place's record holds the
   * way out at the nearest such bound (of two equally near the first in this order: the lesser x, the
   * greater x, the lesser y, the greater y) and how far inside that line it stands.
   */
  private near(b: Bounds, e: Enemy, reach: number): boolean {
    let inside = Infinity;
    let dx = 0;
    let dy = 0;
    if (b.x0 !== null && e.pos.x - b.x0 < inside) { inside = e.pos.x - b.x0; dx = -1; dy = 0; }
    if (b.x1 !== null && b.x1 - e.pos.x < inside) { inside = b.x1 - e.pos.x; dx = 1; dy = 0; }
    if (b.y0 !== null && e.pos.y - b.y0 < inside) { inside = e.pos.y - b.y0; dx = 0; dy = -1; }
    if (b.y1 !== null && b.y1 - e.pos.y < inside) { inside = b.y1 - e.pos.y; dx = 0; dy = 1; }
    if (inside > reach) return false;
    let p = this.places.get(e.id);
    if (!p) {
      p = { tick: -1, x: 0, y: 0, radius: 0, body: e.body, form: e.form, tougher: false, facing: 1, gold: false, since: -1, speed: 0, dx: 0, dy: 0, inside: 0, state: undefined, stateSince: undefined };
      this.places.set(e.id, p);
    }
    p.dx = dx;
    p.dy = dy;
    // A body the rules hold at the line stands on it; one a push left past it (none today) is taken as on it.
    p.inside = Math.max(0, inside);
    return true;
  }
}
