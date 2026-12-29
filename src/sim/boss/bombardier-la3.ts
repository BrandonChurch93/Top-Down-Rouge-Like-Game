// False Moorings: the signature of the Marsh-Gas Ferryman, the Bombardier of the Blighted Mire (land 3).
// Its card: game-plan/boss-cards/LA3-blighted-mire.md l.84 to l.90; its helpers' line l.66.
//
//   Sees    (l.85) "`ferryman.pocket_count` = 3 damp bubbling spots stand inside the ring from entry at the
//                   corners of a triangle round the ring's centre, each centre `ferryman.pocket_ring_L` =
//                   2.9 L from it and 120 degrees apart, the set turned at random each fight ..., each a
//                   neutral broken rim. A silver trench visibly connects two. When one of his blasts first
//                   touches a pocket, that spot shows a fixed Landing ring, inward fill and a deep gulp for
//                   `ferryman.pocket_tell_s` = 1.0 s plus the first-loop extension."
//   Happens (l.86) "`ferryman.pocket_radius_L` = 1.4 L, `ferryman.pocket_beat_s` = 0.15 s, Heavy. ... If the
//                   first pocket is linked and its partner is fresh, animate a puff down the harmless
//                   trench, then show that partner's own full warning and separate beat. Each spot vents
//                   once per fight."
//   Can do  (l.87) "If the second lid bursts via the trench rather than another direct blast, the pressure
//                   jerks the Ferryman's carried jar lids open. ... After the second blast,
//                   `ferryman.pocket_open_s` = 1.8 s even when the Ferryman is outside its ring; the pocket
//                   blast does not deal damage to him. A single pocket or two directly struck pockets do
//                   not open the rack."
//   Never   (l.88) "Inert bubbles and the connecting trench are harmless. The signature cannot trigger a
//                   hidden instant chain or extend a standard self-blast opening already earned. If there
//                   is no legal path away from both warnings, leave the pair inert; the role's own blasts
//                   still work under normal rules."
//   Helpers (l.66) "Jar and pocket blasts kill helpers under the kit rule; only the jars deal normal
//                   self-blast damage to the Ferryman."
//   The stronger form (l.89): "Bo4 above follows Bo3 before the opening; each live pocket still gets its
//                   own tell": the kit's own slot; nothing of the signature is changed.
//
// What it gives the role (bombardier.ts, BombardierSeams): the pockets' places at the fight's start
// (`begin`); when the strike of one of his rings is over, the warning of every fresh pocket it reached, as
// ground beside the loop (`burst`); on every tick the pockets' clocks: a warned pocket vents on the tick its
// ring goes live, its helpers die, and a linked first pocket sends the puff to its fresh partner (`tick`);
// the partner's own warning as ground (`lays`); after the trench's blast the opening (`staggers`).
// Its state: the pockets, the two the trench joins, the puff under way and whether the opening is earned.
// The inert rims and the trench are no hazard and no mark of an attack: the painter reads them here
// (`mooringsOwn`).
//
// The partner's warning is ground laid on a tick that is not the end of a ring: the role asks `lays` once a
// tick after its clocks (the roles' owner's door, bombardier.ts) and lays what is answered beside the loop.
// WAITS (the same list, A2): "first touches" is the blast's impact; the role tells a signature of a ring
// when its strike is over (`burst`), so a pocket's warning begins the ring's strike after the touch.
// WAITS (A1's kind and still the frame's, though A1 itself is built: `Frame.wayOut`, role.ts, counts the
// marks of one tell as one and the solids a mark will raise, `raised`; it has no word for a warning that
// follows another's): "If there is no legal path away from both warnings, leave the pair inert": each
// warning is checked for a way out by the role when it is laid, the first alone and the partner alone; a
// warning with none is not laid and its pocket stays inert.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
import { TAU, cos, hypot, sin } from '../../core/math';
import { solidGap, solidsOf } from '../contract/index';
import type { BossFight, Ctx, Enemy, Hazard, Json, State, Tick } from '../contract/index';
import { sayMoment } from './beats';
import type { Ground } from './beat';
import type { BombardierSeams } from './bombardier';
import { laySignOwn, signOwn } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const FALSE_MOORINGS_KEY = 'bombardier.la3';

