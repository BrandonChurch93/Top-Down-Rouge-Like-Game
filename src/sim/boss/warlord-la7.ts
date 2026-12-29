// Between the Stilts: the signature of the Hollow Herald, the Warlord of the Gloaming Glade (land 7).
// Its card: game-plan/boss-cards/LA7-gloaming-glade.md l.164 to l.170.
//
//   Sees    (l.165) "during the tells of Call to Arms and Rallying Roar, and the 0.6 s recovery after the
//                    call, the Herald stands with its stilts planted wide, with `herald.stilt_gap_L` = 1.2 L
//                    of clear floor between its feet (LR471 (9) point 3), and a faint ivory arch of
//                    moth-silk threads glints between its feet. The arch is neutral".
//   Happens (l.166) "if the knight rides between the stilts (crosses the line between its feet) while they
//                    are planted wide, the stilts tangle and the Herald topples to its knees for
//                    `herald.topple_open_s` = 2.0 s, open (`open_bonus_boss`). While it is down its
//                    standard's glow goes out and its guards lose the banner's damage share. A call or roar
//                    whose mark is not yet live is cleared (the shared interrupt rule). Once per loop. While
//                    the stilts are planted wide the Herald's body gives no shove ... and the stilts are
//                    thin posts that do not block the knight. The crossing counts when his ground pivot
//                    passes over the 1.2 L line between the feet (LR471 (9) point 3)."
//   Can do  (l.167) "fight through the guards to the Herald when it plants its stilts for a call, and ride
//                    straight under it."
//   Never   (l.168) "riding under it never hurts the knight, and the stilts never close on him; a Standard
//                    Reave is never told while the stilts are planted wide".
//
// What it gives the role (warlord.ts, WarlordSeams `begin`, `tick` and `staggers`): the word that the knight
// has ridden between the stilts: the Herald topples where it stands, open, its standard down for that time.
// The role clears its marks that are not yet live, holds the standard toppled through the stand (the bag's
// `toppled`: no guard has the banner's share), stands open and takes the loop up again.
//
// Its state is the stilts: whether they are planted wide, where the two feet stand, and the loop of the last
// topple. The arch is neutral ground: no hazard, nothing among the fight's marks; the picture reads it from
// this state (fight.own['warlord.la7']).
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// THE RIDER'S HALF:
// - "the Herald's body gives no shove ... and the stilts are thin posts that do not block the knight"
//   (l.166): the rider's module reads `wide` of this state by its key and its field's name
//   (src/sim/rider/stand.ts, onWideStilts and standOf): while it is true the Herald's body stands against
//   the mount as nothing. Nothing here moves him. A rename of the key or of `wide`: a line to the rider's
//   agent first. Ridden in the real loop by tests/sim/boss/warlord-la7-ride.test.ts.
import type { BossFight, Json, Vec } from '../contract/index';
import { sayMoment } from './beats';
import { angleTo, entryKeyBegins, laySignOwn, signOwn, unitOf } from './role';
import type { Signature } from './role';
import { warlordOwn } from './warlord';
import type { WarlordSeams } from './warlord';

/** The key of fight.own this signature keeps its state under. */
export const BETWEEN_THE_STILTS_KEY = 'warlord.la7';

/** The Herald's standard cracks down (game-plan/sound/cues.tsv, herald_standard_crack): the cue's id, no measure. */
const CRACK = 'B323';
/** The Herald's stilts step (game-plan/sound/cues.tsv, herald_stilt_step): the cue's id, no measure. */
const STILT_STEP = 'B322';

/** A quarter turn: no number of the game. */
const QUARTER = Math.PI / 2;

export type StiltsOwn = {
  /** True while the stilts are planted wide (l.165). */
  wide: boolean;
  /** The two feet, while planted wide: the ends of the line between them. Both at the body while not. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** True from the knight's crossing to the topple it earns (asked on the same tick). */
  crossed: boolean;
  /** The loop of its last topple; -1 before the first. */
  fell: number;
  /** True from the topple until it is seen risen (the role's `staggered` gone). */
  down: boolean;
};

export function stiltsOwn(fight: BossFight): StiltsOwn {
  return signOwn<StiltsOwn>(fight, BETWEEN_THE_STILTS_KEY);
}

/** Which side of the line from a to b a point lies on: above nought, below it, or nought on the line. */
function side(a: Vec, b: Vec, p: Vec): number {
  return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
}

/**
 * True when the stride from `from` to `to` passes over the line between the feet (l.166 "his ground pivot
 * passes over the 1.2 L line between the feet").
 * PICK (l.166 names no fate of a stride that starts or ends on the line itself): a stride passes over the
 * line when it begins on one side of it and ends on the other side or on it, between the two feet or on a
 * foot. A stride along the line, and a knight who stands still on it, pass over nothing.
 */
function passesOver(f0: Vec, f1: Vec, from: Vec, to: Vec): boolean {
  const s0 = side(f0, f1, from);
  const s1 = side(f0, f1, to);
  if (s0 === 0 || s0 * s1 > 0) return false;
  // Where the stride meets the line of the feet lies between the feet.
  const t0 = side(from, to, f0);
  const t1 = side(from, to, f1);
  return t0 * t1 <= 0;
}

/** The stilts are drawn in: both feet under the body. */
function drawIn(own: StiltsOwn, body: Vec): void {
  own.wide = false;
  own.x0 = own.x1 = body.x + 0;
  own.y0 = own.y1 = body.y + 0;
}

