// The bed of the elites' tests: the contract's fixture, one named elite put on the field with addEnemy and the
// module's own keys in its bag, and a Host of the test's own. A STAND-IN for the enemies' module, which wires
// the hand after T21 LANDED (src/sim/enemies/frame.ts): enemies.spawn throws today for four of the sixteen
// (their summon cards), so no test here goes through it. The host notes what the hand asks of it.
//
// `prove` is the one test a card: it reads (its times are the data's, by key), it lays its tell (the marks, in
// their tell, for the card's time), it hurts where the plan says (a live shape that covers the places named and
// none of the places beside them), and it ends (the recovery, then the cooldown).
import { expect } from 'vitest';
import { catalogue, rosters, settingNumber, SOUND_KEY_ANY, SOUND_KEY_JOIN, soundTriggers } from '../../../../src/data/index';
import type { SettingName } from '../../../../src/data/index';
import { addEnemy, addHazard, makeFixture, markFamilyOf, viewAtStart, ZOOM_NONE } from '../../../../src/sim/contract/index';
import type { DamageClass, DataId, Enemy, Fixture, Hazard, NeutralMarkKind, SimEvent, State, Vec } from '../../../../src/sim/contract/index';
import type { CardKeys, Gait, HandSays, Host, Laid } from '../../../../src/sim/enemies/frame';
import { bagOf, cardsOfElite, eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import type { Card, EliteBag } from '../../../../src/sim/enemies/elites/index';
import { shapeTouchesRider } from '../../../../src/sim/rider/geometry';
import { rider as riderModule } from '../../../../src/sim/rider/index';
import { RIDGE_RULE } from '../../../../src/sim/enemies/ridges';

/** A link the hand asked of the host; `pushCap` is there only where the hand handed one in. */
export interface Link { by: number; targets: number[]; until: number; speedOnly: boolean; pushCap?: number }

/**
 * One asking of the way out (src/sim/enemies/frame.ts): by `place` for a card's first warning, by `room` for
 * a later warning of a card under way; the body, or null for a thing that has none; the shapes handed in.
 */
export interface Ask { tick: number; how: 'place' | 'room' | 'follow'; body: number | null; laid: Laid[] }

export interface EliteBed extends Fixture {
  e: Enemy;
  cards: Card[];
  /** The frame's host and the two calls of the land's shared count (the module adds them to the frame in ENEMIES BUDGET). */
  host: Host & { place(e: Enemy, laid?: () => readonly Laid[]): boolean; free(e: Enemy): void; room(e: Enemy | null, laid: readonly Laid[]): boolean; follow?(e: Enemy, init: Omit<Hazard, 'id'>): Hazard | null };
  /** Every asking of the way out, in order. */
  asked: Ask[];
  /** What the rider's way out answers an asking: true, he keeps one. */
  out: (laid: readonly Laid[], how: Ask['how']) => boolean;
  /** The hazards `wayHolds` has read. */
  known: number[];
  /** What the host answers to `place`: whether the land's count has a place free. */
  room: boolean;
  /** The body holds a place of the count. */
  held: boolean;
  /** The ticks a place was taken, given back and refused. */
  /** `stray`: the ticks the hand gave back a place it did not hold (one it had passed on to a follow-up, or none). */
  places: { took: number[]; gave: number[]; refused: number[]; passed: number[]; stray: number[] };
  /** The body leaves as the module has it leave: the hand's `leave`, and the module frees its place. */
  leave(): void;
  links: Link[];
  /** Every part the hand took off the field (Host.escape), and the tick. */
  escaped: { id: number; tick: number }[];
  /** Every unlink the hand asked of the host. */
  unlinks: { by: number; tick: number; targets?: number[] }[];
  /** The gaits the hand asked a stride of, in order: the band between cards alone asks one. */
  gaits: Gait[];
  children: Enemy[];
  /** What the hand answered the module on the last tick it thought; null before the first and on a held tick. */
  says: HandSays | null;
  /** What the host answers to mayStart. */
  may: boolean;
  /** A wall across the ground: no body steps past this x. Null: none. */
  wall: number | null;
  bag(): EliteBag;
  keys(): CardKeys;
  rider(x: number, y: number): void;
  /** A walking regular of the elite's own land (the body every rally's When line names). */
  regular(x: number, y: number): Enemy;
  /** A regular by its shown name. */
  named(name: string, x: number, y: number): Enemy;
  /** The body is a Small Child from now: the bed's host says so (../frame.ts, Host.small), as the module does of a child its spawnChild made with `small`. */
  small(o: Enemy): Enemy;
  /** One tick: the clock, the module's flip, the hand's tick, its think (its hold on a held tick), the clean-up. */
  step(n?: number, each?: () => void): void;
  hazards(): Hazard[];
  /** True when a live hazard of the elite touches the rider's hurt circle at the place. */
  touched(p: Vec): boolean;
  /** With the real rider (`takes`): every hit that landed on him, in order. */
  hits: { tick: number; class: DamageClass; attack: string }[];
}

/** The word of a body's gait in its land's roster, read here apart from the hand's own reader. */
export function gaitWord(land: string, name: string): string | undefined {
  const classes = rosters.find((l) => l.code === land)?.bodies.find((b) => b.name === name)?.fields['Stats']?.classes;
  return (classes?.['speed'] ?? classes?.['gait'])?.class;
}

/** The roster's word of a body's health class, by its land's code and its shown name. */
export function healthWord(land: string, name: string): string | undefined {
  return rosters.find((l) => l.code === land)?.bodies.find((b) => b.name === name)?.fields['Stats']?.classes?.['health']?.class;
}

/** The first body of a land's roster that walks: its shown name. */
export function walkerOf(land: string): string {
  const found = rosters.find((l) => l.code === land)?.bodies.find((b) => gaitWord(land, b.name) === 'Walk');
  if (!found) throw new Error(`The roster of ${land} holds no walking body`);
  return found.name;
}

/**
 * The land's rules a hand's cards lay, whose site's rest the module holds at the hand's asking (../../../../
 * src/sim/enemies/frame.ts, Host.rest): a patch that is a rule, by its name, and a ridge, the land's Sand Ridges.
 */
export const rulesOf = (cards: readonly Card[]): string[] => [...cards.filter((c) => c.patch?.rule).map((c) => c.patch!.of), ...(cards.some((c) => c.ridge) ? [RIDGE_RULE] : [])];

/**
 * The names under which the module rests a site for a hand's cards (../../../../src/sim/enemies/landrule.ts
 * restSite, the mark's `attack`): the land's rules above, and an elite's own patch that is no rule of the land,
 * by its own name (the Elder Briar Witch's Hex-Cross Root Glyph: D6 of Land 2, the keeper's row O2392; the hand
 * lays the rest itself where it lays the glyph, ENEMIES-elites.md l.143, "obeying `LandRule.SiteRest`").
 */
export const restsOf = (cards: readonly Card[]): string[] => [...rulesOf(cards), ...cards.filter((c) => c.patch && !c.patch.rule).map((c) => c.patch!.of)];

/**
 * CONTRACT 3, E15 (src/sim/contract/types.ts, EnemyAct), asked on every tick of every bed: the body's `act`
 * reads as the module's keys do. Between cards it holds none; in a card its state is the key's, its `until`
 * the key's (the shifted one on a held tick), its `card` the heading of the card under way, its `dir` a unit
 * vector, and the tick lies in it. Every hazard of the body holds the heading of its own card as `card`.
 */
export function actHolds(bed: EliteBed): void {
  const k = bed.keys();
  const act = bed.e.act;
  const tick = bed.state.clock.tick;
  // The module's mark of a site at rest (../../../../src/sim/enemies/landrule.ts restSite, `own.rest`) is no
  // hazard of the hand: the module lays it under the body's id with the rule's name as its attack.
  for (const h of bed.hazards()) if (h.own['rest'] !== true) expect(bed.cards.find((c) => c.heading === h.card)?.name, 'a hazard holds its card\'s heading').toBe(h.attack);
  if (k.st === 'move') return void expect(act, 'no act between cards').toBeUndefined();
  expect(act, `an act in the stage ${k.st}`).toBeDefined();
  expect(act!.state).toBe(k.st);
  expect(act!.until).toBe(k.until);
  expect(act!.card).toBe(bed.cards[bed.bag().card]?.heading);
  expect(act!.since).toBeLessThanOrEqual(tick);
  expect(tick).toBeLessThan(act!.until);
  expect(Math.hypot(act!.dir.x, act!.dir.y)).toBeCloseTo(1);
}

/** True when a mark of the body that hurts lies in its tell or live (what a card leaves to the land holds no place). */
export function canHurtNow(bed: EliteBed): boolean {
  return bed.hazards().some((h) => h.phase !== 'spent' && h.own['harm'] === true && (h.own['stays'] !== true || h.phase === 'tell'));
}

/**
 * The land's shared count (ENEMIES-behaviours.md l.38: "from first tell through last possible damage or active
 * spawn cue, including linked attacks"), asked on every tick of every bed: while a mark of the body that hurts
 * lies in its tell or live, the body holds its place; and it holds none with no card under way, no such mark
 * and none waiting to be laid.
 */
export function placeHolds(bed: EliteBed): void {
  const tick = bed.state.clock.tick;
  const bag = bed.bag();
  if (canHurtNow(bed)) expect(bed.held, `a mark that hurts lies and the place is held (tick ${tick})`).toBe(true);
  if (bed.held) expect(bag.card >= 0 || canHurtNow(bed) || bag.later.length > 0, `a place is held for something (tick ${tick})`).toBe(true);
  expect(bag.place, 'the hand\'s own note of its place is the host\'s').toBe(bed.held);
  expect(bed.places.stray, 'no place is given back that is not held').toEqual([]);
}

/** The id and the land of a body by its shown name. */
export function idByName(name: string): { id: DataId; land: string } {
  for (const group of Object.values(catalogue)) {
    for (const [id, item] of Object.entries(group.items)) {
      if (item['Shown name']?.raw === name && item['Land']?.raw) return { id, land: item['Land'].raw };
    }
  }
  throw new Error(`The catalogue holds no body "${name}"`);
}

/**
 * `takes`: the rider is the rider's own module and takes what touches him after each think (step 10 of the
 * tick, src/sim/rider/index.ts takeHits), so that a `once` hazard is spent by the hit it lands and his safety
 * time turns away the next. Without it the rider is a place alone and nothing is ever taken.
 */
/**
 * Keep a way out, on every tick of every ride (ENEMIES-behaviours.md l.39, "cancel it before showing any mark
 * or wind-up"): a shape of the hand that hurts was asked of the way out before it was laid. Laid on the tick
 * of its asking and still in its tell, it is the asked shape itself with its two ticks; laid later (a mark
 * of the card that waits its turn, which a held tick moves), it is a shape of that kind with its length of
 * harm. The one thing never asked: a mark that follows a shot to its end, whose place no asking can know.
 */
function wayHolds(bed: EliteBed): void {
  const tick = bed.state.clock.tick;
  for (const h of bed.state.hazards) {
    if (h.owner !== 'enemies' || h.own['elite'] !== true || h.own['harm'] !== true || bed.known.includes(h.id)) continue;
    bed.known.push(h.id);
    if (h.tellAt !== tick) continue;
    const card = bed.cards.find((c) => c.heading === h.card);
    if (card && card.acts.some((a) => a.marks.some((m) => m.ends > 0 && m.form === h.own['form']))) continue;
    const same = (l: Laid, a: Ask): boolean => (a.tick === tick && h.phase === 'tell'
      ? l.from === h.liveAt && l.to === h.endAt && JSON.stringify(l.shape) === JSON.stringify(h.shape)
      : l.shape.kind === h.shape.kind && l.to - l.from === h.endAt - h.liveAt);
    expect(bed.asked.some((a) => a.laid.some((l) => same(l, a))), `the ${String(h.own['form'])} of "${h.card ?? h.attack}" laid on tick ${tick} was asked of the way out`).toBe(true);
  }
}

/**
 * THE VIEW A BED STANDS ON, BY NAME (the lead's rule of Dec 5, 2026, 7:55 PM MT, ii: "A test that is not about
 * the view lays its bed at a view of 1 BY NAME, so that it says which view it stands on"). The bed's window is
 * the window itself, the contract's ZOOM_NONE (src/sim/contract/state.ts), whatever the data's
 * `field_zoom_start` holds: the row the ride gives (RunStart.fieldZoomStart) goes before the setting. The bed
 * lays its body at the ground's origin and its window about that origin, and its plays put the rider by the
 * card's own ranges: a closer window about the origin cuts what a card lays by a rider who stands off it, which
 * is the bed's doing and no rule's (in the game the camera rides with the rider). The rule that reads the view
 * (../../../../src/sim/enemies/elites/play.ts, `shown`) is held at the closer view by ./cards-window.test.ts,
 * with the window about the rider.
 */
export const WINDOW_ITSELF = { fieldZoomStart: ZOOM_NONE } as const;

/**
 * The same of a bed this folder does not make (../driver makeBed, the module's own): its window laid anew as
 * the window itself, by the contract's own maker of a view, about the place it stood about. The driver's rider
 * is a stub and writes no view, so it stands so to the test's end.
 */
export function atWindowItself<T extends { state: State }>(bed: T): T {
  const v = bed.state.view;
  bed.state.view = { ...viewAtStart({ ...v.base }, ZOOM_NONE), x: v.x, y: v.y };
  return bed;
}

/**
 * THE BOUND OF A LOOP (the same rule, iii: "A loop in a test has a bound"): a loop that steps a bed until a
 * thing is seen steps no more ticks than a level is long (the data's `level_length_s`). No card, pool or wait
 * of an elite is as long as a level; a loop that reaches the bound throws, and says of what.
 */
export function boundOf(bed: { ctx: { ticks: (s: number) => number } }): number {
  return bed.ctx.ticks(settingNumber('level_length_s'));
}

/** The count of a loop's turns: call it once a turn; the turn past the bound throws, and says of what. */
export function loopBound(bed: { ctx: { ticks: (s: number) => number } }, what: string): () => void {
  let left = boundOf(bed);
  return () => {
    if (left-- <= 0) throw new Error(`${what}: not seen within the level's length, ${boundOf(bed)} ticks`);
  };
}

/** Step while `going` holds, within the bound of a loop. */
export function stepWhile(bed: { ctx: { ticks: (s: number) => number } }, going: () => boolean, step: () => void, what: string): void {
  const turn = loopBound(bed, what);
  while (going()) {
    turn();
    step();
  }
}

/**
 * `veteran`: the bed's level is the first on which the elites wear their veteran trim (ENEMIES-elites.md l.24),
 * by the data's own name of it, and `cards` are the veteran's.
 */
export function makeEliteBed(elite: string, takes = false, veteran = false): EliteBed {
  const f = takes ? makeFixture({ start: WINDOW_ITSELF, modules: { rider: riderModule } }) : makeFixture({ start: WINDOW_ITSELF });
  const { state, ctx, data } = f;
  // The module's own line of a birth (src/sim/enemies/index.ts spawn; contract 3, E2, SpawnRequest.parent): the
  // body names the one that made it. The contract's stand-in leaves it out; a part is known by it.
  const born = f.modules.enemies.spawn;
  f.modules.enemies = {
    ...f.modules.enemies,
    spawn: (s, c, request) => {
      const made = born(s, c, request);
      if (request.parent !== undefined) made.parent = request.parent;
      return made;
    },
  };
  if (veteran) state.meta.level = { ...state.meta.level, level: data.number('elite_veteran_from_level') };
  const links: Link[] = [];
  // Whose link each linked body carries: the bed's own note of what the module keeps as `ai.rallyBy`
  // (src/sim/enemies/index.ts, link), by the bodies' ids. No key of a body's bag.
  const linkedBy = new Map<number, number>();
  const children: Enemy[] = [];
  // The bodies the bed's host calls a Small Child: the bed's own list, no key of the module's.
  const smalls = new Set<number>();
  const body = (id: DataId, form: Enemy['form'], x: number, y: number, radius: number): Enemy => addEnemy(state, {
    body: id, role: 'test', hpClass: 'test', form, owner: 'enemies', pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 },
    radius, hurtRadius: radius, hp: 1, maxHp: 1, spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: true,
    contact: false, contactClass: 'Graze', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {},
    // The keys the module's spawn lays (src/sim/enemies/index.ts): the ones the hand writes, at their rest.
    ai: { st: 'move', until: 0, dx: 0, dy: 0, fx: 1, fy: 0, hz: -1 },
  });
  const radius = data.number('enemy_elite_body_radius_L');
  const found = idByName(elite);
  state.rider.pos = { x: 0, y: 0 };
  state.rider.prev = { x: 0, y: 0 };
  state.rider.vel = { x: 0, y: 0 };
  const e = body(found.id, 'namedElite', 0, 0, radius);
  const bed: EliteBed = {
    ...f, e, links, unlinks: [], escaped: [], gaits: [], children, says: null, may: true, wall: null, hits: [],
    room: true, held: false, places: { took: [], gave: [], refused: [], passed: [], stray: [] }, asked: [], out: () => true, known: [],
    leave: () => {
      elites.leave(state, ctx, e);
      bed.held = false;
    },
    cards: cardsOfElite((s) => ctx.ticks(s), data.stepHz, elite, veteran),
    host: {
      mayStart: () => bed.may,
      // The land's shared count, as the module's owner worded the seam (Dec 3, 2026, 5:42 AM MT): `place` is
      // true while the body holds one and changes nothing; `free` twice does nothing.
      // Keep a way out (the owner's ENEMIES 8, Dec 3, 2026, 8:26 AM MT): the shapes are asked for only when a
      // place is the body's to take, and with no way out no place is taken.
      place: (b, laid) => {
        if (bed.held) return true;
        if (!bed.room) {
          bed.places.refused.push(state.clock.tick);
          return false;
        }
        if (laid) {
          const shapes = [...laid()];
          bed.asked.push({ tick: state.clock.tick, how: 'place', body: b.id, laid: shapes });
          if (!bed.out(shapes, 'place')) return false;
        }
        bed.held = true;
        bed.places.took.push(state.clock.tick);
        return true;
      },
      room: (b, laid) => {
        bed.asked.push({ tick: state.clock.tick, how: 'room', body: b ? b.id : null, laid: [...laid] });
        return bed.out(laid, 'room');
      },
      // A land rule's follow-up, as the owner's frame words it (Host.follow; ENEMIES-behaviours.md l.519): the
      // place first (the body's passes to the effect; a body that holds none needs a free one), then the way
      // out, asked once of the effect, then the effect stands as given. Null, and nothing laid, on either no.
      follow: (b, init) => {
        const tick = state.clock.tick;
        if (!bed.held && !bed.room) {
          bed.places.refused.push(tick);
          return null;
        }
        const laid = [{ shape: init.shape, from: init.liveAt, to: init.endAt }];
        bed.asked.push({ tick, how: 'follow', body: b.id, laid });
        if (!bed.out(laid, 'follow')) return null;
        if (bed.held) {
          bed.held = false;
          bed.places.passed.push(tick);
        }
        return addHazard(state, init);
      },
      free: () => {
        if (!bed.held) {
          bed.places.stray.push(state.clock.tick);
          return;
        }
        bed.held = false;
        bed.places.gave.push(state.clock.tick);
      },
      // No card of the sixteen moves at a gait (a rush is a fixed travel over the strike's time, ENEMIES-elites.md
      // l.177): the one that asks is the band between cards. The module's rule without what slows a body: the
      // gait's share of the knight's riding speed (BALANCE.md, the speed classes), a tick of it.
      stride: (_b, gait) => {
        bed.gaits.push(gait);
        return (data.number(`speed_${gait.toLowerCase()}` as SettingName) * data.number('knight_ride_speed_L_s')) / data.stepHz;
      },
      raw: (cls: DamageClass) => data.number(cls.toLowerCase() as SettingName),
      way: (b, dx) => (bed.wall !== null && dx > 0 && b.pos.x + dx > bed.wall ? Math.max(0, (bed.wall - b.pos.x) / dx) : 1),
      step: (b, dx, dy) => {
        const share = bed.host.way(b, dx, dy);
        b.pos = { x: b.pos.x + dx * share, y: b.pos.y + dy * share };
        return share;
      },
      // No card of the sixteen as built strikes a body, dies of itself or leaves of itself.
      hurt: () => { throw new Error('An elite card asked the host to hurt a body'); },
      perish: () => { throw new Error('An elite card asked the host for its own death'); },
      // A part alone leaves by the hand's word (contract 3A3: the thing a card planted, recalled or broken).
      escape: (b) => {
        if (b.form !== 'part') throw new Error('An elite card asked the host to leave');
        b.gone = true;
        b.targetable = false;
        bed.escaped.push({ id: b.id, tick: state.clock.tick });
      },
      link: (by, targets, until, speedOnly, pushCap) => {
        links.push({ by: by.id, targets: targets.map((t) => t.id), until, speedOnly, ...(pushCap === undefined ? {} : { pushCap }) });
        // The module's own record of a link (src/sim/enemies/hand.ts `linked` reads it), on the bodies the module
        // writes it on: the enemies' own that are not gone (src/sim/enemies/index.ts, link).
        for (const t of targets) {
          if (t.owner !== 'enemies' || t.gone) continue;
          t.ai['rallyUntil'] = until;
          linkedBy.set(t.id, by.id);
        }
      },
      unlink: (by, targets) => {
        bed.unlinks.push({ by: by.id, tick: state.clock.tick, ...(targets ? { targets: targets.map((t) => t.id) } : {}) });
        // The module's record of a link ends with it (src/sim/enemies/frame.ts, Host.unlink: "End every link
        // `by` holds; with `targets`, its links to those bodies alone"; the module's own in
        // src/sim/enemies/index.ts, unlink): off each body `by` linked, of those named or, with none named, of all;
        // and off no body another linked.
        for (const t of targets ?? state.enemies) {
          if (linkedBy.get(t.id) !== by.id) continue;
          delete t.ai['rallyUntil'];
          linkedBy.delete(t.id);
        }
      },
      spawnChild: (id, pos) => {
        const child = body(id, 'helper', pos.x, pos.y, radius);
        children.push(child);
        return child;
      },
      small: (o) => smalls.has(o.id),
    },
    bag: () => bagOf(e, bed.cards.length),
    keys: () => e.ai as unknown as CardKeys,
    rider: (x, y) => {
      state.rider.pos = { x, y };
      state.rider.prev = { x, y };
    },
    regular: (x, y) => body(idByName(walkerOf(found.land)).id, 'regular', x, y, radius),
    named: (name, x, y) => {
      const o = body(idByName(name).id, 'regular', x, y, radius);
      // The health class the roster names the body, as the module's spawn lays it.
      o.hpClass = healthWord(idByName(name).land, name) ?? o.hpClass;
      return o;
    },
    small: (o) => {
      smalls.add(o.id);
      return o;
    },
    step: (n = 1, each) => {
      for (let i = 0; i < n; i++) {
        state.clock.tick += 1;
        // The module's share of a tick (src/sim/enemies/index.ts move): its hazards flip by the clock; then the
        // hand's own tick, before any body thinks (src/sim/enemies/frame.ts).
        for (const h of state.hazards) {
          if (h.owner !== 'enemies') continue;
          if (h.phase === 'tell' && state.clock.tick >= h.liveAt) h.phase = 'live';
          if (h.phase !== 'spent' && state.clock.tick >= h.endAt) h.phase = 'spent';
        }
        elites.tick?.(state, ctx, bed.host);
        e.prev = { x: e.pos.x, y: e.pos.y };
        if (state.clock.tick < e.stunUntil) {
          // The module's share of a held tick (src/sim/enemies/frame.ts, CardKeys): its own `until` and the
          // hazard of its key `hz` move a tick; the hand's `hold` moves the rest.
          const k = bed.keys();
          k.until += 1;
          const first = state.hazards.find((h) => h.id === k.hz);
          if (first && first.phase !== 'spent') {
            first.liveAt += 1;
            first.endAt += 1;
          }
          elites.hold(state, ctx, e);
          bed.says = null;
        } else bed.says = elites.think(state, ctx, e, bed.host);
        actHolds(bed);
        placeHolds(bed);
        wayHolds(bed);
        if (takes) {
          riderModule.takeHits(state, ctx);
          for (const ev of ctx.takeEvents()) if (ev.type === 'riderHit') bed.hits.push({ tick: state.clock.tick, class: ev.class, attack: ev.attack });
        }
        each?.();
        state.hazards = state.hazards.filter((h) => h.phase !== 'spent');
      }
    },
    hazards: () => state.hazards.filter((h) => h.ownerId === e.id),
    // A hazard with an effect never hurts (CONTRACT 3, H4, H5): a slow patch over a place touches no rider.
    touched: (p) => bed.hazards().some((h) => h.phase === 'live' && h.effect === undefined && shapeTouchesRider(h.shape, p, p, data.number('rider_hurt_radius_L'))),
  };
  return bed;
}

