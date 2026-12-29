// Outrider Fork: the signature of the Sand-Khan of the Jackals, the Warlord of the Scorched Wastes (land 4).
// Its card: game-plan/boss-cards/LA4-scorched-wastes.md l.156 to l.162.
//
//   Sees    (l.157) "On W1 (Outrider Summons), two paired neutral tan sand-ripple trails race inward from the
//                    ring wall for `sandkhan.fork_trail_s` = 1.6 s to two entry marks 4.0 L left and right of
//                    the Khan, forming a readable V-fork split around the rider's last flank (both entry
//                    marks at least 2.0 L from the rider). Each arm delivers one named Jackal Outrider (a
//                    Jackal Raider carrying a small bronze pennant linked to the Khan's sun-disc standard by
//                    a thin, harmless gold tether-ribbon ...) plus one regular guard within
//                    `boss_helper_cap` = 6."
//   Happens (l.158) "While either Outrider lives, both flanks keep their banner guard aura. If the rider
//                    kills either linked Jackal Outrider within `sandkhan.fork_window_s` = 4.0 s of arrival
//                    (before W2 fires), the snapped tether collapses the opposite flank's banner guard buff,
//                    pauses that opposite flank's guards for 1.0 s, cancels the upcoming W2 haste if queued
//                    next, and drops the Sand-Khan into a Broken-Flank opening for `sandkhan.fork_open_s` =
//                    2.0 s, open (`open_bonus_boss`)."
//   Can do  (l.159) "Read the V-fork sand ripples before the guards arrive, cut inside the fork toward the
//                    nearer Outrider, and burst that tethered Outrider down before W2 fires to collapse the
//                    flank and open the Khan directly."
//   Never   (l.160) "Never spawns a sand trail or Outrider on top of the rider (always 2.0 L clear); never
//                    deals damage from the sand trails or tether-ribbons; never awards experience, gold or
//                    chests for Outriders or guards (LR1)."
//   The stronger form (l.162): "Added attack: Dune Phalanx (W4) slotted after Sun-Disc Flare" (the role's
//                    loop of the stronger form).
//
// What it gives the role: at a call's lock, the fork's two entry marks and the neutral trails that run to
// them (`marksOf`); at the call's strike, who steps out at each mark, a Jackal Raider as the arm's Outrider
// and then a regular guard (`guardAt`; the keeper's row O2379); every tick, which guards of the last call
// came by which arm, which are its Outriders,
// whether their window stands, and whether one fell in it (`tick`); and, once one fell, the Broken-Flank
// opening with what the snapped tether takes from the opposite flank (`staggers`).
// Its state: the arms of the call under way, the guards of the fork by their arm, the Outriders' ids, the
// tick they arrived, whether the window is shut, whether the tether snapped, the guards of the broken flank.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
// Where no arm of the fork can be laid clear of the rider the kit's own entry marks stand, the Outriders are
// the first Jackal Raiders of the call, as many as the fork has arms, and a snapped tether opens the Khan and
// takes the Roar's haste, no flank's glow and no pause (no flank is known).
//
// What the broken flank's guards do (l.158): the role keeps the fallen glow and the pause in its bag
// (`noGlow`, `paused`). Since OWED O297 the role writes the pause on each paused guard (warlord.ts, its
// head): no attack begun (`Enemy.holdAttackUntil`) and the tick the pause ends (`Enemy.pausedUntil`), on
// which the guard stands still (`pausedAt`, src/sim/enemies/index.ts, pursue). Nothing of it waits here.
//
// WAITS:
// - The tether-ribbon and the pennant (l.157): the picture's; `riders` in this signature's state names the
//   two bodies.
import { cos, sin, hypot, PI, TAU } from '../../core/math';
import type { BossFight, Ctx, Json, Shape, State, Vec } from '../contract/index';
import { sayMoment } from './beats';
import { groundAt } from './grounds';
import { laySignOwn, namedOrNull, signOwn } from './role';
import type { Signature } from './role';
import { warlordKit, warlordOwn } from './warlord';
import type { Stagger, WarlordSeams } from './warlord';

/** The key of fight.own this signature keeps its state under. */
export const OUTRIDER_FORK_KEY = 'warlord.la4';

