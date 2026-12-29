// The mount's mutation stage EFFECTS (game-plan/BALANCE-build.md l.138 to l.196): six lines, three stages
// each, every number a tuple `mutation_<line>_<stage name>` read in its written order. The stage itself is
// kept by recipes.ts. The power of a line follows LR56 (BLD l.167 to l.172): D, the build's nominal crowd
// damage a second; f, the shared clip; P = D / mutation_dps_reference x f on damage, bases and Halo's heal;
// G = clamp(sqrt(P)) on lengths; the ten-second ledgers of BLD l.196.
//
// Where a line's own timers live: in state.build.own (contract 3, W2), the weapons' bag that is no slot's,
// under `mutation_<line>`; the ledger of the whole build under `mutationAll`.
//
// The walls cut the lines' areas (BLD l.142; `cut` below). The rear hoof point is the rider's (contract 3,
// W5: Rider.rearHoof), and the rider's place while he has not written it.
import { fusions, weapons as weaponRows } from '../../data/index';
import { clipWalls, cutFrom, shapeBox, stepSeconds } from '../contract/index';
import type { Ctx, DataId, Enemy, EnemyHit, Json, JsonObject, Slot, Solid, State, Vec } from '../contract/index';
import {
  addBleed, addBurn, addChill, addRot, addShock, aimable, beat, byNearThenOld, deal, DEG, dist, facingAngle, flash, wayForward, foes,
  freeze, guardFacts, inCapsule, inCircle, inSector, isBig, killsForHalo, killsNoted, mutationId, nearestFirst, num,
  noteSmite, nums, ownList, ownNumber, push, pushed, pushEnd, show, smites,
} from './frame';
import type { Books, Control, Fire, HitOptions } from './frame';
import { ARC, GLORY, JUMP, PUFF, PUSHED, SPREAD } from './shape_hits';

/** The stage names of each line in stage order: the settings are mutation_<line>_<name> (BLD l.146 to l.163). */
const LINES: Record<string, [string, string, string]> = {
  steel: ['forged_plate', 'war_barding', 'ironclad'],
  fire: ['ember_hooves', 'blazing_hooves', 'scorched_earth'],
  storm: ['static_charge', 'stormcrest', 'living_lightning'],
  frost: ['frost_breath', 'rime_horns', 'winter_crown'],
  holy: ['halo', 'wings_of_light', 'radiant_glory'],
  blight: ['blight_veins', 'plague_hide', 'blightborn'],
};

/** The weapon id damage of a line is counted under. PICK (the contract's damageByWeapon): `mutation_<line>`. To undo: the name `mutationId` makes. */
export { mutationId };

const lineOf = (element: string) => element.toLowerCase();

/** The stage a line has reached, 0 when not shown. */
function stageOf(state: State, line: string): number {
  for (const [element, stage] of Object.entries(state.build.mutation)) if (lineOf(element) === line) return stage;
  return 0;
}

/** The tuple of a line's stage (1 to 3). */
function tuple(line: string, stage: number): number[] {
  const name = `mutation_${line}_${LINES[line]![stage - 1]!}`;
  try {
    return nums(name);
  } catch {
    return [num(name)];
  }
}

/** The crowd budget of a carried weapon's row in the plan's check: its rank's row, the evolved row, or the fusion's. */
function crowdBudget(slot: Slot): number {
  const all = slot.form === 'fusion' ? Object.values(fusions).flatMap((x) => x.tables ?? []) : weaponRows[slot.item]?.tables ?? [];
  const table = all.find((t) => t.header.includes('One target') && t.header.includes('Crowd'));
  if (!table) return 0;
  const crowdAt = table.header.indexOf('Crowd');
  // The budget column that follows Crowd: the data names a repeated heading by its column.
  const key = Object.keys(table.rows[0] ?? {}).find((k) => k.startsWith('Budget (column'));
  if (!key || crowdAt < 0) return 0;
  const r = slot.form === 'fusion'
    ? table.rows.find((x) => x['Fusion']?.raw === fusions[slot.item]?.armoury['Shown name'])
    : slot.form === 'evolved' ? table.rows.at(-1) : table.rows[Math.min(slot.rank, table.rows.length - 1) - 1];
  return Number(r?.[key]?.raw ?? 0);
}

export interface Power { D: number; f: number; P: number; G: number }

/**
 * LR56 (BLD l.167 to l.172). D: the sum of the carried weapons' crowd budgets at their rank or form, each
 * times the build's damage and attack rate. PICK (BLD l.169, "effective attack-rate multiplier"): the
 * build's attack rate is taken whole; the floor cooldown_min_s is not looked at for each weapon. To undo: the attack rate `power` reads.
 */
export function power(state: State): Power {
  const d = state.build.derived;
  let D = 0;
  for (const slot of state.build.weapons) D += crowdBudget(slot) * d.damageMult * d.attackRateMult;
  const shares = nums('mutation_stage_share');
  let S = 0;
  for (const stage of Object.values(state.build.mutation)) S += stage > 0 ? shares[stage - 1] ?? 0 : 0;
  const f = S > 0 ? Math.min(1, num('mutation_damage_cap') / S) : 0;
  const P = (D / num('mutation_dps_reference')) * f;
  const [lo, hi] = nums('mutation_reach_mult_bounds');
  return { D, f, P, G: Math.min(hi!, Math.max(lo!, Math.sqrt(P))) };
}

