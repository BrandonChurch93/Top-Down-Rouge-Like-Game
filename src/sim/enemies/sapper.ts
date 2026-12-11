// The Sapper (game-plan/ENEMIES-behaviours.md l.274 to l.309): a body that runs at the rider, roots itself
// when close and goes off. Its cards: Lit Fuse (the regular), Deep Fuse (the elite) and Dead Fuse (either,
// killed before its live blast). The LA3 Bloat Corpse's Lingering Bile (l.548) is landrule.ts's.
// "Solid walls stop the hit; clip the shown disk at the wall" (l.283; l.292, l.305): every mark of the three
// cards carries the contract's key of the walls (Hazard.clip 'walls'), so the rider's step, his way out and
// the scene's picture are cut by the contract's one reading; the bodies the blast strikes are this hand's,
// and one behind a wall is struck by none (blastBodies).
import { addHazard, clipWalls, cutFrom } from '../contract/index';
import type { Ctx, DamageClass, DataId, Enemy, Hazard, JsonObject, State, Vec } from '../contract/index';
import type { Hand, Host, Laid } from './frame';
import { bagOf, bodiesIn, dist, enter, faceRider, keysOf, over, spendOwn, takePlace, tierOf } from './hand';
import { claimBile, leaveBile } from './landrule';
import { classesOf, num, recoveryOf, tierNum } from './reads';

const ROLE = 'Sapper';
const LIT = 'Lit Fuse, Sapper';
const DEEP = 'Deep Fuse, elite Sapper';
const DEAD = 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast';

/** The words a hazard of this hand carries in Hazard.own.hand. */
const BLAST = 'sapper.blast';
const DEAD_FUSE = 'sapper.dead';

/**
 * The hand's bag on a body: armed (its one fuse is lit) and the tick a blast of another Sapper felled it
 * (-1 on a body no blast has felled: a blast that hits it and leaves it alive leaves no tick).
 */
interface Play extends JsonObject { armed: boolean; blastAt: number }

function playOf(e: Enemy): Play {
  return bagOf<Play>(e, 'sapper', () => ({ armed: false, blastAt: -1 }));
}

const isElite = (e: Enemy): boolean => tierOf(e) === 'elite';

function headingOf(e: Enemy): string {
  return isElite(e) ? DEEP : LIT;
}

/** The radius of a body's live blast (l.287: the tougher tier's is a tougher regular's). */
export function blastRadius(_state: State, _ctx: Ctx, e: Enemy): number {
  return isElite(e) ? num(DEEP, 'radius_L') : tierNum(e, LIT, 'radius_L');
}

/** The radius of the Dead Fuse of a body (l.309). */
export function deadRadius(_state: State, _ctx: Ctx, e: Enemy): number {
  return isElite(e) ? num(DEAD, 'eliteRadius_L') : tierNum(e, DEAD, 'radius_L');
}

/**
 * True when one more fuse may be lit (l.280): one live fuse through the early lands; from the land the card
 * names, one more "only if their disks do not overlap".
 */
function mayArm(state: State, ctx: Ctx, e: Enemy): boolean {
  const armed = state.enemies.filter((o) => o.owner === 'enemies' && !o.gone && o.role === ROLE && o.id !== e.id && keysOf(o).st === 'tell');
  const cap = state.meta.level.land >= num(LIT, 'capLaterFromLand') ? num(LIT, 'capLater') : num(LIT, 'cap');
  if (armed.length >= cap) return false;
  const mine = blastRadius(state, ctx, e);
  return armed.every((o) => dist(o.pos, e.pos) >= mine + blastRadius(state, ctx, o));
}

/**
 * The blast lands on the bodies in its disk on its first tick.
 * PICK (ENEMIES-behaviours.md l.283, "0.12 s inside radius 1.35 L, Heavy to rider and enemies"; "S1 ... on the
 * exact impact frame"): the rider is hurt through the hazard for the strike's whole time; the other bodies
 * are tested once, on the impact tick, each by its own hurt circle.
 * A body the boss owns (O192; l.283 and l.294, "rider and enemies"; l.305, "Heavy to enemies only") takes the
 * same zone's raw damage through the boss's own door, as a hit no weapon of the rider dealt (contract 3,
 * H13; EnemyHit.source 'enemy'): its health, its bar, its opening and its death are the boss's to tell.
 * PICK (the cards name no body of the boss's a blast passes; l.462 has "ordinary hits miss" of a body that
 * is not targetable): a body of the boss's that is not targetable takes none. To undo: `struck`'s last word.
 */
