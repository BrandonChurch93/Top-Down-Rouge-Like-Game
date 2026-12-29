// THE RUNNER OF A BOSS'S FIGHT AT THE STEP HE GETS AWAY THROUGH HIS RING'S GATE, ON THE RULES' OWN STATE
// (lent to the floors' builder by the scene's builder, Dec 10, 2026, 4:12 AM MT, for row O1082 of
// work/OWED.md: "READ and tell me (a) the body's name and which event the rules sent on the tick he left
// (enemyBeat `escape` with his id, or none) ... bring it RED in ONE new file,
// tests/scenes/level/gate-leaving-game.test.ts, on the rules' own state").
// WHY: the floors' fifty-second sheet (assets-src/walls-la1/proof/, main 817cc4b7) shows a Runner of LA1.6
// whole between the posts of the unbarred gate at one tick and not drawn at the next. The scene's
// gate-leaving.ts (O1082) draws a body on that left through a gate of a WALLED field, on the event enemyBeat
// with the beat `escape` (src/sim/enemies/plunderer.ts). This file reads what the rules send for the OTHER
// leaving through a gate: the boss role Runner's, out of his ring (src/sim/boss/runner.ts, `escaped`;
// src/sim/boss/index.ts, leave).
// MEASURED here on Dec 10, 2026 (the line this file prints): the step's events are bossEscaped, ringFell and
// the ring's pay; no enemyBeat and no bossBeat; the field HAS a legal ground; the event's place is his middle
// one radius INSIDE the ring's line (runner.ts, gateStand: his rim on the line), so he is taken off the list
// while the whole of him still stands inside the ring. The printed line says the rest; what it prints and
// no test holds (the bossBeat, the legal ground, the two distances) is a reading, not a rule.
// PLAINLY: the real loop with every real module is ridden into the first Runner's fight of the data by the
// bed's rider that keeps far from the boss (tests/sim/integration/bed.ts, AwayRider; the bed of
// tests/scenes/level/ring-fell.test.ts, word for word), over the bed's seeds until one lets the Runner get
// away; ONE SceneModel is ticked with every step's state and events from the first step on.
// THE CURE (the scene's builder, Dec 10, 2026; src/scenes/level/gate-leaving.ts, startBoss; the plan's
// game-plan/ENEMIES-bosses.md l.543, "it rides through the gate and is gone"): the scene draws him on from
// where he stood, straight out of his ring, in the pose he left in, thinning, until the whole of him is past
// the ring's line. The second test is lifted; the third rides on to the end of his way.
// No number of the game is typed.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { foxBody, foxMomentOf } from '../../../src/world/bodies/big/fox';
import { bigPainter } from '../../../src/world/bodies/big/painter';
import { ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { arenaBandL, FLAG } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { fightOf } from '../../sim/boss/role-helpers';
import { AwayRider, BED_SEEDS, data, start } from '../../sim/integration/bed';
import { copy, recorder } from './run';

/** This file's own time limit for the ride of the real loop into a boss's fight. */
const RIDE_MS = 240_000;

/** What the ride read at the Runner's last step in the ring and at the step he got away. */
interface Escape {
  seed: number; steps: number;
  what: string;
  /** The Runner as the rules held him at the step before: his id, his body, his middle, his radius. */
  id: number; body: string; x: number; y: number; radius: number;
  /** The ring at the step before: its middle and its radius. */
  ring: { x: number; y: number; r: number };
  /** Whether the state holds a legal ground (a walled field) at the step he got away. */
  walled: boolean;
  /** The step's events. */
  events: readonly SimEvent[];
  /** The scene's item of him at the step before (a copy), and at the step he got away. */
  before: DrawItem | undefined;
  after: DrawItem | undefined;
  /** Whether the rules still hold him on their list at the step he got away. */
  listedByTheRules: boolean;
  /** The scene's item of him at each step after the one he got away, while it lists him (copies), and whether it let him go inside the ride. */
  later: DrawItem[];
  letGo: boolean;
  /** The place the event bossEscaped names, and the scene's item of him at that step's end (alpha 1), a copy. */
  pos: { x: number; y: number };
  afterWhole: DrawItem | undefined;
}

/** The scene's item of the body `id`, where the list holds one. */
const bodyOf = (list: readonly DrawItem[], id: number): DrawItem | undefined => list.find((o) => o.kind === 'enemy' && o.id === id);

let read: Escape | null | undefined;
/** The ride, made once for the file: null where no seed of the bed lets the Runner get away. */
function escape(): Escape | null {
  if (read !== undefined) return read;
  read = null;
  const where = fightOf('Runner', false, 1);
  const row = data.level(where.level);
  for (const seed of BED_SEEDS) {
    const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
    const state: State = sim.state;
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
    state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
    const rider = new AwayRider(seed, 'far');
    const model = new SceneModel();
    const cap = 2 * ticksOf(row.lengthS);
    let stood: Pick<Escape, 'id' | 'body' | 'x' | 'y' | 'radius' | 'ring' | 'before'> & { tick: number } | null = null;
    let over = false;
    for (let steps = 0; steps < cap && state.run.end === null && !over; steps += 1) {
      state.rider.hp = state.rider.maxHp;
      const events = sim.step(rider.inputs(state)).events;
      model.tick(state, events);
      const tick = state.clock.tick;
      const fight = state.boss;
      if (fight !== null) {
        const he = state.enemies.find((e) => e.id === fight.enemyId);
        if (he && fight.ring !== null && fight.stage === 'fight') {
          const item = bodyOf(model.list(state, 0), he.id);
          stood = { tick, id: he.id, body: he.body, x: he.pos.x, y: he.pos.y, radius: he.radius, ring: { x: fight.ring.x, y: fight.ring.y, r: fight.ring.r }, before: item ? copy([item])[0] : undefined };
        }
        continue;
      }
      if (stood === null) continue;
      if (events.some((e) => e.type === 'bossKilled')) { over = true; continue; }
      if (!events.some((e) => e.type === 'bossEscaped')) continue;
      over = true;
      if (stood.tick !== tick - 1) continue;
      // A copy: the scene's list is its own and is written anew at the next call.
      const listed = bodyOf(model.list(state, 0), stood.id);
      const after = listed ? copy([listed])[0] : undefined;
      const whole = bodyOf(model.list(state, 1), stood.id);
      const afterWhole = whole ? copy([whole])[0] : undefined;
      const said = events.find((e) => e.type === 'bossEscaped');
      const pos = said && said.type === 'bossEscaped' ? { x: said.pos.x, y: said.pos.y } : { x: stood.x, y: stood.y };
      // The steps after it, to the end of his way: the scene's item of him at each, while it lists him.
      const later: DrawItem[] = [];
      let letGo = false;
      for (let more = steps + 1; more < cap && state.run.end === null && !letGo; more += 1) {
        state.rider.hp = state.rider.maxHp;
        model.tick(state, sim.step(rider.inputs(state)).events);
        const item = bodyOf(model.list(state, 0), stood.id);
        if (item) later.push(copy([item])[0]!);
        else letGo = true;
      }
      read = {
        seed, steps,
        what: `${where.level} seed ${seed}, the escape at tick ${tick}`,
        id: stood.id, body: stood.body, x: stood.x, y: stood.y, radius: stood.radius, ring: stood.ring,
        walled: state.field.bounds !== undefined && state.field.bounds !== null,
        events: events.map((e) => ({ ...e })),
        before: stood.before,
        after,
        listedByTheRules: state.enemies.some((e) => e.id === stood!.id && !e.gone),
        later, letGo, pos, afterWhole,
      };
    }
    if (read !== null) break;
  }
  return read;
}

describe("a boss's Runner at the step he gets away through his ring's gate, on the rules' own state", () => {
  it('the rules say his leaving by bossEscaped and ringFell, never by the enemies\' beat `escape`; he is off the rules\' list on that step; and the scene listed him the step before', () => {
    const e = escape();
    expect(e, 'a ride of the bed in which the Runner gets away').not.toBeNull();
    const types = e!.events.map((x) => x.type);
    const beats = e!.events.filter((x) => x.type === 'enemyBeat').map((x) => (x.type === 'enemyBeat' ? `${x.id} ${x.beat}` : ''));
    const moments = e!.events.filter((x) => x.type === 'bossBeat').map((x) => (x.type === 'bossBeat' ? x.id : -1));
    const away = e!.events.find((x) => x.type === 'bossEscaped');
    const middle = Math.hypot(e!.x - e!.ring.x, e!.y - e!.ring.y);
    console.log(`gate-leaving-game: ${e!.what}: the body ${e!.body} (id ${e!.id}); the step's events: ${types.join(', ')}; enemyBeat: ${beats.length === 0 ? 'none' : beats.join('; ')}; `
      + `the step before his middle stood ${(e!.ring.r - middle).toFixed(3)} L inside the ring's line (his radius ${e!.radius} L); bossEscaped.pos is ${away && away.type === 'bossEscaped' ? (Math.hypot(away.pos.x - e!.ring.x, away.pos.y - e!.ring.y) - e!.ring.r).toFixed(3) : '?'} L past it; `
      + `bossBeat of his id on that step: ${moments.includes(e!.id)}; a legal ground: ${e!.walled}; the scene listed him the step before: ${e!.before !== undefined}; at the step he got away: ${e!.after !== undefined}`);
    expect(types, `${e!.what}: bossEscaped`).toContain('bossEscaped');
    expect(types, `${e!.what}: ringFell`).toContain('ringFell');
    expect(beats.filter((b) => b.endsWith(' escape')), `${e!.what}: no beat \`escape\` of the enemies`).toEqual([]);
    expect(e!.listedByTheRules, `${e!.what}: the rules hold him no more`).toBe(false);
    expect(e!.before, `${e!.what}: the scene listed him at the step before (he stood in the picture)`).toBeDefined();
  }, RIDE_MS);

  it('LIFTED (the cure: src/scenes/level/gate-leaving.ts, startBoss; O1082\'s order read for the boss\'s Runner: "he is drawn until he has crossed the threshold"): at the step he gets away the scene still lists him, going off', () => {
    const e = escape();
    expect(e, 'a ride of the bed in which the Runner gets away').not.toBeNull();
    expect(e!.before, `${e!.what}: listed the step before`).toBeDefined();
    expect(e!.after, `${e!.what}: listed at the step he got away`).toBeDefined();
    expect(e!.after!.flags & FLAG.leaving, `${e!.what}: with the flag of a body going off`).toBe(FLAG.leaving);
  }, RIDE_MS);

  it('he is drawn on straight out of his ring from where he stood, in the look, the form and the pose he left in, thinning step by step, until his middle is past the ring\'s line; then the scene lets him go', () => {
    const e = escape();
    expect(e, 'a ride of the bed in which the Runner gets away').not.toBeNull();
    const { before, after, later, ring } = e!;
    expect(before).toBeDefined();
    expect(after).toBeDefined();
    expect(later.length, `${e!.what}: listed on after the step he got away`).toBeGreaterThan(0);
    expect(e!.letGo, `${e!.what}: let go inside the ride`).toBe(true);
    const far = (it: DrawItem): number => Math.hypot(it.x - ring.x, it.y - ring.y);
    // The way out: from the ring's middle through the place the event names.
    const { pos, afterWhole } = e!;
    const ux = (pos.x - ring.x) / Math.hypot(pos.x - ring.x, pos.y - ring.y);
    const uy = (pos.y - ring.y) / Math.hypot(pos.x - ring.x, pos.y - ring.y);
    // At the end of the step he got away he stands at the event's place, whole. (Where in that step the
    // picture stands between his place before and that one is the picture's share, model.ts shareOf: a
    // closed gate of the game holds it; the keeper's two places are held by gate-leaving.test.ts.)
    expect(after!.t).toBe(0);
    expect(afterWhole, 'listed at the end of that step').toBeDefined();
    expect(afterWhole!.x).toBeCloseTo(pos.x, 9);
    expect(afterWhole!.y).toBeCloseTo(pos.y, 9);
    expect(afterWhole!.t).toBe(0);
    let last = afterWhole!;
    for (const it of [after!, afterWhole!, ...later]) {
      expect(it.look, 'his look').toBe(before!.look);
      expect(it.form, 'his form').toBe(before!.form);
      expect(it.state, 'his pose').toBe(before!.state);
      expect(it.size, 'his size').toBe(before!.size);
      expect(it.flags & FLAG.leaving).toBe(FLAG.leaving);
      expect(it.thins, 'the scene thins him by the share of his way that is spent').toBe(it.t);
      expect(Math.cos(it.angle)).toBeCloseTo(ux, 9);
      expect(Math.sin(it.angle)).toBeCloseTo(uy, 9);
      // On the line of his way, from the event's place on: no step aside.
      if (it !== after) expect((it.x - ring.x) * uy - (it.y - ring.y) * ux).toBeCloseTo(0, 9);
      // The later ones are read at the start of each step (alpha 0): the first of them stands where that
      // step's end left him, each further one is farther out and thinner.
      if (it === later[0]) {
        expect(far(it)).toBeCloseTo(far(afterWhole!), 9);
        expect(it.t).toBe(0);
      } else if (it !== after && it !== afterWhole) {
        expect(far(it), 'farther out at every step').toBeGreaterThan(far(last));
        expect(it.t, 'thinner at every step').toBeGreaterThan(last.t!);
      }
      expect(it.t).toBeLessThan(1);
      last = it;
    }
    const outer = ring.r + arenaBandL();
    // The fully faded frame is culled. The wave must fade across the whole gate.
    expect(last.t).toBeCloseTo((far(last) - far(afterWhole!)) / (outer + e!.radius - far(afterWhole!)), 8);
    expect(far(last)).toBeGreaterThan(outer);
    expect(far(last)).toBeLessThan(outer + e!.radius);
    const { frames } = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
    const { sink, pictures } = recorder();
    bigPainter(foxBody(), key => frames[key], foxMomentOf)(last, sink);
    expect(pictures.some(p => p.frame.endsWith('/escape-3'))).toBe(true);
    expect(e!.events.some(event => event.type === 'chestDropped')).toBe(false);
  }, RIDE_MS);

  it('still pays the war chest for a lethal hit one step before the same exit', () => {
    const { seed, steps, id } = escape()!;
    const { level, fight } = fightOf('Runner', false, 1);
    const sim = createSim({ ...start, level, firstRun: false }, seed, 'computer', buildModules());
    const { state, ctx, modules } = sim;
    state.fightsDone = data.level(level).fights.map((_, i) => i).filter(i => i < fight);
    state.clock.wave = ticksOf(data.level(level).fights[fight]!.atS) - 1;
    const rider = new AwayRider(seed, 'far');
    for (let i = 0; i < steps; i++) {
      state.rider.hp = state.rider.maxHp;
      sim.step(rider.inputs(state));
    }
    expect(state.boss?.pose).toBe('gate');
    const fox = state.enemies.find(e => e.id === id)!;
    expect(modules.enemies.damage(state, ctx, { enemyId: id, amount: fox.maxHp, weapon: 'greatsword', crit: false }).killed).toBe(true);
    expect(state.field.chests.filter(c => c.source === 'war')).toHaveLength(1);
    expect(state.field.coins.some(c => c.line === 'boss_gold_pile')).toBe(true);
    expect(sim.step([]).events.some(event => event.type === 'bossEscaped')).toBe(false);
  }, RIDE_MS);
});
