// Sun-Mirror Flank: the signature of the Jackal Sun-Archer, the Marksman of the Scorched Wastes (land 4).
// Its card: game-plan/boss-cards/LA4-scorched-wastes.md l.69 to l.75.
//
//   Sees    (l.70) "Two large bronze-framed sun-mirrors (1.0 L wide, 0.3 L thick, polished gold front face,
//                   dark matte slate back) stand 3.5 L left and right of arena centre, angled 45 degrees
//                   inward, repositioning smoothly between loops if needed so each keeps at least 2.0 L
//                   clear of the ring wall. The mirrors are solid to the knight and to helpers on the
//                   ground; the way-out check counts them as solids (LR471 (8) point 2). On the third shot
//                   of M2 (Reflected Pursuit), the Archer aims at whichever mirror's polished gold face is
//                   turned toward him: a Bolt line (FX6-1, 0.25 L wide) connects bow to mirror face and
//                   immediately continues as a reflected Bolt line from that mirror across the arena to the
//                   ring wall, both halves filling continuously for the full 0.9 s tell."
//   Happens (l.71) "If undisturbed, the third arrow strikes the facing mirror and zips along the reflected
//                   Bolt line (0.25 L wide, Hit). If disrupted, the reflected shot is cancelled harmlessly
//                   and the Archer enters a Blinded Recoil opening for `sunarcher.mirror_open_s` = 2.0 s,
//                   open (`open_bonus_boss`)."
//   Can do  (l.72) "Read which mirror's gold face lights up on M2's third shot, ride round the mirror's
//                   dark slate back, and cross into the Archer's shaded side within
//                   `sunarcher.flank_range_L` = 2.5 L before the 0.9 s tell finishes. Reaching the shaded
//                   flank breaks his sighting, cancels the reflected shot, and earns the 2.0 s opening."
//   Never   (l.73) "Never reflects an arrow off a mirror's dark back; never draws the reflected Bolt line
//                   late (both halves show for the full 0.9 s); never places a mirror where it blocks the
//                   only reachable way out (LR29, LR471 (8) point 2)."
//
// What it gives the role, through the Marksman's seams alone:
// - the two mirrors, solids of the field (the contract's field.raise: a solid that blocks and never hurts),
//   raised once on the fight's first tick (`begin`) and lowered at his death (`ended`);
// - at the lock of the Burst's last line (`lines`: the card's third shot is the last of the kit's count),
//   the kit's line changed for two: bow to the facing mirror's face, and that face to the first wall on the
//   reflected way. Both lock together on the kit's whole tell and are checked together (the role's lock);
// - told that they locked (`locked`), the sighting is kept, the two halves are made one cast (one hit), and
//   the mirror's charge is said (game-plan/sound/cues.tsv l.482, B170, "warning (tell) of Sun-Mirror Flank");
// - asked whether he staggers (`staggers`), the answer while the sighting's tell runs and the rider is on
//   his shaded side within `sunarcher.flank_range_L`: the role clears the lines not yet live and he stands
//   open `sunarcher.mirror_open_s`; the misfire is said (cues.tsv l.484, B172).
// The mirror's ping (cues.tsv l.483, B171, "start of the tell of Sun-Mirror Flank") is the data's to key:
// to this same tell (the sound's word, Dec 3, 2026, 11:33 PM MT: "B171 is keyed with B170 ... one sayBeat
// serves both"), so no second call is made here.
//
// WAITS:
// - His facing through the third shot: the role turns the bow to the rider's bearing at each line (its own
//   word, `aim`); the first half leaves the edge of his body on the mirror's bearing all the same.
// - One hit for the two halves: the role's lock has no word for lines that share one hit, so `locked` writes
//   `group` (contract 3, H2: "the hazards of one cast share one hit") on the two hazards the role laid for
//   this shot, and nothing else on them.
// - "the way-out check counts them as solids": the check is the frame's (role.ts, wayOut); the mirrors are
//   in what solidsOf gives it.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
import { PI, atan2, hypot } from '../../core/math';
import { solidCapsule } from '../contract/index';
import type { BossFight, Ctx, Enemy, Json, State, Vec } from '../contract/index';
import { sayBeat, sayMoment } from './beats';
import { rad } from './kit';
import { marksmanKit, marksmanOwn } from './marksman';
import type { Bolt, MarksmanSeams } from './marksman';
import { laySignOwn, signOwn, toFirstWall, unitOf } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const SUN_MIRROR_FLANK_KEY = 'marksman.la4';

/** The name on the land card (l.69). */
export const SUN_MIRROR_FLANK = 'Sun-Mirror Flank';

/** The Scorched Wastes. */
const LAND = 4;

/** The two mirrors (l.70 "left and right of arena centre"): a side each. */
const SIDES = [-1, 1] as const;

