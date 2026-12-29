// The fusion Stormward Snares, Thunder Bell + Iron Snares (game-plan/BALANCE-weapons.md l.1009 to l.1023 its
// row, l.1104 to l.1109 its rules; the shared rules of chains l.96 to l.110). It keeps the Snares' line of
// f_stormward_count snares behind the knight, their arming, life and cap (iron_snares.ts: `drop`, `spring`),
// the snap with its root and Bleed; and the Bell's bolt and Shock. Each snap calls a bolt on the snared spot;
// the bolt then jumps f_stormward_jumps times, each to the nearest foe it has not struck within
// f_stormward_jump_range_L of the body last hit, for f_stormward_jump_share of the bolt's damage. With
// nowhere to go the unused jumps return to the body last hit (LR78), all together
// f_stormward_lone_return_total_share of the hit this bolt dealt it.
// The stats are the Snares' (l.1239: "as Snares (bolts as Bell, Quiver no)"): attack speed shortens the drop
// cooldown, Area sizes the snap and the bolt's strike circle, Duration lengthens the armed life; Quiver,
// Projectile speed and pierce do nothing. A crit rolls for each foe of each snap, each bolt and each jump.
import { proseNumber } from '../../data/index';
import type { Enemy, Json, JsonObject, Tick, Vec } from '../contract/index';
import { addShock, beat, beatJump, byNearThenOld, foes, hit, inCircle, nameOf, nearest, num, nums, ownList, row, send, show, strikeProps } from './frame';
import type { Fire, WeaponDef } from './frame';
import { dropOnCooldown, spring } from './iron_snares';
import type { Snare } from './iron_snares';
import { finishBolts } from './thunder_bell';
import { sized } from './shapes';

/** One bolt: one strike of LR78, with its own list of bodies hit. */
type Bolt = JsonObject & {
  /** Where it struck. */
  x: number; y: number;
  /** The tick its strike circle ends, and the bodies it has struck. */
  until: Tick; taken: number[];
  /** The foe that sprang the snare; the body it hit last (-1: none yet) and the amount it dealt that body. */
  target: number; last: number; amount: number;
  /** Last jump contact, separate from the fixed strike circle. Absent before the first jump. */
  relay?: { x: number; y: number };
  /** The jumps it has left, and the tick of its next jump or return (-1: its chain is over). */
  jumps: number; nextAt: Tick;
  /** The returns it has left to draw, and the amount of each (LR78). */
  back: number; each: number;
  /** Taken when it is called (BALANCE-build.md l.30): its damage and its strike circle. */
  damage: number; radius: number; gain: number;
  /** The tick it was called, and its own number for the scene (frame.ts, nameOf). */
  born: Tick; n: number;
};

const standing = (e: Enemy | undefined): e is Enemy => e !== undefined && !e.gone && e.hp > 0;

/**
 * The bolt a snap calls.
 * PICK (BALANCE-weapons.md l.1107, "Each snap calls a bolt on the snared spot"; l.1593, "bolt damage on the
 * snared spot, strike radius 0.35 L"; the snare's trigger circle, w_snares_trigger_radius_L 0.4 L, is wider
 * than the strike circle, so a bolt on the snare's own place would miss the foe that sprang it, and the
 * check's One target counts every bolt): the snared spot is the place of the foe that sprang the snare, the
 * nearest to it of those that touch its trigger circle; the bolt lands there, on that foe and on any other
 * inside its strike circle, as a Bell's bolt lands on its target. To undo: the snare's own place `at` for the bolt, not the foe's.
 * PICK (BALANCE-weapons.md l.1593 gives the strike radius in the setting's words alone; l.1239, "bolts as Bell"): the strike
 * circle and its span are the Bell's (w_bell_strike_radius_L, w_bell_hit_s), sized by Area as the Bell's. To undo: the two names read for the bolt.
 */