/** The name on the land card (l.84). */
export const FALSE_MOORINGS = 'False Moorings';

/** The Blighted Mire. */
const LAND = 3;

/**
 * PICK (l.85 "A silver trench visibly connects two" names no two): the first two of the set. The set is
 * turned at random, so every pair of neighbours is as likely as another.
 */
const LINKED: readonly number[] = [0, 1];

export type Pocket = {
  x: number;
  y: number;
  /** `fresh`: inert, it never warned. `asked`: its warning was handed to the role on this tick. `told`: its ring is shown. `vented`: once per fight. */
  state: 'fresh' | 'asked' | 'told' | 'vented';
  /** What began its warning: one of his blasts, or the trench. '' while fresh. */
  by: '' | 'blast' | 'trench';
  /** The hazard of its warning (-1 with none), the tick it vents and the tick its beat is over. */
  id: number;
  liveAt: Tick;
  endAt: Tick;
};

export type MooringsOwn = {
  pockets: Pocket[];
  /** The two pockets the trench joins, by their place in `pockets`. */
  link: number[];
  /** The pocket the trench's puff runs to on this tick; -1 with none. */
  puff: number;
  /** True from the end of the trench's blast until the opening is given. */
  earned: boolean;
};

export function mooringsOwn(fight: BossFight): MooringsOwn {
  return signOwn<MooringsOwn>(fight, FALSE_MOORINGS_KEY);
}

/**
 * The Bombardier's seams and the roles' owner's door for ground laid on a tick of the signature's own
 * (`lays`, bombardier.ts: asked once on every tick the Bombardier is moved, after the role's clocks).
 */
export interface MooringsSeams extends BombardierSeams {
  lays(state: State, ctx: Ctx, fight: BossFight, body: Enemy): Ground[] | null;
}

/** The warning's hazard of a pocket, as the role laid it: found by the signature's name, the body and the place. */
function warningOf(state: State, body: Enemy, p: Pocket): Hazard | null {
  return state.hazards.find((h) => h.owner === 'boss' && h.ownerId === body.id && h.attack === FALSE_MOORINGS && h.phase !== 'spent' && h.shape.kind === 'circle' && h.shape.x === p.x && h.shape.y === p.y) ?? null;
}

/** A pocket whose warning was asked for: shown where the role laid it, inert again where it had no way out. */
function settle(state: State, body: Enemy, own: MooringsOwn): void {
  for (const p of own.pockets) {
    if (p.state !== 'asked') continue;
    const h = warningOf(state, body, p);
    if (h) {
      p.state = 'told';
      p.id = h.id;
      p.liveAt = h.liveAt;
      p.endAt = h.endAt;
    } else {
      p.state = 'fresh';
      p.by = '';
    }
  }
}