/** A sun-mirror: its middle, the way its gold face looks (a unit), and the field's solid that stands for it. */
export type Mirror = {
  x: number;
  y: number;
  nx: number;
  ny: number;
  /**
   * The barrier that stands for it; absent with none (a barrier's id of the real field is under zero,
   * src/sim/field/barriers.ts, nextId; so no number says none: the lead's ruling of Dec 7, 2026, 1:43 PM MT).
   */
  solid?: number;
};

/** The third shot as it locked on a mirror: which mirror, the middle of its face, and the first half's hazard (the sighting runs while that line is in its tell). */
export type Sighting = {
  mirror: number;
  fx: number;
  fy: number;
  hazard: number;
};

export type MirrorOwn = {
  mirrors: Mirror[];
  /** The mirror the last line answered was bent on, from the answer to the lock; -1 with none. */
  offered: number;
  /** The sighting whose tell runs; null with none. */
  sight: Sighting | null;
  /** How many sightings the rider has broken in this fight. */
  broken: number;
};

export function mirrorOwn(fight: BossFight): MirrorOwn {
  return signOwn<MirrorOwn>(fight, SUN_MIRROR_FLANK_KEY);
}

/** The middle of a mirror's gold face: half its thickness out from its middle, the way the face looks. */
function faceOf(m: Mirror, thick: number): Vec {
  return { x: m.x + (m.nx * thick) / 2 + 0, y: m.y + (m.ny * thick) / 2 + 0 };
}

/**
 * Sees (l.70): where the two mirrors stand and which way their gold faces look.
 * PICK (l.70 "left and right of arena centre" names no axis): to either side of the ring's middle along the
 * ground's x, at the middle's own y.
 * PICK (l.70 "angled 45 degrees inward" names neither the line the angle is taken from nor the way it is
 * turned): unturned, a gold face looks straight at the ring's middle; each is turned
 * `sunarcher.mirror_angle_deg` off that, both toward the ground's greater y (down the screen: README.md,
 * "Which way y grows"), so the two stand as a pair, one the other's image.
 * "so each keeps at least 2.0 L clear of the ring wall": PICK (l.70 names no measure of a mirror's reach):
 * a mirror reaches half its width from its middle whichever way it is turned, so its middle stands no
 * farther out than the ring's radius less `sunarcher.mirror_wall_clear_L` and that half width.
 */
function placesOf(ctx: Ctx, fight: BossFight): { x: number; y: number; nx: number; ny: number }[] {
  const ring = fight.ring!;
  const width = ctx.data.number('sunarcher.mirror_width_L');
  const most = ring.r - ctx.data.number('sunarcher.mirror_wall_clear_L') - width / 2;
  const off = Math.max(0, Math.min(ctx.data.number('sunarcher.mirror_offset_L'), most));
  const turned = unitOf(rad(ctx.data.number('sunarcher.mirror_angle_deg')));
  return SIDES.map((side) => ({ x: ring.x + side * off + 0, y: ring.y + 0, nx: -side * turned.x + 0, ny: turned.y + 0 }));
}

/**
 * The mirrors stand: each a solid of the field, its width across its face and its thickness through it.
 * PICK (l.70 "1.0 L wide, 0.3 L thick"; the contract's solids are circles and capsules, types.ts,
 * SolidShape): a capsule of that length and depth, its ends round.
 * "repositioning smoothly between loops if needed so each keeps at least 2.0 L clear of the ring wall": a
 * fight's ring is one ring from its first tick to its last (the contract's BossFight.ring), so the place
 * reckoned from it at the raise keeps that clear through every loop, and no mirror is moved.
 * They stand for the whole fight: raised once, to no tick of their own (the field's `until` is given the
 * last whole number there is, as the Breaker's stand of land 7: no number of the game), and lowered by
 * `ended`. A body a mirror is raised on passes it until once clear (the field's own rule).
 * Each says what it is to the field (the contract's T49, src/sim/contract/types.ts, BARRIER_WHATS: "'stake',
 * 'mirror', the Marksman's lands'"; Barrier.what, "said by its maker in the ask (BarrierAsk.what) and copied by
 * the field. Absent: unsaid, and the barrier is drawn as before the word"), so that the scene and the painters
 * know a sun-mirror from a nameless solid (the team of Land 4, Dec 9, 2026; tests/lands/la4/sunarcher-mirrors).
 */
function stand(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
  if (!fight.ring) return;
  const own = mirrorOwn(fight);
  const width = ctx.data.number('sunarcher.mirror_width_L');
  const thick = ctx.data.number('sunarcher.mirror_thick_L');
  own.mirrors = placesOf(ctx, fight).map((p) => {
    // Its length lies across the way its face looks.
    const laid = ctx.modules.field.raise?.(state, ctx, {
      shape: solidCapsule(p.x, p.y, width, thick, atan2(p.ny, p.nx) + PI / 2), until: Number.MAX_SAFE_INTEGER, owner: 'boss', ownerId: body.id, passUntilClear: true, what: 'mirror',
    });
    // A field that lays none holds no mirror: the id is whatever number the field gave, of either sign.
    return laid === undefined ? { ...p } : { ...p, solid: laid };
  });
}

