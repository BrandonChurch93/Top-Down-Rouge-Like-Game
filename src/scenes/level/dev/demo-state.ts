// States for the dev page, the stills and the tests of the scene: made with the contract's makeFixture,
// with bodies, hazards and things on the ground added by the contract's adders. No module of the rules
// runs here. Where a thing lies is the layout of a dev picture (a share of the view), no number of the
// game; every size of a body and every amount is read from the data.
import { hashUnit } from '../../../core/rng';
import { enemyAttackNumber, proseNumber, settingNumber, settingNumbers } from '../../../data/index';
import type { SettingName } from '../../../data/index';
import { addEnemy, addHazard, capRowOf, leftOf, makeFixture, solidCapsule, solidCircle, takeId, ticksOf, viewOf } from '../../../sim/contract/index';
import type { CapRowName, DamageClass, Enemy, EnemyForm, Shape, SimEvent, State } from '../../../sim/contract/index';

/** The bodies of Phase 1 (work/PHASE-1-MAP.md, 1.3), by their ids of the bestiary, each with its role, class and form. */
export const PHASE_1_BODIES = [
  { body: 'enemy_la1_boar_raider', role: 'Swarmer', hpClass: 'Fodder', form: 'regular' },
  { body: 'enemy_la1_gargoyle_hound', role: 'Pack Flanker', hpClass: 'Light', form: 'regular' },
  { body: 'enemy_la1_boar_raider', role: 'Swarmer', hpClass: 'Elite', form: 'elite' },
  { body: 'enemy_la1_gargoyle_hound', role: 'Pack Flanker', hpClass: 'Elite', form: 'elite' },
  { body: 'enemy_la1_ironclad_captain', role: 'Heavy Shieldbearer', hpClass: 'Elite', form: 'namedElite' },
  { body: 'enemy_la1_giant_boar_raider', role: 'Swarmer', hpClass: 'Boss', form: 'giant' },
  { body: 'enemy_la1_siege_breaker_ogre', role: 'Breaker', hpClass: 'Boss', form: 'boss' },
] as const satisfies readonly { body: string; role: string; hpClass: string; form: EnemyForm }[];

/** The size class whose radii a body takes: the form's for a giant and a boss, else the health class's. */
function sizeClass(hpClass: string, form: EnemyForm): string {
  if (form === 'giant') return 'giant';
  if (form === 'boss') return 'boss';
  return hpClass.toLowerCase();
}

export interface BodySpec {
  body: string;
  role: string;
  hpClass: string;
  form: EnemyForm;
}

/** The heading of the Boar Raider's close strike in the data, and which body of the demo's crowd is in it (a plain one of that body). */
const HOOK_CARD = 'Hook, Swarmer';
const STRIKER = 12;

/**
 * The ticks a mark of the dev sheets tells for, and is live for: a length of the sheets' own, so that a
 * setting of the game that goes to no time takes no picture of theirs with it (the lead's ruling of Dec 3,
 * 2026, 11:20 PM MT, point 3: "dev.ts's three spans: a span of their own that is not 0 with the row"). They
 * read `facing_flip_s` times 8 before, 48 ticks on the day of the ruling.
 * PICK (no line of the plan times a dev sheet): twice `arrival_grace_s`, the same 48 ticks on that day. To
 * undo: any other named length.
 */
export function devMarkTicks(): number {
  const TWICE = 2;
  return ticksOf(settingNumber('arrival_grace_s')) * TWICE;
}

/** Put a body on the field, standing, with the radii and the health of its class read from the data. */
export function placeBody(state: State, spec: BodySpec, x: number, y: number, more: Partial<Enemy> = {}): Enemy {
  const size = sizeClass(spec.hpClass, spec.form);
  const hp = settingNumber(`hp_${spec.hpClass.toLowerCase()}` as SettingName);
  return addEnemy(state, {
    body: spec.body, role: spec.role, hpClass: spec.hpClass, form: spec.form,
    owner: spec.form === 'giant' || spec.form === 'boss' ? 'boss' : 'enemies',
    pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 },
    radius: settingNumber(`enemy_${size}_body_radius_L` as SettingName),
    hurtRadius: settingNumber(`enemy_${size}_hurt_radius_L` as SettingName),
    hp, maxHp: hp, spawnTick: 0, onScreenTick: 0, targetable: true, contact: true, contactClass: 'Graze',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
    ...more,
  });
}

