// Shatter the Hot Slab: the signature of the Ember Wyrm, the Skylord of the Ashen Citadel (land 6).
// Its card: game-plan/boss-cards/LA6-ashen-citadel.md l.105 to l.109.
//
//   Sees    (l.106) "When Molten Slab Drop (S2) lands its 1 L basalt slab, the slab cracks open with a
//                    glowing molten seam and immediately projects four cardinal 0.9 s Bolt lines of glowing
//                    slag shards (4.0 L length, 0.22 L width, Graze) from its four sides. After the four
//                    shard lines fire, the slab stays solid and visibly cracked ... for the rest of its
//                    6.0 s life (`skylord.block_life_s` = 6.0)."
//   Happens (l.107) "The cracked slab breaks after 3 hits from the rider's weapons. If the rider breaks the
//                    glowing slab while the Wyrm is hovering within 4.0 L (including during its 1.2 s
//                    wall-tear rest or next tell), the shattered slab vents a tall column of molten cinder
//                    smoke straight up into the Wyrm's iron collar (harmless to the rider), choking its
//                    wingbeat and dropping it onto the basalt floor in a 2.0 s open grounded stagger
//                    (`ember_wyrm.slab_vent_open_s` = 2.0, `open_bonus_boss`)."
//   Can do  (l.108) "Step cleanly between the four cardinal Slab Shard Bolt lines, then rush up to the
//                    glowing basalt slab and shatter it with three hits to smoke the Ember Wyrm out of the
//                    sky for an immediate 2.0 s open ground window."
//   Never   (l.109) "Never fires a Slab Shard without its full 0.9 s Bolt line; never hurts the rider with
//                    the upward smoke vent; never drops the slab without a full 1.0 s Landing ring."
//
// What it gives the role (skylord.ts, SkylordSeams `landed` and `struck`): the four shard lines of a slab that has landed, as
// marks for the role to lay with their tell, the slab's target, and the word of a weapon's hit on a slab:
// whether it breaks, and whether its smoke drops the Wyrm, and for how long it lies open. The role lays the
// lines as its own hazards and the target as a part of its own, takes the broken slab off the floor (and
// its target with it), drops the body, stands open and takes the loop up again.
//
// THE SLAB IS A TARGET (the lead's ruling of Dec 3, 2026, 8:31 PM MT: "the role lays the slab as a part by
// role.ts addPart on each fallen cracked block and fades it when the block ends; the target is the slab's
// own 1.00 x 1.00 L solid, game-plan/BALANCE-feel.md l.373; the three hits stay counted in your
// signature's state"): `landed` answers `target` (skylord.ts, BLOCK_PART), the circle of the fallen
// block's own solid. A weapon's hit on it comes to `struck` with that block; the count is `slabs[].hits`.
//
// Its state is the cracked slabs that lie: the number of each fallen block and the hits it has taken.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS: nothing. (The slab as a body a weapon can hit waited for the role's part: it stands, see above.)
// `ember_wyrm.shard_tell_s`, `ember_wyrm.shard_length_L`, `ember_wyrm.shard_width_L` (l.106),
// `ember_wyrm.slab_break_hits` and `ember_wyrm.slab_vent_range_L` (l.107) are numbers the card writes with
// no name: the data names them since its DV16 (main 4d7e88cd). A data set that holds none of a name: no
// shard line is laid, the slab does not break and is no target, the smoke drops nobody.
import { kitCardDurationS } from '../../data/index';
import type { BossFight, Json, Shape } from '../contract/index';
import { sayMoment } from './beats';
import { dist, laySignOwn, namedOrNull, toRingWall, unitOf } from './role';
import type { Signature } from './role';
import { skylordOwn } from './skylord';
import type { SkylordSeams } from './skylord';

/** The key of fight.own this signature keeps its state under. */
export const HOT_SLAB_KEY = 'skylord.la6';

