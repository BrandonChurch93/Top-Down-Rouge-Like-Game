// What the tests of the boss module share: a fixture in which the boss is real and every other module is a
// stub that also writes down how it was called, and the steps that drive a fight.
//
// No number of the game is typed here. The numbers a test expects are read from the data (the settings, the
// card Giant Hook of enemy-cards.json) or from the plan's own lines (plan-kit.ts), never from the module.
import { SOUND_KEY_JOIN, catalogue, enemyCards, kitCardDurationS, kitCardNumber, proseNumber, rosters, soundCues, soundTriggers } from '../../../src/data/index';
import { addEnemy, isHoled, makeFixture, stubModules, touchesHoled, wholeOf } from '../../../src/sim/contract/index';
import type { DataId, Enemy, EnemyForm, EnemyHit, Fixture, GroundThing, Hazard, HazardShape, LevelId, Modules, RemoveHow, SimEvent, SpawnRequest, Vec } from '../../../src/sim/contract/index';
import { boss, bossOwn } from '../../../src/sim/boss/index';
import { field } from '../../../src/sim/field/index';
import { rider } from '../../../src/sim/rider/index';
import type { BossOwn, BossPhase } from '../../../src/sim/boss/index';
import { readKitFromPlan } from './plan-kit';

/** What the stubs were asked, in the order asked. */
export interface Calls {
  removed: { id: number; how: RemoveHow }[];
  killed: { id: number; weapon: DataId | null }[];
  spawned: SpawnRequest[];
  withdrawals: number;
  /** The tick of each call of the director's withdrawal. */
  withdrawnAt: number[];
  resumes: number;
  xp: { amount: number; source: string }[];
  placed: GroundThing[];
  gold: { amount: number; line: string }[];
  handsOpened: number;
  chestsDropped: number;
  /** Every chest dropped through chests.drop: where, and by what. */
  chests: { pos: Vec; source: string }[];
  fieldDrops: number;
}

export interface BossFixture extends Fixture {
  calls: Calls;
  /** What the stub of the cards says the rider needs for his next level. */
  xpNeed: number;
}

/**
 * The stub's answer to cards.xpForNextLevel. A stand-in of the fixture, as a fixture's seed is: no number of
 * the game. The payout tests expect a setting times this.
 */
const STUB_XP_NEED = 12;

/** The weapon a test hits with: any id; the boss passes it on and reads nothing of it. */
export const TEST_WEAPON: DataId = 'test-weapon';

/**
 * `field: true` (THE READ, F5; row O2097): the real field's five readers that the stub has not, laid over the
 * stub as `rider: true` lays the real rider: solidsWindow, solidsNear, gatesNear, freePlace, freePlaceAlong
 * (src/sim/field/index.ts). The boss reads solidsNear, freePlace and freePlaceAlong guarded, so without it a
 * test rides the side of a field that has no solid to answer for. With them goes what the real field's init
 * writes for those readers (src/sim/field/index.ts, init): the bounds of a walled map (the walls are laid from
 * state.field.bounds) and the window of the solids for the view as it stands; `fieldStep` writes the window
 * again each tick, as the field's step 15 does. The view is the test's to set: the stub rider moves none.
 * Every other door of the field stays the stub's: no gem, coin or chest is laid, no barrier is the real field's.
 */
