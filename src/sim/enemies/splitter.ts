// The Splitter (game-plan/ENEMIES-behaviours.md l.311 to l.358): a body that walks at the rider as a Swarmer
// does, snaps a short box in front of it, and breaks into children when it is killed. Its cards: Shell Snap
// (the regular), Elite Shell Snap (the elite), Split (either, on death) and Backlog Brood (the elite's second
// group). The snap's box asks Keep a way out (l.39) with the land's place (takePlace below).
// The husk's Recovery (l.344, l.355) is a picture with no rule of the game in it.
import { atan2, cos, sin } from '../../core/math';
import { rosterChild, splitterChildren } from '../../data/index';
import type { SettingName } from '../../data/index';
import { addHazard, firstHit, solidsOf } from '../contract/index';
import type { BoxShape, Ctx, DataId, Enemy, Hazard, JsonObject, State, Vec } from '../contract/index';
import { rosterBody } from './bodies';
import type { Hand, Host, Laid } from './frame';
import { bagOf, bearing, cardBox, clearAt, dist, enter, hazardBy, inProgress, keysOf, lock, over, shapeTouches, spendOwn, strikeClass, takePlace, tierOf } from './hand';
import { leaveSnag } from './landrule';
import { cardOf, classOf, marked, num, tierNum, tougher, unmarked } from './reads';

const ROLE = 'Splitter';
const SNAP = 'Shell Snap, Splitter';
const ELITE_SNAP = 'Elite Shell Snap, elite Splitter';
const SPLIT = 'Split, Splitter on death';
const BROOD = 'Backlog Brood, elite Splitter on death';

/** The words a thing of this hand carries in Hazard.own.hand: a child's birth circle, and the wait of a second group. */
const BIRTH = 'splitter.birth';
const SEED = 'splitter.seed';

/** Only a visible circle holds a live slot. The silent wait holds a brood, not a child. */
export function promisedBrood(state: State): number {
  let slots = 0;
  for (const h of state.hazards) {
    if (h.own['hand'] !== BIRTH || h.own['born'] === true) continue;
    // The clock spends all circles before the hand resolves any of them.
    // A second cue due now must not steal a sibling's still-pending slot.
    if (h.phase === 'tell' || h.endAt === state.clock.tick) slots++;
  }
  return slots;
}

/** The hand's bag on a body: for a child, the brood it is of and the tick it appeared. */
interface Play extends JsonObject { child: boolean; brood: number; bornAt: number }

function playOf(e: Enemy): Play {
  return bagOf<Play>(e, 'splitter', () => ({ child: false, brood: -1, bornAt: -1 }));
}

const headingOf = (e: Enemy): string => (tierOf(e) === 'elite' ? ELITE_SNAP : SNAP);

/** How many attacks of the role may be in progress (l.317, "at most one active, two from LA6 onward"). */
export function snapCap(state: State): number {
  return state.meta.level.land >= num(SNAP, 'capLaterFromLand') ? num(SNAP, 'capLater') : num(SNAP, 'cap');
}

/**
 * The children of a body's Split (l.340, "Two children unless the roster names three"): the count the data's
 * view of the body's own roster lines names (views.rosterChildren, `rosterChild` by the body's name as the
 * rosters write it); for a body the view names no child for, the plan's own lesser count
 * (`splitter_children`, "2").
 */
export function childCount(ctx: Ctx, body: DataId): number {
  return rosterChild(rosterBody(ctx.data, body).name)?.count ?? splitterChildren(false);
}

/**
 * The health class of a child (l.343, "Children are Fodder"; l.347, "Tougher children are Light instead of
 * Fodder"): `tough`, the brood of a tougher Splitter.
 * PICK (the pick 11 of the tier's table, work/reports/enemies_builder.md; l.347 says "Tougher children" and
 * not whose): a child takes the tier of the body it broke from, by that body's own word (./reads.ts, tougher)
 * and no number of the level: the brood of a tougher regular is Light and each child carries the word, the
 * brood of a plain one is Fodder and plain. An elite holds no tier (its card, l.351, names none), so its
 * broods are Fodder on every level. To undo: `tough` false in `died`.
 */
