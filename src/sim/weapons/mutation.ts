// The mount's mutation stage EFFECTS (game-plan/BALANCE-build.md l.138 to l.196): six lines, three stages
// each, every number a tuple `mutation_<line>_<stage name>` read in its written order. The stage itself is
// kept by recipes.ts. The power of a line follows LR56 (BLD l.167 to l.172): D, the build's nominal crowd
// damage a second; f, the shared clip; P = D / mutation_dps_reference x f on damage, bases and Halo's heal;
// G = clamp(sqrt(P)) on lengths; the ten-second ledgers of BLD l.196.
//
// Where a line's own timers live: the contract gives the weapons no bag of their own but the slots, so a
// line's state is kept in the `own` of a carried slot (the slot that already holds it, else the first).
//
// STAND-INS of the rules here, each named where it stands: the rear hoof point is the rider's place; the
// further damage a mutation's Shock and Rot marks add to a weapon's hit is not charged to the ledgers (the
// marks themselves are weakened by f); mutation_cc_cap's push is held for each request, not as a sum over a
// second for each body; terrain clips nothing; Halo is paid after the weapons' own kill heals of the tick.
import { fusions, weapons as weaponRows } from '../../data/index';
import { stepSeconds } from '../contract/index';
import type { Ctx, DataId, Enemy, EnemyHit, Json, JsonObject, Slot, State } from '../contract/index';
import { DEG, addBleed, addBurn, addChill, addRot, addShock, aimable, byNearThenOld, credit, dist, facingAngle, foes, freeze, guardFacts, inCapsule, inCircle, inSector, isBig, nearestFirst, num, nums, ownList, ownNumber, push, rotOn, mutationId } from './frame';
import type { Control, DotGate, Fire, HitOptions, Kill } from './frame';

/** The stage names of each line in stage order: the settings are mutation_<line>_<name> (BLD l.146 to l.163). */
const LINES: Record<string, [string, string, string]> = {
  steel: ['forged_plate', 'war_barding', 'ironclad'],
  fire: ['ember_hooves', 'blazing_hooves', 'scorched_earth'],
  storm: ['static_charge', 'stormcrest', 'living_lightning'],
  frost: ['frost_breath', 'rime_horns', 'winter_crown'],
  holy: ['halo', 'wings_of_light', 'radiant_glory'],
  blight: ['blight_veins', 'plague_hide', 'blightborn'],
};

/** The weapon id damage of a line is counted under. PICK (the contract's damageByWeapon): `mutation_<line>`. */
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
 * build's attack rate is taken whole; the floor cooldown_min_s is not looked at for each weapon.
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
  kills: Kill[];
  /** True on a tick after a hit removed rider health. */
  hurt: boolean;
}

/** The slot's own that keeps a bag of this name: the one that holds it already, else the first slot's. */
function keeper(state: State, name: string): JsonObject {
  const slots = state.build.weapons;
  const slot = slots.find((s) => s.own[name] !== undefined) ?? slots[0]!;
  return (slot.own[name] ??= {}) as JsonObject;
}

/** A Fire for the frame's statuses: the line's id, its own bag. */
function fireOf(m: M, line: string, own: JsonObject): Fire {
  return { state: m.state, ctx: m.ctx, slot: m.state.build.weapons[0]!, own, id: mutationId(line), key: line, prefix: 'w', now: m.now, d: m.state.build.derived, evolved: false };
}

/** What the ledgers need of a tick: the clock, the power, the build's ledger. */
type Books = Pick<M, 'state' | 'ctx' | 'now' | 'pw' | 'all'>;

/** What is left of an allowance over the window: the allowance less the recorded health (BLD l.194). */
function room(m: Books, own: JsonObject, allowance: number): number {
  const from = m.now - m.ctx.ticks(num('mutation_damage_window_s'));
  const list = ownList<[number, number]>(own, 'ledger').filter((r) => r[0] > from);
  own['ledger'] = list as Json;
  let spent = 0;
  for (const r of list) spent += r[1];
  return Math.max(0, allowance - spent);
}

