// THE ACT A VETERAN'S CARD ADDS, ON THE REAL LOOP, AS THE SCENE LISTS IT AND THE GAME'S OWN LINE PAINTS IT
// (game-plan/ENEMIES-elites.md l.60, the Ironclad Captain's Backhand Follow-Through: "a fresh ... tell (4
// Wind-up keys ...) ... (... 4 Strike keys) before entering an extended ... unguarded Recovery (3 keys)"; l.92,
// the Houndmaster's Cross-Snap: "after S4, if the rider is within ... and safe route holds, he locks a second
// ... lane ... on a fresh ... tell (4 Wind-up keys, 4 Strike keys, Hit once), followed by a ... Recovery").
//
// WHY: ./veteran-act.test.ts rides the added act on the rules' BED, the rider set by hand where the plan's line
// has him, and hands the painter a word laid by hand. On the real loop of ./held-loop.test.ts,
// ./held-scene.test.ts and ./freeze-scene.test.ts the knight rides a circle as wide as the longest reach of the
// elite's cards: there the veteran Ironclad Captain plays his added act and the veteran Houndmaster does NOT
// (MEASURED on a probe of Dec 13, 2026: on that circle the knight stands outside the reach l.92 names when the
// first lash ends), so no file of this folder had seen the Houndmaster's added act as the game plays and lists
// it. Here it is ridden: the Houndmaster on a circle half the lash's whole reach wide (by the data's names, as
// ./veteran-act.test.ts sets its rider), the Ironclad Captain on the circle of the files above.
//
// HOW: the elites' own real loop (tests/sim/enemies/elites/real-loop.ts, /root/boss_builder's, read and not
// written) on the tree's seed, a VETERAN from the level the data names and, on the same circle, a plain elite
// from his land's first level; the ride goes until both cards were told and he walks again. The scene's model
// (src/scenes/level/model.ts, SceneModel, the scene's seat's, read and not written) is ticked with every step
// and its list is read at the tick; the game's own line of him (./index.ts, LINES) is registered for his look
// and his form on a book of one box (no size is tested here) and paints every item of his on a sink that says
// the tick. Beside it stands the word ./held-loop.test.ts lays by hand from the rules' own act.
//
// WHAT IS HELD:
//  (1) by the scene's item, the veteran plays the card as a tell, a strike, a SECOND tell, a second strike and
//      the one recovery; the plain elite on the same circle as a tell, a strike and the recovery (the added act
//      is the veteran's, and the ride meets it);
//  (2) on every tick of both rides the scene lists ONE item of him, it says the card and the state the rules'
//      act says, and the line lays ONE key of his: the key the hand-laid word names;
//  (3) through every state of both acts the line lays every key of that state's clip, from the first, in
//      order, none left out;
//  (4) the last key of each tell, "the wound-up pose the rider reads the strike from" (game-plan/
//      ENEMIES-animation.md l.47), is laid at the tell's end for no less than the plan's share of that tell's
//      own length.
// WHAT IT DOES NOT HOLD: how long the FIRST key of the added tell and of the longer recovery shows (the PICK at
// `attackPose` of src/world/bodies/big/elite.ts: a state is read from its end; ./veteran-act.test.ts names it);
// the lane the added act prints and the hit it lands; a hold or a Freeze laid in the Houndmaster's added act;
// the list between two ticks; a size or a colour of what the line lays; the sheets' pack; a look on a built page.
// No number of the game is typed: every length is read from the ride, the card or the body's clips by name.
import { afterEach, describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { SceneModel } from '../../../../src/scenes/level/model';
import { cardsOfElite, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { enemyById } from '../../../../src/sim/index';
import { register, unregister } from '../../../../src/world/index';
import { captainBody } from '../../../../src/world/bodies/big/captain';
import { eliteAttackOf, elitePoseAt } from '../../../../src/world/bodies/big/elite';
import type { EliteBody, EliteMoment } from '../../../../src/world/bodies/big/elite';
import { houndmasterBody } from '../../../../src/world/bodies/big/houndmaster';
import { LINES } from '../../../../src/world/bodies/big/index';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { half } from '../../../sim/enemies/elites/bed';
import { REAL_LOOP_MS, VETERAN_FROM, probe, rideTo } from '../../../sim/enemies/elites/real-loop';

/** The tree's seed (the lead's rule: one seed for what is made). */
const SEED = 20261202;
/** The longest reach of the cards of an elite: the circle of ./held-loop.test.ts. */
const longest = (name: string): number => Math.max(...cardsOfElite((s) => probe.ctx.ticks(s), probe.data.stepHz, name, true)
  .filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
const LASH = 'Chain-Collar Lash, Houndmaster';
interface Case { readonly name: string; readonly heading: string; readonly line: number; readonly body: () => EliteBody; /** How wide the knight's circle is, in L. */ readonly far: () => number }
const CASES: readonly Case[] = [
  { name: 'Ironclad Captain', heading: 'Heavy Cleave, Ironclad Captain', line: 60, body: captainBody, far: () => longest('Ironclad Captain') },
  { name: 'Houndmaster', heading: LASH, line: 92, body: houndmasterBody, far: () => half(eliteNumber(LASH, 'rangeFrom_L') + eliteNumber(LASH, 'range_L')) },
];
/** The states of a card as the item carries them (src/sim/contract/types.ts, EnemyAct), and the word of each state's clip in a frame's name (elite.ts, `attackPose`). */
const CLIP_WORD = { tell: 'tell', strike: 'strike', recover: 'recovery' } as const;
type Shown = keyof typeof CLIP_WORD;
/** The word of a tick on which he plays no card. */
const WALK = 'walk';
/** The level of his land the search for a plain elite's ride begins at (real-loop.ts, rideTo, `from`): a place in a list, no measure of the game. */
const FROM_LEVEL = 1;
/** The item's kind of a body of the rules (src/contracts/world.ts, WorldKind). */
const ENEMY = 'enemy';
/** The frames of his part the line lays beside his key: the edge, the rim, a stored shape of a hit. */
const BESIDE = ['/edge-', '/rim-', '/flash-'] as const;

/** A book that answers every frame but a stored shape of a hit with one box, as ./held-scene.test.ts. */
const book: FrameBook = (name) => (name === SHADOW_FRAME ? { wL: 2, hL: 0.5, ax: 0.5, ay: 0.5 } : name.includes('/flash-') ? null : { wL: 2, hL: 4, ax: 0.5, ay: 1 });

const registered: [look: string, form: string][] = [];
afterEach(() => { for (const [look, form] of registered.splice(0)) unregister(ENEMY, look, form); });

/** One tick of a ride: the card and state the rules' act says (WALK between cards); the state his item says ('' where it says none); what the scene's item and the line show; what the hand-laid word names; the keys the line laid. */
interface Row { readonly st: string; readonly says: string; readonly scene: string; readonly hand: string; readonly laid: readonly string[] }
/** One state of the card as a ride showed it: the state, and the keys the line laid at each of its ticks, in order. */
interface Run { readonly state: Shown; readonly keys: string[] }

/** The names in the order they showed, each once for every unbroken stretch of it. */
const order = (keys: readonly string[]): string[] => keys.filter((k, i) => i === 0 || k !== keys[i - 1]);

describe('the act a veteran\'s card adds, on the real loop, as the scene lists it and the game\'s own line paints it', () => {
  for (const c of CASES) {
    it(`${c.heading} (game-plan/ENEMIES-elites.md l.${c.line}): a second tell and strike by the scene's item, one key laid on every tick, every key of every clip in order, the tell's last key held`, { timeout: REAL_LOOP_MS }, () => {
      const { clips, part, id: look } = c.body();
      const attack = eliteAttackOf(clips, c.heading)!;
      const clipOf = { tell: attack.tell, strike: attack.strike, recover: attack.recovery } as const;
      /** His ride from its first tick until both cards were told and he walks again, the scene's model ticked with it. */
      const ridden = (veteran: boolean): { rows: Row[]; runs: Run[]; says: string[]; level: string } => {
        const cards = cardsOfElite((s) => probe.ctx.ticks(s), probe.data.stepHz, c.name, veteran);
        const { ride, level } = rideTo(c.name, veteran ? VETERAN_FROM : FROM_LEVEL, c.far(), SEED);
        const { sim, state } = ride;
        const model = new SceneModel();
        let line: ((item: WorldItem, sink: WorldSink) => void) | undefined;
        // at most the time the level's first slot would have taken to fall due
        const cap = sim.ctx.ticks(sim.data.level(level).eliteTimesS[0]!);
        const rows: Row[] = [], told = new Set<string>();
        let walks = true;
        while (rows.length < cap && !(told.size === cards.length && walks)) {
          const events = ride.step();
          const e = enemyById(state, ride.id);
          if (!e || e.gone || e.hp <= 0) break;
          // the game's own line for his look and his form
          if (!line) {
            line = LINES.find((l) => l.look === look && l.form === e.form)!.painter(book);
            register(ENEMY, look, e.form, line);
            registered.push([look, e.form]);
          }
          const now = state.clock.tick, act = e.act;
          model.tick(state, events);
          const his = model.list(state, 0).filter((it) => it.kind === ENEMY && it.id === e.id).map((it) => ({ ...it }));
          const laid: string[] = [];
          const sink = { now, picture: (frame: string) => { if (frame.startsWith(`${part}/`) && !BESIDE.some((b) => frame.includes(b))) laid.push(frame.slice(part.length + 1)); } } as unknown as WorldSink;
          for (const it of his) line(it as unknown as WorldItem, sink);
          const first = his[0];
          const st = act ? `${act.card} | ${act.state}` : WALK;
          // the word ./held-loop.test.ts lays by hand, and the tick the rules say he came on screen
          const byHand: EliteMoment = { id: e.id, held: false, ...(act ? { state: act.state, until: act.until, card: act.card } : {}), ...(e.onScreenTick >= 0 ? { since: e.onScreenTick } : {}) };
          rows.push({
            st, laid, says: typeof first?.state === 'string' ? first.state : '',
            scene: `${his.length} of him, ${first?.state !== undefined ? `${String(first.card)} | ${first.state}` : WALK}, laid ${laid.join(' and ')}`,
            hand: `1 of him, ${st}, laid ${elitePoseAt(clips, byHand, now).frame}`,
          });
          walks = act === undefined;
          if (act) told.add(act.card);
        }
        // the states of the card, in the order the ride played them
        const runs: Run[] = [], says: string[] = [];
        rows.forEach((r, i) => {
          if (!r.st.startsWith(`${c.heading} | `)) return;
          const state = r.st.slice(c.heading.length + ' | '.length) as Shown;
          if (i > 0 && rows[i - 1]!.st === r.st) runs[runs.length - 1]!.keys.push(r.laid.join(' and '));
          else { runs.push({ state, keys: [r.laid.join(' and ')] }); says.push(r.says); }
        });
        return { rows, runs, says, level };
      };
      const veteran = ridden(true), plain = ridden(false);
      const where = `the veteran on ${veteran.level} (${veteran.rows.length} ticks), the plain elite on ${plain.level} (${plain.rows.length} ticks), the circle ${c.far()} L wide`;

      expect([veteran.says, plain.says], `${where}: the states of the card as the scene's item says them`).toEqual([['tell', 'strike', 'tell', 'strike', 'recover'], ['tell', 'strike', 'recover']]);
      for (const r of [veteran, plain]) expect(r.rows.map((x) => x.scene), `${r.level}: the scene's item and the line's key against the hand-laid word, tick for tick`).toEqual(r.rows.map((x) => x.hand));
      for (const [k, r] of veteran.runs.entries()) {
        const clip = clipOf[r.state];
        const every = Array.from({ length: clip.starts.length }, (_, key) => `${attack.prefix}-${CLIP_WORD[r.state]}-${key + 1}`);
        expect(order(r.keys), `${where}: the keys the line lays through state ${k + 1} of the card, a ${r.state} of ${r.keys.length} ticks`).toEqual(every);
        if (r.state !== 'tell') continue;
        let held = 0;
        while (held < r.keys.length && r.keys[r.keys.length - 1 - held] === every[every.length - 1]) held++;
        // ENEMIES-animation.md l.47: "reached at 0.8 T and held to T"; the share is the plan's, read from the body's motion.
        expect(held, `${where}: the ticks the last key is laid at the end of state ${k + 1}, a tell of ${r.keys.length} ticks`).toBeGreaterThanOrEqual(Math.floor((1 - clips.motion.tellLastKeyShare) * r.keys.length));
      }
    });
  }
});