function blastBodies(state: State, ctx: Ctx, host: Host, centre: Vec, by: Enemy | null, but: number, zones: readonly { r: number; cls: DamageClass }[]): void {
  const tick = state.clock.tick;
  const outer = zones[zones.length - 1]!;
  // "Solid walls stop the hit" (l.283; l.305, "Clip against solid terrain as with the live blast").
  // PICK (ENEMIES-behaviours.md l.283 says "Solid walls", l.292 "terrain", l.305 "solid terrain", and names no
  // class of a solid): the solids are those the contract's key of the walls is cut by (clipWalls: a map's
  // wall, and a gate as the wall; no prop, pillar or barrier), so a body and the rider are shadowed by the
  // same solids. To undo: another list here and another word of Hazard.clip when the contract holds one.
  // PICK (the same lines name no point of a body): a body is behind the wall when the line of no width from
  // the blast's middle to the body's own middle is cut, as the contract reads the rider's place (clip.ts,
  // cutFrom); its hurt circle is asked of the reach alone. To undo: one line of `shadowed`.
  const walls = clipWalls(state);
  const shadowed = (o: Enemy): boolean => cutFrom(walls, centre.x, centre.y, o.pos.x, o.pos.y);
  // "Heavy in core or Hit in outer area, never both" (l.294): the innermost zone a body reaches.
  const zoneOf = (o: Enemy): { r: number; cls: DamageClass } => zones.find((z) => dist(o.pos, centre) <= z.r + o.hurtRadius)!;
  // The boss's bodies in the disk, listed before any body is hurt: a hit may end one and move the list.
  const struck = state.enemies.filter((o) => o.owner === 'boss' && !o.gone && o.hp > 0 && o.id !== but && dist(o.pos, centre) <= outer.r + o.hurtRadius && o.targetable && !shadowed(o));
  for (const o of bodiesIn(state, centre, outer.r, but)) {
    if (shadowed(o)) continue;
    const zone = zoneOf(o);
    // A Sapper this blast kills pops in its turn after the chain's delay (l.302): its hand reads the tick
    // in `died`, which the module calls from inside this hit when the hit is the lethal one (Host.hurt).
    // A Sapper the blast hits and does not fell keeps no tick (the lead's ruling en54 of Dec 10, 2026, 11:56
    // PM MT; l.303, "no wait for the first blast"; l.304, "None for the direct kill"): felled by the knight
    // later on this step, it is the first of a chain and no link.
    const sapper = o.role === ROLE;
    if (sapper) playOf(o).blastAt = tick;
    // R113: the blow comes from the blast's middle, also where no body is left to have dealt it (a Dead Fuse).
    const felled = host.hurt(o, zone.cls, by, centre);
    if (sapper && !felled) playOf(o).blastAt = -1;
  }
  for (const o of struck) {
    if (o.gone || o.hp <= 0) continue;
    // R113 (EnemyHit.from): the request names the blast's middle, a place of its own, for the boss to copy to its event.
    ctx.modules.boss.damage(state, ctx, o, { enemyId: o.id, amount: host.raw(zoneOf(o).cls), weapon: null, source: 'enemy', crit: false, from: { x: centre.x, y: centre.y } });
  }
}

function arm(state: State, ctx: Ctx, e: Enemy, host: Host, heading: string): void {
  const k = keysOf(e);
  playOf(e).armed = true;
  faceRider(state, e);
  enter(state, ctx, e, 'tell', num(heading, 'tell_s'));
  e.vel = { x: 0, y: 0 };
  const r = blastRadius(state, ctx, e);
  const classes = classesOf(heading);
  const end = k.until + ctx.ticks(num(heading, 'strike_s'));
  const attack = heading.split(',')[0]!.trim();
  // The Landing ring is laid at the tell's first tick and stays where the body rooted (l.281, l.292). The
  // elite's two zones are two hazards: the core's class inside, the outer's in the ring round it.
  // "Clip the shown disk at the wall if it intersects" (l.283); "clipped against terrain" (l.292): the
  // contract's key, on a circle and on a ring, shapes it can cut (clip.ts, clipCentre).
  const shared = { ownerId: e.id, owner: 'enemies' as const, attack, phase: 'tell' as const, liveAt: k.until, endAt: end, once: true, clip: 'walls' as const };
  if (isElite(e)) {
    const core = num(heading, 'coreRadius_L');
    const inner = addHazard(state, { ...shared, class: classes[0]!, shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: core }, raw: host.raw(classes[0]!), own: { hand: BLAST, stays: true, group: -1, zones: classes.length } });
    addHazard(state, { ...shared, class: classes[1]!, shape: { kind: 'ring', x: e.pos.x, y: e.pos.y, rInner: core, rOuter: r }, raw: host.raw(classes[1]!), own: { hand: BLAST, stays: true, group: inner.id, zones: classes.length } });
    inner.own['group'] = inner.id;
    k.hz = inner.id;
  } else {
    const h = addHazard(state, { ...shared, class: classes[0]!, shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r }, raw: host.raw(classes[0]!), own: { hand: BLAST, stays: true, group: -1, zones: 1 } });
    h.own['group'] = h.id;
    k.hz = h.id;
  }
  // Lingering Bile (l.550, "others claim on starting their authored parent attack"): a Bloat Corpse claims
  // its deposit as its fuse is lit; a claim goes with a body killed before its live blast (leave).
  claimBile(state, ctx, e);
}