function call(f: Fire, s: Snare, bolts: Bolt[]): void {
  const at: Vec = { x: s.x, y: s.y };
  const sprang = foes(f.state).filter((e) => inCircle(e, s.x, s.y, num('w_snares_trigger_radius_L'))).sort(byNearThenOld(at))[0];
  const spot = sprang ? sprang.pos : at;
  bolts.push({
    x: spot.x, y: spot.y, until: f.now + f.ctx.ticks(num('w_bell_hit_s')), taken: [], target: sprang ? sprang.id : -1, last: -1, amount: 0,
    // The Bell's jump gap is the Stormward bolts' too (l.102, "0.08 s for the Bell chain and Stormward bolts").
    jumps: row(f, 'jumps'), nextAt: f.now + f.ctx.ticks(proseNumber('bell_chain_jump_gap_s')), back: 0, each: 0,
    damage: row(f, 'bolt_damage'), radius: sized(f, num('w_bell_strike_radius_L')), gain: f.d.damageMult, born: f.now, n: nameOf(f),
  });
}

/** A bolt's strike circle while it is live: its target first, then the others in it, each once. */
function strike(f: Fire, b: Bolt): void {
  strikeProps(f, (p) => inCircle(p, b.x, b.y, b.radius));
  const met = foes(f.state)
    .filter((e) => !b.taken.includes(e.id) && inCircle(e, b.x, b.y, b.radius))
    .sort((p, q) => Number(q.id === b.target) - Number(p.id === b.target) || byNearThenOld(b)(p, q));
  for (const e of met) {
    b.taken.push(e.id);
    // For a guard: a bolt from the sky, a direct hit with no place on the ground: it passes (the lead's pick
    // of Dec 2, 2026, 10:47 PM MT; thunder_bell.ts).
    const result = hit(f, e, b.damage, { gain: b.gain, from: null });
    // The chain leaves from the bolt's target; with no target struck, from the first body the bolt struck.
    if (e.id === b.target || b.last < 0) {
      b.last = e.id;
      b.amount = result.amount;
    }
    // PICK (BALANCE-weapons.md l.1106, "From the Bell: a bolt and Shock"; the fusion's row has no Shock
    // flag): every hit of a bolt lays Shock, its jumps' too, as the Doom Bell's jump does; a return lays none. To undo: this `addShock`.
    addShock(f, e);
  }
}

/** A bolt's next jump, or its next return. */
function chain(f: Fire, b: Bolt): void {
  const gap = f.ctx.ticks(proseNumber('bell_chain_jump_gap_s'));
  const held = f.state.enemies.find((e) => e.id === b.last);
  const body = standing(held) ? held : undefined;
  if (b.back > 0) {
    // "if the body dies or is gone first, the returns left are dropped" (l.105).
    if (!body) {
      b.nextAt = -1;
      return;
    }
    // The beat `jump` (game-plan/SOUND.md l.311, "With no other foe in reach the jumps return").
    beatJump(f, body.pos, body.pos, true);
    send(f, body, b.each);
    b.back -= 1;
    b.nextAt = b.back > 0 ? f.now + gap : -1;
    return;
  }
  if (b.jumps <= 0) {
    b.nextAt = -1;
    return;
  }
  // LR78: follow a survivor, but don't rewind a lethal jump to the original trap.
  const from: Vec = body ? { x: body.pos.x, y: body.pos.y } : b.relay ?? { x: b.x, y: b.y };
  const next = nearest(foes(f.state), from, row(f, 'jump_range_L'), b.taken);
  if (next) {
    // The beat `jump` (game-plan/SOUND.md l.311, "Stormward Snares: each bolt jumps twice").
    beatJump(f, from, next.pos);
    if (b.jumps > 1) b.relay = { x: next.pos.x, y: next.pos.y };
    b.taken.push(next.id);
    // For a guard the jump is a direct hit from the place it leaves, as the Doom Bell's jump (thunder_bell.ts).
    const result = hit(f, next, b.damage, { local: row(f, 'jump_share'), gain: b.gain, from });
    addShock(f, next);
    b.last = next.id;
    b.amount = result.amount;
    b.jumps -= 1;
    b.nextAt = b.jumps > 0 ? f.now + gap : -1;
    // A chain that ends on its last jump has no jump unused: it draws no return.
    return;
  }
  // Nowhere to go: the unused jumps return at once to the body last hit, one a jump gap (l.102); together
  // they deal the lone share of the hit this bolt dealt that body, split evenly (l.103, l.1109).
  if (!body) {
    b.nextAt = -1;
    return;
  }
  b.back = b.jumps;
  b.each = (b.amount * row(f, 'lone_return_total_share')) / b.jumps;
  b.jumps = 0;
  chain(f, b);
}