/** What a run of one card showed. */
export interface Seen {
  /** Every hazard the card laid: the tick it was laid (`at`) and its two ticks as the list last showed them. */
  laid: { id: number; form: string; attack: string; cls: DamageClass; harm: boolean; group: number; at: number; liveAt: number; endAt: number }[];
  /** The ticks the body stood in each of the module's stages. */
  stages: Record<string, number>;
  /** The tick the card's recovery ended. */
  end: number;
  /** Where the body stood on the last tick the card was under way: after it the band between cards may move him. */
  stood: Vec;
}

export interface Proof {
  heading: string;
  /** Where the rider stands; the elite stands at the ground's origin. */
  rider(n: (key: string) => number): Vec;
  /** What the "When" needs beside the rider's place. */
  setup?(bed: EliteBed, n: (key: string) => number): void;
  /**
   * The marks on the ground on the tell's first tick: from the data where it names the count (a batch, a
   * fan's span and step); else the card's own marks (a count of the card's structure, which the plan words
   * and the data does not name: the form each must have is proved in `after`).
   */
  marks(n: (key: string) => number, card: Card): number;
  /** Places a live shape of the card covers at some tick, and places none covers. A neutral card names none. */
  hits?(n: (key: string) => number): Vec[];
  misses?(n: (key: string) => number): Vec[];
  /** The key of the card's first tell (tell_s when not named). */
  tell?: string;
  /** More to prove of the run. */
  after?(bed: EliteBed, seen: Seen, n: (key: string) => number): void;
}