export function bossFixture(with_: { rider?: boolean; level?: LevelId; field?: boolean } = {}): BossFixture {
  const calls: Calls = { removed: [], killed: [], spawned: [], withdrawals: 0, withdrawnAt: [], resumes: 0, xp: [], placed: [], gold: [], handsOpened: 0, chestsDropped: 0, chests: [], fieldDrops: 0 };
  const stubs = stubModules();
  const modules: Partial<Modules> = {
    boss,
    enemies: {
      ...stubs.enemies,
      remove(state, ctx, id, how) {
        calls.removed.push({ id, how });
        stubs.enemies.remove(state, ctx, id, how);
      },
      kill(state, ctx, id, weapon) {
        calls.killed.push({ id, weapon });
        stubs.enemies.kill(state, ctx, id, weapon);
      },
      spawn(state, ctx, request) {
        calls.spawned.push(request);
        return stubs.enemies.spawn(state, ctx, request);
      },
    },
    director: {
      ...stubs.director,
      withdrawElites(state) {
        calls.withdrawals += 1;
        calls.withdrawnAt.push(state.clock.tick);
      },
      resume() {
        calls.resumes += 1;
      },
    },
    cards: {
      ...stubs.cards,
      xpForNextLevel: () => STUB_XP_NEED,
      gainXp(_state, _ctx, amount, source) {
        calls.xp.push({ amount, source });
      },
      openHand(state, ctx) {
        calls.handsOpened += 1;
        stubs.cards.openHand(state, ctx);
      },
    },
    field: {
      ...stubs.field,
      place(_state, _ctx, thing) {
        calls.placed.push(thing);
      },
      addGold(_state, _ctx, amount, line) {
        calls.gold.push({ amount, line });
      },
      drop() {
        calls.fieldDrops += 1;
      },
      // Who passes a barrier is the stub's own note (stubs.ts, raise and cleanUp, by the contract's one measure,
      // liesInSolid; THE READ, F2): no copy of it stands here.
    },
    chests: {
      ...stubs.chests,
      drop(state, ctx, pos, source) {
        calls.chestsDropped += 1;
        calls.chests.push({ pos: { ...pos }, source });
        return stubs.chests.drop(state, ctx, pos, source);
      },
    },
  };
  if (with_.field) {
    const real = field;
    modules.field = {
      ...modules.field!, solidsWindow: real.solidsWindow, solidsNear: real.solidsNear, gatesNear: real.gatesNear,
      freePlace: real.freePlace, freePlaceAlong: real.freePlaceAlong,
    };
  }
  // The ring's wall is the rider module's (its step 5): a test of the wall takes the real one.
  if (with_.rider) modules.rider = rider;
  // Without it the rider is the stub, who is moved by nothing; the way out from under the boss's body is the
  // real rider's all the same (addendum 008 rule 3: one function, read by the check, copied nowhere), so that
  // a check with the knight over the body is the game's check in every fixture.
  else modules.rider = { ...stubs.rider, shoveWay: rider.shoveWay } as Modules['rider'];
  const made: BossFixture = { ...makeFixture(with_.level === undefined ? { modules } : { modules, start: { level: with_.level } }), calls, xpNeed: STUB_XP_NEED };
  if (with_.field) {
    // As the real field's init: the legal ground of a walled map (absent on an Open Field), then the window.
    const bounds = field.bounds(made.state, made.ctx);
    if (bounds !== null) made.state.field.bounds = bounds;
    field.solidsWindow(made.state, made.ctx);
  }
  return made;
}

/**
 * Steps 5 and 6 of a tick for a fixture made with the real rider: the rider's step with no steering (he was
 * put where he rode by rideTo; the step holds him at the ring's wall), then the boss's.
 */
export function tickWithWall(f: BossFixture): void {
  rider.move(f.state, f.ctx);
  tick(f);
}

/**
 * A tick for a fixture made with the real rider in which the boss's marks can land on him: steps 5 and 6
 * (tickWithWall), then step 10, the rider's own takeHits. The test keeps him alive: after the step his health
 * is his own full health again (no number of the game), so a long ride counts every hit that lands
 * (`riderHit` of the events).
 */
export function tickWithHits(f: BossFixture): void {
  tickWithWall(f);
  rider.takeHits(f.state, f.ctx);
  f.state.rider.hp = f.state.rider.maxHp;
}

// ---------------------------------------------------------------------------------------------------
// The expected numbers, read from the data and the plan

const planKit = readKitFromPlan().values;

/**
 * Where each number of the kit stands in the data: the kit cards B1, B2, B3 and G1 of ENEMIES-bosses.md, and
 * the two values the plan holds in its words. Written apart from the module's own reads (src/sim/boss/kit.ts),
 * so a value wired to the wrong field there fails a test here.
 */