export function childClassOf(tough: boolean): string {
  const said = tough ? /Tougher children are (\w+)/.exec(cardOf(SPLIT).fields['Changes']?.raw ?? '') : /Children are (\w+)/.exec(cardOf(SPLIT).fields['Strike']?.raw ?? '');
  if (!said) throw new Error(`The card "${SPLIT}" names no health class of its children`);
  return said[1]!;
}

/**
 * The health class of a plain brood's child. The name and the two arguments are kept as they stood while the
 * class went by the level's number: the elites' tests ask it so (tests/sim/enemies/elites/rallies.test.ts, on
 * the first level, where the answer does not move); neither argument is read.
 */
export function childClass(_state: State, _ctx: Ctx): string {
  return childClassOf(false);
}

function childRadius(ctx: Ctx, tough: boolean): number {
  return ctx.data.number(`enemy_${childClassOf(tough).toLowerCase()}_body_radius_L` as SettingName);
}

/** The broods under way: those whose birth circles or second group wait, and those with a child alive. */
function broods(state: State): Set<number> {
  const out = new Set<number>();
  for (const h of state.hazards) if (h.own['hand'] === BIRTH || h.own['hand'] === SEED) out.add(h.own['brood'] as number);
  for (const o of state.enemies) if (o.owner === 'enemies' && !o.gone && o.role === ROLE && playOf(o).child) out.add(playOf(o).brood);
  return out;
}

/** A birth circle: a neutral mark that never hurts (l.341, "No red danger cue or harm"), with the child it bears. */
function layBirth(state: State, ctx: Ctx, p: Vec, r: number, brood: number, body: DataId, tell_s: number, tough: boolean): Hazard {
  const end = state.clock.tick + ctx.ticks(tell_s);
  return addHazard(state, {
    ownerId: brood, owner: 'enemies', attack: SPLIT.split(',')[0]!.trim(), class: classOf(SNAP), phase: 'tell',
    shape: { kind: 'circle', x: p.x, y: p.y, r }, liveAt: end, endAt: end, once: true, raw: 0,
    effect: 'none',
    // The brood's tier rides the circle to the birth (the parent is gone by then); a plain brood's holds no word.
    own: { hand: BIRTH, stays: true, effect: 'none', brood, body, born: false, ...(tough ? { tough: true } : {}) },
  });
}

/**
 * The places of a brood (l.340): on the circle of `split_child_offset_L` round the corpse, equally spaced,
 * the first pointing away from the rider; "move an invalid position along that same circle to the nearest
 * clear quarter turn, otherwise skip it".
 * PICK (ENEMIES-behaviours.md l.340 names no order among the quarter turns): a quarter to the one side,
 * then to the other, then the half turn; a place another child of the brood has is not clear.
 */
export function broodPlaces(state: State, ctx: Ctx, corpse: Vec, first: number, count: number, r: number, taken: readonly Vec[] = []): Vec[] {
  const offset = num(SPLIT, 'childOffset_L');
  const quarter = Math.PI / 2;
  const out: Vec[] = [];
  const clear = (p: Vec): boolean => clearAt(state, ctx, p, r) && ![...taken, ...out].some((o) => dist(o, p) < r + r);
  for (let i = 0; i < count; i++) {
    const a = first + (i * (Math.PI + Math.PI)) / count;
    for (const turn of [0, quarter, 0 - quarter, quarter + quarter]) {
      const p = { x: corpse.x + cos(a + turn) * offset, y: corpse.y + sin(a + turn) * offset };
      if (!clear(p)) continue;
      out.push(p);
      break;
    }
  }
  return out;
}