/** The name on the land card (l.156). */
export const OUTRIDER_FORK = 'Outrider Fork';

/**
 * The word of the fork's trails among the fight's grounds (the contract's FightGround.kind, "an open word
 * its owner gives and lists"; l.157 "two paired neutral tan sand-ripple trails race inward from the ring
 * wall"): one ground a trail while it runs, a line from the wall's point to the arm's entry mark, shown by
 * the role (warlord.ts, WarlordSeams.marksOf's `ground`; the mapper's row O2238).
 * PICK (l.157 names the trails and no word of the picture's): 'forkTrail', after the data's name of their
 * time, `sandkhan.fork_trail_s`.
 */
export const FORK_TRAIL_KIND = 'forkTrail';

export type ForkOwn = {
  /** Every guard this signature has seen in the role's bag. */
  seen: number[];
  /** The entry marks of the fork laid at the last call's lock, each with its arm (0 left, 1 right); none: the kit's marks stand. */
  fork: { x: number; y: number; arm: number }[];
  /** The guards of the fork that stands, each with the arm it came by; -1 where no fork was laid. */
  flank: { id: number; arm: number }[];
  /** The guards of the flank the snapped tether broke: asked of the role with the opening, then empty. */
  broken: number[];
  /** The Outriders of the fork that stands: the ids of their bodies. */
  riders: number[];
  /** Those of them whose ribbon has parted: each fell, and its chime is said. */
  parted: number[];
  /** The tick the fork's Outriders arrived; -1 before the first. */
  from: number;
  /** True once the fork's window is shut: its time ran out, W2 fired, or the tether snapped. */
  shut: boolean;
  /** True from the tick an Outrider fell in the window to the tick the opening is given. */
  snapped: boolean;
};

export function forkOwn(fight: BossFight): ForkOwn {
  return signOwn<ForkOwn>(fight, OUTRIDER_FORK_KEY);
}

/** The fork's two arms (l.157 "two ... trails", "left and right of the Khan"). */
const ARMS = ['left', 'right'] as const;

/** The body of an Outrider, by the card's word (l.157 "a Jackal Raider carrying a small bronze pennant"). */
const OUTRIDER_BODY = 'Jackal Raider';

/** The bodies of the regular guards, in the card's order (l.148 "Sand Skitterer or Sandstone Golem"). */
const REGULAR_BODIES = ['Sand Skitterer', 'Sandstone Golem'] as const;

/** What the role hands a seam beside the state: the contract's Ctx, by the seam's own word. */
type SeamCtx = Parameters<NonNullable<WarlordSeams['guardAt']>>[1];

/**
 * The roster's word of the behaviour of one of this land's bodies, by its shown name: the word the role
 * asks the frame for a helper by (warlord.ts, callGuards). Null where the land's roster has no such body.
 */
function kindOf(state: State, ctx: SeamCtx, name: string): string | null {
  const roster = ctx.data.tables.rosters.find((l) => l.number === state.meta.level.land);
  return roster?.bodies.find((b) => b.name === name)?.fields['Behaviour']?.raw ?? null;
}

const lives = (state: State, id: number): boolean => state.enemies.some((e) => e.id === id && !e.gone && e.hp > 0);

/** A quarter turn: his left and his right of the way he faces. */
const QUARTER = PI / 2;

const far = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);

/** The arm of the fork whose entry mark a place lies nearest; -1 where no fork is laid. */
function armOf(fork: ForkOwn['fork'], p: Vec): number {
  let arm = -1;
  let near = Infinity;
  for (const m of fork) {
    const away = far(p, m);
    if (away < near) {
      near = away;
      arm = m.arm;
    }
  }
  return arm;
}

/** How far a place lies from a line between two places. */
function offLine(p: Vec, a: Vec, b: Vec): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = dx * dx + dy * dy;
  const t = len > 0 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len)) : 0;
  return far(p, { x: a.x + dx * t, y: a.y + dy * t });
}

/**
 * The body radius of the largest guard a call of this land brings: of the land's regular of each of the
 * kit's guards' behaviours (warlord.ts, warlordKit), the radius of its health class (the settings
 * enemy_<class>_body_radius_L, as src/sim/enemies/bodies.ts reads a regular's). Nothing where the land has
 * no such body or the data no such radius. Asked once at a call's lock.
 */