const KIT_VIEW: Record<string, () => number> = {
  'warning.clear_at_s': () => proseNumber('boss_warning_field_clears_at_s'),
  'shared.band_L': () => proseNumber('travelling_band_thick_L'),
  'breaker.charge.recovery_s': () => kitCardDurationS('B1', 'Recovery'),
  'breaker.smash.radius_L': () => kitCardNumber('B2', 'Tell', 'radius_L'),
  'breaker.smash.offset_L': () => kitCardNumber('B2', 'Tell', 'centredInFront_L'),
  'breaker.smash.strike_s': () => kitCardDurationS('B2', 'Strike'),
  'breaker.smash.recovery_s': () => kitCardDurationS('B2', 'Recovery'),
  'breaker.quake.strike_s': () => kitCardDurationS('B3', 'Strike'),
  'breaker.quake.band_L': () => kitCardNumber('B3', 'Strike', 'thick_L'),
  'breaker.quake.inner_L': () => kitCardNumber('B3', 'Strike', 'from_L'),
  'breaker.quake.outer_L': () => kitCardNumber('B3', 'Strike', 'to_L'),
  'breaker.quake.recovery_s': () => kitCardDurationS('B3', 'Recovery'),
  'boss.entry_s': () => proseNumber('boss_entry_s'),
  'giant.entry_s': () => proseNumber('giant_entry_s'),
  'giant.warcry.radius_L': () => kitCardNumber('G1', 'Strike', 'to_L'),
  'giant.warcry.tell_s': () => kitCardDurationS('G1', 'Wind-up'),
  'giant.warcry.strike_s': () => kitCardDurationS('G1', 'Strike'),
  'giant.warcry.recovery_s': () => kitCardDurationS('G1', 'Recovery'),
};

/** A number of the kit: from the data's view of the kit cards, or off its own line of game-plan/ (plan-kit.ts: the tests' second reading). */
export function planNumber(name: string): number {
  const view = KIT_VIEW[name];
  if (view) return view();
  const v = planKit[name];
  if (!v) throw new Error(`neither the data's views nor plan-kit.ts hold a value named ${name}`);
  return v.value;
}

/** A measure of the card "Giant Hook" of ENEMIES-behaviours.md, as the data holds it. */
export function hookMeasure(field: string, unit: string): number {
  const cards = enemyCards.filter((c) => c.heading.startsWith('Giant Hook'));
  if (cards.length !== 1) throw new Error(`${cards.length} cards named Giant Hook`);
  const found = cards[0]!.fields[field]!.measures.filter((m) => m.unit === unit);
  if (found.length !== 1) throw new Error(`Giant Hook, ${field}: ${found.length} measures in ${unit}`);
  return found[0]!.value;
}

/** The id of a body of a land in the plan's catalogue, by the name the plan shows for it. */
export function catalogueId(land: number, name: string): DataId {
  const code = rosters.find((l) => l.number === land)!.code;
  const found: DataId[] = [];
  for (const group of Object.values(catalogue)) {
    for (const id of group.order) {
      const item = group.items[id]!;
      if (item['Land']?.raw === code && item['Shown name']?.raw === name) found.push(id);
    }
  }
  if (found.length !== 1) throw new Error(`the catalogue holds ${found.length} bodies named ${name} in land ${land}`);
  return found[0]!;
}

/** The regular body of a land of a behaviour, by its id in the data (the helpers of the Giant Swarmer are the land's Swarmers). */
export function bodyOfBehaviour(land: number, behaviour: string): DataId {
  const body = rosters.find((l) => l.number === land)!.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour);
  if (!body) throw new Error(`land ${land} has no ${behaviour}`);
  return catalogueId(land, body.name);
}

/** Degrees of the plan in radians. */
export function radians(deg: number): number {
  return (deg * Math.PI) / (360 / 2);
}

// ---------------------------------------------------------------------------------------------------
// Driving a fight