/** False Moorings, for the Bombardier's role: `bombardier(frame, [falseMoorings()])`. */
export function falseMoorings(): Signature<MooringsSeams> {
  /** The warning of pockets: a Landing ring each, Heavy, the card's tell (the role adds the first loop's) and beat. */
  const warning = (ctx: Ctx, pockets: Pocket[]): Ground => ({
    name: FALSE_MOORINGS,
    class: 'Heavy',
    tellS: ctx.data.number('ferryman.pocket_tell_s'),
    lifeS: ctx.data.number('ferryman.pocket_beat_s'),
    once: true,
    marks: pockets.map((p) => ({ kind: 'circle' as const, x: p.x, y: p.y, r: ctx.data.number('ferryman.pocket_radius_L') })),
  });

  return {
    land: LAND,
    role: 'Bombardier',
    name: FALSE_MOORINGS,
    key: FALSE_MOORINGS_KEY,
    seams: {
      /**
       * Sees (l.85): the pockets "stand inside the ring from entry at the corners of a triangle round the
       * ring's centre", each `ferryman.pocket_ring_L` from it, a whole turn shared evenly among
       * `ferryman.pocket_count` (the card's "120 degrees apart" of its three), "the set turned at random
       * each fight": one number of the boss's own stream (`boss.loop`) is the turn.
       */
      begin(state, ctx, fight) {
        const count = ctx.data.number('ferryman.pocket_count');
        const away = ctx.data.number('ferryman.pocket_ring_L');
        const ring = fight.ring;
        const pockets: Pocket[] = [];
        if (ring) {
          const drawn = ctx.stream('boss.loop').next() * TAU;
          // A moving warning can lock over a standing wall. Keep the drawn
          // turn if every lid admits a clear rider disk. Otherwise rotate
          // the whole triangle, nearest turns first, without rerolling.
          const solids = solidsOf(state);
          const room = ctx.data.number('way_out_clear_L') / 2;
          const steps = Math.ceil(TAU * away / (count * room));
          let turn = drawn, best = -Infinity;
          for (let i = 0; i < steps && best < room; i++) {
            const offset = i % 2 ? (i + 1) / 2 : -i / 2;
            const candidate = drawn + offset * TAU / (steps * count);
            let gap = Infinity;
            for (let k = 0; k < count; k++) {
              const a = candidate + (k * TAU) / count;
              const x = ring.x + cos(a) * away, y = ring.y + sin(a) * away;
              for (const s of solids) gap = Math.min(gap, solidGap(s.shape, x, y));
            }
            if (gap > best) { best = gap; turn = candidate; }
          }
          for (let k = 0; k < count; k++) {
            const a = turn + (k * TAU) / count;
            pockets.push({ x: ring.x + cos(a) * away, y: ring.y + sin(a) * away, state: 'fresh', by: '', id: -1, liveAt: 0, endAt: 0 });
          }
        }
        const own: MooringsOwn & Record<string, Json> = { pockets, link: LINKED.filter((k) => k < pockets.length), puff: -1, earned: false };
        laySignOwn(fight, FALSE_MOORINGS_KEY, own);
      },

      /**
       * Sees (l.85): "When one of his blasts first touches a pocket, that spot shows a fixed Landing ring,
       * inward fill and a deep gulp for `ferryman.pocket_tell_s` = 1.0 s plus the first-loop extension":
       * told of a ring whose strike is over (WAITS, the file's head), every fresh pocket it reached is
       * warned, as ground beside the loop (`ferryman.pocket_radius_L`, `ferryman.pocket_beat_s`, Heavy,
       * l.86). The gulp (game-plan/sound/cues.tsv l.446, B134) is the tell of that ground, said by the
       * senders under the signature's name. A pocket that warned or vented is touched no more ("Each spot
       * vents once per fight", l.86).
       * PICK (l.85 "touches a pocket" names no measure, and the inert spot no size): the blast's ring
       * reaches the pocket's own ring, the one its warning shows.
       */
      burst(state, ctx, fight, body, blast) {
        const own = mooringsOwn(fight);
        settle(state, body, own);
        const reach = blast.r + ctx.data.number('ferryman.pocket_radius_L');
        const touched = own.pockets.filter((p) => p.state === 'fresh' && hypot(p.x - blast.x, p.y - blast.y) <= reach);
        if (touched.length === 0) return null;
        for (const p of touched) {
          p.state = 'asked';
          p.by = 'blast';
        }
        return warning(ctx, touched);
      },

      /**
       * Each tick, of every pocket that warns.
       * Happens (l.86): on the tick its ring goes live the pocket vents ("Each spot vents once per fight");
       * the vent is said (game-plan/sound/cues.tsv l.859, B556, "a pocket vents"); "pocket blasts kill
       * helpers under the kit rule" (l.66): a helper whose hurt circle the ring reaches on that tick dies
       * as a body dies with no weapon (the role's own measure and call, bombardier.ts).
       * "If the first pocket is linked and its partner is fresh, animate a puff down the harmless trench,
       * then show that partner's own full warning and separate beat": on that tick the puff runs to the
       * partner, and `lays` hands its warning to the role. A pocket the trench warned sends none back: its
       * partner has vented ("The signature cannot trigger a hidden instant chain", l.88).
       * Can do (l.87): "If the second lid bursts via the trench rather than another direct blast ... After
       * the second blast, `ferryman.pocket_open_s`": when the beat of a pocket the trench warned is over
       * the opening is earned.
       * PICK (l.88 "cannot ... extend a standard self-blast opening already earned" names no case of the
       * loop's own opening): where he stands open on that tick, by any opening, nothing is earned.
       * PICK (the card names no case of a warning taken off before it vents, a Rise again): that pocket is
       * inert again, as one that never warned.
       */
      tick(state, ctx, fight, body) {
        const own = mooringsOwn(fight);
        const tick = state.clock.tick;
        settle(state, body, own);
        // A puff the role did not take on its own tick is over: no warning begins later than the vent.
        own.puff = -1;
        for (let k = 0; k < own.pockets.length; k++) {
          const p = own.pockets[k]!;
          if (p.state === 'vented' && p.by === 'trench' && p.endAt > 0 && tick >= p.endAt) {
            p.endAt = 0;
            if (!fight.open) own.earned = true;
          }
          if (p.state !== 'told') continue;
          if (tick < p.liveAt) {
            if (warningOf(state, body, p)) continue;
            p.state = 'fresh';
            p.by = '';
            p.id = -1;
            continue;
          }
          p.state = 'vented';
          said(ctx, body);
          const r = ctx.data.number('ferryman.pocket_radius_L');
          for (const e of [...state.enemies]) {
            if (e.form !== 'helper' || e.gone || hypot(e.pos.x - p.x, e.pos.y - p.y) > r + e.hurtRadius) continue;
            ctx.modules.enemies.kill(state, ctx, e.id, null);
          }
          if (!own.link.includes(k)) continue;
          const partner = own.link.find((j) => j !== k);
          if (partner !== undefined && own.pockets[partner]!.state === 'fresh') own.puff = partner;
        }
      },

      /**
       * Happens (l.86): "that partner's own full warning and separate beat": the warning of the pocket the
       * puff ran to on this tick, as ground beside the loop, with the card's whole tell. Asked by the role
       * once a tick after its clocks (the roles' owner's door, the file's head).
       */
      lays(state, ctx, fight, body) {
        const own = mooringsOwn(fight);
        settle(state, body, own);
        const partner = own.pockets[own.puff];
        own.puff = -1;
        if (!partner || partner.state !== 'fresh') return null;
        partner.state = 'asked';
        partner.by = 'trench';
        return [warning(ctx, [partner])];
      },

      /**
       * Can do (l.87): "the pressure jerks the Ferryman's carried jar lids open. ... After the second blast,
       * `ferryman.pocket_open_s` = 1.8 s even when the Ferryman is outside its ring; the pocket blast does
       * not deal damage to him": he stands open, wherever he is, and takes no share of a blast of his own.
       * "the earned moment, the rack lids jerk open and vent upward as the 1.8 s opening starts"
       * (game-plan/sound/cues.tsv l.859, B556): said on that tick.
       */
      staggers(_state, ctx, fight, body) {
        const own = mooringsOwn(fight);
        if (!own.earned) return null;
        own.earned = false;
        said(ctx, body);
        return { openS: ctx.data.number('ferryman.pocket_open_s') };
      },
    },
  };
}

/** The cue of a pocket's vent and of the earned moment, one row of the plan (game-plan/sound/cues.tsv l.859). */
function said(ctx: Ctx, body: Enemy): void {
  sayMoment(ctx, body, 'B556');
}
