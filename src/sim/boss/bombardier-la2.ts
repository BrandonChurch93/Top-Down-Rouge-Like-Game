// Backdraft Bloom: the signature of the Rotcap Sporemother, the Bombardier of the Blackwood Weald (land 2).
// Its card: game-plan/boss-cards/LA2-blackwood-weald.md l.85 to l.91.
//
//   Sees    (l.86) "The last Bo1 ring has a second striped rim visible from lock for the full 1.0 s kit tell
//                   plus the first-loop extension. ... Hear a two-note sigh at blast."
//   Happens (l.87) "The last Bo1 ring's 1.4 L radius remains a cloud for `sporemother.cloud_life_s` = 3.0 s
//                   from impact, Graze at most once per sec under hit grace. The cloud also kills her Briar
//                   Thralls on contact. Bo2 stays in its normal slot after Bo1; do not start it early or
//                   refresh the cloud."
//   Can do  (l.88) "Aim the rolling ball into a cloud, then cross its lane. Its leading edge sucks up cloud
//                   harmlessly and pops her sack seam at the existing end blast; she sits ... through
//                   `sporemother.backdraft_open_s` = 1.8 s. This opening replaces Bo2 recovery if earned.
//                   Only the cloud crossed by the ball ends early; keep all other live rims."
//   Never   (l.89) "No extra blast, no cloud outside the warned rings, no stacked damage on shared impact. If
//                   no legal rolling path reaches a live cloud or lead rider has no way out, use plain Bo2;
//                   the stronger form still gets its Bo4 slot."
//   The stronger form (l.90): "Bo4 above follows Bo3 before the opening; use full mark even if it catches
//                   another puffball": the kit's own slot and the kit's own barrel; nothing is changed.
//
// What it gives the role (bombardier.ts, BombardierSeams): at the lock of a Spore Lob's last ring the second
// rim, a neutral mark of the ring's own place and size (`rings`); when that ring's strike is over, the cloud
// as ground beside the loop (`burst`); on every tick the Thralls a live cloud touches die, and the rolling
// ball's leading part against a live cloud ends that cloud and earns the opening (`tick`); at the Puffball
// Bowl's end the opening in its recovery's place, with the sack's pop said (`recovers`).
// Its state: whether the opening is earned. The clouds are the role's ground: they are read off the state's
// hazards by this signature's name.
//
// THE CLOUD'S MOMENT. The cloud is ground told already (beat.ts, Ground.told; the roles' door for SIGNS A's
// ask A3 of Dec 3, 2026): its place was shown with the last ring through the ring's whole tell and counted
// in that lock's way-out check, so the role lays it live on the tick the blast's strike is over, in a first
// loop as in any other, with no tell of its own and no second check.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
import { hypot } from '../../core/math';
import type { BossFight, Enemy, Hazard, Json, State, Vec } from '../contract/index';
import { sayMoment } from './beats';
import type { Ground } from './beat';
import { bombardierKit, bombardierOwn } from './bombardier';
import type { BombardierSeams } from './bombardier';
import { laySignOwn, signOwn, spend } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const BACKDRAFT_BLOOM_KEY = 'bombardier.la2';

/** The name on the land card (l.85). */
export const BACKDRAFT_BLOOM = 'Backdraft Bloom';

/** The Blackwood Weald. */
const LAND = 2;

/** The cloud has no tell of its own: its place was shown with the ring for the ring's whole tell (l.86). The role reads no tell of ground that was told. */
const NO_TELL_S = 0;

export type BloomOwn = {
  /** True from the tick the rolling ball took up a live cloud to the end of that Puffball Bowl. */
  earned: boolean;
};

export function bloomOwn(fight: BossFight): BloomOwn {
  return signOwn<BloomOwn>(fight, BACKDRAFT_BLOOM_KEY);
}