interface M {
  state: State; ctx: Ctx; now: number; pw: Power;
  /** The ledger of the whole build. */
  all: JsonObject;
  /** True on a tick after a hit removed rider health. */
  hurt: boolean;
  /** The walls that stand, taken once a tick by the first effect that asks (`wallsOf`). */
  walls?: readonly Solid[];
  /** The Steel line's pulse of this tick, if one went off: where it went off and the bodies it pushed (`showPulsed`). */
  pulse?: { f: Fire; at: Vec; bodies: Enemy[] };
}

/**
 * The solids an area of a line is cut by (game-plan/BALANCE-build.md l.142, "area effects clip against
 * impassable terrain, travel does not go through walls"; l.172, "Retain ... any view/terrain clipping").
 * The reading is the contract's ONE reading of a clip (the lead's order of Dec 3, 2026, 8:30 PM MT;
 * src/sim/contract/clip.ts, clipWalls): the solids of class 'wall' that stand, never a pillar, a prop, a
 * gate or a barrier.
 * PICK (BLD l.142 says "impassable terrain" and names no class of solid): the walls alone, as the enemies'
 * danger marks are cut (game-plan/ENEMIES-elites.md l.20, "never at field pillars"). To undo: another list
 * here.
 */
function wallsOf(m: M): readonly Solid[] {
  return (m.walls ??= clipWalls(m.state));
}

/**
 * True when a wall stands between the point (x, y) an area is cast from and the body: the line of no width
 * from the point to the body's place meets a wall (firstHit with radius 0). Such a body is out of the area:
 * no hit, no status, no push of it, and a search that takes the nearest passes it by. The point is the
 * area's own: a circle's middle and a sector's origin, as the contract's clipCentre names them; where the
 * shape is a box or a capsule the point is a PICK at its line. The shape said to the scene stays whole: the
 * contract has no cut form of a weapon's shape.
 * The question is the contract's one door `cutFrom(walls, x0, y0, x, y)` of src/sim/contract/clip.ts (the
 * lead's order of Dec 3, 2026, 8:30 PM MT: no second meaning of a clip; landed with t37). It took the place
 * of the named stand-in that stood here until it was on main, and reads place for place as that did.
 */
function cut(m: M, x: number, y: number, e: Enemy): boolean {
  return cutFrom(wallsOf(m), x, y, e.pos.x, e.pos.y);
}

/** The bodies of a list no wall cuts from a point, in the list's order. */
function open(m: M, list: Enemy[], from: Vec): Enemy[] {
  return wallsOf(m).length === 0 ? list : list.filter((e) => !cut(m, from.x, from.y, e));
}

/**
 * A piece of the Fire line's trail cut from a body by a wall.
 * PICK (BLD l.142; the contract's clipCentre names no point for a capsule): the trail burns outward from
 * where the hoof went, so the point is the nearest point of the piece's spine to the body. To undo: the
 * piece's newer end, or no cut of the trail.
 */
function cutFromSpine(m: M, p: Piece, e: Enemy): boolean {
  if (wallsOf(m).length === 0) return false;
  const dx = p.x1 - p.x0;
  const dy = p.y1 - p.y0;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((e.pos.x - p.x0) * dx + (e.pos.y - p.y0) * dy) / len2));
  return cut(m, p.x0 + t * dx, p.y0 + t * dy, e);
}

/** The bag of this name in the weapons' own that is no slot's (contract 3, W2: state.build.own). */
function keeper(state: State, name: string): JsonObject {
  return (state.build.own[name] ??= {}) as JsonObject;
}

/** A Fire for the frame's statuses: the line's id, its own bag. */
function fireOf(m: M, line: string, own: JsonObject): Fire {
  return { state: m.state, ctx: m.ctx, slot: m.state.build.weapons[0]!, own, id: mutationId(line), key: line, prefix: 'w', now: m.now, d: m.state.build.derived, evolved: false };
}

/** What the ledgers need of a tick: the clock, the power, the build's ledger. */
type Ledgers = Pick<M, 'state' | 'ctx' | 'now' | 'pw' | 'all'>;

/** What is left of an allowance over the window: the allowance less the recorded health (BLD l.196). */
function room(m: Ledgers, own: JsonObject, allowance: number): number {
  const from = m.now - m.ctx.ticks(num('mutation_damage_window_s'));
  const list = ownList<[number, number]>(own, 'ledger').filter((r) => r[0] > from);
  own['ledger'] = list as Json;
  let spent = 0;
  for (const r of list) spent += r[1];
  return Math.max(0, allowance - spent);
}

/**
 * The health a line may still deal now: the lesser of what its own ledger and the build's have left. `held`
 * is health of the same event that the build's ledger owes already and that is not written yet.
 */