function placeHazard(state: State, shape: Shape, phase: 'tell' | 'live', cls: DamageClass, attack: string, once = false): void {
  // The tell is half run when the picture is taken: it began before tick 0 cannot be said, so it ends as far ahead as the dev clock stands.
  addHazard(state, { ownerId: -1, owner: 'enemies', attack, class: cls, phase, shape, liveAt: phase === 'tell' ? state.clock.tick * 2 : 0, endAt: state.clock.tick * 4, once, own: {} });
}

/** The warning of an event as the director lays it (src/sim/director/index.ts, markEvent): a tell that deals nothing. */
function placeWarning(state: State, shape: Shape, attack: string, own: Record<string, string | number>): void {
  addHazard(state, { ownerId: -1, owner: 'enemies', attack, class: 'Graze', phase: 'tell', shape, liveAt: state.clock.tick * 2, endAt: state.clock.tick * 2, once: false, raw: 0, own });
}

/** The tick the dev states stand at: one second of the rules in, so a tell that began at 0 can be seen half run. */
function devTick(): number {
  return settingNumber('sim_step_hz');
}

export interface DevScene {
  state: State;
  /** The events of the state's tick, for the scene's own marks. */
  events: SimEvent[];
  /** Events of the last tick shown (their tick is set by who shows them), so a still holds marks both young and old. */
  late: SimEvent[];
  /** The tick the hazards were first shown to the scene on (their tells began there). */
  firstTick: number;
}

/**
 * The start a made state is laid with: the window's view, and, where `zoom` is given, the zoom its field
 * starts at (RunStart.fieldZoomStart, a row of the data's field_zoom_start_choices). With none the field starts
 * where the data's field_zoom_start says, as a ride does. A test that is not about the view lays its bed at
 * the window itself by name, ZOOM_NONE (the lead's rule of Dec 5, 2026, 7:56 PM MT; kit/addenda/035, rule 3).
 */
function startOf(aspect: number, zoom: number | undefined): { view: ReturnType<typeof viewOf>; fieldZoomStart?: number } {
  return zoom === undefined ? { view: viewOf(aspect) } : { view: viewOf(aspect), fieldZoomStart: zoom };
}

/**
 * Everything the scene can draw, laid out to be looked at: the seven bodies of Phase 1 in a row, a small
 * crowd, each hazard shape as a tell and as a strike, the arena ring, gems by tier, gold, the four pickups,
 * chests, props, and the events that start the scene's own marks.
 */
