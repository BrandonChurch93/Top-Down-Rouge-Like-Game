// BUILD-53 point 7, row (e) (work/manager/BUILD-53.md l.43), THE WEAPONS' CELLS OF "THE GATE'S HOLE": "every
// control (root, push, pull, Freeze, slows) by every behaviour by each state (walking, tell, travelling
// strike, recovery, under ground, in the air, untargetable) at least once in a test that steps the real
// loop, on made cases, land 1's behaviours first". The enemies' builder's grid
// (tests/sim/enemies/control-grid.test.ts) lays each control by the contract's fields with stub weapons;
// here each control is laid BY A WEAPON'S OWN WORD in the loop's step 7 (the weapons' builder's row of
// Dec 4, 2026, 9:32 PM MT), and the clauses are that grid's, the plan's sentences read against the twin.
//
// THE BED is ./made_loop.ts: the real loop with every module of the registry but the director; a rider that
// stands; one body of the behaviour a quarter of the view's width before him, as in the enemies' grid; the
// land's first level. THE CELLS ARE FOUND, not typed: an untouched ride of each behaviour (the twin) is read
// step by step; each state it shows is a stretch; a LAY (a weapon and the control it lays) makes a cell of a
// stretch when its control lands on the body inside it with the ride the twin's until then.
// HOW A LAY IS TIMED, the test's hand and nothing more:
//   - a carried weapon (the Fireball, the Pyre, the Bulwark, the Unbroken Charge, the Maelstrom, the Horn, the
//     Longbow, the Glaive, The Wild Hunt): the knight takes it up on a tick the test finds by trying, and lays
//     it down the tick its control has landed, so that one control is read and not the weapon's next attack;
//   - a snare (the Iron Snares' root, the Maw's pull): one of the weapon's own drop, carried to the body and
//     armed at once (made_loop.ts, laySnare); the knight's own drops are held;
//   - the call weapons.freeze, as the Stillwater Phial's Freeze is asked (src/sim/weapons/index.ts, freeze);
//   - the Steel line's pulse (mutation.ts, steel, stage 3: on a hit that takes the rider's health): the mount
//     is given the line's last stage and the rider a hit of the lightest class by the rider's own `hurt`.
// A STRETCH IN WHICH THE BODY IS NO TARGET (under the soil, untargetable): a weapon lays nothing there
// (frame.ts, foes; the lead's ruling of Dec 4, 2026, 8:21 AM MT for the soil); the cell is that nothing lands
// while the weapon is carried through the stretch and the ride stays the twin's. The call weapons.freeze asks
// no target and lands there (./made_7c_freeze_under_ground.test.ts).
// THE LANDS: land 1's behaviours first, then of each later land the behaviours no land before it has (the
// Splitter, the Summoner and the Burrower of land 2), each ridden once. A STRETCH NO WEAPON WAS BROUGHT TO is
// no cell and is named, with why, in the grid's second line (a body that keeps its range stands outside a
// weapon that is laid round the knight; a body on the very point a push comes from is pushed no way).
// THE HARD SLOW of a giant is no behaviour of a roster: ./made_7e_hard_slow.test.ts.
// Every number here is the data's, the state's or one the test itself hands in and reads back.
import { describe, expect, it } from 'vitest';
import { catalogue, rosters, settingNumber, settings } from '../../../src/data/index';
import { hypot } from '../../../src/core/math';
import { hashState, levelId, sharedStatus } from '../../../src/sim/contract/index';
import type { AnyShape, DataId, Enemy, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/index';
import { PICKUP } from '../../../src/sim/field/index';
import { inCircle } from '../../../src/sim/weapons/frame';
import { mutationId } from '../../../src/sim/weapons/mutation';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { checkRows, fusionRow, rowSetting } from './helper';
import type { CheckRow } from './helper';
import { LOOP_MS, carry, holdDrops, laySnare, made, put, snaresOf, step, whole } from './made_loop';
import type { Made } from './made_loop';

/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** The length of a made ride, in seconds of the loop: the test's own span (the enemies' grid's), no number of the game. */
const RIDE_S = 16;
/** The level of a land a made ride stands on: its first. */
const FIRST = 1;
/** The body's place: this share of the view's width before the rider (the enemies' grid's quarter). */
const QUARTER = 4;
/**
 * The lands the grid rides, in the catalogue's order: land 1's behaviours first (BUILD-53 point 7 (e)), then of
 * each later land the behaviours no land before it has (a behaviour is ridden once, by the first body that has it).
 */
const LANDS: number[] = rosters.map((r) => r.number);
/** How often a carried weapon's tick is tried again for one place of a stretch: the test's own patience. */
const TRIES = 4;
const NONE = 0;
const TWICE = 2;
/** A step of the loop. */
const A_TICK = 1;

/** The behaviour whose warning and band are its flock's, not a body's (the Crow Sweep): a name of the data. */
const FLOCK = 'Swarmer (event)';

const CONTROLS = ['root', 'pull', 'push', 'Freeze', 'slow'] as const;
type Control = (typeof CONTROLS)[number];
const STATES = ['walking', 'tell', 'travelling strike', 'recovery', 'under ground', 'in the air', 'untargetable'] as const;
type StateName = (typeof STATES)[number];

interface Mark { id: number; phase: string; shape: AnyShape; land: boolean }

/** One step of a ride, as the body stood after it. */
interface Frame {
  tick: number;
  pos: Vec;
  act: string;
  gone: boolean;
  target: boolean;
  states: StateName[];
  marks: Mark[];
  /** The body's controls as the weapons left them on this tick. */
  root: number;
  frozen: number;
  chill: number;
  push: Vec | null;
  /** The share of a push the enemies answer of the body as it stands after its move of this tick. */
  share: number;
  /** The other bodies alive on the field (a Summoner's adds, a Splitter's children). */
  others: number;
}

interface Behaviour { land: number; code: string; role: string; name: string; body: DataId }

/** What a lay reads of the tick before, to tell what the step laid. */
interface Before { root: number; frozen: number; chill: number; waved: boolean; burned: boolean }

interface Lay {
  control: Control;
  /** The weapon's name in the grid's lines. */
  by: string;
  /** True when the control is laid on the very tick the test arms it (a snare, the call, the pulse). */
  exact: boolean;
  /** True when the test's hand comes after the step and not before it: a call made between two steps (weapons.freeze). */
  late?: true;
  /** The test's hand a step before `arm`, where a lay needs one (the Steel line is carried a tick before the made hit). */
  early?(m: Made): void;
  /** True for a push that comes on the weapon's own Freeze (the Maelstrom's fire ring after its ice ring): the cell's step is the Freeze's. */
  iced?: true;
  /** True when the lay asks a target (every weapon; the call weapons.freeze does not). */
  aims: boolean;
  /** The test's hand, before the step of a tick. */
  arm(m: Made, e: Enemy): void;
  /** True when the control landed on the body in the step just made. */
  landed(m: Made, e: Enemy, was: Before, events: SimEvent[], f: Frame): boolean;
  /** True when the weapon is laid down the tick its control has landed. */
  down: boolean;
  /** The length of the control in ticks (root, Freeze), its stacks (slow) or the distance asked in L (push, pull; null: not read). */
  size(m: Made, e: Enemy, from: Vec | null): number | null;
  /** Where a push comes from, a pull goes to; null when the grid does not read the way. */
  from(m: Made): Vec | null;
}

interface Ride {
  rider: Vec;
  facing: number;
  radius: number;
  role: string;
  hpClass: string;
  graceN: number;
  frames: Frame[];
  /** The step in which the lay's control landed on the body; -1 when it did not. */
  at: number;
  /** The first step in which a Freeze was laid on the body; -1 when none was. */
  iced: number;
  /** The control's size as the lay's data has it, and where it came from, read on the tick it landed. */
  size: number | null;
  from: Vec | null;
  threw: string | null;
  /** Its longest step of the ride while it walks, in L. */
  stride: number;
  hashed: boolean;
}

const far = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);
const same = (a: Vec, b: Vec): boolean => far(a, b) <= ROUND;
const bagOf = (e: Enemy) => e.status as unknown as { frozenUntil?: number; chill?: number[] };

