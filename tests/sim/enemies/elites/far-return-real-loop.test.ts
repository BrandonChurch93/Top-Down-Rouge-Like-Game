// THE FAR RETURN OF A CHEST ELITE ON THE REAL LOOP: WHAT THE RULES AND THE SCENE DO ON THE TICK HE IS BROUGHT BACK.
//
// THE PLAN: game-plan/ENEMIES-elites.md l.18, "a chest elite is never despawned for falling behind: it
// re-enters at the nearest clear camera edge alive, with preserved health, preserved attack cooldown
// remainder, a fresh gold edge arrow and fresh `arrival_grace_s`"; game-plan/ENEMIES-behaviours.md l.29,
// "Never discard a chest elite: if equally far for that long, re-enter it with the same health, attack
// cooldown and spent one-use flags, with a fresh edge cue and arrival grace", and of the grace: "While it
// runs, an enemy cannot attack or harm by touch but is immediately targetable"; game-plan/BALANCE-feel.md
// l.400, the margin `despawn_far_margin_L` and the delay `despawn_far_delay_s`, l.399 the grace.
//
// WHY THIS FILE (the lead's row of Dec 10, 2026, 2:39 PM MT, el30): floor reader 4 MEASURED on a veteran ride
// of LA5.6 that the rules (src/sim/enemies/index.ts, eliteBack) set the Jarl 7.70 L in one step with his
// health kept and sent no event, and left UNKNOWN "whether the scene shows the gold arrow anew and whether
// the grace runs anew". The bed's tests hold each half apart, on a body put by hand: ../elite-top.test.ts
// (the place, the health, Enemy.onScreenTick back to none) and tests/scenes/level/coming.test.ts ("begins
// anew at a re-entry", on a body the test itself walks). This file asks both of ONE ride of the real loop,
// with the scene's own model fed the rules' own state and events, tick by tick.
//
// THE RIDE: the first level of the data (the first ride a player makes), seed the bed's first, kept alive,
// as the app lays a ride of it. The rider is the bed's fighter until the first elite of the level has come
// on and his grace is spent; then he LEAVES: he steers straight off him (round a solid as the bed's riders
// go round one) until the rules bring the elite back; then he TURNS and steers at him until the elite is
// on screen again and the time after his new grace is over; then the ride is stopped (a bound in ticks).
// The same for the first body of the form `elite` (an elite-form regular), on a ride of its own.
// AND THE KNIGHT WHO RIDES ON (the floor reader's case, a ride that does not turn): from the same tick he
// steers down the screen and never turns, so that the elite is left above the view's top, where the rules
// pass him to the next clear edge as the clock's hand goes (the manager's BUILD-41B, 6 (a); eliteBack's
// own words; ../elite-top.test.ts), and is brought back again and again, never having come on screen.
// Stopped one grace after the last of RETURNS of them.
//
// PICK (ENEMIES-elites.md l.18 says "it re-enters" and names no sign of it; the rules send no event of it):
// A FAR RETURN, as this file reads one, is a step before which his circle lay
// farther past the view's edge than the margin and after which it lies no farther than the margin, he
// himself set by that step at least the margin less the spawn margin (no gait walks that in a step: it
// is the least the rules' own setting moves him, from past `despawn_far_margin_L` to `spawn_ring_margin_L`).
// It is read so, and not by his first tick on screen going back to none, because one the knight rides on
// from is brought back again before he was ever on screen (MEASURED here: a first draft that read the
// tick alone saw one return of the Captain where the rules made one every six seconds). To undo: the
// reading of a return in the ride below ("A FAR RETURN (the header's reading)").
//
// HELD, at each far return of the watched elite:
//   - no event of that step names him (said in the log, and held: the scene has to read the body);
//   - alive, his health what it was less what the step's own hits took, and every cooldown of his what it
//     was (the rules keep a cooldown as the tick it ends on: the same tick is the same remainder);
//   - after the step he lies whole outside the view, the spawn margin past its edge, not on screen for
//     the rules (Enemy.onScreenTick none);
//   - THE GRACE ANEW: from that step to the end of his new grace (his new first tick on screen and the
//     grace's ticks) he harms nothing by touch (Enemy.contact false) and begins no attack (no Enemy.act
//     that began in it), and he is a target throughout;
//   - THE ARROW ANEW: on that step and on every tick he waits outside after it, within the reach the
//     scene lists a coming from, the scene lists ONE coming cue of his at time 0, pointing into the view,
//     and names him in cuedBodies (so that the app lays no second marker); once his place is in the field
//     the cue's time runs and it is gone at his grace's end; the scene's body of his counts its arrival
//     from his NEW first tick on screen;
//   - and while he stands, known to the rules as on screen, farther past the edge than the margin (the
//     ticks before a return), the scene lists no coming cue of his and does not name him: the marker to
//     him is then the app's own (src/ui/edge-marker.ts, guideMarkers; tests/ui/cued-bodies.test.ts).
// SAID IN THE LOG, held by no expect: how far the step set him, the ticks, the first tick he harms by
// touch again and the first attack he begins after it.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { STEER_GRID, ZOOM_NONE, buildModules, createSim, ticksOf } from '../../../../src/sim/index';
import type { Enemy, InputBody, RunStart, SimEvent, State } from '../../../../src/sim/index';
import { pastEdge } from '../../../../src/sim/enemies/index';
import { ELITE_FORMS, RING_COMING, eliteComingFromL } from '../../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../../src/scenes/level/kinds';
import { SceneModel } from '../../../../src/scenes/level/model';
import { BED_SEEDS, FightRider, clearSteer, data, start } from '../../integration/bed';