export type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
export type Moment = Extract<SimEvent, { type: 'enemyBeat' }>;

/** The beats of attacks the bed's elite has sent so far (CONTRACT 3, V1), in order. */
export function beatsOf(bed: EliteBed): Beat[] {
  return bed.ctx.events.filter((x): x is Beat => x.type === 'attackBeat' && x.id === bed.e.id);
}

/** The moments that are no attack the bed's elite has sent so far (CONTRACT 3, V2), in order. */
export function momentsOf(bed: EliteBed): Moment[] {
  return bed.ctx.events.filter((x): x is Moment => x.type === 'enemyBeat' && x.id === bed.e.id);
}

/** True when a cue of the sound's data is fired by the event with the key made of these parts (src/data/sound-triggers.json). */
export function cued(trigger: 'attackBeat' | 'enemyBeat', parts: string[]): boolean {
  const lines = Object.values(soundTriggers.cues as Record<string, { trigger: string; key: string }[]>).flat().filter((l) => l.trigger === trigger);
  return lines.some((l) => {
    const want = l.key.split(SOUND_KEY_JOIN);
    return want.length === parts.length && want.every((w, i) => w === SOUND_KEY_ANY || w === parts[i]);
  });
}

/** A tick no cooldown of a test reaches. */
export const NEVER = Number.MAX_SAFE_INTEGER;
/** The contract's word for a rally's ring, the family's own (R71, NEUTRAL_MARK_KINDS; a card's own word is of this family, O1738). */
const AURA: NeutralMarkKind = 'aura';

