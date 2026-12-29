// "OTHER GUARDS HOLD OFF" WHILE THE BROKEN HUNT COUNT RUNS, IN A RIDDEN GAME
// (game-plan/boss-cards/LA2-blackwood-weald.md l.141, the Wolfmother Thane's signature, Happens: "Up to
// `wolfmother.hunt.max_wolves` = 2 already living wolves make their plain Cut-in on the shown bearings ...
// Other guards hold off. The Thane's forearm stays out until the count ends. Between lunges, hold the second
// wolf through the first wolf's whole ordinary recovery so the forearm can be hit before the next tell.";
// the keeper's row O3338).
//
// WHAT IS ASKED, and no more: while a beat of the count is under way (its tell, its lunge, its recovery, as
// the role's bag shows the beat: `inter`, src/sim/boss/beat.ts), no guard of hers but the counted wolf BEGINS
// a card of its own (Enemy.act, E15: a tell that began on the tick). The second wolf is such a guard while
// the first wolf's beat runs: "hold the second wolf through the first wolf's whole ordinary recovery".
// THE READING TAKEN, the one easiest to undo (the plan's three words name no measure): "hold off" is read as
// the lead read l.485 of game-plan/ENEMIES-bosses.md for her own tells on Dec 7, 2026, 3:11 AM MT, BEGIN NO
// ATTACK: a card a guard had under way when the beat began runs out as it stands, and the file asks nothing
// of where a guard stands or walks. The counted wolf's own body is not judged here either (whether it runs
// down its lane is the other wait of src/sim/boss/warlord-la2.ts's head). To undo: `others` below.
// THE FIRST STEP IS FREE: a word the role writes on a guard on the beat's first tick is asked at the guard's
// next step, the enemies' of the tick after (src/sim/boss/warlord.ts, `writeGuards` and `sendGuards`), so a
// card begun on the beat's own first tick or the tick after it is not held against the role.
//
// WHERE THE CAUSE IS READ (STATED from the code, the cure is its owner's): the signature gives the role a
// beat for each counted wolf with the wolf as its `by` and names no place and no helpers
// (src/sim/boss/warlord-la2.ts, `beat`); the role holds its guards in its own tells (`guardsHeldUntil`) and
// through a beat that names a place (`Beat.guardsTo`), and in a beat that names none only the turn stands
// (`turnOf`: one guard is free at each step). So a guard whose turn it is may begin its card inside the count.
//
// The real loop (src/sim/loop/) with every real module of the registry, as
// tests/sim/boss/warlord-guards-turns.test.ts rides it: no role and no signature is handed in, the guards are
// walked and played by their owner. Land 2, both forms of the Warlord, both seeds of the bed, and two knights:
// the bed's kiter, who rides, and the still knight. The knight starts as a first ride starts, the wave's clock
// is put one tick before the fight and the fights before it are marked done, and his health is filled before
// every tick. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { WARLORD_KEY, warlordOwn } from '../../../src/sim/boss/warlord';
import { BROKEN_HUNT_COUNT, huntOwn } from '../../../src/sim/boss/warlord-la2';
import { ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { fightOf } from './role-helpers';

/**
 * The time limit of a test of this file, in the machine's milliseconds: it rides the real loop with every
 * real module (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test). A named
 * number of the file's own, no number of the game.
 */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The land whose Warlord plays the count: a place of the plan, no number of the game. */
const LAND = 2;

it('keeps only the announced lane dangerous after the lead wolf falls, then accepts the hand counter', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA2.6', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  state.clock.wave = ctx.ticks(ctx.data.level('LA2.6').fights[0]!.atS) - 1;
  const step = () => {
    state.rider.hp = state.rider.maxHp;
    return sim.step([]).events.filter(e => e.type === 'riderHit');
  };
  const lane = () => state.hazards.find(h => h.attack === BROKEN_HUNT_COUNT);
  for (let i = 0; i < 1000 && !lane(); i++) step();
  const mark = lane()!;
  const fight = state.boss!;
  const lead = state.enemies.find(e => e.id === mark.ownerId)!;
  const hit = (enemyId: number, amount: number) => modules.enemies.damage(state, ctx, { enemyId, amount, weapon: null, crit: false });
  expect(mark.phase).toBe('tell');
  expect(hit(lead.id, lead.hp).killed).toBe(true);
  // A nearby guard touching the rider must not hit first and mask the announced bite with immunity.
  for (let t = state.clock.tick + 1; t < mark.liveAt; t++) expect(step()).toEqual([]);
  expect(step()).toMatchObject([{ attack: BROKEN_HUNT_COUNT, from: lead.id }]);
  for (let t = mark.liveAt + 1; t <= mark.endAt; t++) expect(step()).toEqual([]);
  expect(warlordOwn(fight).inter?.part).toBe('recovery');
  hit(fight.enemyId, 1);
  expect(huntOwn(fight).blank).toBe(true);
  expect(fight.open).toBe(true);
  for (let i = 0; i < ctx.ticks(ctx.data.number('wolfmother.hunt.open_s')); i++) step();
  expect(fight.open).toBe(false);
  expect(lane()).toBeUndefined();
});