/** The time limit of one test of this file, in the machine's milliseconds: it rides the real loop (the lead's rule of Dec 4, 2026: "at least 240,000 for a test that rides the real loop"). No number of the game. */
const LIMIT_MS = 480_000;
/** Counts and places of the test, no number of the game. */
const NONE = 0;
const ONE = 1;
const FIRST = 0;
const SECOND = 1;
/** Not yet, of a tick. */
const NOT_YET = -1;
/** The bed's first seed. */
const SEED = BED_SEEDS[FIRST];
/** The seconds of a minute, to say a tick as a clock. */
const MINUTE_S = 60;
/** The slack of a sum of floats, no number of the game. */
const SLACK = 1e-9;
/**
 * How many graces after his new grace's end the ride goes on, to say the first touch and the first attack
 * after it in the log. A length of the test; no expect stands on it.
 */
const AFTER_GRACES = 30;
/** How many far returns the knight who rides on is ridden to. A count of the test, no number of the game. */
const RETURNS = 3;
/** The steer of the knight who rides on: down the screen (the view's y grows downward), so that what he leaves lies above its top. */
const DOWN = [NONE, ONE] as const;

const GRACE = ticksOf(data.number('arrival_grace_s'));
const MARGIN = data.number('despawn_far_margin_L');
const RING = data.number('spawn_ring_margin_L');
const level = data.level(start.level);
/** The bound of a ride: the level's own length in ticks. */
const CAP = ticksOf(level.lengthS);

/** The two views each ride is made at: the data's start of the field's zoom (the start gives none) and the window itself, by name. */
const VIEWS: readonly { name: string; zoom: number | undefined }[] = [
  { name: `field_zoom_start ${data.number('field_zoom_start')}`, zoom: undefined },
  { name: `ZOOM_NONE ${ZOOM_NONE}`, zoom: ZOOM_NONE },
];

/** A tick as the ride's minute and second. */
function clockOf(tick: number): string {
  const s = Math.floor(tick / data.stepHz);
  return `${Math.floor(s / MINUTE_S)}:${String(s % MINUTE_S).padStart(2, '0')}`;
}

/** Every cooldown the rules keep of a body, as a text: the module's own (Ai.cds) and the named elites' hand's (EliteBag.cds), each the tick it ends on. */
function cooldownsOf(e: Enemy): string {
  const ai = e.ai as unknown as { cds?: number[]; elite?: { cds?: number[] } };
  return JSON.stringify([ai.cds ?? [], ai.elite?.cds ?? []]);
}

/** The scene's coming cues of one body, as copies (the list's items are the model's own, used again). */
function cuesOf(model: SceneModel, state: State, id: number): DrawItem[] {
  return model.list(state, NONE).filter((o) => o.kind === 'ring' && o.look === RING_COMING && o.id === id).map((o) => ({ ...o }));
}

/** A far return of the watched elite, as the test read it. */
interface Return {
  /** The tick of the step that brought him back. */
  tick: number;
  /** The edge of the view he lay past before the step and after it. */
  sideBefore: string;
  sideAfter: string;
  /** How far past the view's edge his circle lay before the step and after it, and how far the step set him, in L. */
  pastBefore: number;
  pastAfter: number;
  set: number;
  /** His new first tick on screen; NOT_YET while he waits outside. */
  shown: number;
  /** The ticks he waited outside with his cue listed, and those he stood too far off for the scene to list one. */
  cuedOutside: number;
  farOutside: number;
  /** The ticks before this return he stood farther past the edge than the margin with no cue of the scene's. */
  lost: number;
  /** The ticks the cue's time ran, and whether it was seen gone at his grace's end. */
  ran: number;
  done: boolean;
  /** The first tick after the return he harmed by touch, and the first attack he began after it (its card, its tick). */
  touch: number;
  act: string;
  actAt: number;
}