/** The health a line may still deal now: the lesser of what its own ledger and the build's have left. */
function left(m: Books, line: string, own: JsonObject): number {
  const window = num('mutation_damage_window_s');
  const share = nums('mutation_stage_share')[stageOf(m.state, line) - 1] ?? 0;
  return Math.min(room(m, own, m.pw.D * share * m.pw.f * window), room(m, m.all, m.pw.D * num('mutation_damage_cap') * window));
}

/** The health a line dealt, written in its ledger and the build's. */
function record(m: Books, own: JsonObject, dealt: number): void {
  if (dealt <= 0) return;
  ownList<[number, number]>(own, 'ledger').push([m.now, dealt]);
  ownList<[number, number]>(m.all, 'ledger').push([m.now, dealt]);
}

/**
 * A direct mutation hit: table health x P, under the line's and the build's ledgers; no crit of its own.
 * `guard` is what a guard reads of it (frame.ts, guardFacts).
 * PICK (ENEMIES-behaviours.md l.163 names weapons only; the lead's pick of Dec 2, 2026, 10:47 PM MT): a
 * mutation's hit carries the origin and the kind of its own body if it has one, else none.
 */
function strike(m: M, line: string, own: JsonObject, e: Enemy, hp: number, guard: Pick<HitOptions, 'from' | 'area'>, smite = false): void {
  let amount = hp * m.pw.P;
  const smote = smite && isBig(e);
  if (smote) amount *= 1 + num('status_smite_bonus');
  amount = Math.min(amount * (1 + rotOn(m.state, e)), left(m, line, own));
  if (amount <= 0) return;
  const sent: EnemyHit = { enemyId: e.id, amount, weapon: mutationId(line), crit: false, ...guardFacts(m.state, guard) };
  if (smote) sent.smite = true;
  const result = m.ctx.modules.enemies.damage(m.state, m.ctx, sent);
  credit(m.state, mutationId(line), result.dealt);
  record(m, own, result.dealt);
}

/**
 * The gate of the statuses' ticks (BLD l.171, l.196: "a DoT keeps its applied snapshot, subject to the live
 * damage ledger"; "direct mutation and its DoT count as the line's own contribution"): a tick of a Bleed or a
 * Burn that a line laid is held to the room of the line's ledger and the build's, and written in both. A
 * weapon's own marks pass untouched.
 */