/**
 * The warning's clearing (ENEMIES-behaviours.md l.697, "Drop their active and pending hazards"; ENEMIES-bosses.md
 * l.72): a blast that is live outlives its Sapper's leaving (own.stays; `leave` spends the ring whose blast
 * never came), and a dead Sapper's pop waits its link's delay with no body. Both are spent.
 */
export function blastsCleared(state: State): void {
  for (const h of state.hazards) if (h.own['hand'] === BLAST || h.own['hand'] === DEAD_FUSE) h.phase = 'spent';
}

/**
 * The Dead Fuse's beat (game-plan/SOUND.md l.460, E073: "a sapper is felled before its blast ... one short,
 * muffled pop"; the lead's yes of Dec 5, 2026, 11:09 AM MT, on the sound's builder's ask: "the pop says a
 * beat: attackBeat Dead Fuse, strike, class none, on the pops step"): one event on the tick the pop goes
 * off, at once for a Sapper the rider felled, the chain's delay later for a link (ENEMIES-behaviours.md
 * l.302, l.303). Class 'none' (src/sim/contract/events.ts, attackBeat: "'none' for a mark that hurts
 * nothing"): the pop is a hazard of effect none, it hurts no rider.
 */
function popBeat(ctx: Ctx, pop: Hazard, body: DataId): void {
  const at = pop.shape.kind === 'circle' ? pop.shape : { x: 0, y: 0 };
  ctx.emit({ type: 'attackBeat', id: pop.ownerId, hazard: pop.id, body, attack: pop.attack, class: 'none', beat: 'strike', pos: { x: at.x, y: at.y } });
}