function left(m: Ledgers, line: string, own: JsonObject, held = 0): number {
  const window = num('mutation_damage_window_s');
  const share = nums('mutation_stage_share')[stageOf(m.state, line) - 1] ?? 0;
  return Math.min(room(m, own, m.pw.D * share * m.pw.f * window), Math.max(0, room(m, m.all, m.pw.D * num('mutation_damage_cap') * window) - held));
}

/** The health a line dealt, written in its ledger and the build's. */
function record(m: Ledgers, own: JsonObject, dealt: number): void {
  if (dealt <= 0) return;
  ownList<[number, number]>(own, 'ledger').push([m.now, dealt]);
  ownList<[number, number]>(m.all, 'ledger').push([m.now, dealt]);
}

/**
 * A direct mutation hit: table health x P, under the line's and the build's ledgers; no crit of its own.
 * `guard` is what a guard reads of it (frame.ts, guardFacts). The event is the frame's one (deal): the
 * underlying hit is the line's own, a weapon's Rot counts in it, and what another line's Rot adds is that
 * line's (BLD l.198).
 * PICK (ENEMIES-behaviours.md l.163 names weapons only; the lead's pick of Dec 2, 2026, 10:47 PM MT): a
 * mutation's hit carries the origin and the kind of its own body if it has one, else none. To undo: the `guard` handed to `strike`.
 */
function strike(m: M, line: string, e: Enemy, hp: number, guard: Pick<HitOptions, 'from' | 'area'>, smite = false): void {
  let amount = hp * m.pw.P;
  const smote = smite && smites(m.state, e);
  if (smote) amount *= 1 + num('status_smite_bonus');
  if (amount <= 0) return;
  const sent: EnemyHit = { enemyId: e.id, amount, weapon: mutationId(line), crit: false, ...guardFacts(m.state, guard) };
  if (smote) {
    sent.smite = true;
    // The body shows the Smite of this hit on its tick, as under a weapon's hit (frame.ts, hit, showStatuses).
    noteSmite(e);
  }
  deal(m.state, m.ctx, e, sent);
}

/**
 * The ledgers of the lines as the frame reads them (frame.ts, Books; BLD l.171, l.196, l.198: "a DoT keeps
 * its applied snapshot, subject to the live damage ledger"; "direct mutation and its DoT count as the line's
 * own contribution"; a mark's gain on a weapon's hit is charged to the line that laid the mark): an amount
 * counted under a line's id is held to the room of the line's ledger and the build's, and written in both.
 * A weapon's own damage passes untouched.
 */
export function dotGate(state: State, ctx: Ctx): Books {
  let ledgers: Ledgers | undefined;
  const lineOfId = (weapon: DataId) => Object.keys(LINES).find((line) => mutationId(line) === weapon);
  const open = (): Ledgers => (ledgers ??= { state, ctx, now: state.clock.tick, pw: power(state), all: keeper(state, 'mutationAll') });
  return {
    room(weapon, held = 0) {
      const line = lineOfId(weapon);
      if (line === undefined || state.build.weapons.length === 0) return Number.POSITIVE_INFINITY;
      return left(open(), line, keeper(state, `mutation_${line}`), held);
    },
    paid(weapon, dealt) {
      const line = lineOfId(weapon);
      if (line !== undefined && state.build.weapons.length > 0) record(open(), keeper(state, `mutation_${line}`), dealt);
    },
  };
}

/** True on the tick a clock of the line comes round; a new clock first comes round after one period (BLD l.138). */
function every(m: M, own: JsonObject, name: string, seconds: number): boolean {
  const next = ownNumber(own, name, m.now + m.ctx.ticks(seconds));
  if (m.now < next) {
    own[name] = next;
    return false;
  }
  own[name] = m.now + m.ctx.ticks(seconds);
  return true;
}

/** A body's own rearm for a line: true when it is over, and it starts again. */
function rearmed(m: M, e: Enemy, name: string, seconds: number): boolean {
  const until = e.status[name];
  if (typeof until === 'number' && until > m.now) return false;
  e.status[name] = m.now + m.ctx.ticks(seconds);
  return true;
}

/**
 * A mutation's control (BLD l.172; mutation_cc_cap, l.194: the slow share, the push in L, the hard Freeze in s): Chill
 * strength and Freeze length times f, under the cap's slow and Freeze.
 */
function controlOf(m: M): Control {
  const [slowMax, , freezeMaxS] = nums('mutation_cc_cap');
  return { share: m.pw.f, slowMax: slowMax!, freezeMaxS: freezeMaxS! };
}

/**
 * A mutation's push request on one body: times f, and held to what mutation_cc_cap's push has left for that
 * body over a rolling second (BLD l.194, "Per-target sum of push from mutations"; l.198, "chronological push
 * bookkeeping for each victim in a 1 s rolling window and clamp effect strength once before the ordinary
 * collision resolver"). What is granted is written on the body; the cap's own unit is the second.
 * PICK (BLD l.172, "by f before class resistance"; l.194 names the sum and not which side of the class
 * share it is taken on): the sum is of the requests after f and before the body's class share, as f is. To undo: the place `pushOf` takes the sum at.
 */