type Phase = 'fight' | 'leave' | 'turn';
/** The two knights of this file. */
const KNIGHTS = ['the knight who turns back', 'the knight who rides on'] as const;
type Knight = (typeof KNIGHTS)[number];

/** The edge of the view a place lies past, the top before the sides; 'none' inside it. */
function sideOf(state: State, p: { x: number; y: number }): string {
  const v = state.view;
  if (p.y < v.y - v.h / (ONE + ONE)) return 'top';
  if (p.y > v.y + v.h / (ONE + ONE)) return 'bottom';
  if (p.x > v.x + v.w / (ONE + ONE)) return 'right';
  if (p.x < v.x - v.w / (ONE + ONE)) return 'left';
  return 'none';
}

/** What a ride of this file gave. */
interface Ride { steps: number; id: number; body: string; arrived: number; left: number; returns: Return[]; phase: Phase; ended: string }

/**
 * One ride: the bed's fighter, who leaves the first body of `form` once its grace is spent and turns at it
 * when the rules have brought it back. Every expect of a far return is made here, on the tick.
 */
function ride(form: Enemy['form'], zoom: number | undefined, knight: Knight): Ride {
  const begin: RunStart = { ...start, firstRun: false, keptAlive: true, ...(zoom === undefined ? {} : { fieldZoomStart: zoom }) };
  const sim = createSim(begin, SEED, 'computer', buildModules());
  const model = new SceneModel();
  const fighter = new FightRider();
  const state = sim.state;
  const out: Ride = { steps: NONE, id: NOT_YET, body: '', arrived: NOT_YET, left: NOT_YET, returns: [], phase: 'fight', ended: 'the bound' };
  /** The reach the scene lists a coming from: its own margin and his radius beyond the edge (model.ts, tick()). */
  const listedWithin = (e: Enemy): number => eliteComingFromL() + e.radius;
  let stopAt = NOT_YET;
  let lost = NONE;
  while (state.run.end === null && out.steps < CAP && (stopAt < NONE || state.clock.tick < stopAt)) {
    const watched = out.id < NONE ? undefined : state.enemies.find((e) => e.id === out.id && !e.gone);
    // The rider.
    let inputs: InputBody[] = fighter.inputs(state);
    if (watched !== undefined && state.run.overlay === null && out.phase !== 'fight') {
      const sign = out.phase === 'leave' ? -ONE : ONE;
      const dx = watched.pos.x - state.rider.pos.x;
      const dy = watched.pos.y - state.rider.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > NONE) {
        const way = knight === 'the knight who rides on' ? DOWN : ([sign * dx / d, sign * dy / d] as const);
        const [x, y] = clearSteer(state, way[FIRST], way[SECOND]) ?? way;
        // `+ 0` so that no minus zero goes into an input.
        inputs = [{ type: 'steer', x: Math.round(x * STEER_GRID) + 0, y: Math.round(y * STEER_GRID) + 0 }];
      }
    }
    // What he was before the step.
    const was = watched === undefined ? null : { shown: watched.onScreenTick, hp: watched.hp, cds: cooldownsOf(watched), pos: { ...watched.pos }, past: pastEdge(state, watched.pos, watched.radius), side: sideOf(state, watched.pos) };
    const report = sim.step(inputs);
    out.steps += ONE;
    model.tick(state, report.events);
    const now = state.clock.tick;
    if (out.id < NONE) {
      const e = state.enemies.find((o) => o.form === form && !o.gone);
      if (e !== undefined) { out.id = e.id; out.body = String(e.body); out.arrived = now; }
      continue;
    }
    const e = state.enemies.find((o) => o.id === out.id);
    if (e === undefined || e.gone) { out.ended = `the watched ${form} left the field on tick ${now}`; break; }
    // He leaves once the elite's first grace is spent.
    if (out.phase === 'fight' && e.onScreenTick >= NONE && now >= e.onScreenTick + GRACE) { out.phase = 'leave'; out.left = now; }
    // A FAR RETURN (the header's reading): from past the margin to no farther than it, set at least the margin less the spawn margin in the step.
    const set = was === null ? NONE : Math.hypot(e.pos.x - was.pos.x, e.pos.y - was.pos.y);
    if (was !== null && was.past > MARGIN && pastEdge(state, e.pos, e.radius) <= MARGIN && set >= MARGIN - RING) {
      const named = report.events.filter((ev: SimEvent) => (ev as { id?: number }).id === e.id || (ev as { enemyId?: number }).enemyId === e.id);
      const hits = named.filter((ev) => ev.type === 'enemyHit');
      expect(named.filter((ev) => ev.type !== 'enemyHit').map((ev) => ev.type), `tick ${now}: the events of the step that name him`).toEqual([]);
      expect(e.targetable, `tick ${now}: a target`).toBe(true);
      if (hits.length === NONE) expect(e.hp, `tick ${now}: his health kept`).toBe(was.hp);
      else expect(e.hp, `tick ${now}: his health no more than it was`).toBeLessThanOrEqual(was.hp);
      expect(e.hp, `tick ${now}: alive`).toBeGreaterThan(NONE);
      expect(cooldownsOf(e), `tick ${now}: his cooldowns kept, each the tick it ends on`).toBe(was.cds);
      const past = pastEdge(state, e.pos, e.radius);
      expect(past, `tick ${now}: whole outside the view, the spawn margin past its edge`).toBeCloseTo(RING);
      expect(e.onScreenTick, `tick ${now}: not on screen for the rules`).toBeLessThan(NONE);
      expect(e.contact, `tick ${now}: no harm by touch`).toBe(false);
      expect(e.act, `tick ${now}: no attack under way`).toBeUndefined();
      out.returns.push({ tick: now, sideBefore: was.side, sideAfter: sideOf(state, e.pos), pastBefore: was.past, pastAfter: past, set, shown: NOT_YET, cuedOutside: NONE, farOutside: NONE, lost, ran: NONE, done: false, touch: NOT_YET, act: '', actAt: NOT_YET });
      lost = NONE;
      if (out.phase === 'leave' && knight === 'the knight who turns back') out.phase = 'turn';
      if (knight === 'the knight who rides on' && out.returns.length === RETURNS) stopAt = now + GRACE;
    }
    const own = cuesOf(model, state, e.id);
    const cued = model.cuedBodies().includes(e.id);
    // Left behind and not yet brought back: no cue of the scene's, the marker to him is the app's.
    if (e.onScreenTick >= NONE && pastEdge(state, e.pos, e.radius) > MARGIN) {
      lost += ONE;
      expect(own, `tick ${now}: no coming cue of his while he stands farther past the edge than the margin`).toEqual([]);
      expect(cued, `tick ${now}: not named in cuedBodies while he stands farther past the edge than the margin`).toBe(false);
    }
    const r = out.returns[out.returns.length - ONE];
    if (r === undefined) continue;
    if (e.onScreenTick < NONE) {
      // He waits outside. Within the scene's reach: one cue of his at time 0, into the view, and he is named.
      const past = pastEdge(state, e.pos, e.radius);
      if (past + e.radius <= listedWithin(e) + SLACK) {
        r.cuedOutside += ONE;
        expect(own.length, `tick ${now}: one coming cue of his while he waits ${past.toFixed(2)} L outside`).toBe(ONE);
        expect(cued, `tick ${now}: named in cuedBodies`).toBe(true);
        const c = own[FIRST]!;
        expect(c.t, `tick ${now}: the cue's time`).toBe(NONE);
        expect((state.view.x - c.x) * Math.cos(c.angle) + (state.view.y - c.y) * Math.sin(c.angle), `tick ${now}: the cue points into the view`).toBeGreaterThan(NONE);
      } else r.farOutside += ONE;
      expect(e.contact, `tick ${now}: no harm by touch while he waits outside`).toBe(false);
      expect(e.act, `tick ${now}: no attack while he waits outside`).toBeUndefined();
      continue;
    }
    if (r.shown < NONE) {
      r.shown = e.onScreenTick;
      expect(r.shown, `tick ${now}: his new first tick on screen is after the return`).toBeGreaterThan(r.tick);
      if (knight === 'the knight who turns back') stopAt = r.shown + GRACE * AFTER_GRACES;
    }
    if (now < r.shown + GRACE) {
      // His new grace.
      expect(e.contact, `tick ${now}: no harm by touch in his new grace (on screen from ${r.shown})`).toBe(false);
      if (e.act !== undefined) expect(e.act.since, `tick ${now}: no attack begun since the return`).toBeLessThan(r.tick);
      expect(e.targetable, `tick ${now}: a target in his grace`).toBe(true);
    } else {
      if (r.touch < NONE && e.contact) r.touch = now;
      if (r.actAt < NONE && e.act !== undefined && e.act.since >= r.tick) { r.act = e.act.card ?? e.act.state; r.actAt = e.act.since; }
    }
    // The scene's body of his counts its arrival from the new tick.
    const bodyItem = model.list(state, NONE).find((o) => o.kind === 'enemy' && o.id === e.id);
    if (bodyItem !== undefined) expect(bodyItem.since, `tick ${now}: the scene's body counts his arrival from his new first tick on screen`).toBe(r.shown);
    // The cue's time: it runs once his place is in the field and is gone at the grace's end.
    if (own.length > NONE) {
      expect(own.length, `tick ${now}: one cue`).toBe(ONE);
      if (own[FIRST]!.t > NONE) r.ran += ONE;
      expect(r.done, `tick ${now}: a cue that was gone does not come again without a new return`).toBe(false);
    } else if (!r.done) r.done = true;
  }
  if (state.run.end !== null) out.ended = `the run ended (${state.run.end.route})`;
  else if (stopAt >= NONE && state.clock.tick >= stopAt) out.ended = 'the test\'s own stop';
  return out;
}