/** Start a card of the bed's elite by its heading: the other card waits on its cooldown. */
export function start(bed: EliteBed, heading: string): number {
  const at = bed.cards.findIndex((c) => c.heading === heading);
  expect(at, `the hand holds ${heading}`).toBeGreaterThanOrEqual(0);
  const bag = bed.bag();
  bag.cds = bag.cds.map((_, i) => (i === at ? 0 : NEVER));
  bed.step();
  expect(bag.card, `${heading} begins`).toBe(at);
  return at;
}

/**
 * Run the card under way to its end and until its last mark is gone. A planted zone's own hazard (the Solar
 * Standard's circle, `own.form` 'zone') is no mark of the cast: it lies on for the zone's time after the card,
 * and the ride does not wait for it.
 */
export function runOut(bed: EliteBed, at: number, each?: () => void): Seen {
  // The tell's first tick is the tick the card began on: `start` stepped it.
  const seen: Seen = { laid: [], stages: { [bed.keys().st]: 1 }, end: -1, stood: { ...bed.e.pos } };
  // The module's mark of a site at rest (`own.rest`; the glyph's, laid by the hand through restSite) is no mark
  // of the cast: it shows nothing, and the ride neither notes it nor waits for it.
  const note = (): void => {
    for (const h of bed.hazards()) {
      if (h.own['rest'] === true) continue;
      const known = seen.laid.find((l) => l.id === h.id);
      // A held tick moves a hazard's two ticks: the last the list showed is kept.
      if (known) {
        known.liveAt = h.liveAt;
        known.endAt = h.endAt;
        continue;
      }
      seen.laid.push({ id: h.id, form: String(h.own['form']), attack: h.attack, cls: h.class, harm: h.own['harm'] === true, group: Number(h.own['g']), at: bed.state.clock.tick, liveAt: h.liveAt, endAt: h.endAt });
    }
  };
  note();
  const bag = bed.bag();
  // A bound of the test, not of the game: no card runs as long as the elite's two cooldowns together.
  const most = bed.cards.reduce((sum, c) => sum + c.cooldown, 0);
  for (let i = 0; i < most && (seen.end < 0 || bed.hazards().some((h) => h.own['form'] !== 'zone' && h.own['rest'] !== true) || bag.later.length > 0); i++) {
    bed.step(1, () => {
      note();
      if (seen.end < 0) {
        if (bag.card < 0) seen.end = bed.state.clock.tick;
        else {
          seen.stages[bed.keys().st] = (seen.stages[bed.keys().st] ?? 0) + 1;
          seen.stood = { ...bed.e.pos };
        }
      }
      each?.();
    });
  }
  expect(seen.end, 'the card ends').toBeGreaterThan(0);
  void at;
  return seen;
}