function pushOf(m: M, e: Enemy, requested: number): number {
  const from = m.now - m.ctx.data.stepHz;
  const list = (Array.isArray(e.status['mutPush']) ? e.status['mutPush'] : []) as [number, number][];
  const live = list.filter((r) => r[0] > from);
  let spent = 0;
  for (const r of live) spent += r[1];
  const granted = Math.max(0, Math.min(requested * m.pw.f, nums('mutation_cc_cap')[1]! - spent));
  if (granted > 0) live.push([m.now, granted]);
  if (live.length > 0) e.status['mutPush'] = live as Json;
  else delete e.status['mutPush'];
  return granted;
}

const speedOf = (state: State) => dist(state.rider.pos, state.rider.prev) / stepSeconds();

/** The bodies touching the mount's body (rider_body_radius_L). */
function touching(m: M): Enemy[] {
  const at = m.state.rider.pos;
  return foes(m.state).filter((e) => inCircle(e, at.x, at.y, num('rider_body_radius_L')));
}

/** A small foe (BLD l.140): an ordinary Fodder or Light body, never an elite or larger. */
// PICK (game-plan/BALANCE-build.md l.157, "small foes"; src/sim/contract/types.ts, EnemyForm 'child'): a
// body another body summoned is an ordinary body here, as a helper is. To undo: the `'child'` of `small`.
const small = (e: Enemy) => (e.form === 'regular' || e.form === 'helper' || e.form === 'child') && (e.hpClass === 'Fodder' || e.hpClass === 'Light');

function steel(m: M, stage: number, own: JsonObject): void {
  const [minSpeed, rearm, bleedBasis, stacks] = tuple('steel', 1);
  const f = fireOf(m, 'steel', own);
  const riding = speedOf(m.state) >= minSpeed!;
  // Stage 2 adds a hit at any speed; stage 3 replaces its health. One contact timer for the hit and the Bleed.
  const contactHp = stage >= 2 ? tuple('steel', stage)[0]! : 0;
  if (riding || stage >= 2) {
    let told = false;
    for (const e of touching(m)) {
      if (!rearmed(m, e, 'mutSteel', rearm!)) continue;
      // The line's beat (contract 3, W3: `fire` under `mutation_<line>`): once on a tick the contact acts.
      if (!told) beat(f, 'fire', m.state.rider.pos);
      told = true;
      // For a guard: the mount's own body touches, a direct hit from the knight's place.
      if (stage >= 2) strike(m, 'steel', e, contactHp, { from: m.state.rider.pos });
      if (riding) addBleed(f, e, bleedBasis! * m.pw.P, num('status_bleed_s'), stacks);
    }
  }
  // A wound taken in War Barding still belongs to the shared hit ledger,
  // but cannot spend Ironclad's first pulse when Collect resumes the ride.
  if (stage >= 3 && m.hurt && m.state.stats.hitsTaken > ownNumber(own, 'hitsAtUnlock', 0)) {
    const [, radius, pushL, cooldown] = tuple('steel', 3);
    if (m.now >= ownNumber(own, 'pulseAt', m.now)) {
      own['pulseAt'] = m.now + m.ctx.ticks(cooldown!);
      const at = m.state.rider.pos;
      beat(f, 'fire', at);
      flash(f, `pulse@${m.now}`, { kind: 'circle', x: at.x, y: at.y, r: radius! * m.pw.G });
      const bodies: Enemy[] = [];
      for (const e of foes(m.state)) {
        if (inCircle(e, at.x, at.y, radius! * m.pw.G) && !cut(m, at.x, at.y, e) && push(f, e, at, pushOf(m, e, pushL!))) bodies.push(e);
      }
      m.pulse = { f, at: { x: at.x, y: at.y }, bodies };
    }
  }
}

/**
 * R114 (the lead's order of Dec 4, 2026, 4:00 PM MT): "on a pulse's tick (the Steel line's pulse) the rules
 * list one capsule a pushed body, weapon mutation_steel: x0,y0 the knight's place; x1,y1 the body's place
 * after its push; r the body's radius; from = until = that tick. A body the rule does not push gets none."
 * It is said when every line is through, so that the push read is the one that stands on the body.
 * PICK (the order's "the body's place after its push"; BALANCE-build.md l.112, "Simultaneous requests use the
 * longest", "then clip displacement along the line away from the source against terrain or arena edges";
 * SharedStatus.push, the owner applies it "in its next move"): the place is the body's place on this tick
 * plus what the clip leaves of the push that stands on it when the lines are through (frame.ts, pushEnd):
 * where its owner puts it by that push in its next move. MEASURED on the real loop
 * (tests/sim/weapons/steel_pulse_loop.test.ts): before the clip was read here, 7 capsules of 68 on one ride
 * ended past a body a solid stopped. What the body's own step of that move adds is not in it. To undo: one
 * line here.
 * PICK (the order's "A body the rule does not push gets none" names the rule, not the clip): a body the
 * pulse pushed and the clip leaves nothing of (it stands against a solid on its way) keeps its capsule, to
 * its own place: the rule pushed it, and its place after its push is where it stands. To undo: no capsule
 * where the end is the body's place.
 * PICK (the order's "the body's radius"; the contract gives a body two, types.ts l.637): `radius`, the body's
 * size on the ground ("for crowding and contact"), not `hurtRadius`. To undo: one word here.
 */