function largestGuard(state: State, ctx: Ctx): number {
  const land = state.meta.level.land;
  const roster = ctx.data.tables.rosters.find((l) => l.number === land);
  let most = 0;
  for (const behaviour of warlordKit(ctx.data, land).guards) {
    const body = roster?.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour);
    const size = body?.fields['Stats']?.classes?.['health']?.class;
    const radius = size ? namedOrNull(ctx.data, `enemy_${size.toLowerCase()}_body_radius_L`) : null;
    if (radius !== null && radius > most) most = radius;
  }
  return most;
}

/** A rider cutting inside the fork can divert a Jackal to the nearest safe
 * wall point. Move only the displayed trail and paired marks; always predict
 * from the original call, never from the previous picture's detour. */
export function showForkEntries(state: State, ctx: Ctx, fight: BossFight,
  arrival: (kind: string, mark: Vec) => Vec | null): void {
  const { marks, trails } = warlordOwn(fight);
  const ids = trails?.grounds;
  const told = fight.entryMarks;
  if (!ids?.length || !told || marks.length !== ids.length * 2) return;
  const kind = kindOf(state, ctx, OUTRIDER_BODY);
  if (!kind) return;
  ids.forEach((id, i) => {
    const trail = groundAt(fight, id);
    if (trail?.kind !== FORK_TRAIL_KIND || trail.shape.kind !== 'capsule') return;
    const mark = marks[i]!;
    const p = arrival(kind, mark) ?? mark;
    trail.shape.x1 = p.x;
    trail.shape.y1 = p.y;
    told.marks[i] = { ...p };
    told.marks[i + ids.length] = { ...p };
  });
}