export function dotGate(state: State, ctx: Ctx): DotGate {
  let books: Books | undefined;
  const lineOfId = (weapon: DataId) => Object.keys(LINES).find((line) => mutationId(line) === weapon);
  const open = (): Books => (books ??= { state, ctx, now: state.clock.tick, pw: power(state), all: keeper(state, 'mutationAll') });
  return {
    room(weapon) {
      const line = lineOfId(weapon);
      if (line === undefined || state.build.weapons.length === 0) return Number.POSITIVE_INFINITY;
      return left(open(), line, keeper(state, `mutation_${line}`));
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

/** A mutation's push request: times f, and never more than the cap's push. */
function pushOf(m: M, requested: number): number {
  return Math.min(requested * m.pw.f, nums('mutation_cc_cap')[1]!);
}

const speedOf = (state: State) => dist(state.rider.pos, state.rider.prev) / stepSeconds();

/** The bodies touching the mount's body (rider_body_radius_L). */
function touching(m: M): Enemy[] {
  const at = m.state.rider.pos;
  return foes(m.state).filter((e) => inCircle(e, at.x, at.y, num('rider_body_radius_L')));
}

/** A small foe (BLD l.140): an ordinary Fodder or Light body, never an elite or larger. */
const small = (e: Enemy) => (e.form === 'regular' || e.form === 'helper') && (e.hpClass === 'Fodder' || e.hpClass === 'Light');

function steel(m: M, stage: number, own: JsonObject): void {
  const [minSpeed, rearm, bleedBasis, stacks] = tuple('steel', 1);
  const f = fireOf(m, 'steel', own);
  const riding = speedOf(m.state) >= minSpeed!;
  // Stage 2 adds a hit at any speed; stage 3 replaces its health. One contact timer for the hit and the Bleed.
  const contactHp = stage >= 2 ? tuple('steel', stage)[0]! : 0;
  if (riding || stage >= 2) {
    for (const e of touching(m)) {
      if (!rearmed(m, e, 'mutSteel', rearm!)) continue;
      // For a guard: the mount's own body touches, a direct hit from the knight's place.
      if (stage >= 2) strike(m, 'steel', own, e, contactHp, { from: m.state.rider.pos });
      if (riding) addBleed(f, e, bleedBasis! * m.pw.P, num('status_bleed_s'), stacks);
    }
  }
  if (stage >= 3 && m.hurt) {
    const [, radius, pushL, cooldown] = tuple('steel', 3);
    if (m.now >= ownNumber(own, 'pulseAt', m.now)) {
      own['pulseAt'] = m.now + m.ctx.ticks(cooldown!);
      const at = m.state.rider.pos;
      for (const e of foes(m.state)) if (inCircle(e, at.x, at.y, radius! * m.pw.G)) push(f, e, at, pushOf(m, pushL!));
    }
  }
}

interface Piece { [key: string]: Json; x0: number; y0: number; x1: number; y1: number; half: number; until: number; hp: number; burn: number }

function fire(m: M, stage: number, own: JsonObject): void {
  const [width, life, hp, burnBasis] = tuple('fire', stage);
  const [stampS, tickS, minSpeed, burnRearm] = nums('mutation_fire_trail_cadence');
  const f = fireOf(m, 'fire', own);
  const at = m.state.rider.pos;
  const pieces = ownList<Piece>(own, 'trail').filter((p) => p.until > m.now);
  // A stamp every stampS of valid travel, joined to the last by one swept capsule; a stop breaks the join.
  if (speedOf(m.state) >= minSpeed!) {
    if (m.now >= ownNumber(own, 'stampAt', m.now)) {
      own['stampAt'] = m.now + m.ctx.ticks(stampS!);
      const last = own['last'] as { x: number; y: number } | undefined;
      pieces.push({ x0: last?.x ?? at.x, y0: last?.y ?? at.y, x1: at.x, y1: at.y, half: (width! * m.pw.G) / 2, until: m.now + m.ctx.ticks(life!), hp: hp! * m.pw.P, burn: burnBasis! * m.pw.P });
      own['last'] = { x: at.x, y: at.y };
    }
  } else {
    delete own['last'];
    delete own['stampAt'];
  }
  own['trail'] = pieces as Json;
  // PICK (BLD l.165): one tick clock for the whole trail; a foe inside takes the newest piece's damage.
  const due = every(m, own, 'tickAt', tickS!);
  for (const e of foes(m.state)) {
    const inside = [...pieces].reverse().find((p) => inCapsule(e, p.x0, p.y0, p.x1, p.y1, p.half));
    const was = e.status['mutFireIn'] === true;
    if (!inside) {
      if (was) delete e.status['mutFireIn'];
      continue;
    }
    // For a guard: the trail is a field on the ground, an area hit from the piece's newer end.
    if (due && m.pw.P > 0) strike(m, 'fire', own, e, inside.hp / m.pw.P, { from: { x: inside.x1, y: inside.y1 }, area: true });
    // Burn on the first entry, or on an entry after the rearm; standing on the trail does not renew it.
    if (!was) {
      e.status['mutFireIn'] = true;
      if (rearmed(m, e, 'mutFireBurn', burnRearm!)) addBurn(f, e, inside.burn);
    }
  }
}

function storm(m: M, stage: number, own: JsonObject): void {
  const [minSpeed, gallopS, sparkRadius, scanS, rearm] = tuple('storm', 1);
  const f = fireOf(m, 'storm', own);
  const at = m.state.rider.pos;
  // The gallop: forward travel at the threshold or over, unbroken for gallopS.
  const r = m.state.rider;
  const forward = ((r.pos.x - r.prev.x) * r.facing) / stepSeconds();
  if (forward < minSpeed!) delete own['gallopFrom'];
  else own['gallopFrom'] = ownNumber(own, 'gallopFrom', m.now);
  const galloping = typeof own['gallopFrom'] === 'number' && m.now - own['gallopFrom'] >= m.ctx.ticks(gallopS!);
  if (galloping && m.now >= ownNumber(own, 'scanAt', m.now)) {
    own['scanAt'] = m.now + m.ctx.ticks(scanS!);
    for (const e of foes(m.state)) {
      if (inCircle(e, at.x, at.y, sparkRadius! * m.pw.G) && rearmed(m, e, 'mutStorm', rearm!)) addShock(f, e, m.pw.f);
    }
  }
  if (stage < 2) return;
  const [period, radius, hp] = tuple('storm', 2);
  if (!every(m, own, 'arcAt', period!)) return;
  const first = nearestFirst(foes(m.state), at, radius! * m.pw.G)[0];
  if (!first) return;
  // PICK (the lead's pick of Dec 2, 2026, 10:47 PM MT, "its own body if it has one"; BALANCE-build.md l.154,
  // "jump radius from last foe"): the arc leaps from the mount, a direct hit from the knight's place, and
  // each jump from the foe it leaves.
  strike(m, 'storm', own, first, hp!, { from: at });
  if (stage < 3) return;
  const [jumps, jumpRadius, jumpHp] = tuple('storm', 3);
  const visited = [first.id];
  let last = first;
  for (let i = 0; i < jumps!; i++) {
    const next = nearestFirst(foes(m.state).filter((e) => !visited.includes(e.id)), last.pos, jumpRadius! * m.pw.G)[0];
    if (!next) break;
    visited.push(next.id);
    strike(m, 'storm', own, next, jumpHp!, { from: last.pos });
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
  for (const e of foes(m.state)) {
    if (!inSector(e, at.x, at.y, length! * m.pw.G, facing - half, facing + half)) continue;
    // Stage 3: a direct Freeze on a small foe; an immune one, and every other body, takes the Chill stacks.
    if (stage >= 3 && small(e)) {
      const before = e.stunUntil;
      freeze(f, e, controlOf(m));
      if (e.stunUntil > before) continue;
    }
    addChill(f, e, stacks, controlOf(m));
  }
}

function holy(m: M, stage: number, own: JsonObject): void {
  const f = fireOf(m, 'holy', own);
  const r = m.state.rider;
  // Halo: a heal for each kill of this tick, under mutation_heal_cap_per_s over a rolling second (BLD l.196).
  if (m.kills.length > 0 && r.hp > 0) {
    // The cap is health a second: its rolling window is one second, the unit of the setting.
    const from = m.now - Math.round(1 / stepSeconds());
    const paid = ownList<[number, number]>(own, 'heals').filter((h) => h[0] > from);
    for (let i = 0; i < m.kills.length; i++) {
      let sum = 0;
      for (const h of paid) sum += h[1];
      const ask = Math.min(tuple('holy', 1)[0]! * m.pw.P, r.maxHp - r.hp, num('mutation_heal_cap_per_s') - sum);
      if (ask <= 0) break;
      const healed = m.ctx.modules.rider.heal(m.state, m.ctx, ask, mutationId('holy'));
      if (healed > 0) paid.push([m.now, healed]);
    }
    own['heals'] = paid as Json;
  }
  if (stage >= 2) {
    const [period, reach, width, pushL, most] = tuple('holy', 2);
    if (every(m, own, 'wingsAt', period!)) {
      const body = num('rider_body_radius_L');
      for (const side of [1, -1]) {
        // A box out from the flank, across the facing: the nearest small foes in it are swept outward.
        const inBox = foes(m.state).filter((e) => small(e) && Math.abs(e.pos.x - r.pos.x) <= (width! * m.pw.G) / 2 && (e.pos.y - r.pos.y) * side > 0 && (e.pos.y - r.pos.y) * side <= body + reach! * m.pw.G);
        for (const e of inBox.sort(byNearThenOld(r.pos)).slice(0, most)) push(f, e, { x: e.pos.x, y: r.pos.y }, pushOf(m, pushL!));
      }
    }
  }
  if (stage >= 3) {
    const [period, most, hp] = tuple('holy', 3);
    if (every(m, own, 'gloryAt', period!)) {
      // The strongest visible bodies (aim_strongest_rule): the big ones first, then the most health left.
      const order = aimable(m.state).sort((a, b) => Number(isBig(b)) - Number(isBig(a)) || b.hp - a.hp || a.id - b.id);
      // For a guard: a flash on the chosen bodies, with no body of its own and no place on the ground: a
      // direct hit that passes.
      for (const e of order.slice(0, most)) strike(m, 'holy', own, e, hp!, { from: null }, true);
    }
  }
}

function blight(m: M, stage: number, own: JsonObject): void {
  const f = fireOf(m, 'blight', own);
  const at = m.state.rider.pos;
  // The mark of this line: the status bonus x f; stage 3 raises its own new marks (BLD l.163).
  const bonus = num('status_rot_damage_taken') * m.pw.f * (stage >= 3 ? tuple('blight', 3)[4]! : 1);
  const mark = (e: Enemy) => addRot(f, e, num('status_rot_s'), bonus);
  for (const e of touching(m)) if (rearmed(m, e, 'mutBlight', tuple('blight', 1)[0]!)) mark(e);
  if (stage >= 2 && m.hurt) {
    const [cooldown, radius, most] = tuple('blight', 2);
    if (m.now >= ownNumber(own, 'puffAt', m.now)) {
      own['puffAt'] = m.now + m.ctx.ticks(cooldown!);
      for (const e of nearestFirst(foes(m.state), at, radius! * m.pw.G).slice(0, most)) mark(e);
    }
  }
  if (stage >= 3) {
    const [range, spread, most, rearm] = tuple('blight', 3);
    for (const k of m.kills) {
      if (!k.rotted || dist(k, at) > range! * m.pw.G || m.now < ownNumber(own, 'spreadAt', m.now)) continue;
      own['spreadAt'] = m.now + m.ctx.ticks(rearm!);
      for (const e of nearestFirst(foes(m.state), k, spread! * m.pw.G).slice(0, most)) mark(e);
    }
  }
}

const EFFECTS: Record<string, (m: M, stage: number, own: JsonObject) => void> = { steel, fire, storm, frost, holy, blight };

/** Step 7, after the weapons: every shown line's effect, in the order of the lines. `kills` are this tick's. */
export function tickMutations(state: State, ctx: Ctx, kills: Kill[]): void {
  if (state.build.weapons.length === 0) return;
  const all = keeper(state, 'mutationAll');
  // A hit that removed rider health since the last tick: the rider counts each landed hit in stats.hitsTaken
  // (a hit the safety windows, a block or the model's way turned away is not counted). Ctx gives a module no
  // way to read the event riderHit, so the count is read.
  const lastHits = ownNumber(all, 'riderHits', state.stats.hitsTaken);
  all['riderHits'] = state.stats.hitsTaken;
  const m: M = { state, ctx, now: state.clock.tick, pw: power(state), all, kills, hurt: state.stats.hitsTaken > lastHits };
  if (m.pw.f === 0) return;
  for (const line of Object.keys(LINES)) {
    const stage = stageOf(state, line);
    if (stage > 0) EFFECTS[line]!(m, stage, keeper(state, `mutation_${line}`));
  }
}