function showPulsed(m: M): void {
  if (!m.pulse) return;
  const { f, at, bodies } = m.pulse;
  for (const e of bodies) {
    const end = pushEnd(f, e);
    if (!end) continue;
    flash(f, pulsedName(m.now, e.id), { kind: 'capsule', x0: at.x, y0: at.y, x1: end.x, y1: end.y, r: e.radius });
  }
}

/** The name, within the Steel line, of the capsule of the body `id` the pulse of the tick `tick` pushed (frame.ts, show). */
export function pulsedName(tick: number, id: number): string {
  return `${PUSHED}@${tick}#${id}`;
}

interface Piece { [key: string]: Json; x0: number; y0: number; x1: number; y1: number; half: number; born: number; until: number; hp: number; burn: number }

function fire(m: M, stage: number, own: JsonObject): void {
  const [width, life, hp, burnBasis] = tuple('fire', stage);
  const [stampS, tickS, minSpeed, burnRearm] = nums('mutation_fire_trail_cadence');
  const f = fireOf(m, 'fire', own);
  // Contract 3 (W5; BLD l.149): the trail is laid at the rear hoof point the rider writes; "Absent until the
  // rider writes it: a reader then takes rider.pos" (types.ts, Rider.rearHoof).
  const at = m.state.rider.rearHoof ?? m.state.rider.pos;
  const pieces = ownList<Piece>(own, 'trail').filter((p) => p.until > m.now);
  // A stamp every stampS of valid travel, joined to the last by one swept capsule; a stop breaks the join.
  if (speedOf(m.state) >= minSpeed!) {
    // Resume clears the old ground and hoof point. Its saved deadline only
    // spaces joined stamps, never the first print on a fresh field.
    const last = own['last'] as { x: number; y: number } | undefined;
    if (!last || m.now >= ownNumber(own, 'stampAt', m.now)) {
      own['stampAt'] = m.now + m.ctx.ticks(stampS!);
      pieces.push({ x0: last?.x ?? at.x, y0: last?.y ?? at.y, x1: at.x, y1: at.y, half: (width! * m.pw.G) / 2, born: m.now, until: m.now + m.ctx.ticks(life!), hp: hp! * m.pw.P, burn: burnBasis! * m.pw.P });
      own['last'] = { x: at.x, y: at.y };
      beat(f, 'fire', at);
    }
  } else {
    delete own['last'];
    delete own['stampAt'];
  }
  // For the scene (contract 3, W1): every piece of the trail that stands, under the line's id and slot -1.
  for (const p of pieces) {
    // An upgrade lengthens new patches only. Backfill pre-existing saves once, before the next upgrade.
    p.born ??= p.until - m.ctx.ticks(life!);
    show(f, `piece@${p.until}`, { kind: 'capsule', x0: p.x0, y0: p.y0, x1: p.x1, y1: p.y1, r: p.half }, { from: p.born, until: p.until - 1 });
  }
  own['trail'] = pieces as Json;
  // First contact hits before Burn (BLD l.149). One interval per foe across
  // all patches prevents a turn or a quick re-entry from doubling the tick.
  for (const e of foes(m.state)) {
    const inside = [...pieces].reverse().find((p) => inCapsule(e, p.x0, p.y0, p.x1, p.y1, p.half) && !cutFromSpine(m, p, e));
    const was = e.status['mutFireIn'] === true;
    if (!inside) {
      if (was) delete e.status['mutFireIn'];
      continue;
    }
    // For a guard: the trail is a field on the ground, an area hit from the piece's newer end.
    if (m.pw.P > 0 && rearmed(m, e, 'mutFireTick', tickS!)) {
      strike(m, 'fire', e, inside.hp / m.pw.P, { from: { x: inside.x1, y: inside.y1 }, area: true });
    }
    // Burn on the first entry, or on an entry after the rearm; standing on the trail does not renew it.
    if (!was) {
      e.status['mutFireIn'] = true;
      if (rearmed(m, e, 'mutFireBurn', burnRearm!)) addBurn(f, e, inside.burn);
    }
  }
}

/** An arc has no width of its own (the PICK below). */
const NO_WIDTH = 0;

/**
 * For the scene (contract 3, W1; game-plan/GAME-PLAN-systems.md l.330, "an arc leaps from the mane to a near
 * foe now and then", "arcs chain between foes"): one leap of the Storm line's arc, from where it leaves (the
 * knight's place, or the foe it jumps from) to the foe it strikes, live on the tick of the strike alone.
 * PICK (game-plan/BALANCE-build.md l.153, l.154 give the arc a radius to seek in and no width): a leap is a
 * capsule of no radius, its two ends alone, as the Blight Curse's thread is (blight_curse.ts). To undo: a
 * width of the data in `r`.
 */
