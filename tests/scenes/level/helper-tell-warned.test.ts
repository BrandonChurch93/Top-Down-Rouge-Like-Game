// A helper's tell is warned as a regular's is, on a ride of the real rules (the keeper's row O665, what was
// left of it: "the helpers' page ride ... NOT DONE: the same ride on the main that holds T33"; the ride of
// Dec 3 counted, by the rules' own state at every step, each strike, the tell before it and the mark on the
// floor in the tell). The plan: game-plan/ENEMIES-bosses.md l.105, "All helpers are the land's own regulars
// in their own looks", and l.110, "Helpers use their regular moves and tells, never shorter; a helper acting
// on its own plain card gets a ground mark only where the regular rule gives one"; game-plan/
// ENEMIES-behaviours.md l.81, "No ground mark for a regular ... The wind-up is the warning". So a helper
// whose tell lays no mark on the floor is warned by its wind-up alone, and the scene says that wind-up
// (kinds.ts, `wind`) for it as it says it for a regular.
// The same holds of a body of an event, which is no elite, giant, boss or lord (ENEMIES-behaviours.md l.82,
// "Mark when an elite, a giant, a boss or a lord uses this move"): its tell lays no mark either.
// The rides are the page ride's: the knight who never steers, kept alive. Two of them: the page ride's own
// level, the land's first, where bodies of an event strike (its last fight is a Breaker's, who calls no
// helper: ENEMIES-bosses.md l.107), and a level of the same land whose first fight calls helpers. No number
// of the game is typed: a tell's ticks are the rules' own (Enemy.act), a regular's tell is read on the same
// ride. NOTHING IS LAID BY HAND.
// NOT ASKED HERE: a tell the picture never held (the body's item listed on no tick of it), which is warned
// of to nobody by a body; the count of each ride is printed with those among it.
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import type { Enemy, EnemyForm, RunStart } from '../../../src/sim/contract/index';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { BED_SEEDS, StandRider } from '../../sim/integration/bed';
import { copy } from './run';

/** The clock's limit of the ride. No rule reads it. */
const RIDE_MS = 480_000;
vi.setConfig({ testTimeout: RIDE_MS });

/** The test's own counts, not the game's: the ride ends once this many strikes of helpers were seen; a form other than a helper is listed for its first tells alone. */
const ENOUGH = 3;
const SAMPLE = 12;
/** The test's own bound of the ride, in level lengths: the fight comes after the level's road. */
const LENGTHS = 3;
const ALPHAS = [0, 1];
const HELPER: EnemyForm = 'helper';
const EVENT: EnemyForm = 'event';
const REGULAR: EnemyForm = 'regular';
/** A level of the first land whose first fight calls helpers that walk up and strike a standing knight (src/data/levels.json, its fights: the Skull-Banner Warchief's, a Warlord). */
const HELPER_LEVEL = 'LA1.8' as LevelId;

const data = buildData();

/** One tell of one body, as the rules wrote it and as the scene listed it. */
interface Tell {
  card: string;
  since: number;
  until: number;
  /** The body's item was listed on a tick of the tell. */
  listed: boolean;
  /** The scene said a wind-up on the body's item on a tick of the tell. */
  wound: boolean;
  /** A hazard of the body's own stood in its tell on a tick of the tell, and the scene listed a mark of it. */
  marked: boolean;
}
/** One strike. */
interface Strike { id: number; body: string; form: EnemyForm; card: string; tick: number; tell: Tell | null }

const isMark = (it: DrawItem): boolean => it.line !== true && (it.kind === 'hazard' || it.kind === 'shot' || it.kind === 'warning');

