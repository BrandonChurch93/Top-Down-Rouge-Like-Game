// Empty the Banner: the signature of the Marshal of Ruin, the Warlord of the Ashen Citadel (land 6).
// Its card: game-plan/boss-cards/LA6-ashen-citadel.md l.131 to l.135.
//
//   Sees    (l.132) "After Rift Muster (W1) finishes its 1.0 s neutral entry marks and guards step out, each
//                    entry point fills a 0.90 s danger ring (`marshal.rift_tell_s` = 0.90, 0.9 L radius) and
//                    burns as a live striped ember rift for 3.0 s (`marshal.rift_life_s` = 3.0, Graze once
//                    per second inside). Meanwhile, a neutral 3.0 L banner aura (`marshal.aura_radius_L` =
//                    3.0) ... shows warm amber around the Marshal whenever any guard stands inside it, and
//                    its segments turn ash grey and flicker the instant zero guards stand inside while at
//                    least two living guards are drawn outside it."
//   Happens (l.133) "When at least two living guards are on the field and none stands inside the Marshal's
//                    3.0 L banner aura for `marshal.isolate_s` = 1.0 s, his burning banner loses its
//                    garrison fuel and sputters out ..., dropping him to one knee ... for 1.8 s open
//                    (`marshal.isolate_open_s` = 1.8, `open_bonus_boss`, at most once per loop)."
//   Can do  (l.134) "Keep at least two guards alive and kite them away past 3.0 L from the slow-walking
//                    Marshal ... for 1.0 s so his banner aura empties, then wheel back in to punish him
//                    during his 1.8 s open rekindle stagger."
//   Never   (l.135) "Never requires killing guards on a timer; never burns the rider during W1's 1.0 s
//                    neutral entry mark or without its full 0.90 s fill tell; never triggers Cinder Fall
//                    when any called guard dies."
//
// What it gives the role (warlord.ts, WarlordSeams): the ember rifts of a Call to Arms, as marks for the
// role to lay with their tell at the entry marks once the guards have stepped out; and the word that the
// banner has emptied: the Marshal breaks off and kneels open. The role lays the rifts as its own hazards,
// clears its marks that are not yet live, stands open and takes the loop up again.
//
// Its state is the aura: how it shows, the ticks it has stood empty with guards enough on the field, and the
// loop the banner last went out in. The aura is neutral ground: no hazard, nothing among the fight's marks;
// the picture reads it from this state (fight.own['warlord.la6'].aura).
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - The role's seams `tick` (every tick of the fight), `staggers` (asked on every tick: it breaks off and
//   stands open) and `called` (the guards have stepped out at the entry marks), asked of J2 on Dec 3, 2026
//   (points A, B and G of that mail). Until the role asks at them the Marshal plays the kit plain.
// - `marshal.rift_radius_L` (l.132 "0.9 L radius") and `marshal.isolate_min_guards` (l.133 "at least two
//   living guards"): numbers the card writes with no name, asked of the data agent on Dec 3, 2026 (laid for
//   its DV16). While the data holds none of a name: no rift is laid, the banner never goes out.
// - "never triggers Cinder Fall when any called guard dies" (l.135): the land's rule on a helper's death is
//   the enemies' and the frame's (CONTRACT 3), no part of the role's seams.
import type { BossFight, Ctx, DamageClass, Enemy, Json, Shape, State, Vec } from '../contract/index';
import { dist, laySignOwn, namedOrNull, signOwn } from './role';
import type { Signature } from './role';
import { warlordOwn } from './warlord';
import type { WarlordSeams } from './warlord';

/** The key of fight.own this signature keeps its state under. */
export const EMPTY_THE_BANNER_KEY = 'warlord.la6';

/** The name of its rifts on the card (l.132 "a live striped ember rift"; the table's Mark, "fire rift"). */
export const EMBER_RIFT = 'Ember Rift';

/** Ground a signature hands the role to lay as hazards of its own: a tell of `tellS`, then live for `lifeS`. */
export type Ground = { name: string; class: DamageClass; tellS: number; lifeS: number; marks: Shape[] };

/** The seams of this signature the Warlord's role does not ask at yet (WAITS, above). */
export interface EmptyTheBannerSeams extends WarlordSeams {
  /** Every tick of the fight, before the role moves. */
  tick?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void;
  /** Asked on every tick: an answer breaks off what it does (never a strike under way) and it stands open. */
  staggers?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { openS: number } | null;
  /** The guards of a Call to Arms have stepped out at its entry marks: the ground that burns there. */
  called?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, marks: readonly Vec[]): Ground | null;
}