export function demoScene(aspect: number, capRow: CapRowName = 'computer', zoom?: number): DevScene {
  const { state } = makeFixture({ start: startOf(aspect, zoom), capRow });
  const w = state.view.w;
  const h = state.view.h;
  const short = Math.min(w, h);
  const tick = devTick();
  state.clock.tick = tick;
  state.clock.wave = tick;
  state.run.gateTick = tick;

  // The rider, moving right: his place of the last tick lies one tick of riding behind.
  const step = settingNumber('knight_ride_speed_L_s') / settingNumber('sim_step_hz');
  state.rider.prev = { x: -step, y: 0 };
  state.rider.vel = { x: settingNumber('knight_ride_speed_L_s'), y: 0 };

  // The seven bodies of Phase 1 in a row over the rider, the smallest at the left.
  const row = PHASE_1_BODIES;
  const made: Enemy[] = [];
  row.forEach((spec, i) => {
    made.push(placeBody(state, spec, w * (-0.4 + (0.8 * i) / (row.length - 1)), -h * 0.2));
  });
  made[2]!.hp = made[2]!.maxHp * 0.6;
  made[4]!.hp = made[4]!.maxHp * 0.85;
  made[5]!.hp = made[5]!.maxHp * 0.4;
  const boss = made[6]!;
  boss.hp = boss.maxHp * 0.7;
  state.boss = {
    fight: 1, last: true, card: 'Siege-Breaker Ogre', enemyId: boss.id, stage: 'fight', warningUntil: 0,
    ring: { x: 0, y: 0, r: settingNumber('boss_arena_radius_L'), locked: true }, open: false, openUntil: 0, own: {},
  };

  // A small crowd of the two taught bodies about the rider, some hit, slowed, stunned, frozen or carrying gold.
  for (let i = 0; i < 28; i++) {
    const spec = row[i % 5 < 3 ? 0 : 1]!;
    const ang = hashUnit(i, 1) * Math.PI * 2;
    const far = short * (0.1 + 0.16 * hashUnit(i, 2));
    const e = placeBody(state, spec, Math.cos(ang) * far * 1.3, Math.sin(ang) * far * 0.55 + h * 0.02);
    e.vel = { x: -Math.cos(ang), y: -Math.sin(ang) };
    e.prev = { x: e.pos.x + Math.cos(ang) * step, y: e.pos.y + Math.sin(ang) * step };
    if (i % 7 === 0) e.carriesGold = true;
    if (i % 9 === 1) e.slowMult = 1 - settingNumber('phial_hard_body_slow');
    if (i % 11 === 2) e.stunUntil = tick * 2;
    // A frozen body, as the weapons' Freeze leaves one: stunned to the same tick, and shown as frozen.
    if (i % 13 === 6) { e.stunUntil = tick * 2; e.shown = ['frozen']; }
    if (i % 13 === 3) e.targetable = false;
    if (i % 14 === 4) e.form = 'helper';
    if (i % 14 === 5) e.form = 'event';
    // One plain Boar Raider half way through the strike of its Hook, aimed at the rider: the swing's item
    // (kit/REQUESTS.md R72; src/data/enemy-cards.json, the card `Hook, Swarmer`).
    if (i === STRIKER) {
      const span = ticksOf(enemyAttackNumber(HOOK_CARD, 'strike_s'));
      const since = tick - Math.floor(span / 2);
      e.act = { state: 'strike', since, until: since + span, card: HOOK_CARD, dir: { x: -Math.cos(ang), y: -Math.sin(ang) } };
    }
  }

  // Each hazard shape as a tell and as a strike, in two rows under the rider; a shot in flight.
  const r = short * 0.07;
  const at = (i: number, rowNo: number) => ({ x: w * (-0.36 + 0.24 * i), y: h * (0.2 + 0.17 * rowNo) });
  for (const [rowNo, phase] of [[0, 'tell'], [1, 'live']] as const) {
    const c = at(0, rowNo);
    placeHazard(state, { kind: 'circle', x: c.x, y: c.y, r }, phase, 'Heavy', 'demo circle');
    const k = at(1, rowNo);
    placeHazard(state, { kind: 'capsule', x0: k.x - r, y0: k.y + r * 0.6, x1: k.x + r, y1: k.y - r * 0.6, r: r * 0.3 }, phase, 'Hit', 'demo lane');
    const s = at(2, rowNo);
    placeHazard(state, { kind: 'sector', x: s.x - r * 0.6, y: s.y, rInner: r * 0.3, rOuter: r * 1.6, dir: -Math.PI / 6, halfAngle: Math.PI / 5 }, phase, 'Graze', 'demo cone');
    const g = at(3, rowNo);
    placeHazard(state, { kind: 'ring', x: g.x, y: g.y, rInner: r * 0.55, rOuter: r }, phase, 'Crushing', 'demo ring');
  }
  // The three warnings of the events, below the hurts: a landing ring, a ring with its gap, a lane.
  placeWarning(state, { kind: 'circle', x: -r * 1.6, y: h * 0.36, r: r * 0.5 }, 'Landing ring', { event: 'ambush' });
  placeWarning(state, { kind: 'ring', x: r * 1.6, y: h * 0.36, rInner: r * 0.8, rOuter: r }, 'Ring', { event: 'ring', gapDir: -Math.PI / 2, gapL: settingNumber('ev_ring_gap_L') });
  placeWarning(state, { kind: 'capsule', x0: -r * 3, y0: h * 0.45, x1: r * 3, y1: h * 0.45, r: r * 0.25 }, 'Stampede lane', { event: 'stampede', dir: 0 });
  placeHazard(state, { kind: 'capsule', x0: w * 0.3, y0: -h * 0.06, x1: w * 0.3 - step * 6, y1: -h * 0.06 + step * 2, r: r * 0.25 }, 'live', 'Hit', 'demo shot', true);

  // The things on the ground, in a row over the bodies: gems by tier, gold, the four pickups; chests and props under them.
  const breaks = settingNumbers('gem_tier_breaks');
  const xps = [breaks[0]!, breaks[1]!, breaks[1]! + breaks[0]!];
  const things: (() => void)[] = [];
  const place = (i: number, n: number, v: number) => ({ x: w * (-0.42 + (0.84 * i) / (n - 1)), y: h * v });
  xps.forEach((xp, tier) => things.push(() => state.field.gems.push({ id: takeId(state, 'gem'), pos: place(tier, 10, -0.42), xp, tier })));
  (['coin', 'pouch', 'purse'] as const).forEach((line, i) => things.push(() => state.field.coins.push({ id: takeId(state, 'coin'), pos: place(3 + i, 10, -0.42), gold: settingNumber(line), line })));
  (['food', 'horn', 'keg', 'phial'] as const).forEach((kind, i) => things.push(() => state.field.pickups.push({ id: takeId(state, 'pickup'), pos: place(6 + i, 10, -0.42), kind, amount: kind === 'food' ? settingNumber('food_heal') : 0 })));
  for (const thing of things) thing();
  const chestAt = (i: number) => place(i, 6, -0.33);
  state.field.chests.push({ id: takeId(state, 'chest'), pos: chestAt(0), source: 'elite', baseGold: 0, opened: false, touched: false });
  state.field.chests.push({ id: takeId(state, 'chest'), pos: chestAt(1), source: 'boss', baseGold: 0, opened: false, touched: false });
  state.field.chests.push({ id: takeId(state, 'chest'), pos: chestAt(2), source: 'elite', baseGold: 0, opened: false, touched: true });
  state.field.chests.push({ id: takeId(state, 'chest'), pos: chestAt(3), source: 'war', baseGold: 0, opened: false, touched: false });
  state.field.props.push({ id: takeId(state, 'prop'), pos: chestAt(4), kind: 'standard', hp: 0, radius: settingNumber('prop_small_radius_L') });
  state.field.props.push({ id: takeId(state, 'prop'), pos: chestAt(5), kind: 'food', hp: 0, radius: settingNumber('prop_small_radius_L') });
  // The solid props, one of each class, at the sides of the picture: the field's own list (it holds a
  // level's solids by ids of its own, never takeId), with the plan's sizes.
  const longAngle = Math.PI / 6;
  state.field.solids = [
    { id: 1, class: 'small', shape: solidCircle(w * -0.43, h * 0.1, settingNumber('prop_small_radius_L')) },
    { id: 2, class: 'medium', shape: solidCircle(w * 0.44, h * 0.13, settingNumber('prop_medium_radius_L')) },
    { id: 3, class: 'long', shape: solidCapsule(w * -0.37, h * -0.11, proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), longAngle) },
    // A Walled Courtyard's pillar: the Small solid size class (game-plan/BALANCE-feel.md l.305). It stands
    // at the right, between the boss and the Medium solid, clear of the food barrel and of the boss's bar
    // (asked by the floors' painter, kit/REQUESTS.md, update 17: a dev still must show it whole).
    { id: 4, class: 'pillar', shape: solidCircle(w * 0.43, h * -0.03, settingNumber('prop_small_radius_L')) },
  ];

  // The events of this tick: hits (one a crit, one on the boss), a death, a pickup taken, a chest dropped, a level.
  const crowd = state.enemies.filter((e) => e.form === 'regular');
  const events: SimEvent[] = [];
  const weapon = state.meta.start.loadout.starter;
  // A weapon's shape (CONTRACT 3, state.shapes; kit/REQUESTS.md R24): the Greatsword's first cut as the plan
  // sizes it at its first rank, on the knight's left (game-plan/BALANCE-weapons.md l.124), half way through its hit.
  const arc = (settingNumbers('w_greatsword_arc_deg')[0]! * Math.PI) / 180;
  const overlap = (settingNumber('w_greatsword_overlap_deg') * Math.PI) / 180;
  const face = state.rider.facing === 1 ? 0 : Math.PI;
  const cutSpan = ticksOf(settingNumber('w_greatsword_hit_s'));
  state.shapes = [{
    id: 1, slot: 0, weapon, form: 'base', from: tick - Math.floor(cutSpan / 2), until: tick + Math.ceil(cutSpan / 2), phase: 'live',
    shape: { kind: 'sector', x: state.rider.pos.x, y: state.rider.pos.y, rInner: 0, rOuter: settingNumbers('w_greatsword_radius_L')[0]!, dir: face + Math.sign(leftOf(0)) * (arc / 2 - overlap / 2), halfAngle: arc / 2 },
  }];
  const late: SimEvent[] = [];
  crowd.slice(7, 13).forEach((e, i) => (i < 3 ? events : late).push({ type: 'enemyHit', tick, id: e.id, weapon, amount: settingNumber('hp_fodder') * (i + 1), crit: i % 2 === 0, pos: { ...e.pos } }));
  events.push({ type: 'enemyHit', tick, id: boss.id, weapon, amount: settingNumber('hp_elite'), crit: false, pos: { ...boss.pos } });
  // One hit a guard halved (`guarded` of the event), for the shield's spark; late, so that a still holds it.
  const guard = crowd[13]!;
  late.push({ type: 'enemyHit', tick, id: guard.id, weapon, amount: settingNumber('hp_fodder'), crit: false, guarded: true, pos: { ...guard.pos } });
  const dead = crowd[14]!;
  late.push({ type: 'enemyKilled', tick, id: dead.id, body: dead.body, form: dead.form, weapon, credit: true, pos: { ...dead.pos } });
  late.push({ type: 'pickupCollected', tick, kind: 'gem', amount: 1, pos: { x: w * 0.12, y: h * 0.06 } });
  late.push({ type: 'chestDropped', tick, id: 1, source: 'elite', pos: { ...chestAt(0) } });
  late.push({ type: 'levelEarned', tick, level: 2 });
  return { state, events, late, firstTick: 0 };
}

