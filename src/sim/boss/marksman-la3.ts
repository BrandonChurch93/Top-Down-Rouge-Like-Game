// Acid Backwash: the signature of the Fen Hydra-Spawn, the Marksman of the Blighted Mire (land 3).
// Its card: game-plan/boss-cards/LA3-blighted-mire.md l.57 to l.63; its kit's overrides l.54 and l.55
// (game-plan/ENEMIES-bosses.md l.733).
//
//   Sees    (l.58) "At most one of the M1 lines shows a striped Landing ring at its fixed endpoint for the
//                   whole 0.9 s tell plus first-loop extension."
//   Happens (l.59) "If the reserved glob reaches its endpoint without hitting the rider, a disk of
//                   `hydra.acid.radius_L` = 0.60 L goes live there on arrival for `hydra.acid.life_s` =
//                   3.0 s, Graze at most once a second. If the glob hits first, no pool. Exactly one pool may
//                   preview or live. M3's own four marked bubbles are unchanged."
//   Can do  (l.60) "steer its locked retreat wake through the live disk. Only the wake centreline can
//                   trigger it. At surfacing the six jaws cough ...; `hydra.acid.open_s` = 1.8 s in place of
//                   M3 recovery. The pool does not change shape or burst."
//   Never   (l.61) "No new mark follows the rider, no damage anywhere near the retreat wake except the
//                   original warned disks and no need to enter the acid to earn this opening."
//   The stronger form (l.62): "M4 above follows M2 before the final M1. All ten paths show before the first
//                   beat ...; each later head only spits down its preassigned path."
//   The kit's overrides: M3 (l.54) "`hydra.fallback.retreat_L` = 4.0; kit travel duration unchanged"; M4
//                   (l.55) "`hydra.wall.first_globs` = 4; `hydra.wall.second_globs` = 6;
//                   `hydra.wall.second_volley_s` = 0.2".
//
// What it gives the role (marksman.ts, MarksmanSeams): at a Fan Volley's lock the neutral ring at one line's
// end (`lines`, kept once the lines have locked: `locked`); when that glob has flown and missed, the pool as
// ground beside the loop (`flown`); the length of the retreat (`retreatL`); when a Fall Back locks, whether
// its wake's middle line runs through the live pool (`leaps`); at the Fall Back's end the opening in its
// recovery's place, with the cough said (`recovers`); and the two volleys of the Ten-Glob Wall (`lines`).
// Its state: whether a ring is offered and reserved, the ring's place, whether the opening is earned. The
// pool itself is the role's ground: it is read off the state's hazards by this signature's name.
//
// THE POOL'S PLACE. RULED BUILD-41B 3 (the manager, by the lead's mail of Dec 4, 2026, 1:12 AM MT: the pick
// STANDS, no number is moved; the opening is narrow, the wake's landing end goes at most a little way into
// the pool, and the signature is one of those that most need play review). It was THE LEAD'S PICK (mails of
// Dec 3, 2026, 8:42 and 8:54 PM MT; l.58 "at its fixed
// endpoint", with card M1's lines "reaching the ring wall", ENEMIES-bosses.md l.315, puts the end point on
// the wall and says no more; gone to the manager): the disk stands inside the ring with its edge at the
// line's end, its centre `ACID_CENTRE_IN` radii of its own in from the end along the line (whole inside on
// a line that meets the wall square; on a line aslant its rim passes the wall a little). The other
// reading (the centre on the wall) is that one number's change, to none; under it the card's Can do can not
// happen (a wake between a body a radius inside the wall and a landing spot card M3's inside_L inside never
// comes within the disk's radius of the wall).
//
// THE POOL'S MOMENT. The pool is ground told already (beat.ts, Ground.told; the roles' door for SIGNS A's ask
// A3 of Dec 3, 2026): its place was shown with the fan through the fan's whole tell (l.58), so the role
// lays it live on the tick the glob arrives ("goes live there on arrival", l.59), in a first loop as in any
// other, with no tell of its own and no second check of a way out then. The ring says `lands` (beat.ts,
// BeatMark.lands): a neutral mark that tells ground to come, which the fan's lock counts in its one
// way-out check with the fan's lines (LR29, all that locks together), though it hurts nothing as a mark.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
import { hypot } from '../../core/math';
import type { BossFight, Enemy, Hazard, Json, State, Vec } from '../contract/index';
import { sayMoment } from './beats';
import type { Ground } from './beat';
import type { MarksmanSeams } from './marksman';
import { laySignOwn, signOwn } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const ACID_BACKWASH_KEY = 'marksman.la3';