/** The steps after a beat's first tick at which a word written on that tick is not yet asked: see the head. */
const FREE_STEPS = 1;

/** The most faults a failure prints: a length of the message, no number of the game. */
const SHOWN = 6;

/** True for a body whose card began on this tick. */
const began = (e: Enemy, tick: number) => e.act !== undefined && e.act.state === 'tell' && e.act.since === tick;

/** The Warlord's living guards, by its own bag, each with the bag's word of its kind. */
function guardsOf(state: State, fight: BossFight): { body: Enemy; kind: string }[] {
  const out: { body: Enemy; kind: string }[] = [];
  for (const g of warlordOwn(fight).guards) {
    const e = state.enemies.find((x) => x.id === g.id && !x.gone && x.hp > 0);
    if (e !== undefined) out.push({ body: e, kind: g.kind });
  }
  return out;
}

/** The fight of this file's Warlord under way in the state, or null. */
function fightIn(state: State, who: number): BossFight | null {
  const fight = state.boss;
  return fight === null || fight.fight !== who || fight.stage !== 'fight' || fight.own[WARLORD_KEY] === undefined ? null : fight;
}

/** What a ride showed of the count and of the guards beside it. */
interface Count {
  /** The ticks of the fight that were read. */
  fought: number;
  /** The beats of the count that began, and the ticks a beat of it was under way. */
  beats: number;
  ticks: number;
  /** Of those ticks, the ones on which a guard other than the counted wolf lived. */
  beside: number;
  /** The cards the guards began in the whole fight (the guards do attack). */
  begun: number;
  /** The cards begun inside a beat of the count by a guard other than its wolf, each a line. */
  faults: string[];
}

function countOf(strong: boolean, seed: number, still: boolean): Count {
  const where = fightOf('Warlord', strong, LAND);
  const row = data.level(where.level);
  const who = where.fight;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  // The guard of the ride: half as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS) / 2;
  const got: Count = { fought: 0, beats: 0, ticks: 0, beside: 0, begun: 0, faults: [] };
  let lastBeat: number | null = null;
  // The steps of the gate (a reward's pause is a step and no tick), as the bed has it.
  for (let steps = 0; state.run.end === null && got.fought < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    const inputs = still && state.run.overlay === null ? [] : rider.inputs(state);
    const events = sim.step(inputs).events;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) break;
    const fight = fightIn(state, who);
    if (fight === null || state.clock.tick === tick) continue;
    const now = state.clock.tick;
    got.fought += 1;
    const guards = guardsOf(state, fight);
    got.begun += guards.filter((g) => began(g.body, now)).length;
    const inter = warlordOwn(fight).inter;
    if (inter === null || inter.name !== BROKEN_HUNT_COUNT || inter.part === 'come' || inter.part === 'stand') continue;
    if (inter.began !== lastBeat) {
      lastBeat = inter.began;
      got.beats += 1;
    }
    got.ticks += 1;
    // The wolf this beat is by: the last the signature counted.
    const counted = huntOwn(fight).counted;
    const wolf = counted.length === 0 ? null : counted[counted.length - 1]!;
    const others = guards.filter((g) => g.body.id !== wolf);
    if (others.length > 0) got.beside += 1;
    if (now <= inter.began + FREE_STEPS) continue;
    for (const g of others) {
      if (!began(g.body, now)) continue;
      got.faults.push(`tick ${now}, the ${inter.part} of the beat begun on tick ${inter.began} by wolf ${wolf}: guard ${g.body.id} (${g.kind}) began a card`);
    }
  }
  return got;
}

const RIDES = [false, true].flatMap((strong) => BED_SEEDS.flatMap((seed) => [false, true].map((still) => ({
  strong, seed, still, name: `land ${LAND}, ${strong ? 'the stronger form' : 'the plain form'}, seed ${seed}, the knight who ${still ? 'stands still' : 'rides'}`,
}))));

describe('"Other guards hold off" while the Broken Hunt Count runs, in a ridden game (LA2-blackwood-weald.md l.141)', () => {
  for (const r of RIDES) {
    it(`${r.name}: no guard but the counted wolf begins a card while a beat of the count is under way`, () => {
      const got = countOf(r.strong, r.seed, r.still);
      const said = `${got.fought} ticks of fight, ${got.beats} beats of the count over ${got.ticks} ticks, ${got.beside} of them with another guard living, ${got.begun} cards begun by the guards in the fight`;
      // The bed bites: the count ran, with another guard beside its wolf, and the guards of this ride do attack.
      expect(got.beats, said).toBeGreaterThan(0);
      expect(got.beside, said).toBeGreaterThan(0);
      expect(got.begun, said).toBeGreaterThan(0);
      // The plan's line.
      expect(got.faults.length, `${said}; cards begun inside the count by a guard that is not its wolf, the first of them: ${got.faults.slice(0, SHOWN).join('; ')}`).toBe(0);
    });
  }
});