/**
 * Sees (l.70 "whichever mirror's polished gold face is turned toward him"), Never (l.73 "Never reflects an
 * arrow off a mirror's dark back"): the mirror whose gold face looks toward the bow, with the shot bent on
 * it; null where neither does, or the bent shot is no line.
 * PICK (l.70 names no mirror where both faces look toward him): the nearer face; of two as near, the first.
 * PICK (l.70 "connects bow to mirror face" names no point of the face): the middle of the face.
 * The first half leaves the edge of his body on the face's bearing, as far from his middle as the kit's
 * own line began (marksman.ts, the bow's mouth); the second leaves the face on the mirrored way (the way
 * in, turned about the way the face looks) and ends at the first wall (role.ts, toFirstWall; l.70 "to the
 * ring wall", ENEMIES-bosses.md l.154 a mark is drawn only up to a wall).
 */
function bent(state: State, ctx: Ctx, fight: BossFight, body: Enemy, kitLine: Bolt): { mirror: number; lines: Bolt[] } | null {
  const own = mirrorOwn(fight);
  const thick = ctx.data.number('sunarcher.mirror_thick_L');
  const reach = hypot(kitLine.x0 - body.pos.x, kitLine.y0 - body.pos.y);
  let best: { mirror: number; lines: Bolt[]; away: number } | null = null;
  own.mirrors.forEach((m, k) => {
    // A mirror that stands no more reflects nothing.
    if (m.solid === undefined) return;
    const face = faceOf(m, thick);
    const dx = face.x - body.pos.x;
    const dy = face.y - body.pos.y;
    const away = hypot(dx, dy);
    // The face is beyond the bow's mouth, and it looks toward the bow: the arrow comes in against its way.
    if (away <= reach) return;
    const ux = dx / away;
    const uy = dy / away;
    const into = ux * m.nx + uy * m.ny;
    if (into >= 0) return;
    const rx = ux - 2 * into * m.nx;
    const ry = uy - 2 * into * m.ny;
    const length = toFirstWall(state.field.bounds ?? null, fight.ring!, face, atan2(ry, rx));
    if (length <= 0) return;
    if (best && best.away <= away) return;
    best = {
      mirror: k,
      away,
      lines: [
        { x0: body.pos.x + ux * reach + 0, y0: body.pos.y + uy * reach + 0, x1: face.x, y1: face.y },
        { x0: face.x, y0: face.y, x1: face.x + rx * length + 0, y1: face.y + ry * length + 0 },
      ],
    };
  });
  const found = best as { mirror: number; lines: Bolt[]; away: number } | null;
  return found ? { mirror: found.mirror, lines: found.lines } : null;
}