/** Placed iron keeps its original tell, bites and hit list. Only new Stormward traps call bolts. */
function finishIron(f: Fire, fresh: Snare[]): void {
  const old = f.own['pendingIron'] as { form: 'base' | 'evolved'; snares: Snare[] } | undefined;
  if (!old) return;
  const iron: Fire = { ...f, id: 'iron_snares', key: 'snares', prefix: 'w',
    sourceForm: old.form, evolved: old.form === 'evolved' };
  // All old traps predate the new line. Enforce the shared cap before
  // testing contact, just as an ordinary drop does, never evicting a bite.
  const waiting = (s: Snare) => s.sprungAt < 0;
  const excess = old.snares.filter(waiting).length + fresh.filter(waiting).length - num('w_snares_max_alive');
  for (let i = 0; i < excess; i++) {
    const at = old.snares.findIndex(waiting);
    const [removed] = old.snares.splice(at, 1);
    beat(iron, 'end', removed!, old.snares.length === 0);
  }
  old.snares = spring(iron, old.snares, row(iron, 'damage'), row(iron, 'bleed_s'));
  if (!old.snares.length) delete f.own['pendingIron'];
}

function tick(f: Fire): void {
  const bell = f.own['pendingBell'] as (JsonObject & { form: 'base' | 'evolved' }) | undefined;
  if (bell) {
    const active = finishBolts({ ...f, id: 'thunder_bell', key: 'bell', prefix: 'w', own: bell,
      sourceForm: bell.form, evolved: bell.form === 'evolved' });
    if (!active) delete f.own['pendingBell'];
  }
  // The drop on its cooldown, at the end of the Snares' wind-up: the Snares' own, from this row's cooldown.
  const snares = ownList<Snare>(f.own, 'snares');
  dropOnCooldown(f, row(f, 'cooldown_s'), snares);
  finishIron(f, snares);
  const bolts = ownList<Bolt>(f.own, 'bolts');
  // PICK (BALANCE-weapons.md l.1106, "Keeps from the Snares: ... Bleed"; the fusion's row sets no Bleed time,
  // as the Comet Flail's sets no Rot time): the Snares' at their last rank. To undo: what `bleedS` reads.
  const bleedS = nums('w_snares_bleed_s').at(-1)!;
  // The snaps of this tick first, then the bolts they call ("Each snap calls a bolt", l.1107): a snap never
  // spends the Shock of the bolt it called.
  f.own['snares'] = spring(f, snares, row(f, 'snap_damage'), bleedS, (s) => call(f, s, bolts)) as Json;
  for (const b of bolts) {
    if (f.now < b.until) {
      // For the scene (contract 3, W1): the bolt's strike circle while it is live. The snares' shapes are
      // circles too (iron_snares.ts, spring): the bolt's says which it is (src/sim/contract/types.ts,
      // WeaponShape.what; the lead's yes wb28 of Dec 9, 2026, 3:52 PM MT), a snare's says nothing.
      show(f, `bolt${b.n}`, { kind: 'circle', x: b.x, y: b.y, r: b.radius }, { from: b.born, until: b.until - 1, what: 'bolt' });
      strike(f, b);
    }
    if (b.nextAt >= 0 && f.now >= b.nextAt) chain(f, b);
  }
  f.own['bolts'] = bolts.filter((b) => f.now + 1 < b.until || b.nextAt >= 0) as Json;
}

export const stormwardSnares: WeaponDef = {
  id: 'stormward_snares', key: 'stormward', prefix: 'f', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'durationMult'],
};

// NOTE to `gain` of a bolt (l.33, l.59, l.72, l.116; the keeper's row O2532;
// tests/sim/weapons/launch_values_landed.test.ts, clause 1): the build's Damage is a part of the bolt's hit
// and is taken with its damage and its circle when the bolt is called (BALANCE-build.md l.30), for its
// strike and for each jump. The fusion has one row: its jump share, jump range and return share are read
// where they are used.