export function own(f: BossFixture): BossOwn {
  return bossOwn(f.state.boss!);
}

/**
 * One world tick as the boss sees it: the clock moves on, step 6 calls boss.move and the field ends its barriers.
 * EVERY TICK OF EVERY TEST ON THIS FIXTURE IS HELD TO ONE STRETCH OF OPEN (`oneBossOpenATick`).
 */
export function tick(f: BossFixture): void {
  const heard = f.ctx.events.length;
  f.state.clock.tick += 1;
  boss.move(f.state, f.ctx);
  fieldStep(f);
  oneBossOpenATick(f, heard);
}

/**
 * ONE STRETCH OF OPEN (the lead's en20 of Dec 9, 2026, 7:35 PM MT: "one bossOpen true at the start of a stretch
 * of open and one false at its end, none between while state.boss.open stays true"; the sound asks the open
 * cue at each true, src/sound/signals.ts). Held of what one tick of the boss sent, the events from `heard`
 * on: at most one `bossOpen`, and where one was sent and its fight still stands, the fight's `open` is what
 * it said. A tick that breaks it throws, in whatever test rides it. What a test does to the boss beside the
 * tick (a hit that kills it in its opening) is not read here.
 * HELD OF A GIANT AND A BREAKER, whose one writer is the frame's (src/sim/boss/index.ts, setOpen). A role
 * writes its own (src/sim/boss/role.ts, the roles builder's): a fight a role runs is not read here. Found
 * with this guard over every fight, Dec 9, 2026: the Bombardier sends false and true on one tick (LA6.1 the
 * Twin Forge-Wardens, tick 981 of the fixture; LA3.6 the stronger Marsh-Gas Ferryman, tick 1185), and so
 * does the Runner of land 3, the Toadback Smuggler, with the rider at its side (tick 731 of raw.test.ts):
 * named to the roles builder. To hold the roles too: drop the line of `kind`.
 */
function oneBossOpenATick(f: BossFixture, heard: number): void {
  const sent: { fight: number; open: boolean }[] = [];
  for (let i = heard; i < f.ctx.events.length; i++) {
    const e = f.ctx.events[i]!;
    if (e.type === 'bossOpen') sent.push({ fight: e.fight, open: e.open });
  }
  if (sent.length === 0) return;
  const fight = f.state.boss;
  if (fight !== null && bossOwn(fight).kind === 'role') return;
  const said = sent.map((e) => `${e.open} (fight ${e.fight})`).join(', ');
  if (sent.length > 1) throw new Error(`one stretch of open: tick ${f.state.clock.tick} carries ${sent.length} bossOpen: ${said}`);
  if (fight !== null && fight.fight === sent[0]!.fight && fight.open !== sent[0]!.open) {
    throw new Error(`one stretch of open: tick ${f.state.clock.tick} sent bossOpen ${said} and the fight's open is ${fight.open}`);
  }
}

/**
 * The field's step 15 for the fixture: the stub's own cleanUp (THE READ, F4; stubs.ts, stubField.cleanUp, held
 * beside the real field by tests/sim/integration/stub-beside-real.test.ts). A barrier at or past its `until`
 * is taken off and told once (`barrierEnded`, 'spent'); of one that is passed until clear, a body gone or
 * once clear and the knight once clear pass it no longer. A fixture that laid the real field's readers
 * (bossFixture, `field: true`) has the window of the solids written again, as the real step does.
 */
export function fieldStep(f: BossFixture): void {
  f.ctx.modules.field.cleanUp(f.state, f.ctx);
  f.ctx.modules.field.solidsWindow?.(f.state, f.ctx);
}

export function ticks(f: BossFixture, n: number): void {
  for (let i = 0; i < n; i++) tick(f);
}

/** Step 14 with a warning due. */
export function warn(f: BossFixture, fight: number): void {
  f.state.due.bossWarning = fight;
  boss.warning(f.state, f.ctx);
}