/** The box of a snap in front of a body (l.321, l.332): the card's rectangle from the body's centre along its locked bearing, what hurts and what is told (./hand.ts, cardBox; the keeper's row O778: the capsule that lay in it is gone). */
function boxOf(e: Enemy, heading: string, k: { dx: number; dy: number } = keysOf(e)): BoxShape {
  const len = num(heading, 'boxLength_L');
  return cardBox(e.pos.x, e.pos.y, e.pos.x + k.dx * len, e.pos.y + k.dy * len, num(heading, 'boxWidth_L') / 2);
}

// The whole fixed box needs open floor (l.329), not just the line to the rider.
// A solid either crosses an edge or lies inside. A swept disk would wrongly
// round the ends, blocking a snap with a wall just beyond its far face.
function openBox(state: State, box: BoxShape, dir: Vec): boolean {
  const solids = solidsOf(state);
  if (!solids.length) return true;
  const { x, y, hx, hy, w } = box;
  const nx = -dir.y * w, ny = dir.x * w;
  for (const sign of [-1, 1]) {
    const ax = x + sign * nx, ay = y + sign * ny;
    const bx = x + sign * hx, by = y + sign * hy;
    if (firstHit(solids, ax - hx, ay - hy, ax + hx, ay + hy) ||
        firstHit(solids, bx - nx, by - ny, bx + nx, by + ny)) return false;
  }
  return !solids.some(s => shapeTouches(box, s.shape, 0));
}

/**
 * The warning's clearing (ENEMIES-behaviours.md l.697, "Drop their active and pending hazards and close the
 * arena for the boss"; ENEMIES-bosses.md l.69, "every ordinary enemy on the screen dies at once"): a brood
 * that has not risen is a pending effect of a body the field no longer holds. Its circles and a second
 * group's wait are spent and bear nothing: no child rises into the warning or the fight (MEASURED before
 * this, Dec 3, 2026, 11:08 PM MT: a Splitter of each land killed two ticks before the clearing left two or
 * three children on the field after it).
 */
export function broodsCleared(state: State): void {
  for (const h of state.hazards) {
    // Spent, it leaves the list in this tick's clean-up, before the births of the next are asked (tick).
    if (h.own['hand'] === BIRTH || h.own['hand'] === SEED) h.phase = 'spent';
  }
}