/** The name of its shard lines on the card (l.108 "Slab Shard Bolt lines", l.109 "a Slab Shard"). */
export const SLAB_SHARD = 'Slab Shard';

/** A full turn: no number of the game. */
const TAU = 2 * Math.PI;
/** The sides of a slab, one a quarter turn (l.106 "four cardinal ... from its four sides"): geometry, no number of the game. */
const SIDES = [0, 1, 2, 3].map((k) => (k * TAU) / 4);

export type HotSlabOwn = {
  /** The cracked slabs that lie: the fallen block's number and the hits it has taken. */
  slabs: { block: number; hits: number }[];
};

export function hotSlabOwn(fight: BossFight): HotSlabOwn {
  return fight.own[HOT_SLAB_KEY] as unknown as HotSlabOwn;
}

/** Shatter the Hot Slab, for the Skylord's role: `skylord(frame, [shatterTheHotSlab()])`. */
export function shatterTheHotSlab(): Signature<SkylordSeams> {
  return {
    land: 6,
    role: 'Skylord',
    name: 'Shatter the Hot Slab',
    key: HOT_SLAB_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: HotSlabOwn & Record<string, Json> = { slabs: [] };
        laySignOwn(fight, HOT_SLAB_KEY, own);
      },

      /**
       * "four sharp shard whistles ... every Molten Slab Drop (S2): 0.9 s after the slab lands, when the four
       * shard lines fire together from its four sides; not only when the rider breaks the slab" (the cue
       * B260, game-plan/sound/cues.tsv).
       * PICK (the cue is one sound of four whistles, and the lines fire together): it is said once on the
       * tick shard lines of this body go live, however many lie. Lines the role did not lay (no way out of
       * them, LR29) and lines taken away within their tell (a Rise again) fire nothing and say nothing.
       * To undo: the condition.
       */
      tick(state, ctx, _fight, body) {
        const tick = state.clock.tick;
        const fire = state.hazards.some((h) => h.ownerId === body.id && h.attack === SLAB_SHARD && h.phase !== 'spent' && h.liveAt === tick);
        if (fire) sayMoment(ctx, body, 'B260');
      },

      /**
       * Sees (l.106): four Bolt lines from the slab's four sides, `ember_wyrm.shard_length_L` long and
       * `ember_wyrm.shard_width_L` wide, Graze, after a tell of `ember_wyrm.shard_tell_s`.
       * PICK (l.106 "four cardinal ... from its four sides" names no bearing): along the floor's own two
       * axes, right, down, left and up of the screen, whatever way the Wyrm faced; each starts at the
       * slab's edge (the fallen block's radius from its middle).
       * A line that would pass the ring wall is drawn only up to it (ENEMIES-bosses.md l.154).
       * PICK (l.106 "0.9 s Bolt lines" writes the tell and no time of the shards' flight): they fly as the
       * kit's Bolt lines do, for the strike of the kit's card of Bolt lines, the Fan Volley (card M1, Strike,
       * ENEMIES-bosses.md l.317), and as there a shard is spent by the hit it lands.
       * The role lays them as its own ground, with their tell, if the rider has a way out of them.
       *
       * Happens (l.107 "breaks after 3 hits from the rider's weapons"): the slab is a target, the circle
       * of its own solid.
       * PICK (BALANCE-feel.md l.373 "1.00 x 1.00 solid slab"; the card l.106 "its 1 L basalt slab"; a part
       * of a boss is a circle, role.ts addPart; neither names a measure of the target): the fallen block's
       * own radius, the solid the role raised for it (half the kit card S2's `across_L`), so a weapon
       * reaches exactly what stops the knight.
       * PICK (no line says what a slab is where the data names no `ember_wyrm.slab_break_hits`): a slab
       * that can not break is no target; a weapon is not drawn to what it can not shatter.
       */
      landed(_state, ctx, fight, _body, block) {
        const own = hotSlabOwn(fight);
        const lies = skylordOwn(fight).blocks;
        own.slabs = own.slabs.filter((s) => lies.some((b) => b.id === s.block) && s.block !== block.id);
        own.slabs.push({ block: block.id, hits: 0 });
        const tellS = namedOrNull(ctx.data, 'ember_wyrm.shard_tell_s');
        const longL = namedOrNull(ctx.data, 'ember_wyrm.shard_length_L');
        const wideL = namedOrNull(ctx.data, 'ember_wyrm.shard_width_L');
        const ring = fight.ring;
        const target = namedOrNull(ctx.data, 'ember_wyrm.slab_break_hits') === null ? null : { target: { radiusL: block.r } };
        if (tellS === null || longL === null || wideL === null || !ring) return target;
        const marks: Shape[] = [];
        for (const aim of SIDES) {
          const u = unitOf(aim);
          const from = { x: block.x + u.x * block.r, y: block.y + u.y * block.r };
          const length = Math.min(longL, toRingWall(ring, from, aim));
          if (!(length > 0)) continue;
          marks.push({ kind: 'capsule', x0: from.x + 0, y0: from.y + 0, x1: from.x + u.x * length + 0, y1: from.y + u.y * length + 0, r: wideL / 2 });
        }
        if (marks.length === 0) return target;
        // Each whole capsule can graze for its full live interval. Keep its
        // footprint under the moving coal so its wake never reads as safe.
        return { ...target, lines: { name: SLAB_SHARD, class: 'Graze', mark: 'boltLine',
          tellS, lifeS: kitCardDurationS('M1', 'Strike'), once: true, marks } };
      },

      /**
       * Happens (l.107): the slab breaks at `ember_wyrm.slab_break_hits` hits; broken while the Wyrm hovers
       * within `ember_wyrm.slab_vent_range_L`, its smoke drops the Wyrm, open for
       * `ember_wyrm.slab_vent_open_s`. The smoke is no mark and no hazard (Never, l.109).
       * PICK (l.107 "3 hits from the rider's weapons" names no least damage): every hit of a weapon that
       * dealt damage is one hit, whatever it dealt.
       * PICK (l.107 "hovering within 4.0 L (including during its 1.2 s wall-tear rest or next tell)" names
       * no points and no other phase): it hovers while the role does not hold it on the ground and no
       * strike of its own is under way; the length is from its body's middle to the slab's middle, on the
       * floor. In a Swoop's tell the role holds it out of the view at the wall rim, over its shadow: that is
       * the card's "next tell", so the smoke reaches it there as well, counted from its shadow. A strike
       * under way is played out (ENEMIES-bosses.md l.674): the slab breaks and no smoke reaches a diving Wyrm.
       */
      struck(_state, ctx, fight, body, block, dealt) {
        const own = hotSlabOwn(fight);
        const slab = own.slabs.find((s) => s.block === block.id);
        const need = namedOrNull(ctx.data, 'ember_wyrm.slab_break_hits');
        if (!slab || need === null || !(dealt > 0)) return null;
        slab.hits += 1;
        if (slab.hits < need) return { breaks: false, openS: null };
        own.slabs = own.slabs.filter((s) => s !== slab);
        // "the cracked slab breaks after 3 hits from the rider's weapons (with or without the Wyrm in reach)"
        // (the cue B590).
        sayMoment(ctx, body, 'B590');
        const range = namedOrNull(ctx.data, 'ember_wyrm.slab_vent_range_L');
        const role = skylordOwn(fight);
        const hovers = role.air !== 'ground' && role.phase !== 'strike';
        const vents = range !== null && hovers && dist(body.pos, block) <= range;
        // "rushing cinder updraft and choking wyrm screech; signature or counter moment: Shatter the Hot Slab"
        // (the cue B261): the smoke that reaches the Wyrm, on the tick the slab breaks under it.
        if (vents) sayMoment(ctx, body, 'B261');
        return { breaks: true, openS: vents ? ctx.data.number('ember_wyrm.slab_vent_open_s') : null };
      },
    },
  };
}