/** Run ticks until a thing holds; throws if it never does (a test must not hang). */
export function until(f: BossFixture, holds: () => boolean, what: string): number {
  // Long enough for many loops of a boss: a limit of the test, no number of the game.
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (holds()) return i;
    tick(f);
  }
  throw new Error(`never reached: ${what}`);
}

/** Start the warning of a fight and run to the tick the boss stands in the ring. Gives its body. */
export function enter(f: BossFixture, fight: number): Enemy {
  warn(f, fight);
  until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
  return bossBody(f);
}

export function bossBody(f: BossFixture): Enemy {
  const e = f.state.enemies.find((x) => x.id === f.state.boss!.enemyId);
  if (!e) throw new Error('the boss has no body');
  return e;
}

export function untilPhase(f: BossFixture, phase: BossPhase, attack?: string): void {
  until(f, () => own(f).phase === phase && (attack === undefined || own(f).attack === attack), `${attack ?? ''} ${phase}`);
}

/** The hazard of the attack under way. */
export function hazard(f: BossFixture): Hazard {
  const h = f.state.hazards.find((x) => x.id === own(f).hazard);
  if (!h) throw new Error('the attack has no hazard');
  return h;
}

/** A hit of a weapon on the boss, as the enemies module would pass it on. */
/**
 * The whole worth of the gems laid with the contract's word `flies` (GroundThing): the shower a middle boss's
 * death pays as (row O2979; BALANCE.md l.369). Nothing where none was laid.
 */
export function showerWorth(f: BossFixture): number {
  return f.calls.placed.reduce((sum, t) => sum + (t.kind === 'gem' && t.flies === true ? t.xp : 0), 0);
}

export function hit(f: BossFixture, amount: number): { dealt: number; killed: boolean } {
  const body = bossBody(f);
  const h: EnemyHit = { enemyId: body.id, amount, weapon: TEST_WEAPON, crit: false };
  return boss.damage(f.state, f.ctx, body, h);
}

/** Put the rider at a place (the stub of the rider moves nobody). */
export function rideTo(f: BossFixture, pos: Vec): void {
  f.state.rider.prev = { ...f.state.rider.pos };
  f.state.rider.pos = { ...pos };
}

/** The rider at a distance from the boss, at an angle round it. */
export function rideRound(f: BossFixture, away: number, angle: number): void {
  const b = bossBody(f).pos;
  rideTo(f, { x: b.x + Math.cos(angle) * away, y: b.y + Math.sin(angle) * away });
}

/** A body of the enemies on the field. Its radius is a setting of the regular bodies. */
export function body(f: BossFixture, pos: Vec, form: EnemyForm = 'regular'): Enemy {
  const radius = f.data.number('enemy_fodder_body_radius_L');
  return addEnemy(f.state, {
    body: bodyOfBehaviour(f.state.meta.level.land, 'Swarmer'), role: 'Swarmer', hpClass: 'Fodder', form, owner: 'enemies',
    pos: { ...pos }, prev: { ...pos }, vel: { x: 0, y: 0 }, radius, hurtRadius: radius, hp: 1, maxHp: 1,
    spawnTick: 0, onScreenTick: -1, targetable: true, contact: true, contactClass: 'Graze', slowMult: 1, stunUntil: 0,
    carriesGold: true, gone: false, status: {}, ai: {},
  });
}

export function events(f: BossFixture, type: SimEvent['type']): SimEvent[] {
  return f.ctx.events.filter((e) => e.type === type);
}

/** The boss's moments said so far (`bossBeat`; src/sim/boss/beats.ts, sayMoment), each with the tick it was said on; all, or those named. */
export function moments(f: BossFixture, ...names: string[]): { moment: string; tick: number }[] {
  const out: { moment: string; tick: number }[] = [];
  for (const e of f.ctx.events) if (e.type === 'bossBeat' && (names.length === 0 || names.includes(e.moment))) out.push({ moment: e.moment, tick: e.tick });
  return out;
}

