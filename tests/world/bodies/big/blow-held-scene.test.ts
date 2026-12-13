// A BLOW ON A NAMED ELITE WHILE HE IS HELD, ON THE REAL LOOP, AS THE SCENE LISTS HIM: he stands in the one key
// with no recoil, and the hit's flash still shows.
//
// WHY: THE LEAD'S RULING of Dec 6, 2026, 7:48 AM MT ("A HELD GIANT HOLDS HIS KEY as a regular does") and the PICK
// that carries it to an elite (src/world/bodies/big/elite.ts, `alive`), in the words of the bodies' PICK it
// follows (src/world/bodies/clip.ts, on game-plan/GAME-PLAN-systems.md l.175, a frozen foe "cannot move or
// attack and still takes damage"): held, he stands in his idle's first key "with no breath, no lean and no
// recoil from a hit (the hit's flash still shows)". LR80 (game-plan/BALANCE-build.md l.94) says of a frozen
// elite that "its body and all its clocks stop". THE WORDS OF THE RECOIL AND THE FLASH ARE THE PICK'S, NOT
// LR80'S: this file as first committed (60747b6f) named them LR80's, which was wrong (the lead's gp242 of
// Dec 13, 2026: they "do not stand in l.94"); mended here, words alone. ./held-still.test.ts
// and ./held-every.test.ts hold that of a word A TEST LAYS BY HAND (`held` and `hitAt` written on a moment or an
// item). No file held it of the scene's own item of him on the real loop, with a blow the rules themselves
// deal and tell: what a player with a freezing weapon does (he freezes him, then strikes him).
//
// HOW: the ride of ./freeze-scene.test.ts (the elites' own real loop, tests/sim/enemies/elites/real-loop.ts,
// /root/boss_builder's, read and not written; the scene's model, src/scenes/level/model.ts, the scene's seat's,
// read and not written, ticked with every step and its list read; the game's own line of him, ./index.ts, LINES,
// on a book that answers every frame with one box): each of this folder's two named elites on the tree's seed,
// plain and a veteran. THE WEAPONS' OWN FREEZE (src/sim/weapons/frame.ts, freeze, and showStatuses after it) is
// laid on the first tick the arrival's clock is over (the clip's ticks from the tick the rules say he came on
// screen), and the ride goes until the rules hold him no more. That ride is ridden once with no blow and then
// once for each of three places of the hold: its first tick, its middle, its last. THE BLOW is the rules' own
// (src/sim/enemies/index.ts, enemies.damage), laid between two steps as the Freeze is: half of the health he
// has, of the knight's first weapon, of the kind `area`, which no guard halves (src/sim/contract/hits.ts,
// hitGuarded: the Ironclad Captain's guard would halve a direct blow from the front, and a halved blow is no
// hit to the scene); the event the rules tell of it (enemyHit) is taken from the rules' own list and handed to
// the scene with the step's. On every tick the list is asked twice, at the tick and half a tick on; each time
// his item is painted by the line on a sink that reads his key (its frame, its height as laid and its lean)
// and the shapes laid at his own place by `shapeOf` (the hit's flash: elite.ts, elitePainter, the item's bit
// `flash`; the veteran's ring is laid beside his place and is not read). THE ICE'S VEIL IS NOT READ: since
// Dec 13, 2026 (ELITE-IN-ICE) a held named elite lays his ice himself, and its veil is one more shape of his
// key at his place on every held asking (./elite-in-ice.test.ts holds it and its order); it is told from the
// flash by its colour, the bodies' own word of it (src/world/bodies/ice.ts, iceVeil), and left out. Before
// that mend this file read every shape at his place as the flash and was red on the cured painter.
//
// WHAT IS HELD, of each of the three blows:
//  (1) the blow lands and the scene says it of a held body: the rules deal it and do not kill him, they tell ONE
//      event enemyHit of him, a blow (no guard halved it, no tick of a status); and on the blow's tick both
//      askings list his item with the hold's bit, the flash's bit and `hitAt` the blow's tick;
//  (2) NO RECOIL (the ruling and the PICK; LR80, "its body ... stop"): on every asking of the hold the line
//      lays ONE key at one height and one lean, and tick for tick what it lays is what it lays on the ride
//      with the Freeze and no blow;
//  (3) THE FLASH STILL SHOWS (the PICK; l.175, he "still takes damage"): the held askings on which the line
//      lays a shape at his place that is not the ice's veil are the held askings on which his item wears the
//      flash's bit, the blow's own askings among them, and on each of them the shape is of the key he stands
//      in; on the ride with no blow there is none.
// WHAT IT DOES NOT HOLD: THE THAW AFTER SUCH A BLOW. No written line names it and no caller needs it, so it is
// not asked (the deputy's word of Dec 13, 2026). MEASURED on a probe of Dec 13, 2026 (the Ironclad Captain and
// the Houndmaster, plain, on this loop): the item keeps `hitAt` and its clock runs on under the hold (as
// `since` does: ./arrival-held-scene.test.ts), so thawed after a blow laid on the hold's last tick he showed
// the hit's keys and recoil from the tick that clock names and not from their first (where he told a card on
// the thaw's tick: that card's key with the recoil); after a blow laid early in the hold, no hit key; a blow in
// course when the Freeze fell ended at once. The painter cannot see it thawed (the thawed item says nothing of
// the hold that was); a regular reads the same (src/world/bodies/clip.ts, the bodies builder's, read). Also
// not held: a blow a guard halves (the scene lists a shield's spark and no hit); a tick of a status; a blow
// that kills him held (./death-word-stands.test.ts and its kin hold a death); a blow on a body held in a card
// (the Freeze here falls where the ride brings him, in a card or between two, and no state is asked); how long
// the flash's bit stands (the scene's); the flash's colour and its look under `flashing` reduced or off
// (./flash.test.ts); the ice, and how the flash reads under the veil laid after it; A FLASH IN THE VEIL'S OWN
// COLOUR (the reader would leave it out with the veil: the two colours are two settings of the data, and with
// the data of Dec 13, 2026 the flashed askings are read, so they differ); a size; the look on a built page.
// No number of the game is typed: every length is read from the ride, the clip or the body by name.
import { afterEach, describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { SceneModel } from '../../../../src/scenes/level/model';
import { cardsOfElite, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { enemyById } from '../../../../src/sim/index';
import { freeze, showStatuses } from '../../../../src/sim/weapons/frame';
import { FLAG, register, unregister } from '../../../../src/world/index';
import { captainBody } from '../../../../src/world/bodies/big/captain';
import type { EliteBody } from '../../../../src/world/bodies/big/elite';
import { houndmasterBody } from '../../../../src/world/bodies/big/houndmaster';
import { LINES } from '../../../../src/world/bodies/big/index';
import { iceVeil } from '../../../../src/world/bodies/ice';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { half } from '../../../sim/enemies/elites/bed';
import { REAL_LOOP_MS, VETERAN_FROM, probe, rideTo } from '../../../sim/enemies/elites/real-loop';

/** The tree's seed (the lead's rule: one seed for what is made). */
const SEED = 20261202;
const ELITES: readonly { name: string; body: () => EliteBody }[] = [
  { name: 'Ironclad Captain', body: captainBody },
  { name: 'Houndmaster', body: houndmasterBody },
];
/** The level of his land the search for his ride begins at (real-loop.ts, rideTo, `from`), as ./held-scene.test.ts: a place in a list, no measure of the game. */
const FROM_LEVEL = 1;
const RIDES = [{ what: 'plain', veteran: false, from: FROM_LEVEL }, { what: 'a veteran', veteran: true, from: VETERAN_FROM }] as const;
/** The places of the hold a blow is laid on. */
const PLACES = ['the hold\'s first tick', 'the hold\'s middle', 'the hold\'s last tick'] as const;
type Place = (typeof PLACES)[number];
/** The item's kind of a body of the rules (src/contracts/world.ts, WorldKind). */
const ENEMY = 'enemy';
/** The event the rules tell of a hit (src/sim/contract/events.ts) and the kind of a hit no guard halves (src/sim/contract/modules.ts, HitKind). */
const ENEMY_HIT = 'enemyHit', AREA = 'area';
/** The frames of his part the line lays beside his key: the edge, the rim, a stored shape of a hit. */
const BESIDE = ['/edge-', '/rim-', '/flash-'] as const;

/** A book that answers every frame but a stored shape of a hit with one box, as ./held-scene.test.ts: no size is tested here. */
const book: FrameBook = (name) => (name === SHADOW_FRAME ? { wL: 2, hL: 0.5, ax: 0.5, ay: 0.5 } : name.includes('/flash-') ? null : { wL: 2, hL: 4, ax: 0.5, ay: 1 });

const registered: [look: string, form: string][] = [];
afterEach(() => { for (const [look, form] of registered.splice(0)) unregister(ENEMY, look, form); });

/**
 * One tick of a ride: the rules' tick; whether the rules hold him; and of each of the two askings what his
 * item says (the hold's bit, the flash's bit, `hitAt`), the key the line lays (its frame, its height as laid
 * and its lean) and the frames of the shapes laid at his own place.
 */
interface Row {
  readonly now: number; readonly held: boolean;
  readonly says: readonly (readonly [bit: boolean, flash: boolean, hitAt: number | undefined])[];
  readonly key: readonly string[]; readonly shapes: readonly string[];
}
/** What the rules answered the blow with: whether they dealt it, whether it killed him, and the events they told of him, each by its word. */
type Blow = readonly [dealt: boolean, killed: boolean, told: readonly string[]];

describe('a blow on a named elite while he is held, on the real loop, as the scene lists him: no recoil, and the hit\'s flash still shows', () => {
  for (const { name, body } of ELITES) for (const { what, veteran, from } of RIDES) {
    it(`${name}, ${what}: struck on the first, the middle and the last tick of the weapons' Freeze, his item says the hit, he stands in the one key with no recoil, and the flash is laid`, { timeout: REAL_LOOP_MS }, () => {
      const { clips, part, id: look } = body();
      // the colour of the ice's veil, the bodies' own word: a shape of that colour at his place is his ice, not a flash
      const veil = iceVeil().rgb;
      const cards = cardsOfElite((s) => probe.ctx.ticks(s), probe.data.stepHz, name, veteran);
      const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
      /**
       * His ride from its first tick, the scene's model ticked with it; the weapons' Freeze laid on the first tick
       * the arrival's clock is over; until the rules hold him no more, at most the time the level's first slot
       * would have taken to fall due. `place`: where in the hold the blow is laid; null: no blow.
       */
      const ridden = (place: Place | null): { rows: Row[]; level: string; blow: Blow | null; struckAt: number } => {
        const { ride, level } = rideTo(name, from, far, SEED);
        const { sim, state } = ride;
        const model = new SceneModel();
        let line: ((item: WorldItem, sink: WorldSink) => void) | undefined;
        const cap = sim.ctx.ticks(sim.data.level(level).eliteTimesS[0]!);
        const rows: Row[] = [];
        let frozenOn = -1, blow: Blow | null = null, struckAt = -1, over = false;
        while (rows.length < cap && !over) {
          let events = ride.step();
          const e = enemyById(state, ride.id);
          if (!e || e.gone || e.hp <= 0) break;
          // the game's own line for his look and his form
          if (!line) {
            line = LINES.find((l) => l.look === look && l.form === e.form)!.painter(book);
            register(ENEMY, look, e.form, line);
            registered.push([look, e.form]);
          }
          const now = state.clock.tick;
          // the weapons' own Freeze, and what every body shows written anew, as the weapons do both within a step
          if (frozenOn < 0 && e.onScreenTick >= 0 && now >= e.onScreenTick + clips.arrival.ticks) {
            freeze({ now, ctx: sim.ctx, state }, e);
            showStatuses(state, sim.ctx);
            frozenOn = now;
          }
          const held = now < e.stunUntil;
          // the blow, once, on the tick of the hold its place names: the rules' own, and the events they tell of it
          const due = place !== null && blow === null && held
            && (place === PLACES[0] ? now === frozenOn : place === PLACES[1] ? now === frozenOn + Math.floor(half(e.stunUntil - frozenOn)) : now === e.stunUntil - 1);
          if (due) {
            const answer = sim.ctx.modules.enemies.damage(state, sim.ctx, { enemyId: e.id, amount: half(e.hp), weapon: state.build.weapons[0]!.item, crit: false, kind: AREA });
            const told = sim.ctx.takeEvents();
            blow = [answer.dealt > 0, answer.killed, told.filter((ev) => ev.type === ENEMY_HIT && ev.id === e.id).map((ev) => (ev.type !== ENEMY_HIT ? '' : ev.guarded === true ? 'a blow a guard halved' : ev.kind !== undefined ? `a tick of a ${ev.kind}` : 'a blow'))];
            events = [...events, ...told];
            struckAt = now;
          }
          model.tick(state, events);
          const says: [boolean, boolean, number | undefined][] = [], key: string[] = [], shapes: string[] = [];
          for (const share of [0, half(1)]) {
            const his = model.list(state, share).filter((it) => it.kind === ENEMY && it.id === e.id).map((it) => ({ ...it }));
            const first = his[0];
            const keys: string[] = [], at: string[] = [];
            const sink = {
              now: now + share,
              picture: (frame: string, _x: number, _y: number, _sx: number, sy: number, rot: number) => {
                if (frame.startsWith(`${part}/`) && !BESIDE.some((b) => frame.includes(b))) keys.push(`${frame.slice(part.length + 1)}, as high as ${sy}, leaning ${rot}`);
              },
              shapeOf: (frame: string, x: number, y: number, _sx: number, _sy: number, _rot: number, colour: number) => {
                if (first && x === first.x && y === first.y && colour !== veil) at.push(frame.slice(part.length + 1));
              },
            } as unknown as WorldSink;
            for (const it of his) line(it as unknown as WorldItem, sink);
            says.push([first !== undefined && (first.flags & FLAG.stunned) !== 0, first !== undefined && (first.flags & FLAG.flash) !== 0, first?.hitAt]);
            key.push(keys.join(' and '));
            shapes.push(at.join(' and '));
          }
          rows.push({ now, held, says, key, shapes });
          over = frozenOn >= 0 && !held;
        }
        return { rows, level, blow, struckAt };
      };
      const still = ridden(null);
      const stood = still.rows.filter((r) => r.held);
      for (const place of PLACES) {
        const { rows, level, blow, struckAt } = ridden(place);
        const held = rows.filter((r) => r.held), struck = rows.find((r) => r.now === struckAt);
        const where = `${level}: a blow laid on ${place} of the weapons' Freeze (${held.length} ticks held)`;
        expect([blow, struck?.says], `${where}: what the rules answer (dealt, killed, the events told of him), and what his item says on the blow's tick in each asking (the hold's bit, the flash's bit, hitAt)`)
          .toEqual([[true, false, ['a blow']], [[true, true, struckAt], [true, true, struckAt]]]);
        expect([[...new Set(held.flatMap((r) => r.key))].length, held.map((r) => r.key)], `${where}: how many things the line lays of his key through the hold, and tick for tick what it lays against the ride with no blow`)
          .toEqual([1, stood.map((r) => r.key)]);
        const lit = held.flatMap((r) => r.says.map((s, i) => ({ now: r.now, flash: s[1], shape: r.shapes[i]!, key: r.key[i]! })));
        expect([lit.filter((a) => a.shape !== '').map((a) => `${a.now}: ${a.key.startsWith(`${a.shape}, `)}`), lit.some((a) => a.now === struckAt && a.flash), stood.flatMap((r) => r.shapes).filter((s) => s !== '')], `${where}: the held askings a shape is laid on at his place and whether it is of the key he stands in, against the held askings his item wears the flash's bit; whether the blow's tick is among them; and the shapes of the ride with no blow`)
          .toEqual([lit.filter((a) => a.flash).map((a) => `${a.now}: true`), true, []]);
      }
    });
  }
});