/** The ride of one level to its end, or until `enough` says so; every strike with the tell before it. */
function ride(level: LevelId | null, enough: (strikes: readonly Strike[]) => boolean): { strikes: Strike[]; what: string } {
  const first = firstRideStart(data);
  const start: RunStart = level === null ? { ...first, firstRun: false } : { ...first, level, firstRun: false };
  const seed = BED_SEEDS[0];
  const sim = createSim(start, seed, 'computer', buildModules());
  const state = sim.state;
  const rider = new StandRider();
  const model = new SceneModel();
  const most = LENGTHS * sim.ctx.ticks(data.level(start.level).lengthS);
  const tells = new Map<number, Tell>();
  const was = new Map<number, string>();
  const strikes: Strike[] = [];
  const sampled = new Map<EnemyForm, number>();
  // A boss's, a giant's and an elite's tells are other rows' and are not counted here.
  const wanted = (e: Enemy): boolean => e.form === HELPER || e.form === EVENT || (e.form === REGULAR && (sampled.get(e.form) ?? 0) < SAMPLE);
  let steps = 0;
  let last = -1;
  while (state.run.end === null && steps < most && !enough(strikes)) {
    state.rider.hp = state.rider.maxHp;
    const events = sim.step(rider.inputs(state)).events;
    steps += 1;
    model.tick(state, events);
    if (state.clock.tick === last) continue;
    last = state.clock.tick;
    const telling: Enemy[] = [];
    for (const e of state.enemies) {
      const act = e.act;
      if (e.gone || !act) { was.delete(e.id); continue; }
      const key = `${act.state}:${act.since}`;
      const before = was.get(e.id);
      was.set(e.id, key);
      if (act.state === 'tell') {
        if (before !== key) {
          if (!wanted(e)) { tells.delete(e.id); continue; }
          tells.set(e.id, { card: act.card, since: act.since, until: act.until, listed: false, wound: false, marked: false });
          sampled.set(e.form, (sampled.get(e.form) ?? 0) + 1);
        }
        if (tells.has(e.id)) telling.push(e);
      } else if (act.state === 'strike' && before !== key) {
        const t = tells.get(e.id);
        // A strike of a form whose tells are no longer sampled is not counted; a helper's and an event's always are.
        if (e.form === HELPER || e.form === EVENT || t) strikes.push({ id: e.id, body: String(e.body), form: e.form, card: act.card, tick: last, tell: t && t.card === act.card ? t : null });
        tells.delete(e.id);
      }
    }
    if (telling.length === 0) continue;
    for (const alpha of ALPHAS) {
      const list = copy(model.list(state, alpha));
      for (const e of telling) {
        const t = tells.get(e.id)!;
        const item = list.find((it) => it.kind === 'enemy' && it.id === e.id && it.windPart !== true);
        if (item) { t.listed = true; if (item.wind !== 0) t.wound = true; }
        const own = state.hazards.filter((h) => h.ownerId === e.id && h.owner === e.owner && h.phase === 'tell');
        if (own.some((h) => list.some((it) => it.id === h.id && isMark(it)))) t.marked = true;
      }
    }
  }
  // The count, as the page ride of Dec 3 gave it: by body, form and card.
  const rows = new Map<string, { n: number; told: number; least: number; most: number; marked: number; wound: number; listed: number }>();
  for (const s of strikes) {
    const k = `${s.body}, ${s.form}, ${s.card}`;
    const r = rows.get(k) ?? { n: 0, told: 0, least: Infinity, most: 0, marked: 0, wound: 0, listed: 0 };
    r.n += 1;
    if (s.tell) { r.told += 1; const len = s.tell.until - s.tell.since; r.least = Math.min(r.least, len); r.most = Math.max(r.most, len); if (s.tell.marked) r.marked += 1; if (s.tell.wound) r.wound += 1; if (s.tell.listed) r.listed += 1; }
    rows.set(k, r);
  }
  const what = `${start.level}, seed ${seed}`;
  console.log(`TELL WARNED: ${what}, ${steps} steps to the tick ${last}, run end ${JSON.stringify(state.run.end)}; strikes counted ${strikes.length}`);
  for (const [k, r] of rows) console.log(`  ${k}: strikes ${r.n}, with a tell ${r.told}, tell ${r.least} to ${r.most} ticks, listed in the tell ${r.listed}, a mark on the floor in the tell ${r.marked}, the wind-up said ${r.wound}`);
  return { strikes, what };
}