/**
 * The one moment the data's sound triggers key to the boss's body under `bossBeat` whose cue the plan words
 * so (src/data/sound.json: the cue's name, then when it plays). A test names a moment by the plan's words:
 * no cue's id is typed.
 */
export function momentOf(f: BossFixture, words: RegExp): string {
  const body = bossBody(f).body;
  const found: string[] = [];
  for (const [cue, lines] of Object.entries(soundTriggers.cues)) {
    const row = (soundCues as Record<string, Record<string, string | number | null>>)[cue];
    if (!row || !words.test(`${row['name']}: ${row['plays_when']}`)) continue;
    for (const l of lines) {
      const [who, moment] = l.key.split(SOUND_KEY_JOIN);
      if (l.trigger === 'bossBeat' && who === body) found.push(moment!);
    }
  }
  if (found.length !== 1) throw new Error(`momentOf: ${found.length} moments of ${body} worded ${words}`);
  return found[0]!;
}

/** The phases the boss went through, each with its attack and how many ticks it lasted, over a run of ticks. */
export function phaseLog(f: BossFixture, stop: () => boolean): { phase: BossPhase; attack: string; loop: number; ticks: number }[] {
  const log: { phase: BossPhase; attack: string; loop: number; ticks: number }[] = [];
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && !stop(); i++) {
    const o = own(f);
    const last = log[log.length - 1];
    const key = `${o.phase}/${o.attack}/${o.step}/${o.loop}`;
    if (last && (last as { key?: string }).key === key) last.ticks += 1;
    else log.push(Object.assign({ phase: o.phase, attack: o.attack, loop: o.loop, ticks: 1 }, { key }));
    tick(f);
  }
  return log;
}

// ---------------------------------------------------------------------------------------------------
// Shapes, read the way step 10 reads them (the lead's convention of Dec 2: a sector's dir and halfAngle are
// radians, dir is Math.atan2(y, x))

/** A point at a distance from a place, at an angle. */
export function at(from: Vec, angle: number, away: number): Vec {
  return { x: from.x + Math.cos(angle) * away, y: from.y + Math.sin(angle) * away };
}

function wrapAngle(a: number): number {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

/**
 * True when a point lies in a shape: any shape a hazard may carry, the box among them (CONTRACT 3, H1) and the
 * shape with a hole (CONTRACT 3C, HazardShape). The hole is TESTED, never filled: a point in the hole is not
 * in the shape (touchesHoled; the hole's own edge counts as the hole).
 */
export function inside(s: HazardShape, p: Vec): boolean {
  if (isHoled(s)) return touchesHoled(s, p.x, p.y, 0, (whole) => inside(whole, p));
  switch (s.kind) {
    case 'box': {
      // Its middle, its half length along (hx, hy) and its half width across (types.ts, BoxShape).
      const half = Math.hypot(s.hx, s.hy);
      // A box of no length (shapeBox of two equal ends makes one) is its middle point alone: its half width
      // has no side to lie along. Read as the rules' own readers read it (inShape of
      // src/sim/boss/lords/geometry.ts; src/sim/rider/geometry.ts, boxTouchesRider's pick; the lead's order of
      // Dec 3, 2026, 4:12 PM MT, BUILD-32B 3 (c)), not as a round of its half width (the keeper's row O3143;
      // tests/sim/boss/helpers-inside.test.ts holds this helper to inShape, place by place).
      if (half === 0) return p.x === s.x && p.y === s.y;
      const along = ((p.x - s.x) * s.hx + (p.y - s.y) * s.hy) / half;
      const across = ((p.x - s.x) * -s.hy + (p.y - s.y) * s.hx) / half;
      return Math.abs(along) <= half && Math.abs(across) <= s.w;
    }
    case 'circle':
      return Math.hypot(p.x - s.x, p.y - s.y) <= s.r;
    case 'ring': {
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      return d >= s.rInner && d <= s.rOuter;
    }
    case 'sector': {
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d < s.rInner || d > s.rOuter) return false;
      // The sector's own point (a sector with no inner edge) has no bearing: it is in, as inShape has it,
      // whatever way the sector faces (row O3143).
      if (d === 0) return true;
      return Math.abs(wrapAngle(Math.atan2(p.y - s.y, p.x - s.x) - s.dir)) <= s.halfAngle;
    }
    case 'capsule': {
      const ax = s.x1 - s.x0;
      const ay = s.y1 - s.y0;
      const len2 = ax * ax + ay * ay;
      const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - s.x0) * ax + (p.y - s.y0) * ay) / len2));
      return Math.hypot(p.x - (s.x0 + ax * t), p.y - (s.y0 + ay * t)) <= s.r;
    }
  }
}

