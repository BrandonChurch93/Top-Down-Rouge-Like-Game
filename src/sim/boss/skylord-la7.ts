// Lost in the Dust: the signature of the Deathshead Moth, the Skylord of the Gloaming Glade (land 7).
// Its card: game-plan/boss-cards/LA7-gloaming-glade.md l.136 to l.142, its Dust Ball l.132.
//
//   Dust Ball (l.132) "`skylord.block_life_s` = 0 (no block; the cloud replaces it,
//                    `deathshead.cloud_life_s` = 3.0, harmless, not solid)"
//   Sees    (l.137) "after a Dust Ball bursts, a soft grey dust cloud hangs where the ring was for
//                    `deathshead.cloud_life_s` = 3.0 s ... The Moth flies off to the toadstool ring for its
//                    rest. The cloud never hurts and is never the danger colour."
//   Happens (l.138) "if the knight is inside the cloud when the next Swoop's tell would start, the Moth
//                    cannot find him. It drops to land at the cloud's edge nearest it ... and searches for
//                    `deathshead.lost_open_s` = 2.0 s, open (`open_bonus_boss`). Then it fans the cloud away
//                    with its wings and the Swoop starts with its full tell."
//   Can do  (l.139) "dodge out of the Dust Ball's ring, then ride back into the cloud while the Moth is at
//                    the wall, and wait there."
//   Never   (l.140) "the cloud never moves, never slows the knight, and never hides a mark ... Only the
//                    Swoop that follows a Dust Ball can be lost."
//   Stronger form (l.142) "A lost Moth searches once per loop."
//
// What it gives the role (skylord.ts, SkylordSeams `begin`, `tick`, `landed` and `before`): that no block
// lies where a Dust Ball burst, and, at the moment the Swoop's tell would start, the word that the Moth is
// lost: where it lands and for how long it searches, open. The role lays no block, flies the body there,
// stands open, and then starts the Swoop with its full tell.
//
// Its state is the clouds that hang (neutral ground: no hazard, nothing among the fight's marks; the picture
// reads them from fight.own['skylord.la7'].clouds), the place of the loop the last Dust Ball burst at, the
// search under way and the loop of the last search.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - "any mark inside it is drawn on top of the haze" (l.140): the picture's.
// - "Helpers can still reach you in the cloud" (l.139): the cloud is no solid and no hazard, so nothing of
//   the enemies' reads it.
import { cueNumber, kitCardNumber } from '../../data/index';
import type { BossFight, Json, Tick } from '../contract/index';
import { sayMoment } from './beats';
import { dist, laySignOwn, signOwn } from './role';
import type { Signature } from './role';
import { skylordBlink, skylordOwn } from './skylord';
import type { SkylordSeams } from './skylord';

/** The key of fight.own this signature keeps its state under. */
export const LOST_IN_THE_DUST_KEY = 'skylord.la7';

export type Cloud = {
  /** The number of the Dust Ball it hangs from (the role's count of fallen blocks). */
  id: number;
  /** Its middle and its radius: where the Dust Ball's ring was (l.137). It never moves (l.140). */
  x: number;
  y: number;
  r: number;
  /** The tick it has drifted away at. */
  until: Tick;
};

export type DustOwn = {
  /** The clouds that hang, oldest first. */
  clouds: Cloud[];
  /** The loop and the place in it the last Dust Ball burst at; null before the first. */
  burst: { loop: number; step: number } | null;
  /** The search under way: the cloud the Moth is lost at; null when it is not lost. */
  lost: { cloud: number } | null;
  /** The loop of its last search; -1 before the first. */
  searched: number;
};

export function dustOwn(fight: BossFight): DustOwn {
  return signOwn<DustOwn>(fight, LOST_IN_THE_DUST_KEY);
}

/**
 * The same state for one who asks of ANY fight (the picture, for the dust cloud of l.137): null where the
 * fight keeps no Lost in the Dust (another boss's fight, or the role with no signature handed in), where
 * `dustOwn` throws. A reader alone: it lays nothing under the key and writes nothing
 * (tests/sim/boss/dust-reader.test.ts). The twin of `holdStillKept` (bombardier-la1.ts; the lead's order of
 * Dec 7, 2026, 2:41 PM MT), asked by the scene for the keeper's row O338.
 */
export function dustKept(fight: BossFight): DustOwn | null {
  const own = fight.own[LOST_IN_THE_DUST_KEY];
  return own === undefined ? null : (own as unknown as DustOwn);
}

