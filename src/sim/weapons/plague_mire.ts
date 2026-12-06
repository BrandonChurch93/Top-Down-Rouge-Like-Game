// Weapon 18, the Plague Mire (game-plan/BALANCE-weapons.md l.937 to l.984; timing l.141). Aim: the densest
// group within aim_reach_densest_L by the pool's radius; holds when empty. A cast opens the row's pools on
// the ground: a pool bubbles for the wind-up, then ticks every w_mire_tick_s for its life on every foe
// inside it, and every tick lays Rot. Evolved (Drowned Fen): four pools that spread over their life.
// Area scales the radius and the growth; Duration lengthens the life; attack speed shortens the cast
// cooldown only; Projectile count, Projectile speed and pierce do nothing; a crit rolls for each foe of each
// tick. Pools stay on the ground.
import type { Enemy, Json, JsonObject, Tick, Vec } from '../contract/index';
import {
  addRot, beat, byNearThenOld, cycle, densestSpot, dist, foes, hit, inCircle, nameOf, num, ownList, row, rowHas,
  show, strikeProps,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { planWord } from './plan_words';
import { sized } from './shapes';

/** A pool: its place, the tick it opens (the bubbling over), its life in ticks, the tick of its next tick. */
/** `born`, `n`: the tick it was laid, and its own number for the scene (frame.ts, nameOf). */
interface Pool extends JsonObject { x: number; y: number; openAt: Tick; life: number; nextAt: Tick; born: Tick; n: number }

/**
 * The spots of the densest search's grid that lie nearer than `gap` to a pool already placed: the frame's
 * search leaves them out. The grid is the frame's own (densestSpot): aim_densest_grid_L round the knight
 * within aim_reach_densest_L.
 */
function near(f: Fire, taken: readonly Vec[], gap: number): Vec[] {
  const grid = num('aim_densest_grid_L');
  const n = Math.floor(num('aim_reach_densest_L') / grid);
  const at = f.state.rider.pos;
  const out: Vec[] = [];
  for (let iy = -n; iy <= n; iy++) {
    for (let ix = -n; ix <= n; ix++) {
      const spot = { x: at.x + ix * grid, y: at.y + iy * grid };
      if (taken.some((t) => dist(t, spot) < gap)) out.push(spot);
    }
  }
  return out;
}

/**
 * The spots of one cast (w_mire_place_rule, l.948): the densest spot; then for each pool more the next
 * densest spot at least the rule's share of the radius from the others; if none, the densest again.
 * PICK (BALANCE-weapons.md l.948, "from the others", names no set): the others are the pools of the same
 * cast; a pool of an earlier cast may be overlapped (l.948, "pools that land on the same spot overlap").
 */
function spots(f: Fire, first: Vec, radius: number): Vec[] {
  const out: Vec[] = [first];
  const gap = planWord('w_mire_place_gap_radii') * radius;
  for (let i = 1; i < row(f, 'count'); i++) out.push(densestSpot(f, radius, near(f, out, gap)) ?? first);
  return out;
}

function tick(f: Fire): void {
  const radius = sized(f, row(f, 'radius_L'));
  const pools = ownList<Pool>(f.own, 'pools');
  // PICK (BALANCE-weapons.md l.141, l.968): the spots are chosen as the cast starts, the tick the cooldown
  // is over (as the Fireball's, fireball.ts).
  const first = densestSpot(f, radius);
  if (cycle(f, row(f, 'cooldown_s'), first !== undefined) && first) {
    // "A pool bubbles for 0.30 s ... then ticks every 0.50 s for its life" (l.141). "Attack speed shortens
    // the cast cooldown only" (l.968): the bubbling is not scaled. "Duration lengthens life" (l.968).
    const openAt = f.now + f.ctx.ticks(num('w_mire_windup_s'));
    const life = f.ctx.ticks(row(f, 'life_s') * f.d.durationMult);
    for (const s of spots(f, first, radius)) {
      // "the oldest pool closes when a new one would pass this" (l.949).
      if (pools.length >= num('w_mire_max_pools')) {
        // The beat `end` (game-plan/SOUND.md l.333, "or a 9th pool closes the oldest"): another pool opens with it.
        beat(f, 'end', pools[0]!, false);
        pools.shift();
      }
      pools.push({ x: s.x, y: s.y, openAt, life, nextAt: openAt, born: f.now, n: nameOf(f) });
    }
  }
  const every = f.ctx.ticks(num('w_mire_tick_s'));
  const damage = row(f, 'damage');
  const spread = rowHas(f, 'spread_L') ? sized(f, row(f, 'spread_L')) : 0;
  const rotS = num('status_rot_s');
  /** The pools whose life ran out on this tick: each sends the beat `end` once the tick's count is known. */
  const ended: Pool[] = [];
  const kept: Pool[] = [];
  const ticked: Enemy[] = [];
  for (const p of pools) {
    const age = f.now - p.openAt;
    if (age >= p.life) {
      ended.push(p);
      continue;
    }
    kept.push(p);
    // For the scene (contract 3, W1): the pool, a tell while it bubbles, live while it ticks; it grows with its age.
    show(f, `pool${p.n}`, { kind: 'circle', x: p.x, y: p.y, r: radius + (spread * Math.max(age, 0)) / p.life }, {
      from: p.born, until: p.openAt + p.life - 1, phase: age < 0 ? 'tell' : 'live',
    });
    if (f.now < p.nextAt) continue;
    // PICK (BALANCE-weapons.md l.141, "then ticks every 0.50 s for its life", names no first tick): the
    // first tick falls as the pool opens, each later one a tick time after the one before, while it lives.
    p.nextAt = f.now + every;
    // "radius 1.40 L growing 0.4 L over a 4.0 s life" (l.966): evenly with the pool's age.
    const reach = radius + (spread * age) / p.life;
    const at: Vec = { x: p.x, y: p.y };
    strikeProps(f, (b) => inCircle(b, at.x, at.y, reach));
    // "each pool ticks every foe inside" (l.947); "a foe inside k pools takes k ticks" (l.948).
    for (const e of foes(f.state).filter((b) => inCircle(b, at.x, at.y, reach)).sort(byNearThenOld(at))) {
      // For a guard: a field (l.939), an area hit from the pool's place.
      hit(f, e, damage, { from: at, area: true });
      if (!ticked.includes(e)) ticked.push(e);
    }
  }
  // "Rot from rank 1 on every tick" (l.951).
  // PICK (BALANCE-weapons.md l.951 names no order of a tick's hit and its Rot): the Rot is laid when every
  // pool's tick of this simulation tick is dealt, so the pools of one cast do not raise each other's tick
  // on a body that carried no Rot; the ticks after it are raised as all damage is.
  for (const e of ticked) addRot(f, e, rotS);
  // The beat `end` (game-plan/SOUND.md l.333, "A pool reaches the end of its life"); `last` is true on the
  // one after which no pool of this weapon is open (contract 3, V8; SOUND.md l.332, "While any pool is open").
  ended.forEach((p, i) => beat(f, 'end', p, kept.length === 0 && i === ended.length - 1));
  f.own['pools'] = kept as Json;
}

export const plagueMire: WeaponDef = {
  id: 'plague_mire', key: 'mire', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'durationMult'],
};