/** The clouds that stand (told or live), read off the state's hazards by their name. */
export function bloomClouds(state: State, body: Enemy): Hazard[] {
  const tick = state.clock.tick;
  return state.hazards.filter((h) => h.owner === 'boss' && h.ownerId === body.id && h.attack === BACKDRAFT_BLOOM && h.phase !== 'spent' && tick < h.endAt);
}

/** How far a place lies from a stretch between two places. */
function fromStretch(p: Vec, a: Vec, b: Vec): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const long = dx * dx + dy * dy;
  const t = long > 0 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / long)) : 0;
  return hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}

/** Backdraft Bloom, for the Bombardier's role: `bombardier(frame, [backdraftBloom()])`. */
export function backdraftBloom(): Signature<BombardierSeams> {
  return {
    land: LAND,
    role: 'Bombardier',
    name: BACKDRAFT_BLOOM,
    key: BACKDRAFT_BLOOM_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: BloomOwn & Record<string, Json> = { earned: false };
        laySignOwn(fight, BACKDRAFT_BLOOM_KEY, own);
      },

      /**
       * Sees (l.86): "The last Bo1 ring has a second striped rim visible from lock": a neutral mark of the
       * ring's own place and size, locked with it (the role keeps it to the lob's recovery). The ring is the
       * kit's own. A Puffball Bowl that locks begins unearned.
       * PICK (l.86 "The last Bo1 ring" names no case of a lob whose later throw is cancelled, ENEMIES-bosses.md
       * l.158): the last ring is the card's last, the one of the card's count; a lob cut short has none.
       */
      rings(_state, ctx, fight, _body, attack, nth, rings) {
        if (attack === 'roll') bloomOwn(fight).earned = false;
        if (attack !== 'lob' || nth !== bombardierKit(ctx.data, LAND).lob.count - 1) return null;
        return { rings, also: rings.map((r) => ({ shape: { kind: 'circle' as const, x: r.x, y: r.y, r: r.r }, class: null })) };
      },

      /**
       * Happens (l.87): the last ring's "radius remains a cloud for `sporemother.cloud_life_s` = 3.0 s from
       * impact, Graze at most once per sec under hit grace": ground that stays (lingering ground, a hit at
       * most once in lingering_ground_every_s, beat.ts), of the ring's own place and size ("no cloud outside
       * the warned rings", l.89), laid when the blast's strike is over ("no stacked damage on shared impact",
       * l.89: the blast and the cloud never hurt on one tick) and ending the cloud's life after the impact:
       * the strike's own seconds are taken off its life. Its ring was in the lob's own way-out check, and the
       * role lays it live on this tick (THE CLOUD'S MOMENT, the file's head).
       */
      burst(_state, ctx, _fight, _body, blast) {
        const lob = bombardierKit(ctx.data, LAND).lob;
        if (blast.attack !== 'lob' || blast.nth !== lob.count - 1) return null;
        const cloud: Ground = {
          name: BACKDRAFT_BLOOM,
          class: 'Graze',
          tellS: NO_TELL_S,
          lifeS: ctx.data.number('sporemother.cloud_life_s') - lob.strikeS,
          once: false,
          marks: [{ kind: 'circle', x: blast.x, y: blast.y, r: blast.r }],
          told: true,
        };
        return cloud;
      },

      /**
       * Sees (l.86): "Hear a two-note sigh at blast". "strike of the last Bo1 Spore Lob, only when its ring
       * carries the second striped rim of Backdraft Bloom: at the blast, laid over `cap pop`"
       * (game-plan/sound/cues.tsv, B093): said on the tick that ring bursts, the tick the role's sender says
       * its strike, where the rim stands on it. Asked after the role's clocks on every tick (`lays`), so a
       * ring a stun cleared on its tick, which bursts no more, says nothing. It lays no ground.
       */
      lays(state, ctx, fight, body) {
        const own = bombardierOwn(fight);
        const last = bombardierKit(ctx.data, LAND).lob.count - 1;
        const tick = state.clock.tick;
        const rimmed = (x: number, y: number) => own.neutral.some((m) => m.kind === 'circle' && m.x === x && m.y === y);
        if (own.blasts.some((b) => b.attack === 'lob' && b.nth === last && b.lit && b.liveAt === tick && rimmed(b.x, b.y))) sayMoment(ctx, body, 'B093');
        return null;
      },

      /**
       * Each tick, of every live cloud.
       * Happens (l.87): "The cloud also kills her Briar Thralls on contact".
       * PICK (l.87 "on contact" names no measure; as the role's own measure of a helper a blast catches,
       * bombardier.ts): a helper whose hurt circle the cloud reaches; it dies as a body dies with no weapon
       * (enemies.kill; the roles' owner's word of Dec 3, 2026, 8:59 PM MT, A6).
       * Can do (l.88): "Aim the rolling ball into a cloud ... Its leading edge sucks up cloud harmlessly ...
       * Only the cloud crossed by the ball ends early": while the ball rolls, a live cloud its leading part
       * reaches ends on that tick and the opening is earned; the ball rolls on and bursts at its lane's end
       * as the kit's ("No extra blast", l.89).
       * PICK (l.88 "leading edge" names no measure): the ball's leading part as the role rolls it (its lane's
       * width across, the card's leading length along, bombardier.ts), where it is on this tick.
       */
      tick(state, ctx, fight, body) {
        const tick = state.clock.tick;
        const clouds = bloomClouds(state, body).filter((h) => tick >= h.liveAt && h.shape.kind === 'circle');
        if (clouds.length === 0) return;
        for (const cloud of clouds) {
          if (cloud.shape.kind !== 'circle') continue;
          for (const e of [...state.enemies]) {
            if (e.form !== 'helper' || e.gone || hypot(e.pos.x - cloud.shape.x, e.pos.y - cloud.shape.y) > cloud.shape.r + e.hurtRadius) continue;
            ctx.modules.enemies.kill(state, ctx, e.id, null);
          }
        }
        const roll = bombardierOwn(fight).roll;
        if (roll.id < 0 || tick < roll.liveAt || tick >= roll.endAt || roll.length <= 0) return;
        const kit = bombardierKit(ctx.data, LAND).roll;
        const front = roll.length * Math.min(1, (tick - roll.liveAt + 1) / Math.max(1, roll.endAt - roll.liveAt));
        const back = Math.max(0, front - Math.min(kit.leadingL, roll.length));
        const ux = (roll.x1 - roll.x0) / roll.length;
        const uy = (roll.y1 - roll.y0) / roll.length;
        const lead = { x: roll.x0 + ux * front, y: roll.y0 + uy * front };
        const rear = { x: roll.x0 + ux * back, y: roll.y0 + uy * back };
        for (const cloud of clouds) {
          if (cloud.shape.kind !== 'circle' || fromStretch(cloud.shape, rear, lead) > cloud.shape.r + kit.wideL / 2) continue;
          spend(state, cloud.id);
          bloomOwn(fight).earned = true;
        }
      },

      /**
       * Can do (l.88): "pops her sack seam at the existing end blast; she sits ... through
       * `sporemother.backdraft_open_s` = 1.8 s. This opening replaces Bo2 recovery if earned." Asked when the
       * Puffball Bowl's recovery would begin, the end ring burst: the opening, once a bowl.
       * "Backdraft Bloom earned: the rolling ball takes up the cloud and her sack seam pops at the end blast
       * of Bo2; start of the 1.8 s opening" (game-plan/sound/cues.tsv l.406, B094): said on that tick.
       */
      recovers(_state, ctx, fight, body, attack) {
        if (attack !== 'roll') return null;
        const own = bloomOwn(fight);
        if (!own.earned) return null;
        own.earned = false;
        sayMoment(ctx, body, 'B094');
        return { openS: ctx.data.number('sporemother.backdraft_open_s') };
      },
    },
  };
}