/** Every strike of the ride has its tell, never shorter than a regular's of the same body and card, and a warning in it. */
function holds(strikes: readonly Strike[], ride: string): void {
  for (const s of strikes) {
    const what = `${ride}, tick ${s.tick}, ${s.form} ${s.id} (${s.body}), card ${s.card}`;
    expect(s.tell, `${what}: a tell before the strike`).not.toBeNull();
    const t = s.tell!;
    // "Never shorter": against the shortest tell a regular of the same body gave the same card on this ride.
    const regular = strikes.filter((r) => r.form === REGULAR && r.body === s.body && r.card === s.card && r.tell).map((r) => r.tell!.until - r.tell!.since);
    if (s.form !== REGULAR && regular.length > 0) expect(t.until - t.since, `${what}: its tell against a regular's`).toBeGreaterThanOrEqual(Math.min(...regular));
    // A tell the picture never held is warned of to nobody: it is not asked.
    if (!t.listed) continue;
    expect(t.marked || t.wound, `${what}: a warning in its tell of ${t.until - t.since} ticks (a mark on the floor ${t.marked}, the wind-up ${t.wound})`).toBe(true);
  }
}

/** The strikes of a form whose tell the picture held. */
const seen = (strikes: readonly Strike[], form: EnemyForm): number => strikes.filter((s) => s.form === form && s.tell !== null && s.tell.listed).length;

describe("a helper's tell and an event body's tell are warned as a regular's is, on rides of the real rules (O665)", () => {
  it('finds a tell before every strike of a helper, never shorter than a regular\'s of the same body and card, and a warning in it: a mark on the floor or the wind-up', () => {
    const { strikes, what } = ride(HELPER_LEVEL, (all) => seen(all, HELPER) >= ENOUGH);
    expect(seen(strikes, HELPER), 'strikes of helpers on the ride, their tell in the picture').toBeGreaterThanOrEqual(ENOUGH);
    holds(strikes, what);
  });

  it('finds the same of a body of an event, on the first level of the first ride', () => {
    const { strikes, what } = ride(null, (all) => seen(all, EVENT) >= ENOUGH);
    // How many bodies of an event strike a standing knight on this ride is the rules' own and moves with
    // them: over e6621f0f the ride held three (Hook 1, Cut-in 2), over 02dfdff0 it is cleared with two (Hook
    // 1, Cut-in 1; measured Dec 12, 2026, 11:10 PM MT, the count this ride prints). So the case asks that
    // there is one at the least, as it asks of the regulars below, and holds every one found to its tell.
    // WHAT TOOK THE THIRD (measured Dec 13, 2026, 12:03 to 12:06 AM MT: with either switch false the ride
    // holds three again): the commit de838905, where a middle boss's payment flies as a shower (row O2979,
    // game-plan/BALANCE.md l.369) and his fall holds every hand and chest (row O3029), the two together.
    // TURNED BY A WORKING PICK of the lead: row O3029, his bb64 of Dec 11, 2026, 1:06 AM MT and his bb66 of
    // 1:24 AM MT (src/sim/boss/index.ts, FALL_HOLDS_HANDS; his pr246 (4) of Dec 13, 2026, 12:30 AM MT). If
    // that pick falls at a play review, this clause is turned back.
    // PICK: more than none, not ENOUGH (a count of the test's own that the ride may not reach). To undo:
    // `toBeGreaterThanOrEqual(ENOUGH)`.
    expect(seen(strikes, EVENT), 'strikes of bodies of an event on the ride, their tell in the picture').toBeGreaterThan(0);
    expect(seen(strikes, REGULAR), 'strikes of regulars on the ride, their tell in the picture').toBeGreaterThan(0);
    holds(strikes, what);
  });
});