function bolt(f: Fire, name: string, from: Vec, to: Vec): void {
  flash(f, name, { kind: 'capsule', x0: from.x, y0: from.y, x1: to.x, y1: to.y, r: NO_WIDTH });
}

function castTarget(e: Enemy) {
  return { x: e.pos.x, y: e.pos.y, r: e.hurtRadius };
}

function storm(m: M, stage: number, own: JsonObject): void {
  const [minSpeed, gallopS, sparkRadius, scanS, rearm] = tuple('storm', 1);
  const f = fireOf(m, 'storm', own);
  const at = m.state.rider.pos;
  // The gallop: forward travel at the threshold or over, unbroken for gallopS.
  const r = m.state.rider;
  // The facing (frame.ts, wayForward): forward is along the direction last ridden, not along one of two sides.
  const way = wayForward(m.state);
  const forward = ((r.pos.x - r.prev.x) * way.x + (r.pos.y - r.prev.y) * way.y) / stepSeconds();
  if (forward < minSpeed!) delete own['gallopFrom'];
  else own['gallopFrom'] = ownNumber(own, 'gallopFrom', m.now);
  const galloping = typeof own['gallopFrom'] === 'number' && m.now - own['gallopFrom'] >= m.ctx.ticks(gallopS!);
  if (galloping && m.now >= ownNumber(own, 'scanAt', m.now)) {
    own['scanAt'] = m.now + m.ctx.ticks(scanS!);
    const cast = [];
    for (const e of foes(m.state)) {
      if (!inCircle(e, at.x, at.y, sparkRadius! * m.pw.G) || cut(m, at.x, at.y, e) || !rearmed(m, e, 'mutStorm', rearm!)) continue;
      // The line's beat: once on a scan that sparks one foe or more.
      if (!cast.length) beat(f, 'fire', at);
      cast.push(castTarget(e));
      addShock(f, e, m.pw.f);
    }
    // For the scene (contract 3, W1): the circle of a scan that sparked, on its one tick.
    if (cast.length) flash(f, `sparks@${m.now}`, { kind: 'circle', x: at.x, y: at.y, r: sparkRadius! * m.pw.G }, cast);
  }
  if (stage < 2) return;
  const [period, radius, hp] = tuple('storm', 2);
  if (!every(m, own, 'arcAt', period!)) return;
  // The arc is travel from the mount (BLD l.142, "travel does not go through walls"): the nearest it can reach.
  const first = open(m, nearestFirst(foes(m.state), at, radius! * m.pw.G), at)[0];
  if (!first) return;
  beat(f, 'fire', first.pos);
  // PICK (the lead's pick of Dec 2, 2026, 10:47 PM MT, "its own body if it has one"; BALANCE-build.md l.154,
  // "jump radius from last foe"): the arc leaps from the mount, a direct hit from the knight's place, and
  // each jump from the foe it leaves. To undo: the `from` of this `strike` and of each jump.
  strike(m, 'storm', first, hp!, { from: at });
  bolt(f, `${ARC}@${m.now}`, at, first.pos);
  if (stage < 3) return;
  const [jumps, jumpRadius, jumpHp] = tuple('storm', 3);
  const visited = [first.id];
  let last = first;
  for (let i = 0; i < jumps!; i++) {
    const next = open(m, nearestFirst(foes(m.state).filter((e) => !visited.includes(e.id)), last.pos, jumpRadius! * m.pw.G), last.pos)[0];
    if (!next) break;
    visited.push(next.id);
    strike(m, 'storm', next, jumpHp!, { from: last.pos });
    bolt(f, `${JUMP}${i}@${m.now}`, last.pos, next.pos);
    last = next;
  }
}

function frost(m: M, stage: number, own: JsonObject): void {
  const [period, length, angle, stacks] = tuple('frost', stage);
  if (!every(m, own, 'breathAt', period!)) return;
  const f = fireOf(m, 'frost', own);
  const at = m.state.rider.pos;
  const facing = facingAngle(m.state);
  const half = (angle! * DEG) / 2;
  beat(f, 'fire', at);
  flash(f, `breath@${m.now}`, { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: length! * m.pw.G, dir: facing, halfAngle: half });
  for (const e of foes(m.state)) {
    if (!inSector(e, at.x, at.y, length! * m.pw.G, facing - half, facing + half) || cut(m, at.x, at.y, e)) continue;
    // Stage 3: a direct Freeze on a small foe; an immune one, and every other body, takes the Chill stacks.
    if (stage >= 3 && small(e)) {
      const before = e.stunUntil;
      freeze(f, e, controlOf(m));
      if (e.stunUntil > before) continue;
    }
    addChill(f, e, stacks, controlOf(m));
  }
}

/**
 * Halo (BLD l.160, l.200): a heal for each kill effect of this tick not yet asked for, under
 * mutation_heal_cap_per_s over a rolling second: min(what Halo asks, the missing health, the cap less what
 * the ledger holds); only health restored is written; nothing is banked.
 */