/** Outrider Fork, for the Warlord's role: `warlord(frame, [outriderFork()])`. */
export function outriderFork(): Signature<WarlordSeams> {
  return {
    land: 4,
    role: 'Warlord',
    name: OUTRIDER_FORK,
    key: OUTRIDER_FORK_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: ForkOwn & Record<string, Json> = { seen: [], fork: [], flank: [], broken: [], riders: [], parted: [], from: -1, shut: true, snapped: false };
        laySignOwn(fight, OUTRIDER_FORK_KEY, own);
      },

      /**
       * Sees (l.157): the V-fork. Asked by the role at the lock of its Call to Arms; the role brings a mark
       * beyond the ring wall to the wall and leaves out one nearer the rider than its card's own length.
       * PICK (l.157 "4.0 L left and right of the Khan" names no line they are left and right of): of the way
       * he faces at the lock, the line to the rider (the role's `aim`); arm 0 is his left.
       * PICK (l.157 "race inward from the ring wall ... forming a readable V-fork" names no place of the wall):
       * both trails start at one place, the wall straight behind him, and part to the two marks: a V, its
       * point on the wall, he inside it. A trail is its middle line (the card names no width): no hazard.
       * PICK (l.160 "Never spawns a sand trail or Outrider on top of the rider (always 2.0 L clear)" names no
       * cure): an arm whose mark or whose trail comes nearer the rider than `sandkhan.fork_clear_L` is left out
       * whole, mark and trail; with no arm left the kit's own marks stand (ENEMIES-bosses.md l.490).
       * PICK (l.157 "Each arm delivers one named Jackal Outrider ... plus one regular guard"; the role steps
       * one guard out of each mark, warlord.ts callGuards): each arm's mark is given twice, the arms in turn,
       * so that the first guard of each arm comes before a second of either.
       * NO MARK WHERE A GUARD CANNOT STAND (the keeper's row O2753; the lead's bb43 of Dec 10, 2026, 2:39 PM
       * MT: "a mark no guard can stand on told on a free place or left out"; ENEMIES-behaviours.md l.29 "Skip
       * blocked or unsafe points"). A guard is born at the field's nearest free place to its mark
       * (src/sim/enemies/index.ts, spawn), so a mark on a solid was told where no guard came. An arm whose
       * own point is a free place for the land's largest guard (the field's own word, freePlace: the place
       * comes back as it is) is laid as it always was: not a bit of a ride moves where none is covered.
       * PICK (l.157 "4.0 L left and right of the Khan" names no cure for a covered point): the mark walks
       * round him at the card's length, in steps of that guard's body, to the nearest place of its own side
       * that is free and whose trail is clear of the rider, the way to the wall behind him before the way to
       * the rider; its own side is its half of the turn about him, less a step at each end (the arms never
       * meet before or behind him). With no such place the arm is left out whole, mark and trail, as an arm
       * not clear of the rider is; with no arm left the kit's own marks stand. To undo: take the walk out and leave a covered arm out.
       * An arm whose own point is not clear of the rider is left out as before and walks nowhere (the PICK
       * of l.160 above). A field with no such word, or a land with no guard's body, lays every arm as before.
       */
      marksOf(state, ctx, fight, body) {
        const own = forkOwn(fight);
        own.fork = [];
        const ring = fight.ring;
        if (!ring) return null;
        const sideL = ctx.data.number('sandkhan.fork_side_L');
        const clearL = ctx.data.number('sandkhan.fork_clear_L');
        const aim = warlordOwn(fight).aim;
        const rider = state.rider.pos;
        const toWall = (p: Vec): Vec => {
          const out = far(p, ring);
          return out > ring.r && out > 0 ? { x: ring.x + ((p.x - ring.x) / out) * ring.r + 0, y: ring.y + ((p.y - ring.y) / out) * ring.r + 0 } : { x: p.x + 0, y: p.y + 0 };
        };
        // The wall straight behind him: back along his facing from where he stands to the ring's edge.
        const ux = -cos(aim);
        const uy = -sin(aim);
        const ox = body.pos.x - ring.x;
        const oy = body.pos.y - ring.y;
        const along = ox * ux + oy * uy;
        const reach = -along + Math.sqrt(Math.max(0, along * along - (ox * ox + oy * oy) + ring.r * ring.r));
        const point = { x: body.pos.x + ux * reach + 0, y: body.pos.y + uy * reach + 0 };
        const neutral: Shape[] = [];
        const free = ctx.modules.field.freePlace;
        const bodyR = free ? largestGuard(state, ctx) : 0;
        const stands = (p: Vec): boolean => {
          if (!free || bodyR <= 0) return true;
          const to = free(state, ctx, p, bodyR);
          return to.x === p.x && to.y === p.y;
        };
        const at = (turn: number): Vec => toWall({ x: body.pos.x + cos(turn) * sideL, y: body.pos.y + sin(turn) * sideL });
        // The mark is its trail's end: a trail clear of him has its mark clear of him.
        const clear = (p: Vec): boolean => offLine(rider, point, p) >= clearL;
        const share = TAU / ARMS.length;
        ARMS.forEach((_, arm) => {
          const turn = aim + (arm === 0 ? QUARTER : -QUARTER);
          let mark: Vec | null = at(turn);
          if (!clear(mark)) return;
          if (!stands(mark)) {
            mark = null;
            const step = bodyR / sideL;
            // The way to the wall behind him: on from his left, back from his right.
            const back = arm === 0 ? 1 : -1;
            for (let n = 1; mark === null && (n + 1) * step <= share / 2; n++) {
              for (const way of [back * n, -back * n]) {
                const p = at(turn + way * step);
                if (clear(p) && stands(p)) {
                  mark = p;
                  break;
                }
              }
            }
            if (mark === null) return;
          }
          own.fork.push({ x: mark.x, y: mark.y, arm });
          neutral.push({ kind: 'capsule', x0: point.x, y0: point.y, x1: mark.x, y1: mark.y, r: 0 });
        });
        if (own.fork.length === 0) return null;
        const once = own.fork.map((m) => ({ x: m.x, y: m.y }));
        return { marks: [...once, ...once], neutral, trailS: ctx.data.number('sandkhan.fork_trail_s'), ground: FORK_TRAIL_KIND };
      },

      /**
       * Sees (l.157 "Each arm delivers one named Jackal Outrider (a Jackal Raider carrying a small bronze
       * pennant ...) plus one regular guard within `boss_helper_cap` = 6"; l.148 "two linked Jackal
       * Outriders and up to two regular guards (Sand Skitterer or Sandstone Golem, cap 6) burst out at the
       * V-fork marks"): who steps out at a mark. Asked by the role at the call's strike, for each entry mark
       * in the marks' order while the cap leaves room (warlord.ts, WarlordSeams.guardAt). The fault this
       * cures (the keeper's row O2379): the role chose every guard by the kit's rule (ENEMIES-bosses.md
       * l.105, the rule "where a land card does not name a boss's helpers"), and this card names them.
       * At the first mark of an arm that has brought no Outrider in this call: a Jackal Raider. At every
       * other mark: a regular guard. The guards of this call are those of the role's bag this signature has
       * not yet seen (`tick`); one came by the arm whose mark it stands nearest, as `tick` reads it. Where no
       * fork was laid (the file's head) the first marks asked are the Outriders', as many as the fork has
       * arms.
       * PICK (l.148 "Sand Skitterer or Sandstone Golem" names no rule between the two): of the two the one
       * the Khan has fewer of standing, the Sand Skitterer where they stand even: the kit's own order
       * (ENEMIES-bosses.md l.105 "one of each kind comes before a second of any, in the order Swarmer, Pack
       * Flanker, Heavy"). It is named here and not left to the kit's rule, which brings a Pack Flanker, a
       * second Jackal Raider with no pennant, where two of each regular guard stand. To undo: answer null at
       * a regular guard's mark.
       * PICK (l.148 "two linked Jackal Outriders and up to two regular guards (..., cap 6)", l.157 "plus one
       * regular guard within `boss_helper_cap`" give the cap to the regular guards and name no Outrider it
       * leaves out): the Outriders come first, in the marks' order; where the cap leaves room for fewer
       * guards than the fork has arms the first arms laid bring theirs.
       * A land whose roster has no Jackal Raider answers nothing: the kit's rule stands at every mark.
       */
      guardAt(state, ctx, fight, _body, mark) {
        const outrider = kindOf(state, ctx, OUTRIDER_BODY);
        if (outrider === null) return null;
        const own = forkOwn(fight);
        const bag = warlordOwn(fight);
        const called = bag.guards.filter((g) => !own.seen.includes(g.id) && g.kind === outrider);
        let brought: boolean;
        if (own.fork.length > 0) {
          const arm = armOf(own.fork, mark);
          brought = called.some((g) => {
            const at = state.enemies.find((e) => e.id === g.id);
            return at !== undefined && armOf(own.fork, at.pos) === arm;
          });
        } else {
          brought = called.length >= ARMS.length;
        }
        if (!brought) return outrider;
        let regular: string | null = null;
        let fewest = Infinity;
        for (const name of REGULAR_BODIES) {
          const kind = kindOf(state, ctx, name);
          if (kind === null) continue;
          const have = bag.guards.filter((g) => g.kind === kind).length;
          if (have < fewest) {
            fewest = have;
            regular = kind;
          }
        }
        return regular;
      },

      // W1 delivers its guards after the regular tick. Give them their pennants before
      // damage resolves, including a kill on the very first frame of the fork.
      called(state, ctx, fight, body) {
        this.tick?.(state, ctx, fight, body);
        return null;
      },

      linkedGuards(state, fight) {
        const own = forkOwn(fight);
        // The counter deadline and the aura have different ends. W2 closes the
        // counter; the surviving Outrider still carries the link. noGlow takes
        // the opposite flank out of it for the Broken-Flank stagger.
        return own.riders.some(id => lives(state, id))
          ? own.flank.filter(g => g.arm >= 0).map(g => g.id) : [];
      },

      /**
       * Sees (l.157), Happens (l.158): the Outriders of the call that just brought its guards, and their
       * window.
       * The Outrider of an arm (l.157 "one named Jackal Outrider (a Jackal Raider ...)"; the keeper's row
       * O2379) is the first Jackal Raider that came by it: the guard `guardAt` named for the arm, in the
       * role's bag under the Jackal Raider's word. A guard came by the arm whose mark it stands nearest on the
       * tick the role's bag first holds it. Where no fork was laid (the file's head) the Outriders are the
       * first Jackal Raiders of the call, as many as the fork has arms. A new call's fork takes the last
       * one's place. In a land whose roster has no Jackal Raider (none of the data) the first guard that
       * came by each arm, whatever its body, as before the row.
       * PICK (l.158 "within `sandkhan.fork_window_s` ... of arrival"): arrival is the tick the role's bag
       * first holds them.
       * PICK (l.158 "(before W2 fires)" names no moment): W2 fires on the first tick of the Roar's strike;
       * the window is shut from then, whatever is left of it.
       * PICK (l.158 "that opposite flank's guards" names no body): every guard that came by the other arm,
       * its Outrider with them.
       */
      tick(state, ctx, fight, body) {
        const own = forkOwn(fight);
        const bag = warlordOwn(fight);
        const tick = state.clock.tick;
        const came = bag.guards.map((g) => g.id).filter((id) => !own.seen.includes(id));
        if (came.length > 0) {
          own.seen.push(...came);
          own.flank = came.map((id) => {
            const at = state.enemies.find((e) => e.id === id);
            return { id, arm: at ? armOf(own.fork, at.pos) : -1 };
          });
          const outrider = kindOf(state, ctx, OUTRIDER_BODY);
          const may = (id: number): boolean => outrider === null || bag.guards.some((g) => g.id === id && g.kind === outrider);
          if (own.fork.length > 0) {
            own.riders = [];
            for (const m of own.fork) {
              const first = own.flank.find((g) => g.arm === m.arm && may(g.id));
              if (first) own.riders.push(first.id);
            }
          } else {
            own.riders = came.filter(may).slice(0, ARMS.length);
          }
          own.fork = [];
          own.from = tick;
          own.shut = false;
          own.snapped = false;
          own.broken = [];
          own.parted = [];
        }
        // "a resonant snapped bronze chime when an Outrider falls" (l.157; game-plan/sound/cues.tsv l.502, B190 "a
        // linked Jackal Outrider falls and its ribbon parts"): each Outrider of the fork that stands, once,
        // in the window or after it: the ribbon is its own, the window is the opening's (l.158). Said on the
        // first tick the role is moved with the Outrider fallen: its fall is another module's step.
        // PICK (boss-cards/LA4-scorched-wastes.md l.157 names no end of a ribbon; "A new call's fork takes
        // the last one's place", above): an
        // Outrider of a fork a later call replaced says nothing when it falls. To undo: keep the old
        // fork's Outriders in a list of their own and look at them here.
        for (const id of own.riders) {
          if (own.parted.includes(id) || lives(state, id)) continue;
          own.parted.push(id);
          sayMoment(ctx, body, 'B190');
        }
        if (own.shut) return;
        if ((bag.attack === 'roar' && bag.phase === 'strike') || tick > own.from + ctx.ticks(ctx.data.number('sandkhan.fork_window_s'))) {
          own.shut = true;
          return;
        }
        const fell = own.riders.find((id) => !lives(state, id));
        if (fell !== undefined) {
          const arm = own.flank.find((g) => g.id === fell)?.arm ?? -1;
          own.shut = true;
          own.snapped = true;
          own.broken = arm < 0 ? [] : own.flank.filter((g) => g.arm >= 0 && g.arm !== arm).map((g) => g.id);
        }
      },

      /**
       * Happens (l.158): the tether snapped: the Khan drops into the Broken-Flank opening,
       * `sandkhan.fork_open_s`, once a fork; the opposite flank's guards lose their banner glow and stand
       * paused `sandkhan.fork_pause_s`; and the Roar's haste is taken if that Roar follows (the role's `noHaste`).
       * Asked by the role on the ticks a stagger can be played; a snap on another tick is given on the next
       * it asks. The standard does not topple.
       */
      staggers(_state, ctx, fight) {
        const own = forkOwn(fight);
        if (!own.snapped) return null;
        own.snapped = false;
        const broken = own.broken;
        own.broken = [];
        const fall: Stagger = { openS: ctx.data.number('sandkhan.fork_open_s'), noGlow: broken, noHaste: true };
        // No flank is known where no fork was laid: there is nobody to pause.
        if (broken.length > 0) fall.hold = { ids: broken, s: ctx.data.number('sandkhan.fork_pause_s') };
        return fall;
      },
    },
  };
}