export function prove(p: Proof): { bed: EliteBed; seen: Seen } {
  const n = (key: string): number => eliteNumber(p.heading, key);
  const elite = p.heading.slice(p.heading.indexOf(',') + 1).trim();
  const bed = makeEliteBed(elite);
  const { ctx, state } = bed;
  const card = bed.cards.find((c) => c.heading === p.heading)!;
  expect(card, `the hand holds ${p.heading}`).toBeDefined();
  const tellKey = p.tell ?? 'tell_s';

  // It reads: the card's times are the data's, by key.
  expect(card.acts[0]!.tell).toBe(ctx.ticks(n(tellKey)));
  expect(card.recovery).toBe(ctx.ticks(n('recovery_s')));
  expect(card.cooldown).toBe(ctx.ticks(n('cooldown_s')));
  for (const t of [card.acts[0]!.tell, card.acts[0]!.strike, card.recovery, card.cooldown]) expect(t).toBeGreaterThan(0);

  // It lays its tell: every mark in its tell on the first tick, the first for the card's tell time.
  const r = p.rider(n);
  bed.rider(r.x, r.y);
  p.setup?.(bed, n);
  const at = start(bed, p.heading);
  const began = state.clock.tick;
  const first = bed.hazards();
  expect(first.length, 'marks on the tell\'s first tick').toBe(p.marks(n, card));
  for (const h of first) expect(h.phase).toBe('tell');
  expect(first.some((h) => h.liveAt - began === ctx.ticks(n(tellKey))), 'a mark warns for the card\'s tell').toBe(true);
  expect(bed.keys().st).toBe('tell');
  // CONTRACT 3, E15: the body's `act` reads the tell from its first tick, with the card's heading and the lock.
  expect(bed.e.act).toEqual({ state: 'tell', since: began, until: began + ctx.ticks(n(tellKey)), card: p.heading, dir: { x: bed.keys().fx, y: bed.keys().fy } });
  expect(bed.keys().hz).toBe(first[0]!.id);
  expect(Math.hypot(bed.keys().fx, bed.keys().fy)).toBeCloseTo(1);
  // The land's shared count (ENEMIES-behaviours.md l.38): its place is taken on the tell's first tick.
  expect(bed.places.took, 'a place is taken on the tell\'s first tick').toEqual([began]);
  expect(bed.held).toBe(true);
  // The last tick a mark of the card that hurts lay in its tell or live.
  let lastHarm = canHurtNow(bed) ? began : -1;

  // It hurts where it says, and nowhere before the tell is over.
  const hits = p.hits?.(n) ?? [];
  const misses = p.misses?.(n) ?? [];
  const hit = hits.map(() => false);
  const missed = misses.map(() => false);
  let early = false;
  let neutralLive = false;
  const seen = runOut(bed, at, () => {
    const tick = state.clock.tick;
    if (canHurtNow(bed)) lastHarm = tick;
    const live = bed.hazards().filter((h) => h.phase === 'live');
    if (live.length > 0 && tick < began + ctx.ticks(n(tellKey))) early = true;
    // A slow patch is no mark of a strike: it is live while it slows, and never hurts (CONTRACT 3, H5). Nor is
    // a solid to be: it lies live under its crest while the crest stands, and never hurts (CONTRACT 3B).
    // Nor is a rally's aura: its locked ring stands live through the card's Strike and never hurts (the lead's
    // ruling of Dec 5, 2026, 6:15 AM MT; ./looks.ts ringPrintsAura holds its ticks).
    if (live.some((h) => h.own['harm'] !== true && h.effect !== 'slow' && h.effect !== 'solid' && (h.mark === undefined || markFamilyOf(h.mark.kind) !== AURA))) neutralLive = true;
    hits.forEach((spot, i) => { if (bed.touched(spot)) hit[i] = true; });
    misses.forEach((spot, i) => { if (bed.touched(spot)) missed[i] = true; });
  });
  expect(early, 'nothing is live inside the tell').toBe(false);
  expect(neutralLive, 'a neutral mark never turns live, but an aura in its Strike').toBe(false);
  expect(hit, 'the places the card hurts').toEqual(hits.map(() => true));
  expect(missed, 'the places beside it').toEqual(misses.map(() => false));
  if (hits.length === 0) expect(seen.laid.every((l) => !l.harm), 'a card of no damage lays neutral marks only').toBe(true);

  // One place for the whole card, linked acts and a chained card with it, given back once: on the first tick
  // after the last on which a mark of it that hurts lay in its tell or live ("through last possible damage");
  // a card of no damage, on the strike's first tick ("Non-damaging buffs count while announced", "active
  // spawn cue").
  // A card that leaves the land's rule (the Wolf's Briar Snag) gives nothing back: on that tick its place is
  // the snag's, by the frame's follow (ENEMIES-behaviours.md l.519, "transferring the parent place when one is
  // still held rather than counting twice").
  const over = lastHarm >= 0 ? lastHarm + 1 : began + card.acts[0]!.tell;
  const rule = card.patch !== null && card.patch.rule;
  expect(bed.places.took, 'one place for the whole card').toEqual([began]);
  expect(bed.places.gave, 'the place is given back at the last possible damage').toEqual(rule ? [] : [over]);
  expect(bed.places.passed, 'the place of a card that leaves the land\'s rule passes to it').toEqual(rule ? [over] : []);
  expect(bed.places.refused).toEqual([]);
  expect(bed.held).toBe(false);

  // It sends its beats (CONTRACT 3, V1): a tell for every mark of the first tick, with the mark's class (none
  // for a neutral mark) and the tick it goes live; a strike for every mark that hurts, on the tick it goes
  // live, and one with no hazard for a card that hurts nothing; one recovery. The sound's data holds a cue
  // for the card's tell and one for its strike, keyed by the body, the card's name and the beat.
  const beats = beatsOf(bed).filter((b) => b.attack === card.name);
  const tells = beats.filter((b) => b.beat === 'tell' && b.tick === began);
  expect(tells.map((b) => b.hazard).sort(), 'a tell a mark').toEqual(first.map((h) => h.id).sort());
  for (const b of tells) {
    const l = seen.laid.find((x) => x.id === b.hazard)!;
    expect(b.body).toBe(bed.e.body);
    expect(b.class).toBe(l.harm ? l.cls : 'none');
    expect(b.liveAt).toBe(first.find((h) => h.id === b.hazard)!.liveAt === began + ctx.ticks(n(tellKey)) ? began + ctx.ticks(n(tellKey)) : b.liveAt);
    expect(b.liveAt, 'a tell beat says the tick its own mark goes live').toBe(first.find((h) => h.id === b.hazard)!.liveAt);
    expect(b.liveAt).toBeGreaterThan(began);
  }
  const strikes = beats.filter((b) => b.beat === 'strike');
  // The card's own marks: a chained card's are under its own name, and a pool left on the ground is no strike
  // of the card (the sound's data holds no cue for it).
  const harmful = seen.laid.filter((l) => l.harm && l.attack === card.name && l.form !== 'pool');
  expect(strikes.filter((b) => b.hazard >= 0).map((b) => b.hazard).sort(), 'a strike a mark that hurts').toEqual(harmful.map((l) => l.id).sort());
  for (const b of strikes.filter((x) => x.hazard >= 0)) {
    const l = harmful.find((x) => x.id === b.hazard)!;
    expect(b.tick, 'on the tick it goes live').toBe(l.liveAt);
    expect(b.class).toBe(l.cls);
  }
  expect(strikes.filter((b) => b.hazard < 0).length, 'a card that hurts nothing strikes once, with no hazard').toBe(card.acts[0]!.marks.some((m) => m.cls !== null) ? 0 : 1);
  expect(strikes.length).toBeGreaterThan(0);
  // One recovery for the run: a card that turns into its chained card recovers under that card's name.
  const recoveries = (card.chain ? beatsOf(bed) : beats).filter((b) => b.beat === 'recovery');
  expect(recoveries.map((b) => b.hazard)).toEqual([-1]);
  if (card.acts.length === 1 && !card.chain) expect(seen.end - recoveries[0]!.tick).toBe(card.from === 'start' ? card.recovery - card.acts[0]!.strike : card.recovery);
  // The sound answers the card under its own name: a cue of the data for its tell and one for its strike, keyed by
  // the body, the card's name and the beat (the keys of L032 and L033 were `Lance-Charge` until the data's DV23).
  for (const beat of ['tell', 'strike']) expect(cued('attackBeat', [bed.e.body, card.name, beat]), `a cue for ${card.name}, ${beat}`).toBe(true);

  // It ends: the body is the module's again and the card waits its cooldown from the recovery's end (a card
  // whose effect stays: from that effect's end, which its own test measures).
  expect(bed.keys().st).toBe('move');
  expect(bed.keys().hz).toBe(-1);
  if (card.stays === 0) expect(bed.bag().cds[at]).toBe(seen.end + card.cooldown);
  // Nothing of the cast lies on. A planted zone's own circle does, for the zone's time and no longer: one
  // hazard while the bag holds a zone, none without one, and it hurts nobody.
  // The rest of an own patch's site (the module's mark, `own.rest`; the Witch's glyph, `restsOf` above) lies on
  // for its rest: no mark of the cast, it shows nothing and hurts nobody, and it is of a patch the card lays.
  const rests = bed.hazards().filter((h) => h.phase !== 'spent' && h.own['rest'] === true);
  for (const h of rests) expect([h.attack, h.effect, h.raw, h.mark], 'a rest is the card\'s own patch\'s, shows nothing, hurts nobody').toEqual([card.patch?.of, 'none', 0, undefined]);
  const lies = bed.hazards().filter((h) => h.phase !== 'spent' && h.own['rest'] !== true);
  const zones = lies.filter((h) => h.own['form'] === 'zone');
  expect(lies.length - zones.length).toBe(0);
  expect(zones.map((h) => h.id)).toEqual(bed.bag().zone ? [bed.bag().zone!.hz] : []);
  for (const h of zones) expect([h.effect, h.raw, h.own['harm'], h.endAt]).toEqual(['none', 0, false, bed.bag().zone!.until]);
  if (card.acts.length === 1 && !card.chain) {
    expect(seen.stages['tell']).toBe(card.acts[0]!.tell);
    expect(seen.stages['strike']).toBe(card.acts[0]!.strike);
    expect(seen.stages['recover']).toBe(card.from === 'start' ? card.recovery - card.acts[0]!.strike : card.recovery);
  }
  p.after?.(bed, seen, n);
  return { bed, seen };
}