function halo(state: State, ctx: Ctx, pw: Power, own: JsonObject): void {
  const kills = killsForHalo();
  const r = state.rider;
  if (kills <= 0 || r.hp <= 0) return;
  const now = state.clock.tick;
  // The cap is health a second: its rolling window is one second, the unit of the setting.
  const from = now - Math.round(1 / stepSeconds());
  const paid = ownList<[number, number]>(own, 'heals').filter((h) => h[0] > from);
  for (let i = 0; i < kills; i++) {
    let sum = 0;
    for (const h of paid) sum += h[1];
    const ask = Math.min(tuple('holy', 1)[0]! * pw.P, r.maxHp - r.hp, num('mutation_heal_cap_per_s') - sum);
    if (ask <= 0) break;
    const healed = ctx.modules.rider.heal(state, ctx, ask, mutationId('holy'));
    if (healed > 0) paid.push([now, healed]);
  }
  own['heals'] = paid as Json;
}

/**
 * "Resolve mutation before weapon on a shared kill" (BLD l.200): a weapon that heals on a kill calls this
 * before its own heal, and Halo is paid for every kill effect noted so far in the tick; the Holy line's own
 * turn at the tick's end pays the rest. Nothing happens while the Holy line is not shown.
 */
export function payHalo(state: State, ctx: Ctx): void {
  if (state.build.weapons.length === 0 || stageOf(state, 'holy') <= 0) return;
  const pw = power(state);
  if (pw.f === 0) return;
  halo(state, ctx, pw, keeper(state, 'mutation_holy'));
}

function holy(m: M, stage: number, own: JsonObject): void {
  const f = fireOf(m, 'holy', own);
  const r = m.state.rider;
  if (stage >= 2) {
    const [period, reach, width, pushL, most] = tuple('holy', 2);
    if (every(m, own, 'wingsAt', period!)) {
      const body = num('rider_body_radius_L');
      beat(f, 'fire', r.pos);
      // A flank is the knight's side as he rides (frame.ts, wayForward: the way forward), and front to back is
      // along his way (BLD l.159, "each lateral box's reach and front-to-back width"): `across` is a quarter
      // turn from the way forward. On a way along the field's width the sums are the ones they were.
      const way = wayForward(m.state);
      const across = { x: -way.y, y: way.x };
      const long = body + reach! * m.pw.G;
      for (const side of [1, -1]) {
        // A box out from the flank, across the facing: the nearest small foes in it are swept outward.
        const along = (e: { pos: Vec }): number => (e.pos.x - r.pos.x) * way.x + (e.pos.y - r.pos.y) * way.y;
        const out = (e: { pos: Vec }): number => ((e.pos.x - r.pos.x) * across.x + (e.pos.y - r.pos.y) * across.y) * side;
        const inBox = foes(m.state).filter((e) => small(e) && Math.abs(along(e)) <= (width! * m.pw.G) / 2 && out(e) > 0 && out(e) <= long);
        // PICK (BLD l.142; the contract's clipCentre names no point for a box): a wing is cut from the
        // knight's place, where its box begins (the shape below). To undo: drop `open`.
        // Outward is straight away from his way: the push comes from the body's own foot on the line of his way.
        for (const e of open(m, inBox, r.pos).sort(byNearThenOld(r.pos)).slice(0, most)) {
          const from = { x: e.pos.x - across.x * side * out(e), y: e.pos.y - across.y * side * out(e) };
          const prior = pushed(f, e);
          if (!push(f, e, from, pushOf(m, e, pushL!)) || pushed(f, e) === prior) continue;
          // Only the selected bodies move. Keep each wake on its own clipped flank path.
          const end = pushEnd(f, e);
          if (end && (end.x !== e.pos.x || end.y !== e.pos.y)) {
            // Glory can kill the target before it takes the first step of this push.
            show(f, `wingPush@${m.now}:${e.id}`, { kind: 'capsule', x0: e.pos.x, y0: e.pos.y, x1: end.x, y1: end.y, r: e.radius },
              { from: m.now, until: m.now, show: true, attachedTo: e });
          }
        }
        // For the scene (contract 3, W1): the wing's box on its one tick, out from the knight across the facing.
        flash(f, `wing${side}@${m.now}`, shapeBox(r.pos.x, r.pos.y, r.pos.x + across.x * side * long, r.pos.y + across.y * side * long, (width! * m.pw.G) / 2));
      }
    }
  }
  if (stage >= 3) {
    const [period, most, hp] = tuple('holy', 3);
    if (every(m, own, 'gloryAt', period!)) {
      // The strongest visible bodies (aim_strongest_rule): the big ones first, then the most health left.
      const order = aimable(m.state).sort((a, b) => Number(isBig(b, m.state)) - Number(isBig(a, m.state)) || b.hp - a.hp || a.id - b.id);
      if (order.length > 0) beat(f, 'fire', r.pos);
      // For a guard: a flash on the chosen bodies, with no body of its own and no place on the ground: a
      // direct hit that passes.
      order.slice(0, most).forEach((e, i) => {
        strike(m, 'holy', e, hp!, { from: null }, true);
        // For the scene (contract 3, W1; game-plan/GAME-PLAN-systems.md l.334, "a flash Smites the strongest
        // foes on screen now and then"): the flash on each chosen body, on the tick of its strike alone.
        // PICK (game-plan/BALANCE-build.md l.160 gives the flash a count of bodies and no size): the flash is
        // shown as the body it falls on, a circle at the body's place as wide as the body is to a hit
        // (`hurtRadius`). To undo: a size of the data in `r`.
        flash(f, `${GLORY}${i}@${m.now}`, { kind: 'circle', x: e.pos.x, y: e.pos.y, r: e.hurtRadius });
      });
    }
  }
}