/** The name on the land card (l.57). */
export const ACID_BACKWASH = 'Acid Backwash';

/**
 * How many of its own radii the pool's centre lies in from its line's end, along the line (THE POOL'S PLACE,
 * above): one, the disk inside the ring with its edge at the line's end; none would be the centre on the wall.
 */
export const ACID_CENTRE_IN = 1;

/** The pool has no tell of its own: its place was shown with the fan for the fan's whole tell (l.58, l.59). The role reads no tell of ground that was told. */
const NO_TELL_S = 0;

export type AcidOwn = {
  /** True from a fan's `lines` that offered a ring to that fan's lock, or to the next fan's `lines`. */
  offered: boolean;
  /** True from the lock of a fan whose ring is shown to the end of its reserved glob's flight. */
  reserved: boolean;
  /** The ring's middle: where the pool lies if the reserved glob misses. */
  x: number;
  y: number;
  /** True from the lock of a Fall Back whose wake runs through the live pool to that Fall Back's end. */
  earned: boolean;
};

export function acidOwn(fight: BossFight): AcidOwn {
  return signOwn<AcidOwn>(fight, ACID_BACKWASH_KEY);
}

/** The pool that stands (told or live), read off the state's hazards by its name; null when none does. */
export function acidPool(state: State, body: Enemy): Hazard | null {
  const tick = state.clock.tick;
  return state.hazards.find((h) => h.owner === 'boss' && h.ownerId === body.id && h.attack === ACID_BACKWASH && h.phase !== 'spent' && tick < h.endAt) ?? null;
}

/** How far a place lies from a stretch between two places. */
function fromStretch(p: Vec, a: Vec, b: Vec): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const long = dx * dx + dy * dy;
  const t = long > 0 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / long)) : 0;
  return hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}