/** Half of a length: a place inside a shape. */
export function half(x: number): number {
  return x / 2;
}

/** The point at a distance on a bearing given in degrees off the ground's x. */
export function polar(d: number, deg: number): Vec {
  const a = (deg * Math.PI) / 180;
  return { x: d * Math.cos(a), y: d * Math.sin(a) };
}

/** A number of a card by its key (src/data, read by name). */
export type PlayNumber = (key: string) => number;
type N = PlayNumber;
/** One card and where its "When" has the rider, for a test that plays every card of the 32 once. */
export interface Play { heading: string; rider: (n: N) => { x: number; y: number }; setup?: (bed: EliteBed, n: N) => void }

const mid = (n: N): { x: number; y: number } => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 });
const far = (n: N): { x: number; y: number } => ({ x: n('range_L'), y: 0 });
const near = (n: N): { x: number; y: number } => ({ x: half(n('range_L')), y: 0 });
const reach = (n: N): { x: number; y: number } => ({ x: n('reach_L'), y: 0 });
/** A rally needs a body to link: a walker of the caster's land inside its reach. */
const ally = (bed: EliteBed, n: N): void => void bed.regular(half(n('reach_L')), 0);

/** The 32 cards in the plan's order, each with the rider where its "When" has him (as in the card's own test). */
export const PLAYS: readonly Play[] = [
  { heading: 'Shield-Wall Rally, Ironclad Captain', rider: reach, setup: ally },
  { heading: 'Heavy Cleave, Ironclad Captain', rider: near },
  { heading: 'Kennel Call, Houndmaster', rider: mid },
  { heading: 'Chain-Collar Lash, Houndmaster', rider: mid },
  { heading: 'Triple Briar Lunge, Alpha Dire Wolf', rider: mid },
  { heading: 'Pack Snarl, Alpha Dire Wolf', rider: reach, setup: ally },
  { heading: 'Crossed Hex-Wands, Elder Briar Witch', rider: mid },
  { heading: 'Briar Ring Call, Elder Briar Witch', rider: far },
  { heading: 'Acid Stampede, Bile-Belly Troll', rider: mid },
  { heading: 'Belly Belch, Bile-Belly Troll', rider: (n) => ({ x: half(n('near_L')), y: 0 }) },
  { heading: 'Drowned Toll, Coven Mire-Witch', rider: far, setup: ally },
  { heading: 'Mire Grasp, Coven Mire-Witch', rider: mid },
  { heading: 'Obsidian Lance-Charge, Obsidian Scarab-Guard', rider: mid },
  { heading: 'Horn-Toss Fissure, Obsidian Scarab-Guard', rider: mid },
  { heading: 'Solar Standard, Sun-Priestess', rider: reach, setup: ally },
  { heading: 'Sunburst Split-Orb, Sun-Priestess', rider: far },
  { heading: 'Glacial Cleave, Frost Giant Jarl', rider: near },
  { heading: 'Frost-Wake Drag, Frost Giant Jarl', rider: mid },
  { heading: 'Crystal Hail Fan, Blizzard Caller', rider: mid },
  { heading: 'Drift Summon, Blizzard Caller', rider: far },
  { heading: 'Twin-Blade Rush, Dread Champion', rider: far },
  { heading: 'X-Cleave Finish, Dread Champion', rider: far },
  { heading: 'Tri-Orb Barrage, Brimstone Warlock', rider: mid },
  { heading: 'Cinder Muster, Brimstone Warlock', rider: far },
  { heading: 'Glamour Spear-Vault, Huntsman of the Glade', rider: mid },
  { heading: 'Chain-Snare Orbit, Huntsman of the Glade', rider: near },
  { heading: 'Fairy Ring Snare, Armillary Countess', rider: mid },
  { heading: 'Armillary Ring-Volley, Armillary Countess', rider: mid },
  { heading: 'Cardinal Bastion March, Judicator of the Gate', rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: half(n('axis_L')) }) },
  { heading: 'Judgement Halberd-Cross, Judicator of the Gate', rider: (n) => ({ x: half(n('range_L')), y: half(n('range_L')) }) },
  { heading: 'Resonant Chime-Staff, Chime Caller', rider: mid },
  { heading: 'Harmonic Cadence, Chime Caller', rider: reach, setup: ally },
];