/** Between the Stilts, for the Warlord's role: `warlord(frame, [betweenTheStilts()])`. */
export function betweenTheStilts(): Signature<WarlordSeams> {
  return {
    land: 7,
    role: 'Warlord',
    name: 'Between the Stilts',
    key: BETWEEN_THE_STILTS_KEY,
    seams: {
      begin(_state, _ctx, fight, body) {
        const own: StiltsOwn & Record<string, Json> = { wide: false, x0: body.pos.x + 0, y0: body.pos.y + 0, x1: body.pos.x + 0, y1: body.pos.y + 0, crossed: false, fell: -1, down: false };
        laySignOwn(fight, BETWEEN_THE_STILTS_KEY, own);
      },

      /**
       * The standard's crack at its entry (cues.tsv, herald_standard_crack: "tell of W1: Entry key 3 (STATED)
       * and the first tell pose of W1 Call to Arms (the standard's foot is stamped down)"; the map of the
       * shared entry sound, coverage.tsv: "Hollow Herald (LA7) [its own] with herald_stilt_step at entry key
       * 2 (line 151) and herald_standard_crack at entry key 3 (line 151)"): said once, on the first tick of
       * its key, both forms'. The tell's own crack is the kit's beat, as before. The stilt step of key 2 the
       * same way, once, on the first tick of its key (the keeper's row O3345; the lead's ruling of Dec 12,
       * 2026, 8:20 AM MT, "ONCE, ON ITS KEY": where the map writes an entry key for a line, the line of the
       * body's birth goes out, and the data pairs the cue with this moment alone).
       */
      entry(state, ctx, fight, body) {
        const tick = state.clock.tick;
        const from = warlordOwn(fight).from;
        if (entryKeyBegins(ctx, STILT_STEP, tick, from)) sayMoment(ctx, body, STILT_STEP);
        if (entryKeyBegins(ctx, CRACK, tick, from)) sayMoment(ctx, body, CRACK);
      },

      /**
       * Sees (l.165): planted wide in the tells of the Call to Arms and the Rallying Roar and in the Call's
       * recovery, the feet `herald.stilt_gap_L` apart with the body's middle between them.
       * PICK (l.165 names no bearing of the feet): they stand to its left and its right as it faces the
       * knight when it plants them, and stay there while planted ("planted"; l.168 "the stilts never close
       * on him"). Should the knight stand on its very middle then, along the floor's first axis.
       * Happens (l.166): the knight's stride of this tick over the line between the feet, while planted.
       * The role's phase turns after this seam is asked, so the stilts are seen planted on the tick after
       * the role planted them: they stand as the knight stood before this tick's stride, and that stride is
       * the first that counts.
       */
      tick(state, ctx, fight, body) {
        const own = stiltsOwn(fight);
        const role = warlordOwn(fight);
        // "herald_rise_creak ... the end of the topple window (Between the Stilts key 4)" (the cue B326);
        // the card, l.169: "4, it pushes up on the pole and rises (the topple ends)".
        // PICK (the role's stand ends inside the role's own tick, after this seam was asked): the creak is
        // said on the first tick the standard is seen to lie no more by the topple (WarlordOwn.staggered):
        // the tick after the stand's last. A topple broken off (a Rise again) ends the same way.
        // To undo: the call.
        if (own.down && !role.staggered) {
          own.down = false;
          sayMoment(ctx, body, 'B326');
        }
        const wide = (role.phase === 'tell' && (role.attack === 'call' || role.attack === 'roar')) || (role.phase === 'recovery' && role.attack === 'call');
        if (wide && !own.wide) {
          const u = unitOf(angleTo(body.pos, state.rider.prev, 0) + QUARTER);
          const half = ctx.data.number('herald.stilt_gap_L') / 2;
          own.x0 = body.pos.x - u.x * half + 0;
          own.y0 = body.pos.y - u.y * half + 0;
          own.x1 = body.pos.x + u.x * half + 0;
          own.y1 = body.pos.y + u.y * half + 0;
        } else if (!wide && own.wide) {
          drawIn(own, body.pos);
        }
        // Feet drawn in are one place, and nothing passes over the line between them.
        own.crossed = passesOver({ x: own.x0, y: own.y0 }, { x: own.x1, y: own.y1 }, state.rider.prev, state.rider.pos);
        own.wide = wide;
      },

      /**
       * Happens (l.166): the stilts tangle; it topples for `herald.topple_open_s`, open, its standard down
       * ("its standard's glow goes out and its guards lose the banner's damage share": the role's
       * `toppled`). Once per loop. The role asks in a tell and a recovery, never in a strike, and clears
       * the call's or the roar's mark that is not yet live.
       */
      staggerWhileHeld: true,
      staggers(_state, ctx, fight, body) {
        const own = stiltsOwn(fight);
        const role = warlordOwn(fight);
        if (!own.crossed || own.fell === role.loop) return null;
        own.crossed = false;
        own.fell = role.loop;
        own.down = true;
        drawIn(own, body.pos);
        // "herald_topple_clatter; signature or counter moment: Between the Stilts" (the cue B325): the tick
        // the stilts tangle.
        sayMoment(ctx, body, 'B325');
        return { openS: ctx.data.number('herald.topple_open_s'), toppled: true };
      },
    },
  };
}