export type BannerAuraOwn = {
  /** How the aura shows (l.132): `warm` with a guard inside it, `ash` empty with guards enough outside it, `off` else. */
  aura: 'warm' | 'ash' | 'off';
  /** The ticks in a row it has stood empty with guards enough on the field. */
  empty: number;
  /** The loop the banner last went out in; -1 before the first. */
  out: number;
};

export function bannerAuraOwn(fight: BossFight): BannerAuraOwn {
  return signOwn<BannerAuraOwn>(fight, EMPTY_THE_BANNER_KEY);
}

/** Empty the Banner, for the Warlord's role: `warlord(frame, [emptyTheBanner()])`. */
export function emptyTheBanner(): Signature<EmptyTheBannerSeams> {
  return {
    land: 6,
    role: 'Warlord',
    name: 'Empty the Banner',
    key: EMPTY_THE_BANNER_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: BannerAuraOwn & Record<string, Json> = { aura: 'off', empty: 0, out: -1 };
        laySignOwn(fight, EMPTY_THE_BANNER_KEY, own);
      },

      /**
       * Sees (l.132), the aura: the guards this Marshal called that live, and those of them inside
       * `marshal.aura_radius_L` of him.
       * PICK (l.132 "around the Marshal", l.134 "past 3.0 L from the slow-walking Marshal" against "banner
       * aura"): the aura lies round the Marshal's body, not round the place the banner was planted.
       * PICK (l.132 "stands inside it" names no point of the guard): the guard's middle.
       * PICK (l.133 "living guards ... on the field"): the guards of this fight's calls whose bodies live.
       */
      tick(state, ctx, fight, body) {
        const own = bannerAuraOwn(fight);
        const least = namedOrNull(ctx.data, 'marshal.isolate_min_guards');
        const reach = ctx.data.number('marshal.aura_radius_L');
        let living = 0;
        let inside = 0;
        for (const g of warlordOwn(fight).guards) {
          const guard = state.enemies.find((e) => e.id === g.id);
          if (!guard || guard.gone || !(guard.hp > 0)) continue;
          living += 1;
          if (dist(guard.pos, body.pos) <= reach) inside += 1;
        }
        const emptied = least !== null && inside === 0 && living >= least;
        own.aura = inside > 0 ? 'warm' : emptied ? 'ash' : 'off';
        own.empty = emptied ? own.empty + 1 : 0;
      },

      /**
       * Happens (l.133): empty for `marshal.isolate_s`, the banner goes out: open for
       * `marshal.isolate_open_s`, at most once a loop.
       * PICK (l.133 names no phase; ENEMIES-bosses.md l.674 "It never takes away a tell"): a strike under
       * way is played out and an opening under way runs out first; the banner goes out on the first tick
       * after, if it still stands empty. In a tell, a recovery or a rest he breaks off at once.
       * PICK (l.133 "at most once per loop" names no fate of the count in a loop that had its fall): the
       * count runs on, and the banner goes out again in the next loop as soon as it has stood empty long
       * enough.
       */
      staggers(_state, ctx, fight) {
        const own = bannerAuraOwn(fight);
        const role = warlordOwn(fight);
        if (own.empty < ctx.ticks(ctx.data.number('marshal.isolate_s')) || own.out === role.loop) return null;
        if (role.phase !== 'tell' && role.phase !== 'recovery' && role.phase !== 'back' && role.phase !== 'rest') return null;
        own.out = role.loop;
        own.empty = 0;
        return { openS: ctx.data.number('marshal.isolate_open_s') };
      },

      /**
       * Sees (l.132), the rifts: a ring of `marshal.rift_radius_L` at each entry mark, a tell of
       * `marshal.rift_tell_s`, then live for `marshal.rift_life_s`, Graze. "Graze once per second inside" is
       * the shared rule of lingering ground (ENEMIES-bosses.md l.157).
       * Never (l.135): the rifts are asked for when the guards have stepped out, after the Call's own tell,
       * and each has its whole tell from that tick.
       */
      called(_state, ctx, _fight, _body, marks) {
        const r = namedOrNull(ctx.data, 'marshal.rift_radius_L');
        if (r === null || marks.length === 0) return null;
        return {
          name: EMBER_RIFT,
          class: 'Graze',
          tellS: ctx.data.number('marshal.rift_tell_s'),
          lifeS: ctx.data.number('marshal.rift_life_s'),
          marks: marks.map((m) => ({ kind: 'circle', x: m.x + 0, y: m.y + 0, r })),
        };
      },
    },
  };
}