/** A small length for a test that stands just inside or just outside an edge: no number of the game. */
/**
 * The lane a run's hazard carries as its mark: the card's rectangle (the contract's box; the ruling BUILD-36),
 * given as the two ends of its middle line, from where it starts to where it ends, and its half width.
 * T50: a lane of way A says 'chevrons' and is a lane all the same (the contract's DANGER_MARK_KINDS).
 */
export function laneOf(h: Hazard): { x0: number; y0: number; x1: number; y1: number; r: number } {
  const s = h.mark?.kind === 'lane' || h.mark?.kind === 'chevrons' ? h.mark.shape : undefined;
  if (s === undefined || s.kind !== 'box') throw new Error('the hazard carries no lane as a box');
  return { x0: s.x - s.hx, y0: s.y - s.hy, x1: s.x + s.hx, y1: s.y + s.hy, r: s.w };
}

export const NEAR = 1 / 1000;

/** True where a place lies in one of the things' shapes: the marks of a tell, the pieces of a strike. */
export function held(list: readonly { shape: HazardShape }[], p: Vec): boolean {
  return list.some((h) => inside(h.shape, p));
}

/**
 * The ground of a shape by samples: the places of a square grid of the grain, laid from the world's zero,
 * that lie in it. The grain is a limit of the test that asks, no number of the game. Of a shape with a hole
 * the grid is laid over the whole shape (its reach: wholeOf) and each place is asked of the shape with its hole
 * (inside), so no place of the hole is ground.
 */
export function groundOf(shape: HazardShape, grain: number): Vec[] {
  const s = wholeOf(shape);
  let x0: number;
  let x1: number;
  let y0: number;
  let y1: number;
  switch (s.kind) {
    case 'box': {
      const reach = Math.hypot(s.hx, s.hy) + s.w;
      [x0, x1, y0, y1] = [s.x - reach, s.x + reach, s.y - reach, s.y + reach];
      break;
    }
    case 'circle':
      [x0, x1, y0, y1] = [s.x - s.r, s.x + s.r, s.y - s.r, s.y + s.r];
      break;
    case 'ring':
    case 'sector':
      [x0, x1, y0, y1] = [s.x - s.rOuter, s.x + s.rOuter, s.y - s.rOuter, s.y + s.rOuter];
      break;
    case 'capsule':
      [x0, x1, y0, y1] = [Math.min(s.x0, s.x1) - s.r, Math.max(s.x0, s.x1) + s.r, Math.min(s.y0, s.y1) - s.r, Math.max(s.y0, s.y1) + s.r];
      break;
  }
  const out: Vec[] = [];
  for (let i = Math.ceil(x0 / grain); i * grain <= x1; i++) {
    for (let j = Math.ceil(y0 / grain); j * grain <= y1; j++) {
      const p = { x: i * grain, y: j * grain };
      if (inside(shape, p)) out.push(p);
    }
  }
  return out;
}

/**
 * The floor's proof of a strike laid in pieces: the sampled ground of a piece that hurts which none of the
 * shapes its tell showed holds. None: the piece hurts only ground that was told.
 */
export function untold(shown: readonly HazardShape[], piece: HazardShape, grain: number): Vec[] {
  const tells = shown.map((shape) => ({ shape }));
  return groundOf(piece, grain).filter((p) => !held(tells, p));
}