export const sapper: Hand = {
  // The card under way, for the module's copy into Enemy.act (contract 3, E15).
  card: (_ctx: Ctx, e: Enemy): string => headingOf(e),

  plays(e: Enemy): boolean {
    return e.role === ROLE && tierOf(e) !== null;
  },

  // "Once armed it stays rooted and targetable" (l.280); "outer outline stays fixed" (l.281): no push moves
  // a body in its fuse (the lead's ruling en54 of Dec 10, 2026, 11:56 PM MT: "rooted means no push moves an
  // armed Sapper"; BALANCE-build.md l.112, "A pose written as planted has zero movement"), so the ring, the
  // strike's beat and the blast that hits the wave keep one middle. The elite's fuse (l.291) is planted by
  // its class (index.ts, planted). The module asks this of a body in its tell or its strike alone.
  planted: (e: Enemy): boolean => keysOf(e).st === 'tell',

  tick(state: State, ctx: Ctx, host: Host): void {
    const tick = state.clock.tick;
    const left = new Map<number, number>();
    for (const h of state.hazards) {
      if (h.own['hand'] !== BLAST || h.phase === 'spent') continue;
      const group = h.own['group'] as number;
      left.set(group, (left.get(group) ?? 0) + 1);
    }
    for (const h of state.hazards) {
      // "Heavy in core or Hit in outer area, never both" (l.294): a zone that landed on the rider is gone
      // from the list, and the other zone goes with it.
      if (h.own['hand'] === BLAST && h.phase === 'live' && (left.get(h.own['group'] as number) ?? 0) < (h.own['zones'] as number)) h.phase = 'spent';
      // A Dead Fuse that waits its link's delay goes off on its tick (l.302, l.305): enemies only.
      if (h.own['hand'] === DEAD_FUSE && h.phase !== 'spent' && h.own['at'] === tick && h.own['waits'] === true && h.shape.kind === 'circle') {
        // The link's beat, on the tick its pop goes off: its body left state.departed ticks ago, so the
        // pop carries the body's data id (`own.body`, written in `died`).
        popBeat(ctx, h, h.own['body'] as DataId);
        blastBodies(state, ctx, host, { x: h.shape.x, y: h.shape.y }, null, h.ownerId, [{ r: h.shape.r, cls: h.class }]);
      }
    }
  },

  think(state: State, ctx: Ctx, e: Enemy, host: Host) {
    const k = keysOf(e);
    const heading = headingOf(e);
    if (k.st === 'tell') {
      e.vel = { x: 0, y: 0 };
      if (!over(state, e)) return 'busy';
      // S1 (l.285, l.294): the blast is live, the bodies in it are struck, and the Sapper dies of it.
      const classes = classesOf(heading);
      const r = blastRadius(state, ctx, e);
      const zones = isElite(e) ? [{ r: num(heading, 'coreRadius_L'), cls: classes[0]! }, { r, cls: classes[1]! }] : [{ r, cls: classes[0]! }];
      k.st = 'strike';
      // The strike's beat (src/sim/contract/events.ts l.10 to 14, "'strike' on the tick the hazard goes
      // live"; the lead's ruling of Dec 5, 2026, 8:29 AM MT): the body leaves on this tick, before the
      // module's copy of its card could say it, so the hand says it here, as the module would: one event
      // a stage, with the first ring of the attack, at the ring's middle. No recovery beat (the ruling).
      const ring = state.hazards.find((h) => h.id === k.hz && h.phase !== 'spent');
      const middle = ring && (ring.shape.kind === 'circle' || ring.shape.kind === 'ring') ? ring.shape : e.pos;
      ctx.emit({
        type: 'attackBeat', id: e.id, hazard: ring ? ring.id : -1, body: e.body, attack: heading.split(',')[0]!.trim(),
        class: ring ? ring.class : classes[0]!, beat: 'strike', pos: { x: middle.x, y: middle.y },
      });
      k.hz = -1;
      blastBodies(state, ctx, host, e.pos, e, e.id, zones);
      // The land rules of the list: a live blast's centre and the bearing the fuse was lit on (never a Dead
      // Fuse: that is `died` below), before the body leaves, so that the place it holds may pass on.
      host.ended?.(e, { at: { x: e.pos.x, y: e.pos.y }, dir: { x: k.fx, y: k.fy }, card: heading, blocked: false });
      // Lingering Bile (l.550, "Bloat Corpse at the centre of an actual Lit Fuse"; l.551, "after parent
      // damage ends"): the claimed deposit, its tell from the blast's last tick; the body's place passes on.
      leaveBile(state, ctx, host, e, e.pos, ctx.ticks(num(heading, 'strike_s')), false);
      host.perish(e);
      // Departure.blast (the lead's ruling of Dec 5, 2026, 8:29 AM MT; the contract's words of the key):
      // the body is gone from the list on this tick, and its leaving carries the two ends of its card, the
      // strike's (the ring's own end: this tick and the card's strike_s) and the recovery's after it, so
      // that the scene keeps its picture through both. Absent on every other leaving: a Dead Fuse is
      // `died` below and comes here never.
      const left = state.departed.find((d) => d.enemyId === e.id && d.tick === state.clock.tick);
      if (left) {
        const strikeUntil = state.clock.tick + ctx.ticks(num(heading, 'strike_s'));
        left.blast = { strikeUntil, recoverUntil: strikeUntil + ctx.ticks(recoveryOf(heading)) };
      }
      return 'busy';
    }
    if (k.st !== 'move') return 'busy';
    // "Once per life" (l.280): a body whose fuse was lit and held off (it cannot be: it dies) lights no other.
    if (playOf(e).armed) return 'free';
    if (dist(e.pos, state.rider.pos) > num(heading, 'range_L') || !host.mayStart(e) || !mayArm(state, ctx, e)) return 'free';
    // The land's place, asked last (Host.place; ENEMIES-behaviours.md l.38).
    // Keep a way out (l.39): the whole blast where the body roots, from the tell's end through the strike.
    const laid = (): Laid[] => {
      const from = state.clock.tick + ctx.ticks(num(heading, 'tell_s'));
      return [{ shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: blastRadius(state, ctx, e) }, from, to: from + ctx.ticks(num(heading, 'strike_s')) }];
    };
    if (!takePlace(host, e, laid)) return 'free';
    arm(state, ctx, e, host, heading);
    return 'busy';
  },

  hold(state: State, _ctx: Ctx, e: Enemy): void {
    // The module shifts the first hazard (ai.hz); the elite's outer zone is shifted here.
    for (const h of state.hazards) {
      if (h.ownerId !== e.id || h.own['hand'] !== BLAST || h.id === keysOf(e).hz || h.phase === 'spent') continue;
      h.liveAt += 1;
      h.endAt += 1;
    }
  },

  /**
   * "On lethal damage before the exact live-blast time. ... Works even if unarmed" (l.302): the rider threat
   * is replaced whole by a blast that hurts enemies only (l.298, l.305). The armed ring goes at `leave`.
   */
  died(state: State, ctx: Ctx, e: Enemy, host: Host): void {
    const tick = state.clock.tick;
    // "Chain births delayed by 0.10 s per link" (l.302): a Sapper another Sapper's blast killed waits the
    // delay; one the rider killed pops at once (l.303, "no wait for the first blast").
    const link = playOf(e).blastAt === tick;
    const at = tick + (link ? ctx.ticks(num(DEAD, 'chainDelay_s')) : 0);
    const r = deadRadius(state, ctx, e);
    const cls = classesOf(DEAD)[0]!;
    // PICK (ENEMIES-behaviours.md l.303, "No danger mark"; the contract holds no hazard that hurts no rider
    // before CONTRACT 3's Hazard.effect 'none'): the pop is a hazard that is never live (its tell ends on the
    // tick it is spent), marked own.effect 'none', so that the rider's step never reads it and the scene can
    // tell it from a danger mark.
    const end = at + ctx.ticks(num(DEAD, 'strike_s'));
    const shape = { kind: 'circle' as const, x: e.pos.x, y: e.pos.y, r };
    const pop = addHazard(state, {
      ownerId: e.id, owner: 'enemies', attack: DEAD.split(',')[0]!.trim(), class: cls, phase: 'tell',
      shape, liveAt: end, endAt: end, once: true, raw: host.raw(cls),
      effect: 'none',
      // "Clip against solid terrain as with the live blast" (l.305): the same key as the live blast's ring.
      clip: 'walls',
      // "Show a neutral broken spark at the death point ... Chain links show a growing neutral spark during
      // their 0.10 s delay" (l.303): the contract's word of that look (R71, NEUTRAL_MARK_KINDS 'spark'), on a
      // hazard that has an effect, from the tick of the death (the lead's order of Dec 5, 2026, 4:20 AM MT).
      // PICK (ENEMIES-behaviours.md l.303 names the spark "at the death point" and no size for it): the
      // mark's shape is the pop's own disk, the ground its blow reaches. To undo: another circle here.
      mark: { kind: 'spark', shape: { ...shape }, from: tick },
      // A chain's link says its beat when its delay is over, with no body left to name: the pop carries
      // the body's data id (the lead's yes of Dec 5, 2026, 11:09 AM MT: "a chains link carries its bodys
      // id in Hazard.own"). A state key, on a link alone: the first of a chain speaks on this tick.
      own: { hand: DEAD_FUSE, stays: true, effect: 'none', at, waits: link, ...(link ? { body: e.body } : {}) },
    });
    if (!link) {
      popBeat(ctx, pop, e.body);
      blastBodies(state, ctx, host, e.pos, null, e.id, [{ r, cls }]);
    }
  },

  /**
   * The body leaves: a ring whose blast never came goes with it; a blast that came, and a pop, stay.
   * The blast came when the body itself went off (`think` writes the stage 'strike' before it perishes).
   * A ring is live by its own clock from the step its fuse names as its end, whether or not its body came
   * to that step alive: a link's pop goes off at the top of the move (`tick`), before any body thinks, and
   * may fell a Sapper on the very step its own blast was due. "It cannot hurt the rider if killed before
   * detonation" (l.286); "One blast per dead Sapper" (l.302).
   * PICK (ENEMIES-behaviours.md l.302 ranks "an already queued lethal player hit before a live detonation
   * at an equal time" and names no rank for a blast's hit at that time; l.298 says of the elite that a lethal
   * hit before release "replaces this entire rider threat"): a body felled on that step by a blast is dead
   * before its detonation, as one the player's hit felled is: its ring goes with it, live or not, and its
   * Dead Fuse is its one blast. To undo: spend only a ring in its tell, as before.
   */
  leave(state: State, _ctx: Ctx, e: Enemy): void {
    spendOwn(state, e);
    const came = keysOf(e).st === 'strike';
    for (const h of state.hazards) if (h.ownerId === e.id && h.own['hand'] === BLAST && h.phase !== 'spent' && (h.phase === 'tell' || !came)) h.phase = 'spent';
  },
};