/** The signature's name, as its card writes it (l.136). */
const NAME = 'Lost in the Dust';

/** The data's name of a key pose of the search in a cue's row of the plan's sound list (views.cueNumbers). */
const KEY = 'lostInTheDustKey';
/** The eye-spots flash ("... Lost in the Dust key 3"). */
const EYES = 'B319';
/** The wings fan the dust away ("the end of the Lost in the Dust window (key 4)"). */
const FAN = 'B317';

/** Lost in the Dust, for the Skylord's role: `skylord(frame, [lostInTheDust()])`. */
export function lostInTheDust(): Signature<SkylordSeams> {
  // The key pose of the search the eye-spots flash at, and the search's last key pose: its count of keys.
  const eyesKey = cueNumber(EYES, KEY);
  const lastKey = cueNumber(FAN, KEY);
  return {
    land: 7,
    role: 'Skylord',
    name: NAME,
    key: LOST_IN_THE_DUST_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: DustOwn & Record<string, Json> = { clouds: [], burst: null, lost: null, searched: -1 };
        laySignOwn(fight, LOST_IN_THE_DUST_KEY, own);
      },

      /**
       * A cloud drifts away when its time has run. "Then it fans the cloud away with its wings" (l.138): the
       * cloud of a search is gone once the search is over (the role's stand has ended, or was broken off).
       * PICK (l.137 gives the cloud 3.0 s and l.138 has the Moth fan it away after a search that may end
       * later): the cloud the Moth is lost at hangs until the Moth fans it away.
       */
      tick(state, ctx, fight, body) {
        const own = dustOwn(fight);
        const tick = state.clock.tick;
        const hung = own.clouds.length > 0;
        const lost = own.lost;
        const role = skylordOwn(fight);
        if (lost && role.phase !== 'beat') {
          own.clouds = own.clouds.filter((c) => c.id !== lost.cloud);
          own.lost = null;
          // "moth_wings_fan ... the end of the Lost in the Dust window (key 4), just before the Swoop starts
          // its full tell" (the cue B317); the card, l.141: "4, it beats its wings hard and the cloud blows
          // apart (the opening ends)".
          // PICK (the role's stand ends inside the role's own tick, after this seam was asked): the fan is
          // said where the cloud is taken away, on the first tick the search is seen to be over: the tick
          // after the stand's last. A search broken off (a Rise again) ends the same way: the cloud goes
          // and the fan is said. To undo: the call.
          sayMoment(ctx, body, FAN);
        } else if (lost && tick === role.from + Math.floor(((role.until - role.from) * (eyesKey - 1)) / lastKey)) {
          // "moth_eyes_blink ... Dread form look ...: wherever the plain form flashes its eye-spots (...
          // Lost in the Dust key 3)" (the cue B319 of the plan's sound list; the card, l.141: "3, antennae
          // sweep right, head turning, eye-spots flashing"). The role's one call says it, for the stronger
          // form alone (skylord.ts, skylordBlink).
          // PICK (l.141 numbers the search's four key poses and names no time of any; l.138 gives the whole
          // search `deathshead.lost_open_s`; the role's stand holds no tick of a key): the keys share the
          // open stand evenly, so a key begins when the shares of the keys before it have run, on a whole
          // tick, rounded down, counted from the tick the stand opened (the role's `from` and `until`).
          // Which key, and how many, are the sound list's own words (`keyAfter`). While the Moth still
          // comes down to the cloud its stand has no length and no later tick is its first, so nothing is
          // said then; a search broken off before the key's tick says none. To undo: this branch.
          skylordBlink(ctx, fight, body);
        }
        const kept = own.lost ? own.lost.cloud : -1;
        if (own.clouds.some((c) => c.id !== kept && tick >= c.until)) own.clouds = own.clouds.filter((c) => c.id === kept || tick < c.until);
        // The hush of the hanging dust (the cue B314, a loop: `landed`) ends on the tick the last cloud is
        // gone, by a life run out or by the fan; the fan stays its own cue beside it (B317). RULED (the
        // lead's THE MOTH'S CLOUD, on the sound's word: one hush for all the clouds that hang, ended by the
        // moment `cloudGone`, which starts nothing).
        if (hung && own.clouds.length === 0) sayMoment(ctx, body, 'cloudGone');
      },

      /**
       * The Dust Ball has burst (l.132, l.137): no block lies, a cloud hangs where the ring was for
       * `deathshead.cloud_life_s`. The ring is the kit's (card S2, Tell).
       * PICK (l.132 "`skylord.block_life_s` = 0 (no block ...)" is the land's own value of a setting the
       * data holds once, for every land): the block's life here is the cloud's solid time, which the card
       * says is none ("not solid"): the answer is "no block lies", in the seam's own word.
       */
      landed(state, ctx, fight, body, block) {
        const own = dustOwn(fight);
        // "dust_cloud_hush; ground effect that stays (Lost in the Dust): a cloud of wing dust hangs in air
        // ... made to loop" (the cue B314): said on the tick the clouds that hang go from none to one. A
        // second cloud that bursts while one hangs starts no second hush (RULED, as at `tick`).
        if (own.clouds.length === 0) sayMoment(ctx, body, 'B314');
        own.clouds.push({
          id: block.id, x: block.x + 0, y: block.y + 0, r: kitCardNumber('S2', 'Tell', 'radius_L'),
          until: state.clock.tick + ctx.ticks(ctx.data.number('deathshead.cloud_life_s')),
        });
        const role = skylordOwn(fight);
        own.burst = { loop: role.loop, step: role.step };
        return { lifeS: NO_BLOCK };
      },

      /**
       * Happens (l.138): the Swoop that follows a Dust Ball, asked when its tell would start. The knight
       * inside a cloud: the Moth lands at that cloud's edge nearest it and searches, open, for
       * `deathshead.lost_open_s`; then the role starts the Swoop with its full tell.
       * PICK (l.138 "inside the cloud" names no point of the knight): his middle, on the cloud's edge or
       * nearer its middle.
       * PICK (l.140 "Only the Swoop that follows a Dust Ball can be lost"): the Swoop at the loop's next
       * place after a Dust Ball that burst; a Cross Swoop is no Swoop, the loop's second Swoop follows the
       * call, and no Swoop follows a Dust Ball that was never thrown.
       * PICK (l.142 writes "A lost Moth searches once per loop" under the stronger form; the plain loop has
       * one Dust Ball, so one search at most): once per loop in both forms.
       * PICK (l.138 "the cloud's edge nearest it" where that edge lies beyond the ring wall): it lands no
       * nearer the wall than its own body's radius, on the line from the cloud's middle to that edge.
       */
      before(state, ctx, fight, body, attack) {
        const own = dustOwn(fight);
        const role = skylordOwn(fight);
        const burst = own.burst;
        const follows = burst !== null && burst.loop === role.loop && burst.step + 1 === role.step;
        if (attack !== 'swoop' || !follows || own.searched === role.loop) return null;
        // The clouds of the state all hang: `tick`, asked first on every tick, has taken off those whose time ran.
        const cloud = own.clouds.find((c) => dist(state.rider.pos, c) <= c.r);
        if (!cloud) return null;
        own.lost = { cloud: cloud.id };
        own.searched = role.loop;
        // "moth_search_click; signature or counter moment: Lost in the Dust" (the cue B316).
        // PICK (the cue names the signature's moment and no key pose; l.138 "the Moth cannot find him. It
        // drops to land at the cloud's edge nearest it, antennae sweeping the air, and searches"): it is
        // said on the tick the Moth has lost him, when it turns from the Swoop to come down to the cloud;
        // its stand opens when it has come there. To undo: say it on the first tick the fight stands open.
        sayMoment(ctx, body, 'B316');
        const away = dist(body.pos, cloud);
        const u = away > 0 ? { x: (body.pos.x - cloud.x) / away, y: (body.pos.y - cloud.y) / away } : { x: 0, y: 0 };
        let reach = cloud.r;
        const ring = fight.ring;
        if (ring) {
          // The farthest along that line a body of its radius stands inside the ring wall.
          const fx = cloud.x - ring.x;
          const fy = cloud.y - ring.y;
          const b = fx * u.x + fy * u.y;
          const c = fx * fx + fy * fy - (ring.r - body.radius) * (ring.r - body.radius);
          const root = b * b - c;
          if (root >= 0) reach = Math.max(0, Math.min(reach, -b + Math.sqrt(root)));
        }
        return { openS: ctx.data.number('deathshead.lost_open_s'), at: { x: cloud.x + u.x * reach + 0, y: cloud.y + u.y * reach + 0 } };
      },
    },
  };
}

/** The seam's own word for "no block lies" (skylord.ts, SkylordSeams.landed): no time at all. No number of the game. */
const NO_BLOCK = 0;