const marksOf = (m: Made, e: Enemy): Mark[] =>
  m.sim.state.hazards
    .filter((h) => h.ownerId === e.id && h.owner === 'enemies' && h.phase !== 'spent')
    .map((h) => ({ id: h.id, phase: h.phase, shape: JSON.parse(JSON.stringify(h.shape)) as AnyShape, land: typeof h.own['rule'] === 'string' }));

/** The knight lays his weapon down: he carries nothing from here on. */
function layDown(m: Made): void {
  m.sim.state.build.weapons = [];
  m.modules.weapons.rebuild(m.sim.state, m.sim.ctx);
  m.slot = null;
}

/**
 * A ride of one body before a standing rider. `lay` is armed before step `at` (a carried weapon is taken up
 * there); `end`, when given, is the step after which the weapon is laid down whatever has landed.
 */
function ride(b: Behaviour, lay: Lay | null, at: number, end: number | null, steps: number | null): Ride {
  const m = made(levelId({ land: b.land, level: FIRST }), null);
  const { state, ctx } = m.sim;
  const rider = state.rider.pos;
  // The body's health is its own times the rider's full health (the spawn's own scale): a case asks what a control
  // does, not who lives, and no tick of a weapon's row fells such a body; it is made whole before every step besides.
  const e = put(m, b.body, { x: rider.x + (state.rider.facing * state.view.w) / QUARTER, y: rider.y }, state.rider.maxHp);
  const out: Ride = {
    rider: { x: rider.x, y: rider.y }, facing: state.rider.facing, radius: e.radius, role: e.role, hpClass: e.hpClass,
    graceN: ctx.ticks(settingNumber('arrival_grace_s')), frames: [], at: -1, iced: -1, size: null, from: null, threw: null, stride: NONE, hashed: true,
  };
  const most = steps ?? ctx.ticks(RIDE_S);
  let was: Vec = { x: e.pos.x, y: e.pos.y };
  let over = false;
  try {
    for (let i = 0; i < most; i++) {
      if (lay !== null && lay.early !== undefined && i === at - A_TICK) lay.early(m);
      if (lay !== null && lay.late === undefined && i === at && !e.gone) lay.arm(m, e);
      const bag = bagOf(e);
      const before: Before = {
        root: sharedStatus(e).rootUntil ?? NONE, frozen: bag.frozenUntil ?? NONE, chill: bag.chill?.length ?? NONE,
        waved: ((m.slot?.own['waveIds'] ?? []) as number[]).includes(e.id),
        burned: ((m.slot?.own['rings'] ?? []) as unknown as { fire: boolean; hit: number[] }[]).some((r) => r.fire && r.hit.includes(e.id)),
      };
      const events = step(m);
      const act = e.act?.state ?? 'move';
      const moved = e.pos.x !== was.x || e.pos.y !== was.y;
      const states: StateName[] = [];
      if (!e.gone) {
        if (act === 'move' && (e.pose ?? 'ground') === 'ground') states.push('walking');
        if (act === 'tell') states.push('tell');
        if (act === 'strike' && moved) states.push('travelling strike');
        if (act === 'recover') states.push('recovery');
        if (e.pose === 'under') states.push('under ground');
        if (e.pose === 'air') states.push('in the air');
        if (!e.targetable) states.push('untargetable');
      }
      const asked = sharedStatus(e).push;
      const f: Frame = {
        tick: state.clock.tick, pos: { x: e.pos.x, y: e.pos.y }, act, gone: e.gone, target: e.targetable, states, marks: marksOf(m, e),
        root: sharedStatus(e).rootUntil ?? NONE, frozen: bagOf(e).frozenUntil ?? NONE, chill: bagOf(e).chill?.length ?? NONE,
        push: asked !== undefined && asked.tick === state.clock.tick ? { x: asked.x, y: asked.y } : null,
        share: e.gone ? NONE : m.modules.enemies.pushShare!(state, ctx, e, rider),
        others: state.enemies.filter((o) => o !== e && !o.gone).length,
      };
      out.frames.push(f);
      if (act === 'move') out.stride = Math.max(out.stride, far(e.pos, was));
      was = { x: e.pos.x, y: e.pos.y };
      if (!whole(e)) throw new Error('a number of the body that is no finite one');
      if (lay !== null && lay.late && i === at && !e.gone) {
        lay.arm(m, e);
        f.frozen = bagOf(e).frozenUntil ?? NONE;
        if (f.frozen > before.frozen) out.iced = i;
      }
      if (out.iced < 0 && f.frozen > before.frozen) out.iced = i;
      if (lay !== null && out.at < 0 && i >= at && !over && !e.gone && lay.landed(m, e, before, events, f)) {
        out.at = i;
        out.from = lay.from(m);
        out.size = lay.size(m, e, out.from);
        hashState(state);
        if (lay.down) layDown(m);
      }
      // The weapon laid down at a stretch's end: nothing of it is asked from there on.
      if (end !== null && i === end) {
        if (m.slot !== null) layDown(m);
        over = true;
      }
    }
    hashState(state);
  } catch (err) {
    out.threw = err instanceof Error ? `${err.message} at step ${out.frames.length}` : String(err);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------
// THE LAYS: each a weapon's own word, at the first row of the plan's check that holds the control.

const weaponHit = (events: SimEvent[], e: Enemy, id: string): boolean => events.some((ev) => ev.type === 'enemyHit' && ev.id === e.id && ev.weapon === id);
const takeUp = (id: string, row: CheckRow) => (m: Made): void => void carry(m, { id, rank: row.rank, form: row.form });
const riderOf = (m: Made): Vec => ({ x: m.sim.state.rider.pos.x, y: m.sim.state.rider.pos.y });
const firstRow = (id: string): CheckRow => checkRows(id)[0]!;
const evolvedRow = (id: string): CheckRow => checkRows(id).find((r) => r.form === 'evolved')!;
const flag = (name: string, row: CheckRow): boolean => (rowSetting(name, row) as unknown) === true;

/** A push of a carried weapon that asks it of every body it hits, in the lines of the hit: a hit told is a push asked. */
function pushOf(id: string, row: CheckRow, asked: number, centred: boolean, hitOf: (m: Made, e: Enemy, was: Before, events: SimEvent[]) => boolean = (_m, e, _w, events) => weaponHit(events, e, id)): Lay {
  return {
    control: 'push', by: id, exact: false, aims: true, down: true, arm: takeUp(id, row),
    // A body that stands on the very point a push comes from is pushed no way (frame.ts, push): no landing.
    landed: (m, e, was, events, f) => hitOf(m, e, was, events) && (f.push !== null || f.share === NONE),
    size: () => asked,
    from: (m) => (centred ? riderOf(m) : null),
  };
}

const freezeOf = (id: string, row: CheckRow): Lay => ({
  control: 'Freeze', by: id, exact: false, aims: true, down: true, arm: takeUp(id, row),
  landed: (_m, _e, was, _ev, f) => f.frozen > was.frozen,
  size: (m) => m.sim.ctx.ticks(settingNumber('status_freeze_s')),
  from: () => null,
});

const chillOf = (id: string, row: CheckRow, stacks: number): Lay => ({
  control: 'slow', by: id, exact: false, aims: true, down: true, arm: takeUp(id, row),
  landed: (_m, _e, was, _ev, f) => f.chill > was.chill,
  size: () => stacks,
  from: () => null,
});

/** A snare of the carried weapon's own drop, laid `off` L beside the body, across the rider's facing. */
const snareOf = (control: Control, by: string, row: CheckRow, off: number, landed: Lay['landed'], size: Lay['size']): Lay => ({
  control, by, exact: true, aims: true, down: false,
  arm: (m, e) => {
    carry(m, { id: 'iron_snares', rank: row.rank, form: row.form });
    holdDrops(m);
    laySnare(m, { x: e.pos.x, y: e.pos.y + off });
  },
  landed, size,
  from: (m) => { const s = snaresOf(m).at(-1); return s === undefined ? null : { x: s.x, y: s.y }; },
});

const STEEL = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined).map((id) => factsOf(id)!.element).find((el) => el.toLowerCase() === 'steel')!;

const fireball = firstRow('fireball');
const pyre = firstRow('pyre_nova');
const bulwark = firstRow('iron_bulwark');
const horn = firstRow('frost_horn');
const bow = firstRow('longbow');
const glaive = checkRows('rime_glaive').find((r) => flag('w_glaive_chill', r))!;
const snares = firstRow('iron_snares');
const maw = evolvedRow('iron_snares');

const LAYS: Lay[] = [
  snareOf('root', 'the Iron Snares', snares, NONE, (_m, _e, was, _ev, f) => f.root > was.root, (m) => m.sim.ctx.ticks(rowSetting('w_snares_root_s', snares))),
  // The Maw's jaw a trigger radius beside the body: the body's hurt circle touches it and springs it, and the pull is sideways.
  snareOf('pull', 'the Maw', maw, settingNumber('w_snares_trigger_radius_L'), (m, _e, _was, _ev, f) => snaresOf(m).some((s) => s.sprungAt === f.tick),
    (m, e, from) => Math.min(settingNumber('w_snares_pull_L_evolved') / m.sim.ctx.ticks(planWord('w_snares_pull_s_evolved')), from === null ? NONE : far(e.pos, from))),
  pushOf('fireball', fireball, rowSetting('w_fireball_push_L', fireball), false),
  pushOf('pyre_nova', pyre, rowSetting('w_pyre_push_L', pyre), true),
  pushOf('iron_bulwark', bulwark, rowSetting('w_bulwark_push_L', bulwark), true),
  // The Unbroken Charge: the push is its wave's, not its thrust's (unbroken_charge.ts, waveIds).
  pushOf('unbroken_charge', fusionRow('unbroken_charge'), settingNumber('f_unbroken_wave_push_L'), true, (m, e, was) => !was.waved && ((m.slot?.own['waveIds'] ?? []) as number[]).includes(e.id)),
  {
    // The Steel line's pulse (mutation.ts, steel, stage 3: "on a hit that takes the rider's health"). The knight
    // takes up the Maw a tick before, its drops held: the mount's Steel line stands at its last stage by the
    // weapons' own rebuild, and the lines' turn has counted the rider's hits once. Then the rider takes a made
    // hit of the lightest class by the rider's own `hurt`.
    control: 'push', by: 'the Steel pulse', exact: true, aims: true, down: false,
    early: (m) => {
      carry(m, { id: 'iron_snares', rank: maw.rank, form: maw.form });
      holdDrops(m);
      if (m.sim.state.build.mutation[STEEL] !== (settings.mutation_stage_share.value as number[]).length) throw new Error('the Steel line is not at its last stage');
    },
    arm: (m) => {
      const { state, ctx } = m.sim;
      // The made hit is one that takes his health: the safety a hit of the body's own left him is ended by the
      // test's hand (rider/index.ts, hurt: a hit inside it is turned away, and no pulse comes of it).
      state.rider.safetyUntil = Math.min(state.rider.safetyUntil, state.clock.tick);
      m.modules.rider.hurt(state, ctx, { class: 'Graze', raw: state.rider.maxHp / QUARTER, attack: 'made', from: -1, contact: false });
    },
    landed: (m, e, _was, _ev, f) => {
      const pulse = m.sim.state.shapes.find((s) => s.weapon === mutationId('steel') && s.from === f.tick && s.shape.kind === 'circle');
      // In the pulse's circle: a push waits on it, or it is a target of a share of 0 (nothing is laid: the cell reads that).
      return pulse !== undefined && pulse.shape.kind === 'circle' && inCircle(e, pulse.shape.x, pulse.shape.y, pulse.shape.r) && (f.push !== null || (f.share === NONE && f.target));
    },
    size: () => null,
    from: riderOf,
  },
  {
    // The Maelstrom's push is its fire ring's, which comes on the Freeze its own ice ring laid (frostfire_maelstrom.ts).
    ...pushOf('frostfire_maelstrom', fusionRow('frostfire_maelstrom'), settingNumber('f_frostfire_push_L'), true,
      (m, e, was) => !was.burned && ((m.slot?.own['rings'] ?? []) as unknown as { fire: boolean; hit: number[] }[]).some((r) => r.fire && r.hit.includes(e.id))),
    iced: true,
  },
  freezeOf('frost_horn', evolvedRow('frost_horn')),
  freezeOf('longbow', evolvedRow('longbow')),
  freezeOf('frostfire_maelstrom', fusionRow('frostfire_maelstrom')),
  {
    control: 'Freeze', by: 'the call weapons.freeze', exact: true, late: true, aims: false, down: false,
    arm: (m, e) => m.modules.weapons.freeze!(m.sim.state, m.sim.ctx, e.id, settingNumber('phial_freeze_s'), settingNumber('phial_hard_body_slow'), settingNumber('phial_hard_body_slow_s'), PICKUP.phial),
    landed: (_m, _e, was, _ev, f) => f.frozen > was.frozen,
    size: (m) => m.sim.ctx.ticks(settingNumber('phial_freeze_s')),
    from: () => null,
  },
  chillOf('frost_horn', horn, rowSetting('w_horn_chill_stacks', horn)),
  chillOf('rime_glaive', glaive, A_TICK),
  chillOf('longbow', bow, rowSetting('w_longbow_chill_stacks', bow)),
  chillOf('the_wild_hunt', fusionRow('the_wild_hunt'), settingNumber('f_wildhunt_chill_stacks')),
];

// ---------------------------------------------------------------------------------------------------
// THE STRETCHES of each behaviour's twin, and the cells the lays make of them.

/** The first body of each behaviour of a land's roster that is no elite by its class, in the roster's order. */
function behaviours(land: number): Behaviour[] {
  const { data } = made(levelId({ land, level: FIRST }), null).sim;
  const roster = data.tables.rosters.find((r) => r.number === land)!;
  const out: Behaviour[] = [];
  for (const b of roster.bodies) {
    if (b.fields['Stats']?.classes?.['health']?.class === 'Elite') continue;
    const body = bodyId(data, roster.code, b.name);
    const role = bodyDef(data, body, 'regular').role;
    if (!out.some((o) => o.role === role)) out.push({ land, code: roster.code, role, name: b.name, body });
  }
  return out;
}

interface Stretch { b: Behaviour; twin: Ride; state: StateName; first: number; last: number }

const STRETCHES: Stretch[] = [];
/** The behaviours whose twin shows no state of the list after its grace (none is expected). */
const BARE: string[] = [];
for (const land of LANDS) {
  for (const b of behaviours(land)) {
    if (STRETCHES.some((s) => s.b.role === b.role) || BARE.includes(b.role)) continue;
    const twin = ride(b, null, -1, null, null);
    for (const state of STATES) {
      // As the enemies' grid: a stretch is looked for from the arrival grace's end; not to be hit and above the
      // soil is the cell of 'untargetable' where a ride shows it, under the soil a cell of its own.
      const bare = (f: Frame): boolean => f.states.includes('untargetable') && !f.states.includes('under ground');
      const shows = state === 'untargetable' && twin.frames.some((f, i) => i >= twin.graceN && bare(f)) ? bare : (f: Frame): boolean => f.states.includes(state);
      const first = twin.frames.findIndex((f, i) => i >= twin.graceN && shows(f));
      if (first < 0) continue;
      let last = first;
      while (last + 1 < twin.frames.length && shows(twin.frames[last + 1]!)) last += 1;
      STRETCHES.push({ b, twin, state, first, last });
    }
    if (!STRETCHES.some((s) => s.b.role === b.role)) BARE.push(b.role);
  }
}

interface Cell { s: Stretch; lay: Lay; got: Ride; /** True for a stretch in which the body is no target and the lay asks one: nothing is to land. */ none: boolean }

/** The ride is the twin's up to and with a step. */
const asTwin = (t: Ride, g: Ride, upTo: number): boolean => {
  for (let i = 0; i <= upTo && i < t.frames.length; i++) {
    const a = g.frames[i];
    if (a === undefined || !same(a.pos, t.frames[i]!.pos) || a.act !== t.frames[i]!.act) return false;
  }
  return true;
};

/** Why a try of `find` made no cell, in the grid's line of the stretches not reached. */
const WHY = { never: 'no control of it lands on the body', outside: 'its control lands outside the stretch', other: 'the ride is not the twin\'s when its control lands' } as const;

/**
 * The ride in which the lay's control lands inside the stretch, the ride the twin's until then; when the test
 * finds none, why its tries failed.
 */
function find(s: Stretch, lay: Lay): Ride | string {
  const mid = Math.floor((s.first + s.last) / 2);
  const landedAt = (r: Ride): number => (lay.iced ? (r.at < 0 ? -1 : r.iced) : r.at);
  const good = (r: Ride): boolean => r.threw !== null || (landedAt(r) >= s.first && landedAt(r) <= s.last && asTwin(s.twin, r, landedAt(r)));
  const tried: number[] = [];
  const why = new Set<string>();
  const note = (r: Ride): void => void why.add(landedAt(r) < 0 ? WHY.never : landedAt(r) < s.first || landedAt(r) > s.last ? WHY.outside : WHY.other);
  for (const place of [mid, s.first, s.last]) {
    let lead = NONE;
    for (let n = 0; n < TRIES; n++) {
      const at = Math.max(NONE, place - lead);
      if (tried.includes(at)) break;
      tried.push(at);
      // A short ride first: to the stretch's end and as long again, to learn how long the weapon takes to land.
      const short = ride(s.b, lay, at, null, s.last + (s.last - s.first) + s.twin.graceN + A_TICK);
      if (good(short)) {
        const whole = ride(s.b, lay, at, null, null);
        if (good(whole)) return whole;
        note(whole);
      } else note(short);
      if (lay.exact || landedAt(short) < 0) break;
      lead = landedAt(short) - at;
    }
  }
  return [...why].join(', ');
}

const CELLS: Cell[] = [];
/** The stretches a lay makes no cell of: its control was not brought to land there on this bed. */
const UNREACHED: string[] = [];
for (const s of STRETCHES) {
  const hidden = s.twin.frames.slice(s.first, s.last + A_TICK).every((f) => !f.target);
  for (const lay of LAYS) {
    if (hidden && lay.aims) {
      CELLS.push({ s, lay, got: ride(s.b, lay, lay.exact ? Math.floor((s.first + s.last) / 2) : s.first, s.last, null), none: true });
      continue;
    }
    const got = find(s, lay);
    if (typeof got === 'string') UNREACHED.push(`${lay.control} by ${lay.by}${lay.iced ? ' on its own Freeze' : ''}: ${s.b.role}, '${s.state}' (${got})`);
    else CELLS.push({ s, lay, got, none: false });
  }
}

// ---------------------------------------------------------------------------------------------------
// THE CLAUSES, each the plan's sentence (game-plan/BALANCE-build.md l.96, l.100 to l.112), read against the twin.

const firstAct = (r: Ride, from: number, act: string): number => r.frames.findIndex((f, i) => i >= from && f.act === act);
const firstNot = (r: Ride, from: number, act: string): number => r.frames.findIndex((f, i) => i >= from && f.act !== act);
const warns = (f: Frame): number => f.marks.filter((m) => m.phase === 'tell' && !m.land).length;

function faults(cell: Cell): string[] {
  const { s, lay, got } = cell;
  const twin = s.twin;
  const t = twin.frames;
  const g = got.frames;
  const out: string[] = [];
  if (got.threw !== null) return [`threw: ${got.threw}`];
  if (cell.none) {
    if (got.at >= 0) return [`no target, and the control lands on it at step ${got.at} ('${t[got.at]!.states.join(', ')}')`];
    if (!asTwin(twin, got, t.length - A_TICK)) return ['no target, nothing landed, and the ride is not the twin\'s'];
    return [];
  }
  if (lay.iced) {
    // A push on a body its own weapon froze: the Freeze's step is the cell's; the push is read on the frozen body.
    const at = got.at;
    const p = g[at]!.push;
    const share = g[at]!.share;
    const cap = settingNumber('control_push_cap_L');
    if (share === NONE) {
      if (p !== null) out.push(`a share of 0, and a push of ${hypot(p.x, p.y).toFixed(4)} L waits`);
      if (g[at]!.frozen > g[at + A_TICK]!.tick && !same(g[at + A_TICK]!.pos, g[at]!.pos)) out.push('a share of 0, frozen, and it moves the step after');
    } else if (p === null) out.push(`a share of ${share}, and no push waits`);
    else {
      const len = hypot(p.x, p.y);
      if (Math.abs(len - Math.min(cap, got.size! * share)) > ROUND) out.push(`the push is ${len.toFixed(4)} L; the row's ${got.size} L by the share ${share} is ${Math.min(cap, got.size! * share).toFixed(4)} L`);
      const away = { x: g[at]!.pos.x - got.from!.x, y: g[at]!.pos.y - got.from!.y };
      if (Math.abs((away.x * p.x + away.y * p.y) / (hypot(away.x, away.y) * len) - A_TICK) > ROUND) out.push('the push does not go away from its source');
      // Frozen, the body makes no step of its own: the step after it is the push off its place.
      const moved = { x: g[at + A_TICK]!.pos.x - g[at]!.pos.x, y: g[at + A_TICK]!.pos.y - g[at]!.pos.y };
      if (g[at]!.frozen > g[at + A_TICK]!.tick && !same(moved, p)) out.push(`frozen, it is moved (${moved.x.toFixed(4)}, ${moved.y.toFixed(4)}) L, the push is (${p.x.toFixed(4)}, ${p.y.toFixed(4)}) L`);
    }
    if (!g.some((x, i) => i > at + A_TICK && (!same(x.pos, g[at + A_TICK]!.pos) || x.act !== g[at + A_TICK]!.act || x.gone))) out.push('the body never acts again after the control');
    return out;
  }
  const at = got.at;
  const actAt = t[at]!.act;
  const size = got.size;
  const n = lay.control === 'root' || lay.control === 'Freeze' ? size! : A_TICK;
  // Every cell: the body acts again after the control, where the twin acts at all after as long a wait.
  const end = Math.min(at + n + A_TICK, g.length - A_TICK);
  const alive = (f: readonly Frame[]): boolean => f.some((x, i) => i > end && (!same(x.pos, f[end]!.pos) || x.act !== f[end]!.act || x.gone));
  if (alive(t) && !alive(g) && end < g.length - A_TICK) out.push('the body never acts again after the control');

  if (lay.control === 'root') {
    // Its length: "A root lasts its full authored time on regulars" (l.108).
    if (g[at]!.root - g[at]!.tick !== n) out.push(`the root is ${g[at]!.root - g[at]!.tick} ticks, the row's ${n}`);
    // "A root stops travel": the body's place stands while it lasts. AS BUILT (my finding 2, Dec 4, 2026): the
    // root is written as slowMult 0 by the statuses' turn of the next tick, so a walk makes one stride more.
    const from = actAt === 'strike' ? at : at + A_TICK;
    for (let i = from + A_TICK; i <= at + n && i < g.length; i++) {
      if (g[i]!.gone) break;
      if (!same(g[i]!.pos, g[from]!.pos)) {
        out.push(`rooted, it travels (step ${i - at} of ${n}: ${far(g[i]!.pos, g[from]!.pos).toFixed(4)} L)`);
        break;
      }
    }
  }
  if (lay.control === 'root' || lay.control === 'pull') {
    if (actAt === 'tell') {
      // "and nothing else: a tell runs on": it ends on the twin's step.
      const want = firstNot(twin, at, 'tell');
      const has = firstNot(got, at, 'tell');
      if (want !== has) out.push(`the tell does not run on: it ends at step ${has}, the twin's at ${want}`);
      else if (g[at]!.root > NONE && want >= 0 && want <= at + (g[at]!.root - g[at]!.tick) && t[want]!.states.includes('travelling strike')) {
        // The enemies' grid's PICK (BALANCE-build.md l.108): a root that still holds when the travel would
        // begin ends the strike into its recovery at its first step.
        const rec = firstAct(got, want, 'recover');
        if (rec < 0 || rec > want + A_TICK) out.push(`rooted at its tell's end, the travelling strike does not end into its recovery at once (recovery at step ${rec}, the tell's end ${want})`);
      } else if (want >= 0 && g[want]!.act !== t[want]!.act) out.push(`after its tell the act is '${g[want]!.act}', the twin's '${t[want]!.act}'`);
    }
    if (s.state === 'travelling strike' && g[at]!.root > NONE) {
      // "the body stops where it is ... and the strike ends into its recovery."
      if (g[at + A_TICK]!.act !== 'recover') out.push(`the strike does not end into its recovery: the act is '${g[at + A_TICK]!.act}' the step after`);
    }
    if (s.state === 'recovery') {
      const want = firstNot(twin, at, 'recover');
      const has = firstNot(got, at, 'recover');
      if (want !== has) out.push(`the recovery does not run on: it ends at step ${has}, the twin's at ${want}`);
    }
  }

  if (lay.control === 'push' || lay.control === 'pull') {
    const p = g[at]!.push;
    const share = g[at]!.share;
    const cap = settingNumber('control_push_cap_L');
    if (share === NONE) {
      // "A pose written as planted has zero movement" (l.112): nothing is laid and the body goes the twin's way.
      if (p !== null) out.push(`a share of 0, and a push of ${hypot(p.x, p.y).toFixed(4)} L waits`);
      if (lay.control === 'push' && !same(g[at + A_TICK]!.pos, t[at + A_TICK]!.pos)) out.push(`a share of 0, and it is ${far(g[at + A_TICK]!.pos, t[at + A_TICK]!.pos).toFixed(4)} L off the twin the step after`);
    } else if (p === null) out.push(`a share of ${share}, and no push waits`);
    else {
      const len = hypot(p.x, p.y);
      if (len > cap + ROUND) out.push(`the push is ${len.toFixed(4)} L, over the cap ${cap}`);
      // The class's share of the asked distance (l.100 to l.106), the enemies' answer for the pose.
      if (size !== null && Math.abs(len - Math.min(cap, size * share)) > ROUND) out.push(`the push is ${len.toFixed(4)} L; the row's ${size} L by the share ${share} is ${Math.min(cap, size * share).toFixed(4)} L`);
      if (got.from !== null) {
        // Away from where it comes, or inward to the jaw ("Use the listed inward direction for a pulling snare").
        const away = { x: g[at]!.pos.x - got.from.x, y: g[at]!.pos.y - got.from.y };
        const dot = (away.x * p.x + away.y * p.y) / (hypot(away.x, away.y) * len);
        if (Math.abs(dot - (lay.control === 'push' ? A_TICK : -A_TICK)) > ROUND) out.push(`the ${lay.control} does not go ${lay.control === 'push' ? 'away from its source' : 'to the jaw'} (cosine ${dot.toFixed(6)})`);
      }
      // The body's next move takes it: it is the push off the twin.
      const moved = { x: g[at + A_TICK]!.pos.x - t[at + A_TICK]!.pos.x, y: g[at + A_TICK]!.pos.y - t[at + A_TICK]!.pos.y };
      // What the body's own step of that tick may add: twice its longest step of the twin's ride (the enemies' grid's bound).
      if (far(moved, p) > twin.stride * TWICE + ROUND) out.push(`it is moved (${moved.x.toFixed(4)}, ${moved.y.toFixed(4)}) L off the twin, the push is (${p.x.toFixed(4)}, ${p.y.toFixed(4)}) L`);
      if (g[at + A_TICK]!.push !== null && lay.control === 'push') out.push('the push still waits the step after');
    }
    // A push moves no clock.
    if (lay.control === 'push' && actAt === 'tell') {
      const want = firstAct(twin, at, 'strike');
      const has = firstAct(got, at, 'strike');
      if (want !== has) out.push(`the push moves the tell's clock: the strike begins at step ${has}, the twin's at ${want}`);
    }
    if (lay.control === 'push' && actAt === 'recover') {
      const want = firstNot(twin, at, 'recover');
      const has = firstNot(got, at, 'recover');
      if (want !== has) out.push(`the push moves the recovery's clock: it ends at step ${has}, the twin's at ${want}`);
    }
  }

  if (lay.control === 'Freeze') {
    // Its length: "Full duration" on a regular (l.100).
    const length = g[at]!.frozen - g[at]!.tick;
    if (length !== n) out.push(`the Freeze is ${length} ticks, the data's ${n}`);
    // "its body and all its clocks stop". AS BUILT (my finding 3): the move of the tick it is laid on is made,
    // so a Freeze of n ticks holds n - 1 moves.
    const held = n - A_TICK;
    for (let i = at + A_TICK; i <= at + held && i < g.length; i++) {
      if (!same(g[i]!.pos, g[at]!.pos)) {
        out.push(`frozen, it moves (step ${i - at} of ${held})`);
        break;
      }
    }
    // "Its danger marks stay as they are and stop filling": a warning at the Freeze is a warning yet at the thaw
    // (the enemies' grid's PICK: a land rule's effect is the land's and fills on).
    const kept = g[Math.min(at + held, g.length - A_TICK)]!.marks;
    for (const m of g[at]!.marks.filter((k) => k.phase === 'tell' && !k.land)) {
      const now = kept.find((k) => k.id === m.id);
      if (!now) out.push(`a mark of the frozen body is gone in the Freeze (hazard ${m.id})`);
      else if (now.phase !== 'tell') out.push(`a mark of the frozen body went on filling (hazard ${m.id} is '${now.phase}')`);
    }
    // "At the thaw the body, clocks and marks resume from the same point" (the enemies' grid's PICK for the flock).
    const flocks = twin.role === FLOCK && actAt !== 'recover';
    for (let k = A_TICK; !flocks && at + held + k < g.length; k++) {
      const a = g[at + held + k]!;
      const b = t[at + k]!;
      // PICK (game-plan/BALANCE-build.md l.94, "At the thaw the body, clocks and marks resume from the same
      // point", names the frozen body's clocks; no line says the other bodies of the field wait with it): a
      // card begins when its body's cooldown is over AND the land has a place for it (src/sim/enemies/index.ts,
      // hostOf, place), and a place may be held by a body the Freeze did not hold. MEASURED Dec 4, 2026 on the
      // Summoner of land 2, frozen while it walks by the call (work/reports/weapons_helper.md, HELPER ROWS 7):
      // its cooldown stands later by the moves the Freeze held, its place and distance are the twin's, and its
      // next cast begins on the step its add's own strike ends, where the twin's adds have no card under way.
      // So where other bodies stand on the field
      // and the twin begins a card the frozen body does not, the reading ends: it began none sooner (every
      // step before is the twin's). To undo: drop this `if`.
      if (a.others > NONE && b.act === 'tell' && t[at + k - A_TICK]!.act !== 'tell' && a.act === t[at + k - A_TICK]!.act) break;
      if (a.act !== b.act || a.gone !== b.gone) {
        out.push(`after the thaw its clocks are not where they stopped: ${k} steps on its act is '${a.act}', the twin's '${b.act}'`);
        break;
      }
      if (!same(a.pos, b.pos)) {
        out.push(`after the thaw it does not resume from the same point: ${k} steps on it is ${far(a.pos, b.pos).toFixed(4)} L off the twin`);
        break;
      }
      if (warns(a) !== warns(b)) {
        out.push(`after the thaw its warnings are not the twin's: ${k} steps on it has ${warns(a)}, the twin ${warns(b)}`);
        break;
      }
    }
  }

  if (lay.control === 'slow') {
    // Its stacks: the row's for each hit of the tick (The Wild Hunt's volley may land more than one arrow on a tick).
    const stacks = g[at]!.chill;
    if (stacks < size! || stacks % size! !== NONE || (lay.by !== 'the_wild_hunt' && stacks !== size)) out.push(`the Chill is ${stacks} stacks, the row's ${size} a hit`);
    const loss = settingNumber('status_chill_slow_per_stack') * stacks;
    if (actAt === 'move') {
      // The speed lost on the way it walks: AS BUILT the slow is written by the statuses' turn of the next
      // tick, so the second step after the hit is the twin's less the loss.
      const i = at + A_TICK + A_TICK;
      if (t[i]!.act === 'move' && g[i]!.act === 'move') {
        const want = far(t[i]!.pos, t[i - A_TICK]!.pos) * (A_TICK - loss);
        const has = far(g[i]!.pos, g[i - A_TICK]!.pos);
        if (Math.abs(has - want) > ROUND) out.push(`slowed, its step is ${has.toFixed(5)} L; the twin's less the loss is ${want.toFixed(5)} L`);
      }
    }
    if (actAt === 'tell') {
      // "No slow shortens an attack warning or changes its aim or floor geometry."
      const want = firstAct(twin, at, 'strike');
      const has = firstAct(got, at, 'strike');
      if (want !== has) out.push(`the slow moves the warning: the strike begins at step ${has}, the twin's at ${want}`);
      else if (want >= 0 && JSON.stringify(g[want]!.marks.map((m) => m.shape)) !== JSON.stringify(t[want]!.marks.map((m) => m.shape))) out.push('the slow changes the aim or the floor geometry of the strike');
    }
    if (actAt === 'strike') {
      // "An attack that travels uses its stated distance and time, not the gait speed" (ENEMIES-behaviours.md l.24).
      const last = firstNot(twin, at, 'strike');
      for (let i = at + A_TICK; i < (last < 0 ? t.length : last); i++) {
        if (!same(g[i]!.pos, t[i]!.pos)) {
          out.push(`slowed, its travelling strike is not the stated one: ${far(g[i]!.pos, t[i]!.pos).toFixed(4)} L off the twin ${i - at} steps on`);
          break;
        }
      }
      if (firstNot(got, at, 'strike') !== last) out.push(`slowed, its strike ends at step ${firstNot(got, at, 'strike')}, the twin's at ${last}`);
    }
    if (actAt === 'recover') {
      const want = firstNot(twin, at, 'recover');
      const has = firstNot(got, at, 'recover');
      if (want !== has) out.push(`the slow moves the recovery's clock: it ends at step ${has}, the twin's at ${want}`);
    }
  }
  return out;
}

describe('BUILD-53 point 7 (e): the grid of the controls, each laid by a weapon\'s own word on the real loop, land 1\'s behaviours first', () => {
  it('holds a cell for every control in every state a behaviour shows before a standing rider, and names the stretches no weapon was brought to', () => {
    const roles = [...new Set(STRETCHES.map((s) => s.b.role))];
    console.log(`WEAPONS' GRID: ${CELLS.length} cells: ${LAYS.length} lays by ${STRETCHES.length} states of ${roles.length} behaviours, less ${UNREACHED.length} not reached. ${roles.map((r) => `${r}: ${STRETCHES.filter((s) => s.b.role === r).map((s) => `${s.state} ${s.first}-${s.last}`).join(', ')}`).join('; ')}`);
    console.log(`WEAPONS' GRID, NOT REACHED (${UNREACHED.length}): ${UNREACHED.join('; ')}`);
    expect(CELLS.length + UNREACHED.length).toBe(LAYS.length * STRETCHES.length);
    // Each control is laid by a weapon in each state the land's twins show.
    for (const control of CONTROLS) for (const state of new Set(STRETCHES.map((s) => s.state))) expect(CELLS.some((c) => c.lay.control === control && c.s.state === state), `${control} in '${state}'`).toBe(true);
  }, LOOP_MS);

  it.each(CELLS.map((c) => [`${c.s.b.code} ${c.s.b.role} (${c.s.b.name}): ${c.lay.control} by ${c.lay.by}${c.lay.iced ? ' on its own Freeze' : ''} in the state '${c.s.state}'${c.none ? ', where it is no target' : ` (step ${c.lay.iced ? c.got.iced : c.got.at})`}`, c] as const))('%s', (_name, c) => {
    const got = faults(c);
    if (got.length > 0) console.log(`RED ${_name}: ${got.join(' | ')}`);
    expect(got).toEqual([]);
  }, LOOP_MS);
});