const CASES = KNIGHTS.flatMap((knight) => ELITE_FORMS.map((form) => ({ knight, form })));

describe.each(VIEWS)('the far return of a chest elite on the real loop, at $name (ENEMIES-elites.md l.18; ENEMIES-behaviours.md l.29; BALANCE-feel.md l.399, l.400)', (view) => {
  it.each(CASES)(`MEASURE, $knight, the first body of the form $form on ${level.id} left behind: brought back alive with its health and cooldowns kept and no event; its grace runs anew; the scene lists its gold cue anew`, ({ knight, form }) => {
    const got = ride(form as Enemy['form'], view.zoom, knight);
    const said = got.returns.map((r) => `the return on tick ${r.tick} (${clockOf(r.tick)}): past the ${r.sideBefore} edge by ${r.pastBefore.toFixed(2)} L before, past the ${r.sideAfter} by ${r.pastAfter.toFixed(2)} L after, set ${r.set.toFixed(2)} L in the step; ${r.lost} ticks before it farther off than the margin with no cue of the scene's; ${r.cuedOutside} ticks outside with his cue listed, ${r.farOutside} too far off for the scene's; on screen anew from tick ${r.shown}; the cue's time ran on ${r.ran} ticks and was ${r.done ? 'gone after it' : 'not seen gone'}; harms by touch again from tick ${r.touch} (${r.shown < NONE || r.touch < NONE ? 'none' : r.touch - r.shown} ticks after), first attack after it ${r.act === '' ? 'none' : `${r.act} on tick ${r.actAt}`}`);
    console.log(`MEASURE, ${knight}, ${form} on ${level.id}, seed ${SEED}, ${view.name}: ${got.steps} steps of a bound of ${CAP}; the body ${got.body} (id ${got.id}) on the field from tick ${got.arrived} (${clockOf(Math.max(got.arrived, NONE))}), the knight left it from tick ${got.left}; ended by ${got.ended}; ${got.returns.length} far returns:\n  ${said.join('\n  ')}`);
    expect(got.id, `a body of the form ${form} on ${level.id}`).toBeGreaterThanOrEqual(NONE);
    expect(got.returns.length, 'far returns of the watched body').toBeGreaterThan(NONE);
    const last = got.returns[got.returns.length - ONE]!;
    // The test bites: he was left behind with no cue of the scene's, and seen outside with his cue.
    expect(got.returns[FIRST]!.lost, 'ticks left behind before the first return').toBeGreaterThan(NONE);
    expect(got.returns.reduce((sum, r) => sum + r.cuedOutside, NONE), 'ticks outside with his cue listed').toBeGreaterThan(NONE);
    if (knight === 'the knight who rides on') {
      // Brought back again and again, and each time the same held.
      expect(got.returns.length, 'far returns of one who is ridden away from').toBe(RETURNS);
      return;
    }
    // On screen anew, his cue ran and was gone.
    expect(last.shown, 'his new first tick on screen').toBeGreaterThan(last.tick);
    expect(last.ran, 'ticks the cue ran').toBeGreaterThan(NONE);
    expect(last.done, 'the cue gone at his grace\'s end').toBe(true);
  }, LIMIT_MS);
});