function blight(m: M, stage: number, own: JsonObject): void {
  const f = fireOf(m, 'blight', own);
  const at = m.state.rider.pos;
  // The mark of this line: the status bonus x f; stage 3 raises its own new marks (BLD l.163).
  const bonus = num('status_rot_damage_taken') * m.pw.f * (stage >= 3 ? tuple('blight', 3)[4]! : 1);
  const mark = (e: Enemy) => addRot(f, e, num('status_rot_s'), bonus);
  let told = false;
  for (const e of touching(m)) {
    if (!rearmed(m, e, 'mutBlight', tuple('blight', 1)[0]!)) continue;
    // The line's beat: once on a tick the touch marks one foe or more.
    if (!told) beat(f, 'fire', at);
    told = true;
    mark(e);
  }
  if (stage >= 2 && m.hurt) {
    const [cooldown, radius, most] = tuple('blight', 2);
    if (m.now >= ownNumber(own, 'puffAt', m.now)) {
      own['puffAt'] = m.now + m.ctx.ticks(cooldown!);
      beat(f, 'fire', at);
      for (const e of open(m, nearestFirst(foes(m.state), at, radius! * m.pw.G), at).slice(0, most)) mark(e);
      // For the scene (contract 3, W1): the puff's circle on its one tick.
      flash(f, `${PUFF}@${m.now}`, { kind: 'circle', x: at.x, y: at.y, r: radius! * m.pw.G });
    }
  }
  if (stage >= 3) {
    const [range, spread, most, rearm] = tuple('blight', 3);
    // Blight runs last: include real deaths from this tick's mount strikes.
    // Snapshot once; applying Rot is not itself a hit or a new kill.
    for (const [index, k] of killsNoted().entries()) {
      // A true death alone (BALANCE-build.md l.163, "On death of a truly Rotted enemy", "No direct burst or
      // kill-equivalent proc"; the manager's BUILD-53 point 9): a health step a boss or a giant lives through
      // is a kill effect and no death, and spreads nothing; its own death spreads as any body's.
      if (!k.died || !k.rotted || dist(k, at) > range! * m.pw.G || m.now < ownNumber(own, 'spreadAt', m.now)) continue;
      own['spreadAt'] = m.now + m.ctx.ticks(rearm!);
      beat(f, 'fire', k);
      const targets = open(m, nearestFirst(foes(m.state), k, spread! * m.pw.G), k).slice(0, most);
      const cast = targets.map(e => ({ ...castTarget(e), recipient: e.id }));
      for (const e of targets) mark(e);
      // For the scene (contract 3, W1): the spread's circle about the fallen body, on its one tick.
      flash(f, `${SPREAD}${index}@${m.now}`, { kind: 'circle', x: k.x, y: k.y, r: spread! * m.pw.G }, cast, undefined, k.id);
    }
  }
}

const EFFECTS: Record<string, (m: M, stage: number, own: JsonObject) => void> = { steel, fire, storm, frost, holy, blight };

/**
 * Step 7, after the weapons: every shown line's effect, in the order of the lines.
 * Halo settles before the lines act. Blightborn reads deaths after the other lines.
 */
export function tickMutations(state: State, ctx: Ctx): void {
  if (state.build.weapons.length === 0) return;
  const all = keeper(state, 'mutationAll');
  // A hit that removed rider health since the last tick: the rider counts each landed hit in stats.hitsTaken
  // (a hit the safety windows, a block or the model's way turned away is not counted). Ctx gives a module no
  // way to read the event riderHit, so the count is read.
  const lastHits = ownNumber(all, 'riderHits', state.stats.hitsTaken);
  all['riderHits'] = state.stats.hitsTaken;
  const m: M = { state, ctx, now: state.clock.tick, pw: power(state), all, hurt: state.stats.hitsTaken > lastHits };
  if (m.pw.f === 0) return;
  if (stageOf(state, 'holy') > 0) halo(state, ctx, m.pw, keeper(state, 'mutation_holy'));
  for (const line of Object.keys(LINES)) {
    const stage = stageOf(state, line);
    if (stage > 0) EFFECTS[line]!(m, stage, keeper(state, `mutation_${line}`));
  }
  showPulsed(m);
}