/** Sun-Mirror Flank, for the Marksman's role: `marksman(frame, [sunMirrorFlank()])`. */
export function sunMirrorFlank(): Signature<MarksmanSeams> {
  return {
    land: LAND,
    role: 'Marksman',
    name: SUN_MIRROR_FLANK,
    key: SUN_MIRROR_FLANK_KEY,
    seams: {
      begin(state, ctx, fight, body) {
        const own: MirrorOwn & Record<string, Json> = { mirrors: [], offered: -1, sight: null, broken: 0 };
        laySignOwn(fight, SUN_MIRROR_FLANK_KEY, own);
        stand(state, ctx, fight, body);
      },

      /**
       * A sighting whose tell is over, or whose line is gone, is none; and an offer the role's lock did not
       * take (the bent shot had no way out: the role told nothing) is forgotten: `lines` and `locked` are
       * asked within one tick (marksman.ts, the lock).
       */
      tick(state, _ctx, fight) {
        const own = mirrorOwn(fight);
        own.offered = -1;
        const sight = own.sight;
        if (!sight) return;
        const line = state.hazards.find((h) => h.id === sight.hazard) ?? null;
        if (!line || line.phase !== 'tell') own.sight = null;
      },

      /**
       * Sees (l.70): "On the third shot of M2 (Reflected Pursuit), the Archer aims at whichever mirror's
       * polished gold face is turned toward him": the Burst's last line (the kit's count of its lines is
       * the card's three) is bent on the facing mirror, two lines in the kit's one's place. They lock
       * together, on the kit's whole tell (Never, l.73 "both halves show for the full 0.9 s"), and the
       * role's one check takes both.
       * PICK (l.70 names no shot where no gold face is turned toward him): the kit's own third shot.
       */
      lines(state, ctx, fight, body, attack, nth, lines) {
        const own = mirrorOwn(fight);
        own.offered = -1;
        if (attack !== 'burst' || nth !== marksmanKit(ctx.data, LAND).burst.count - 1) return null;
        const kitLine = lines[0];
        if (!kitLine) return null;
        const found = bent(state, ctx, fight, body, kitLine);
        if (!found) return null;
        own.offered = found.mirror;
        return { lines: found.lines };
      },

      /**
       * The bent shot locked (it has a way out): the sighting is kept to its tell's end; its two halves are
       * one cast, one hit (WAITS, the file's head; ENEMIES-bosses.md l.156 "A volley is one attack: it can
       * hit the knight once"); and the mirror's charge is said, at the face, with the tick the shot flies
       * (the lines are the role's hazards under the kit's name, so the senders' looking says the Burst's
       * tell and this file the signature's: beats.ts, rule 2).
       */
      locked(state, ctx, fight, body, attack, nth) {
        const own = mirrorOwn(fight);
        const mirror = own.offered;
        own.offered = -1;
        if (attack !== 'burst' || mirror < 0) return;
        const halves = marksmanOwn(fight).shots.filter((s) => s.attack === 'burst' && s.nth >= nth);
        const first = halves[0];
        if (!first) return;
        for (const half of halves) {
          const hazard = state.hazards.find((h) => h.id === half.id);
          if (hazard) hazard.group = first.id;
        }
        const face = faceOf(own.mirrors[mirror]!, ctx.data.number('sunarcher.mirror_thick_L'));
        own.sight = { mirror, fx: face.x, fy: face.y, hazard: first.id };
        sayBeat(ctx, body, SUN_MIRROR_FLANK, 'none', 'tell', face, first.liveAt);
      },

      /**
       * "When a boss dies, everything it made is cleared at once" (ENEMIES-bosses.md l.161): told of his
       * death, the two mirrors are lowered (the field's own word) and stand no more. The sighting is none
       * at either end: at a Rise again the role has spent his marks.
       * PICK (l.70 "stand 3.5 L left and right of arena centre" names no end of the mirrors; a Rise again
       * "clears every shot and mark" and restarts his loop, he keeps his health, ENEMIES-bosses.md l.1263,
       * D17: a mirror is neither a shot nor a mark): at a Rise again the mirrors stand as they stood.
       * To undo: lower them on 'rose' too and raise them when `tick` is next asked.
       */
      ended(state, ctx, fight, _body, why) {
        const own = mirrorOwn(fight);
        own.sight = null;
        if (why !== 'died') return;
        for (const m of own.mirrors) {
          if (m.solid !== undefined) ctx.modules.field.lower?.(state, ctx, m.solid);
          delete m.solid;
        }
      },

      /**
       * Can do (l.72), Happens (l.71): "cross into the Archer's shaded side within `sunarcher.flank_range_L`
       * ... before the 0.9 s tell finishes. Reaching the shaded flank breaks his sighting, cancels the
       * reflected shot, and earns the 2.0 s opening": while the sighting's tell runs, the rider on his
       * shaded side within the range staggers him: the role clears the lines not yet live (the shot is
       * "cancelled harmlessly") and he stands open `sunarcher.mirror_open_s`.
       * PICK (l.70 "The Archer's own cast shadow lengthens behind his shaded shoulder" names no measure of
       * the shaded side): the light is the gold face's, so the shaded side is the half of the ground behind
       * him as he looks at the face: the rider's middle is farther from the face, along the line from him
       * to it, than his own middle.
       * PICK (l.72 "within `sunarcher.flank_range_L`" names no two points): middle to middle.
       * PICK (l.72 "ride round the mirror's dark slate back" names a way, not a rule): the way he came is
       * not asked, only that he is there before the tell ends; a rider there on the tell's first tick is.
       */
      staggers(state, ctx, fight, body) {
        const own = mirrorOwn(fight);
        const sight = own.sight;
        if (!sight) return null;
        const line = state.hazards.find((h) => h.id === sight.hazard) ?? null;
        if (!line || line.phase !== 'tell') {
          own.sight = null;
          return null;
        }
        const rx = state.rider.pos.x - body.pos.x;
        const ry = state.rider.pos.y - body.pos.y;
        if (hypot(rx, ry) > ctx.data.number('sunarcher.flank_range_L')) return null;
        if (rx * (sight.fx - body.pos.x) + ry * (sight.fy - body.pos.y) >= 0) return null;
        own.sight = null;
        own.broken += 1;
        // "the rider reaches the shaded flank before the 0.9 s tell ends: the shot misfires and the 2.0 s
        // Blinded Recoil opening starts" (game-plan/sound/cues.tsv l.484, B172).
        sayMoment(ctx, body, 'B172');
        return { openS: ctx.data.number('sunarcher.mirror_open_s') };
      },
    },
  };
}