/**
 * The crowd at the event cap of a row (the settings cap_event_<row>, read from the data), all on screen,
 * with a gem for each body, hazards and hits: the load the draw is timed at.
 */
export function capScene(aspect: number, capRow: CapRowName, zoom?: number): DevScene {
  const { state } = makeFixture({ start: startOf(aspect, zoom), capRow });
  const cap = capRowOf(capRow).event;
  const w = state.view.w;
  const h = state.view.h;
  const tick = devTick();
  state.clock.tick = tick;
  state.clock.wave = tick;
  state.run.gateTick = tick;
  const step = settingNumber('knight_ride_speed_L_s') / settingNumber('sim_step_hz');
  state.rider.prev = { x: -step, y: 0 };
  const specs = PHASE_1_BODIES;
  for (let i = 0; i < cap; i++) {
    const spec = i === 0 ? specs[6]! : i % 60 === 1 ? specs[2 + (i % 3)]! : specs[i % 5 < 3 ? 0 : 1]!;
    const x = (hashUnit(i, 11) - 0.5) * w * 0.96;
    const y = (hashUnit(i, 12) - 0.5) * h * 0.96;
    const e = placeBody(state, spec, x, y);
    e.prev = { x: x + step * 0.5, y: y + step * 0.25 };
    e.vel = { x: -1, y: -0.5 };
    state.field.gems.push({ id: takeId(state, 'gem'), pos: { x: (hashUnit(i, 13) - 0.5) * w, y: (hashUnit(i, 14) - 0.5) * h }, xp: 1, tier: i % (settingNumbers('gem_tier_breaks').length + 1) });
  }
  const short = Math.min(w, h);
  for (let i = 0; i < 24; i++) {
    const x = (hashUnit(i, 15) - 0.5) * w * 0.9;
    const y = (hashUnit(i, 16) - 0.5) * h * 0.9;
    const r = short * 0.04;
    const shape: Shape = i % 4 === 0 ? { kind: 'circle', x, y, r }
      : i % 4 === 1 ? { kind: 'capsule', x0: x, y0: y, x1: x + r * 2, y1: y + r, r: r * 0.3 }
      : i % 4 === 2 ? { kind: 'sector', x, y, rInner: 0, rOuter: r * 1.5, dir: hashUnit(i, 17) * Math.PI * 2, halfAngle: Math.PI / 5 }
      : { kind: 'ring', x, y, rInner: r * 0.5, rOuter: r };
    placeHazard(state, shape, i % 2 === 0 ? 'tell' : 'live', (['Graze', 'Hit', 'Heavy', 'Crushing'] as const)[i % 4]!, 'cap hazard');
  }
  const events: SimEvent[] = [];
  const weapon = state.meta.start.loadout.starter;
  state.enemies.forEach((e, i) => {
    if (i % 4 === 0) events.push({ type: 'enemyHit', tick, id: e.id, weapon, amount: settingNumber('hp_fodder'), crit: i % 8 === 0, pos: { ...e.pos } });
  });
  return { state, events, late: [], firstTick: 0 };
}
