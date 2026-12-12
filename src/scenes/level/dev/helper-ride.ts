// THE HELPERS' PAGE RIDE (the mapper's row O665: "the helpers' own page ride ... NOT DONE: the same ride on the
// main that holds T33"; the keeper's line of Dec 12, 2026, 12:24 AM MT). The old page-ride script is gone, so
// the ride is this file's: a run of the real rules on a level whose fight calls helpers, the knight standing,
// and of every strike of a helper the tell before it, as the rules wrote it and as the scene listed it. A
// page's ride for a measure (helper-ride-page.mjs; dev.ts, helperRide): nothing of it is the game's. The sim is the
// caller's: this file makes none and writes nothing into a state. It holds the same reading as
// tests/scenes/level/helper-tell-warned.test.ts, which rides in memory.
import type { Enemy, EnemyForm, Sim, SimEvent, State } from '../../../sim/index';
import type { DrawItem } from '../kinds';
import { standInputs } from './death-fire';

/** What a ride is asked: the most steps, how many strikes of helpers with a tell in the picture are enough. */
export interface HelperRideAsk { most: number; enough: number; hz: number }

/** One tell of one helper, as the rules wrote it and as the scene listed it. */
export interface HelperTell {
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

/** One strike of a helper, with the tell before it where the card is the same. */
export interface HelperStrike { id: number; body: string; card: string; tick: number; tell: HelperTell | null }

/** How a ride ended: enough strikes seen, the run over, or the steps spent. */
export type HelperRideEnd = 'enough' | 'runOver' | 'stepCap';

/** What a ride found. */
export interface HelperRideFound { end: HelperRideEnd; steps: number; tick: number; strikes: HelperStrike[] }

/** One row of the count: the strikes of one body on one card. */
export interface HelperRow { body: string; card: string; strikes: number; told: number; least: number; most: number; listed: number; marked: number; wound: number }

/** The form a called body carries (src/sim/contract, EnemyForm). */
export const HELPER_FORM: EnemyForm = 'helper';

/**
 * The picture is asked at the two ends of a step, as the app draws between them.
 * PICK: the two ends alone, as the test in memory. Reason: a wind-up or a mark that stands on neither end of
 * any tick of a tell is seen by no player. To undo: more shares in this list.
 */
const ALPHAS: readonly number[] = [0, 1];

/** A mark on the floor, as the scene lists one (not the pale line over it). */
const isMark = (it: DrawItem): boolean => it.line !== true && (it.kind === 'hazard' || it.kind === 'shot' || it.kind === 'warning');

/** The strikes whose tell the picture held. */
export const helperStrikesSeen = (strikes: readonly HelperStrike[]): number => strikes.filter((s) => s.tell !== null && s.tell.listed).length;

/**
 * Ride a sim of the caller's making by the real rules, the stick never touched (death-fire.ts, standInputs),
 * to the first step on which `enough` strikes of helpers were seen with their tell in the picture, to the end
 * of the run, or `most` steps. `list`: the scene's list of a picture; `each`: the scene's tick.
 */
export function helperRideOf(sim: Sim, ask: HelperRideAsk, list: (state: State, alpha: number) => readonly DrawItem[], each: (state: State, events: readonly SimEvent[]) => void): HelperRideFound {
  const state = sim.state;
  const tells = new Map<number, HelperTell>();
  const was = new Map<number, string>();
  const strikes: HelperStrike[] = [];
  let steps = 0;
  let last = -1;
  while (state.run.end === null && steps < ask.most && helperStrikesSeen(strikes) < ask.enough) {
    const report = sim.step(standInputs(state, ask.hz));
    steps += 1;
    each(state, report.events);
    // A step that moved no tick (a screen over the field) is read once.
    if (state.clock.tick === last) continue;
    last = state.clock.tick;
    const telling: Enemy[] = [];
    for (const e of state.enemies) {
      const act = e.act;
      if (e.form !== HELPER_FORM) continue;
      if (e.gone || !act) { was.delete(e.id); continue; }
      const key = `${act.state}:${act.since}`;
      const before = was.get(e.id);
      was.set(e.id, key);
      if (act.state === 'tell') {
        if (before !== key) tells.set(e.id, { card: act.card, since: act.since, until: act.until, listed: false, wound: false, marked: false });
        telling.push(e);
      } else if (act.state === 'strike' && before !== key) {
        const t = tells.get(e.id);
        strikes.push({ id: e.id, body: String(e.body), card: act.card, tick: last, tell: t && t.card === act.card ? t : null });
        tells.delete(e.id);
      }
    }
    if (telling.length === 0) continue;
    for (const alpha of ALPHAS) {
      const items = list(state, alpha);
      for (const e of telling) {
        const t = tells.get(e.id)!;
        const item = items.find((it) => it.kind === 'enemy' && it.id === e.id && it.windPart !== true);
        if (item) { t.listed = true; if (item.wind !== 0) t.wound = true; }
        const own = state.hazards.filter((h) => h.ownerId === e.id && h.owner === e.owner && h.phase === 'tell');
        if (own.some((h) => items.some((it) => it.id === h.id && isMark(it)))) t.marked = true;
      }
    }
  }
  const end: HelperRideEnd = helperStrikesSeen(strikes) >= ask.enough ? 'enough' : state.run.end !== null ? 'runOver' : 'stepCap';
  return { end, steps, tick: state.clock.tick, strikes };
}

/** The strikes counted by body and card: how many, with a tell, the tell's least and most ticks, and what warned in it. */
export function helperRows(strikes: readonly HelperStrike[]): HelperRow[] {
  const rows = new Map<string, HelperRow>();
  for (const s of strikes) {
    const k = `${s.body}, ${s.card}`;
    const r = rows.get(k) ?? { body: s.body, card: s.card, strikes: 0, told: 0, least: 0, most: 0, listed: 0, marked: 0, wound: 0 };
    r.strikes += 1;
    if (s.tell) {
      const len = s.tell.until - s.tell.since;
      r.least = r.told === 0 ? len : Math.min(r.least, len);
      r.most = Math.max(r.most, len);
      r.told += 1;
      if (s.tell.listed) r.listed += 1;
      if (s.tell.marked) r.marked += 1;
      if (s.tell.wound) r.wound += 1;
    }
    rows.set(k, r);
  }
  return [...rows.values()];
}