export const splitter: Hand = {
  // O158 (Hand.anew): a child of a brood is a child of it after a take-up (it splits no more, l.343, and its
  // brood stands in the count of the broods, l.340), with the tick it appeared; a body that is no child
  // starts as one newly born.
  anew(_state: State, _ctx: Ctx, e: Enemy, old: JsonObject): void {
    const was = old['splitter'] as Play | undefined;
    if (was !== undefined && was.child) e.ai['splitter'] = { child: true, brood: was.brood, bornAt: was.bornAt };
  },

  // The body stays planted for the tell of its close strike or its shot (ENEMIES-behaviours.md l.36), and
  // for the strike. The Recovery takes the class's push.
  // PICK (the manager's BUILD-31, item 7 (f), names a regular's cone strike; the Shell Snap is a box whose
  // card says "The feet anchor does not advance", l.321): read as a pose written planted, as the Hook's and the
  // Back Kick's. To undo: `keysOf(e).st === 'tell'` alone.
  planted: (e: Enemy): boolean => keysOf(e).st === 'tell' || keysOf(e).st === 'strike',

  // The card under way, for the module's copy into Enemy.act (contract 3, E15).
  card: (_ctx: Ctx, e: Enemy): string => headingOf(e),

  plays(e: Enemy): boolean {
    return e.role === ROLE && tierOf(e) !== null;
  },

  // The Shell Snap of a body it lays no mark for (l.318): the fixed box, as the strike lays it below.
  told(state: State, ctx: Ctx, e: Enemy) {
    const k = keysOf(e);
    if (k.st !== 'tell' || hazardBy(state, k.hz)) return [];
    const heading = headingOf(e);
    return [{ shape: boxOf(e, heading), ticks: ctx.ticks(num(heading, 'strike_s')) }];
  },

  /** The births: a circle whose tell is over bears its child; a second group whose wait is over lays its circle. */
  tick(state: State, ctx: Ctx, host: Host): void {
    const tick = state.clock.tick;
    for (const h of [...state.hazards]) {
      if (h.shape.kind !== 'circle' || tick < h.endAt || h.own['born'] === true) continue;
      const brood = h.own['brood'] as number;
      const body = h.own['body'] as DataId;
      const tough = h.own['tough'] === true;
      if (h.own['hand'] === BIRTH) {
        h.own['born'] = true;
        h.phase = 'spent';
        // "If capped, reduce the new brood instead of creating an invisible wait" (l.340): no child, no wait.
        const child = host.spawnChild(body, { x: h.shape.x, y: h.shape.y }, null, { hpClass: childClassOf(tough), of: brood, ...(tough ? { tough: true } : {}) });
        if (!child) continue;
        const play = playOf(child);
        play.child = true;
        play.brood = brood;
        play.bornAt = tick;
      } else if (h.own['hand'] === SEED) {
        // Backlog Brood's second cue (l.351): "choose one unused legal point around the same corpse"; "If
        // capped or blocked, skip the second group".
        // PICK (ENEMIES-behaviours.md l.351 names no place among the unused points): the points midway
        // between the first group's, in the first group's order.
        h.own['born'] = true;
        h.phase = 'spent';
        if (host.broodRoom?.() === 0) continue;
        const r = childRadius(ctx, tough);
        const count = h.own['count'] as number;
        const first = (h.own['first'] as number) + Math.PI / count;
        // Older pending seeds have no record of the first tell's actual
        // positions. Children may have moved or died since then.
        const taken = (h.own['taken'] ?? []) as { x: number; y: number }[];
        const places = broodPlaces(state, ctx, { x: h.shape.x, y: h.shape.y }, first, count, r, taken).slice(0, num(BROOD, 'secondChildren'));
        const laid = places.map((p) => layBirth(state, ctx, p, r, brood, body, num(BROOD, 'secondTell_s'), tough));
        // The second cue says its moment (l.352, "Two separate split or chitter cues, the second quieter
        // from beneath the crust"; row O1380, the lead's order of Dec 5, 2026, 1:31 AM MT: "a signal of the
        // rules for the SECOND cue of Backlog Brood"): one beat on the tick its circles are laid; none where
        // the group is skipped (l.351, "If capped or blocked, skip the second group").
        // PICK (the plan names the cue and no event; the first cue rides enemyBeat 'split', whose list of
        // beats is the contract's and holds no second): an attackBeat of the attack's own name, as the Dead
        // Fuse says its pop (./sapper.ts): the beat 'tell', the class 'none' (l.341, "No red danger cue or
        // harm"), the dead elite's number and data id, the corpse's place, the tick the child rises as
        // liveAt, and as its hazard this wait, the one mark that holds the attack's name (the contract's
        // attackBeat: "`attack` the name Hazard.attack holds"). To undo: take the emit away.
        if (laid.length > 0) {
          ctx.emit({ type: 'attackBeat', id: brood, hazard: h.id, body, attack: h.attack, class: 'none', beat: 'tell', pos: { x: h.shape.x, y: h.shape.y }, liveAt: laid[0]!.liveAt });
        }
      }
    }
  },

  think(state: State, ctx: Ctx, e: Enemy, host: Host) {
    const k = keysOf(e);
    const play = playOf(e);
    const tick = state.clock.tick;
    if (play.child) {
      // A Small Child (l.343): it rises, then walks at the rider with no attack; no contact in its grace.
      if (tick < play.bornAt + ctx.ticks(num(SPLIT, 'childGrace_s'))) e.contact = false;
      if (tick >= play.bornAt + ctx.ticks(num(SPLIT, 'rise_s'))) return 'free';
      e.vel = { x: 0, y: 0 };
      return 'busy';
    }
    const heading = headingOf(e);
    // A barrier can rise after lock. Drop the bite rather than moving its
    // warning or laying a snag on the other side of the obstruction.
    if ((k.st === 'tell' || k.st === 'strike') && !openBox(state, boxOf(e, heading), { x: k.dx, y: k.dy })) {
      const clamp = hazardBy(state, k.hz);
      if (clamp) clamp.phase = 'spent';
      enter(state, ctx, e, 'recover', num(heading, 'recovery_s'));
      return 'busy';
    }
    if (k.st === 'tell') {
      e.vel = { x: 0, y: 0 };
      if (!over(state, e)) return 'busy';
      // S1 (l.321, l.332): the fixed box closes; "The feet anchor does not advance."
      enter(state, ctx, e, 'strike', num(heading, 'strike_s'));
      if (!hazardBy(state, k.hz)) {
        const cls = strikeClass(state, ctx, e, classOf(heading));
        const shape = boxOf(e, heading);
        const none = unmarked(heading, tierOf(e) === 'regular', shape, tick);
        k.hz = addHazard(state, {
          ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: cls, phase: 'live',
          shape, liveAt: tick, endAt: k.until, once: true, raw: host.raw(cls), own: {},
          ...(none ? { mark: none } : {}),
        }).id;
      }
      return 'busy';
    }
    if (k.st === 'strike') {
      if (over(state, e)) {
        enter(state, ctx, e, 'recover', num(heading, 'recovery_s'));
        // Briar Snags (l.539, "Once per completed ... Shell Snap strike ... Clamp box far-face midpoint"):
        // the middle of the box's far side, its length along the locked bearing from the feet.
        const len = num(heading, 'boxLength_L');
        const far = { x: e.pos.x + k.dx * len, y: e.pos.y + k.dy * len };
        leaveSnag(state, ctx, host, e, far);
        // The land rules of the list: the same point, the snap's locked bearing.
        host.ended?.(e, { at: far, dir: { x: k.dx, y: k.dy }, card: heading, blocked: false });
      }
      return 'busy';
    }
    if (k.st === 'recover') {
      if (!over(state, e)) return 'busy';
      // PICK (ENEMIES-behaviours.md l.317 gives the regular's `cooldown_s` no start; l.329 gives the elite's
      // "after recovery"): both run from the recovery's end.
      k.cds[0] = tick + ctx.ticks(tierOf(e) === 'elite' ? num(heading, 'cooldown_s') : tierNum(e, heading, 'cooldown_s'));
      k.st = 'move';
      k.hz = -1;
      return 'free';
    }
    // "Rider at most 0.75 L in front" (l.317): a body that walks faces the rider, so in front is in range.
    if (tick < k.cds[0]! || inProgress(state, ROLE) >= snapCap(state) || !host.mayStart(e)) return 'free';
    const inRange = (): boolean => {
      if (dist(e.pos, state.rider.pos) > num(heading, 'range_L')) return false;
      const dir = bearing(e.pos, state.rider.pos, { x: k.fx, y: k.fy });
      return openBox(state, boxOf(e, heading, { dx: dir.x, dy: dir.y }), dir);
    };
    // Keep a way out (l.39): the box where it would be locked, from the tell's end through the strike, read
    // from where the body stands when it is asked.
    const laid = (): Laid[] => {
      const to = bearing(e.pos, state.rider.pos, { x: k.fx, y: k.fy });
      const from = tick + ctx.ticks(num(heading, 'tell_s'));
      return [{ shape: boxOf(e, heading, { dx: to.x, dy: to.y }), from, to: from + ctx.ticks(num(heading, 'strike_s')) }];
    };
    // A land rule's start, before the body's own feet are tested (Host.ruleStart; Fae Glamour, l.593).
    const took = host.ruleStart?.(e, () => (inRange() ? laid() : null)) ?? 'none';
    if (took === 'step') {
      e.vel = { x: 0, y: 0 };
      return 'busy';
    }
    // A rule that waits for a place ('wait'): no snap on this tick, the body walks on.
    if (took === 'wait' || !inRange()) return 'free';
    // The land's place, asked last (Host.place; ENEMIES-behaviours.md l.38).
    const aim = bearing(e.pos, state.rider.pos, { x: k.fx, y: k.fy });
    if (!takePlace(host, e, laid)) return 'free';
    lock(e, aim);
    e.vel = { x: 0, y: 0 };
    enter(state, ctx, e, 'tell', num(heading, 'tell_s'));
    k.hz = -1;
    // No ground mark for a regular (l.318); the Clamp box for an elite (l.319, l.330).
    if (marked(heading, tierOf(e) === 'regular')) {
      const cls = strikeClass(state, ctx, e, classOf(heading));
      k.hz = addHazard(state, {
        ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: cls, phase: 'tell',
        shape: boxOf(e, heading), liveAt: k.until, endAt: k.until + ctx.ticks(num(heading, 'strike_s')), once: true, raw: host.raw(cls), own: {},
        // The card's rectangle is the mark and what hurts (the manager's BUILD-36; boxOf).
        mark: { kind: 'clamp', shape: boxOf(e, heading), from: state.clock.tick },
      }).id;
    }
    return 'busy';
  },

  /**
   * Split and Backlog Brood (l.340, l.351): "Once on lethal damage". The birth circles are laid where the
   * children will rise; the elite's second group waits its gap after the first group's rise.
   */
  died(state: State, ctx: Ctx, e: Enemy, host: Host): void {
    // A child never splits (l.343).
    if (playOf(e).child) return;
    // PICK (ENEMIES-behaviours.md l.340, "Up to two active broods ... If capped, reduce the new brood"): at
    // the cap of broods the new brood is reduced to none; under it, the host's own cap takes child by child.
    if (broods(state).size >= num(SPLIT, 'broodCap')) return;
    // The brood's tier is its parent's (childClassOf): a regular's own word; an elite holds none.
    const tough = tierOf(e) !== 'elite' && tougher(e);
    const r = childRadius(ctx, tough);
    const count = childCount(ctx, e.body);
    const away = bearing(state.rider.pos, e.pos, { x: keysOf(e).fx, y: keysOf(e).fy });
    const first = atan2(away.y, away.x);
    const places = broodPlaces(state, ctx, e.pos, first, count, r).slice(0, host.broodRoom?.(e) ?? count);
    for (const p of places) layBirth(state, ctx, p, r, e.id, e.body, num(SPLIT, 'tell_s'), tough);
    // Contract 3, V2: the body splits, on the tick its brood's circles are laid.
    if (places.length > 0) ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'split' });
    if (tierOf(e) !== 'elite') return;
    // "Reserve one brood place through both groups. Start the second cue 0.55 s after the first strike ends"
    // (l.351). The wait has no body to stand in and the module no bag of its own in the state: it is a
    // mark of no size at the corpse, which hurts nothing and shows nothing.
    const end = state.clock.tick + ctx.ticks(num(SPLIT, 'tell_s')) + ctx.ticks(num(SPLIT, 'rise_s')) + ctx.ticks(num(BROOD, 'secondGap_s'));
    addHazard(state, {
      ownerId: e.id, owner: 'enemies', attack: BROOD.split(',')[0]!.trim(), class: classOf(SNAP), phase: 'tell',
      shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: 0 }, liveAt: end, endAt: end, once: true, raw: 0,
      effect: 'none',
      own: { hand: SEED, stays: true, effect: 'none', brood: e.id, body: e.body, born: false, first, count,
        taken: places.map(({ x, y }) => ({ x, y })) },
    });
  },

  hold(_state: State, _ctx: Ctx, e: Enemy): void {
    // One hazard, the module's to shift (ai.hz). A child's rise and its grace are clocks of the child and
    // stand with it (BALANCE-build.md l.94, LR80; the lead's ruling of Dec 5, 2026, 4:49 AM MT).
    const play = playOf(e);
    if (play.child && play.bornAt >= 0) play.bornAt += 1;
  },

  leave(state: State, _ctx: Ctx, e: Enemy): void {
    spendOwn(state, e);
  },
};