/** Acid Backwash, for the Marksman's role: `marksman(frame, [acidBackwash()])`. */
export function acidBackwash(): Signature<MarksmanSeams> {
  return {
    land: 3,
    role: 'Marksman',
    name: ACID_BACKWASH,
    key: ACID_BACKWASH_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: AcidOwn & Record<string, Json> = { offered: false, reserved: false, x: 0, y: 0, earned: false };
        laySignOwn(fight, ACID_BACKWASH_KEY, own);
      },

      /**
       * Sees (l.58): at a Fan Volley's lock one line shows a neutral ring of the pool's size where the pool
       * would lie, for the fan's whole tell (the role keeps a neutral mark to the recovery). The fan's lines
       * are the kit's own. "Exactly one pool may preview or live" (l.59): none while a pool stands.
       * PICK (l.58 "At most one of the M1 lines" names no line; the body's table, l.52, "one reserved
       * endpoint"): the fan's first line, the one at its edge (the role's order of the lines).
       * PICK (the card names no case for a line shorter than the disk is across, the bow hard against the
       * wall it shoots at): no ring, the plain fan.
       *
       * The stronger form's Ten-Glob Wall (l.55, l.62): "M4 as two volleys from its six heads, 4 then 6 lines
       * 0.2 s apart" (ENEMIES-bosses.md l.733); "All ten paths show before the first beat" (l.62): the lines
       * are the kit's and lock together; `hydra.wall.first_globs` of them fly at the tell's end and the
       * others `hydra.wall.second_volley_s` later.
       * PICK (l.55 "Beat 1 impact: four outer heads spit" names the heads, not the lines): the first volley
       * is the wall's outer lines, half of them at each edge, the odd one at the first edge.
       * PICK (the card names no case for a wall that is not the two volleys' count of lines): the kit's wall.
       */
      lines(state, ctx, fight, body, attack, _nth, lines) {
        if (attack === 'wall') {
          const first = ctx.data.number('hydra.wall.first_globs');
          if (lines.length !== first + ctx.data.number('hydra.wall.second_globs')) return null;
          const tail = Math.floor(first / 2);
          const head = first - tail;
          const later = ctx.data.number('hydra.wall.second_volley_s');
          return { lines, delayS: lines.map((_, k) => (k < head || k >= lines.length - tail ? 0 : later)) };
        }
        if (attack !== 'fan') return null;
        const own = acidOwn(fight);
        own.offered = false;
        own.reserved = false;
        if (acidPool(state, body)) return null;
        const line = lines[0];
        if (!line) return null;
        const radius = ctx.data.number('hydra.acid.radius_L');
        const long = hypot(line.x1 - line.x0, line.y1 - line.y0);
        if (long < (ACID_CENTRE_IN + 1) * radius) return null;
        const back = (ACID_CENTRE_IN * radius) / long;
        own.offered = true;
        own.x = line.x1 - (line.x1 - line.x0) * back;
        own.y = line.y1 - (line.y1 - line.y0) * back;
        return { lines, also: [{ shape: { kind: 'circle', x: own.x, y: own.y, r: radius }, class: null, lands: true }] };
      },

      /** The fan locked (it has a way out): its ring is shown and its glob reserved. A fan the role swaps says nothing here. */
      locked(_state, _ctx, fight, _body, attack) {
        if (attack !== 'fan') return;
        const own = acidOwn(fight);
        own.reserved = own.offered;
        own.offered = false;
      },

      /**
       * Happens (l.59): the reserved glob has flown. "If the reserved glob reaches its endpoint without
       * hitting the rider, a disk ... goes live there on arrival ..., Graze at most once a second. If the glob
       * hits first, no pool." The pool is ground beside the loop: it stays (lingering ground, a hit at most
       * once in lingering_ground_every_s, beat.ts); its ring was shown through the fan's whole tell and counted in the
       * fan's own way-out check, and the role lays it live on this tick (THE POOL'S MOMENT, the file's head).
       */
      flown(_state, ctx, fight, _body, bolt) {
        const own = acidOwn(fight);
        if (bolt.attack !== 'fan' || bolt.nth !== 0 || !own.reserved) return null;
        own.reserved = false;
        if (bolt.hit) return null;
        const pool: Ground = {
          name: ACID_BACKWASH,
          class: 'Graze',
          tellS: NO_TELL_S,
          lifeS: ctx.data.number('hydra.acid.life_s'),
          once: false,
          marks: [{ kind: 'circle', x: own.x, y: own.y, r: ctx.data.number('hydra.acid.radius_L') }],
          told: true,
        };
        return pool;
      },

      /** The kit's override of M3 (l.54): "`hydra.fallback.retreat_L` = 4.0; kit travel duration unchanged". */
      retreatL(_state, ctx) {
        return ctx.data.number('hydra.fallback.retreat_L');
      },

      /**
       * Can do (l.60): "steer its locked retreat wake through the live disk. Only the wake centreline can
       * trigger it": told when the Fall Back locks, from where to where it goes under.
       * PICK (l.60 "through the live disk" names no moment of "live"): the pool is live on the tick the wake
       * locks; a pool still in a tell, or gone, earns nothing.
       * PICK (l.60 "through" names no measure): the wake's middle line, from where it goes under to where it
       * surfaces, comes within the disk's radius of the disk's middle.
       * "no need to enter the acid to earn this opening" (l.61): the rider's place is not asked.
       */
      leaps(state, _ctx, fight, body, leap) {
        const own = acidOwn(fight);
        own.earned = false;
        const pool = acidPool(state, body);
        if (!pool || state.clock.tick < pool.liveAt || pool.shape.kind !== 'circle') return;
        own.earned = fromStretch(pool.shape, leap.from, leap.to) <= pool.shape.r;
      },

      /**
       * Can do (l.60): "At surfacing the six jaws cough ...; `hydra.acid.open_s` = 1.8 s in place of M3
       * recovery." Asked when the Fall Back's recovery would begin: the opening, once a wake.
       * "backwash cough: at surfacing after M3, only when the retreat wake crossed the live acid pool; the
       * 1.8 s opening starts here" (game-plan/sound/cues.tsv l.442, B130): said on that tick.
       * "The pool does not change shape or burst" (l.60), "no damage anywhere near the retreat wake except
       * the original warned disks" (l.61): nothing is laid and nothing of the pool is written.
       */
      recovers(_state, ctx, fight, body, attack) {
        if (attack !== 'fallback') return null;
        const own = acidOwn(fight);
        if (!own.earned) return null;
        own.earned = false;
        sayMoment(ctx, body, 'B130');
        return { openS: ctx.data.number('hydra.acid.open_s') };
      },
    },
  };
}
