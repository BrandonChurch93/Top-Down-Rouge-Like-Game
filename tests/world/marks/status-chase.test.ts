// MARKS 164, dev: THE CHASE FOR A FILM OF THE ROWS IN MOTION (src/world/marks/dev/status-chase.ts; the lead's
// order of Dec 8, 2026, 8:06 AM MT, and his ruling of 8:15 AM MT). A dev lay: no file of the game reads it.
// What the film's figures say rests on these: the casts' words, the steering, the modules, the ride, and the
// measures (joins and partings, a row's move in one step, the shares by the boxes, the least cure of a hop).
import { describe, expect, it, vi } from 'vitest';
import { SHOWN_STATUSES, STEER_GRID, makeFixture, stubModules, viewOf } from '../../../src/sim/contract/index';
import { buildModules } from '../../../src/sim/index';
import { statusMarkSizeL, statusRowOf } from '../../../src/world/marks/status';
import { CHASE_CASTS, STATUS_CHASE, chaseChanges, chaseEased, chaseMarkBoxes, chaseMeasure, chaseModules, chaseMoves, chaseRowMoves, chaseRows, chaseRun, chaseShares, chaseShown, chaseSteer, layStatusChase, type ChaseRow, type ChaseStep } from '../../../src/world/marks/dev/status-chase';
import { statusHuddles, type HuddleRow } from '../../../src/world/marks/dev/status-huddle';
import { packState } from '../../../src/world/marks/dev/pack-state';
import { statusDrawnAt, statusOver, statusRowsLaid } from '../../../src/world/marks/dev/status-hand';
import { pointOfWindow } from '../../../src/world/marks/dev/window-point';
import { shareOf } from '../../../src/scenes/level/model';
import { bodyLook } from '../../../src/scenes/level/kinds';
import { ANY, register, unregister } from '../../../src/world/index';
import { READ_LIMIT_MS, RIDE_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time the clause that rides the rules' own loop may take, in milliseconds: a named number of this file's own. */
const RIDE_MS = RIDE_LIMIT_MS;
/** An upright phone's window, its breadth over its height (the test's own). */
const UPRIGHT = 1179 / 2556;
/** The rules' steps in a second, as the data holds them. */
const HZ = makeFixture().data.stepHz;
const C = STATUS_CHASE;
const STEPS = Math.round(C.seconds * HZ);
const row = (ids: number[], x: number, foot: number, shown: string[] = ['burn'], size = 1): ChaseRow => ({ ids, bearer: ids[ids.length - 1]!, shown, x, foot, size });

describe('dev: the chase for a film of the rows in motion (MARKS 164)', () => {
  it('the casts: the same two words on each; a third with Burn, a third with Burn and Shock, a third with none; a word laid and a word that ends in the film; always as the contract asks of Enemy.shown', () => {
    expect([...CHASE_CASTS]).toEqual(['same', 'differ', 'turn']);
    expect(C.hounds).toBe(12);
    expect(C.packs.reduce((n, p) => n + p.count, 0)).toBe(C.hounds);
    const all = Array.from({ length: C.hounds }, (_, k) => k);
    for (const cast of CHASE_CASTS) {
      for (const k of all) {
        for (const tick of [0, 1, Math.round(STEPS / 2), STEPS]) {
          const shown = chaseShown(cast, k, tick, HZ);
          expect(shown).toEqual(SHOWN_STATUSES.filter((word) => (shown as readonly string[]).includes(word)));
        }
      }
    }
    for (const tick of [0, STEPS]) for (const k of all) expect(chaseShown('same', k, tick, HZ)).toEqual(['burn', 'shock']);
    for (const tick of [0, STEPS]) {
      const said = all.map((k) => chaseShown('differ', k, tick, HZ).join('+'));
      expect(said.filter((s) => s === 'burn').length).toBe(C.hounds / 3);
      expect(said.filter((s) => s === 'burn+shock').length).toBe(C.hounds / 3);
      expect(said.filter((s) => s === '').length).toBe(C.hounds / 3);
      // Hound by hound in turn: no two neighbours of the list say the same.
      all.slice(1).forEach((k) => expect(said[k]).not.toBe(said[k - 1]));
    }
    const turns = C.casts.turn.turns;
    const laid = turns.find((t) => t.laid)!;
    const ended = turns.find((t) => !t.laid)!;
    expect(laid.at).toBeGreaterThan(0);
    expect(ended.at).toBeGreaterThan(laid.at);
    expect(ended.at).toBeLessThan(C.seconds);
    const at = (s: number): string[] => all.map((k) => chaseShown('turn', k, Math.round(s * HZ), HZ).join('+'));
    expect(new Set(at(0))).toEqual(new Set([ended.word]));
    // The tick before the word is laid it is on none; on its tick it is on some and not on all.
    expect(all.map((k) => chaseShown('turn', k, Math.round(laid.at * HZ) - 1, HZ)).some((s) => s.includes(laid.word))).toBe(false);
    const mid = at(laid.at);
    expect(mid.filter((s) => s.includes(laid.word)).length).toBeGreaterThan(0);
    expect(mid.filter((s) => s.includes(laid.word)).length).toBeLessThan(C.hounds);
    expect(mid.every((s) => s.includes(ended.word))).toBe(true);
    // The tick before the word ends every hound shows it; from its tick none does, and what was laid stays.
    expect(all.map((k) => chaseShown('turn', k, Math.round(ended.at * HZ) - 1, HZ)).every((s) => s.includes(ended.word))).toBe(true);
    const end = at(ended.at);
    expect(end.some((s) => s.includes(ended.word))).toBe(false);
    expect(end.filter((s) => s.includes(laid.word)).length).toBe(mid.filter((s) => s.includes(laid.word)).length);
    expect(at(C.seconds)).toEqual(end);
  });

  it('the steering: he stands first, then rides, turns, stands and rides again; each tilt is sent once, on the tick its second begins, and none between', () => {
    expect(C.steer[0]).toEqual({ at: 0, x: 0, y: 0 });
    const ats = C.steer.map((s) => s.at);
    expect([...ats].sort((a, b) => a - b)).toEqual(ats);
    expect(new Set(ats).size).toBe(ats.length);
    expect(Math.max(...ats)).toBeLessThan(C.seconds);
    for (const s of C.steer) expect(Math.hypot(s.x, s.y)).toBeLessThanOrEqual(1 + 1e-9);
    // He stands at least twice and rides at least twice, the ways he rides not one way.
    expect(C.steer.filter((s) => s.x === 0 && s.y === 0).length).toBeGreaterThanOrEqual(2);
    const rides = C.steer.filter((s) => s.x !== 0 || s.y !== 0);
    expect(new Set(rides.map((s) => Math.atan2(s.y, s.x).toFixed(3))).size).toBeGreaterThanOrEqual(3);
    let sent = 0;
    for (let tick = 0; tick <= STEPS; tick++) {
      const due = chaseSteer(tick, HZ);
      const want = C.steer.filter((s) => Math.round(s.at * HZ) === tick);
      // On the grid the contract holds a tilt on: whole numbers, a whole tilt the grid's length.
      expect(due).toEqual(want.map((s) => ({ type: 'steer', x: Math.round(s.x * STEER_GRID), y: Math.round(s.y * STEER_GRID) })));
      for (const d of due) if (d.type === 'steer') { expect(Number.isInteger(d.x)).toBe(true); expect(Number.isInteger(d.y)).toBe(true); expect(Math.hypot(d.x, d.y)).toBeLessThanOrEqual(STEER_GRID + 1); }
      sent += due.length;
    }
    expect(sent).toBe(C.steer.length);
    // Every ride is at a whole tilt: the knight's full speed.
    for (const s of rides) expect(Math.hypot(s.x, s.y)).toBeCloseTo(1, 9);
  });

  it('the modules: the game\'s own enemies, the game\'s own rider but for the harm done to him, the game\'s weapons with no fire, and the contract\'s stub for every other', () => {
    const game = buildModules();
    const stub = stubModules();
    const m = chaseModules();
    expect(m.enemies).toBe(game.enemies);
    expect(m.rider.move).toBe(game.rider.move);
    expect(m.rider.steer).toBe(game.rider.steer);
    expect(m.rider.init).toBe(game.rider.init);
    expect(m.rider.takeHits).toBe(stub.rider.takeHits);
    expect(m.rider.hurt).toBe(stub.rider.hurt);
    expect(m.weapons.fire).toBe(stub.weapons.fire);
    expect(m.weapons.init).toBe(game.weapons.init);
    expect(m.weapons.rebuild).toBe(game.weapons.rebuild);
    expect(m.director).toBe(stub.director);
    expect(m.field).toBe(stub.field);
    expect(m.boss).toBe(stub.boss);
    expect(m.cards).toBe(stub.cards);
    expect(m.chests).toBe(stub.chests);
  });

  it('the ride, by the rules\' own step: twelve plain hounds over the knight, each step one tick of the clock; they come to him, are left behind and come to him again; none is struck, he takes no harm, nobody arrives; the words stand as the cast says in every step; the same ride twice is the same', { timeout: RIDE_MS }, () => {
    const start = { view: viewOf(UPRIGHT) };
    const run = layStatusChase(makeFixture({ start, modules: chaseModules() }), 'turn');
    expect(chaseRun()).toBe(run);
    expect(run.cast).toBe('turn');
    const state = run.state;
    expect(state.clock.tick).toBe(0);
    expect(state.enemies.length).toBe(C.hounds);
    const ids = state.enemies.map((e) => e.id);
    const health = state.enemies.map((e) => e.hp);
    const knight = state.rider.hp;
    for (const e of state.enemies) {
      expect(e.body).toBe(C.body);
      expect(e.form).toBe('regular');
      expect(e.pos.y).toBeLessThan(state.rider.pos.y);
    }
    const from = { x: state.rider.pos.x, y: state.rider.pos.y };
    /** How far the farthest hound is from the knight. */
    const far = (): number => Math.max(...state.enemies.map((e) => Math.hypot(e.pos.x - state.rider.pos.x, e.pos.y - state.rider.pos.y)));
    const fars: number[] = [far()];
    const rode: number[] = [0];
    for (let tick = 1; tick <= STEPS; tick++) {
      const before = { x: state.rider.pos.x, y: state.rider.pos.y };
      run.step();
      expect(state.clock.tick).toBe(tick);
      expect(state.enemies.map((e) => e.id)).toEqual(ids);
      state.enemies.forEach((e, k) => expect(e.shown, `hound ${k} at ${tick}`).toEqual(chaseShown('turn', k, tick, HZ)));
      fars.push(far());
      rode.push(Math.hypot(state.rider.pos.x - before.x, state.rider.pos.y - before.y));
    }
    expect(state.enemies.map((e) => e.hp)).toEqual(health);
    expect(state.enemies.every((e) => !e.gone)).toBe(true);
    expect(state.rider.hp).toBe(knight);
    expect(state.run.phase).toBe('live');
    expect(Math.hypot(state.rider.pos.x - from.x, state.rider.pos.y - from.y)).toBeGreaterThan(0);
    // He stands until his first ride and in the last tick before his second; he rides in the last tick before each turn.
    const tickOf = (s: number): number => Math.round(s * HZ);
    const rides = C.steer.map((s, i) => ({ ...s, to: tickOf(C.steer[i + 1]?.at ?? C.seconds) }));
    for (const s of rides) {
      if (s.x === 0 && s.y === 0) expect(rode[s.to], `stands at ${s.to}`).toBe(0);
      else expect(rode[s.to], `rides at ${s.to}`).toBeGreaterThan(0);
    }
    // THEY CLOSE UP, PART AND CLOSE AGAIN: the farthest hound is nearer at the end of each stand than at the stand's
    // start, and farther at the end of the ride between the two stands than at the end of the first stand.
    const stands = rides.filter((s) => s.x === 0 && s.y === 0);
    expect(stands.length).toBeGreaterThanOrEqual(2);
    for (const s of stands) expect(fars[s.to]!, `closed at ${s.to}`).toBeLessThan(fars[tickOf(s.at)]!);
    const [first, second] = [stands[0]!, stands[1]!];
    expect(Math.max(...fars.slice(first.to, tickOf(second.at) + 1))).toBeGreaterThan(fars[first.to]! * 2);
    expect(fars[second.to]!).toBeLessThan(Math.max(...fars.slice(first.to, tickOf(second.at) + 1)) / 2);
    // With no words none is shown, and the bodies go the same way; the same ride twice is the same.
    const places = state.enemies.map((e) => ({ x: e.pos.x, y: e.pos.y }));
    const bare = layStatusChase(makeFixture({ start, modules: chaseModules() }), 'turn', false);
    const twin = layStatusChase(makeFixture({ start, modules: chaseModules() }), 'same');
    for (let tick = 1; tick <= STEPS; tick++) { bare.step(); twin.step(); }
    for (const e of bare.state.enemies) expect(e.shown ?? []).toEqual([]);
    expect(bare.state.enemies.map((e) => ({ x: e.pos.x, y: e.pos.y }))).toEqual(places);
    expect(twin.state.enemies.map((e) => ({ x: e.pos.x, y: e.pos.y }))).toEqual(places);
    expect(chaseRun()).toBe(twin);
  });

  it('the rows laid: as drawn now, one row a body that shows a word, where it stands alone; as one row, the rows of a huddle as the offer lays them, each body in one row', () => {
    const size = statusMarkSizeL({ pointL: 0 });
    const alone: HuddleRow[] = [
      { id: 1, shown: ['burn', 'shock'], x: 0, foot: 0 },
      { id: 2, shown: ['burn'], x: size / 2, foot: size / 4 },
      { id: 3, shown: [], x: size, foot: 0 },
      { id: 4, shown: ['shock'], x: size * 20, foot: 0 },
    ];
    const now = chaseRows(alone, size, false);
    expect(now.map((r) => r.ids)).toEqual([[1], [2], [4]]);
    now.forEach((r) => {
      const a = alone.find((k) => k.id === r.ids[0])!;
      expect(r).toEqual({ ids: [a.id], bearer: a.id, shown: statusRowOf(a.shown), x: a.x, foot: a.foot, size });
    });
    const joined = chaseRows(alone, size, true);
    const want = statusHuddles(alone, size);
    expect(joined.length).toBe(2);
    expect(joined).toEqual(want.map((h) => ({ ids: h.ids, bearer: h.bearer, shown: h.shown, x: h.x, foot: h.foot, size })));
    expect(joined[0]!.ids).toEqual([1, 2]);
    expect(joined[0]!.shown).toEqual(['burn', 'shock']);
    expect(joined.flatMap((r) => r.ids).sort()).toEqual([1, 2, 4]);
  });

  it('a mark\'s box: its room across in the row, a mark high up from the row\'s foot; the boxes of a row do not cross', () => {
    const r = row([7], 10, 5, ['burn', 'shock'], 2);
    const boxes = chaseMarkBoxes(r);
    expect(boxes.length).toBe(2);
    for (const b of boxes) {
      expect(b.y0).toBe(3);
      expect(b.y1).toBe(5);
      expect(b.x1 - b.x0).toBeGreaterThan(0);
      expect(b.x1 - b.x0).toBeLessThanOrEqual(2 + 1e-9);
    }
    expect(boxes[0]!.x1).toBeLessThanOrEqual(boxes[1]!.x0);
    // About the row's middle.
    expect((boxes[0]!.x0 + boxes[1]!.x1) / 2).toBeCloseTo(10, 9);
    expect(chaseMarkBoxes(row([7], 10, 5, [], 2))).toEqual([]);
  });

  it('joins and partings from one step to the next: a join for every row more than one that a row draws its bodies from, a parting for every row more than one a row\'s bodies go to; a body that bears no row in one of the two is not counted', () => {
    const apart = [row([1], 0, 0), row([2], 5, 0), row([3], 10, 0)];
    expect(chaseChanges(apart, apart)).toEqual({ joins: 0, partings: 0 });
    expect(chaseChanges(apart, [row([1, 2], 2, 0), row([3], 10, 0)])).toEqual({ joins: 1, partings: 0 });
    expect(chaseChanges(apart, [row([1, 2, 3], 5, 0)])).toEqual({ joins: 2, partings: 0 });
    expect(chaseChanges([row([1, 2, 3], 5, 0)], apart)).toEqual({ joins: 0, partings: 2 });
    // One leaves a row and joins another in the same step: a parting and a join.
    expect(chaseChanges([row([1, 2], 2, 0), row([3], 10, 0)], [row([1], 0, 0), row([2, 3], 7, 0)])).toEqual({ joins: 1, partings: 1 });
    // A word laid on a body that bore none, beside a row: no join, for it bore no row before; a word that ends: no parting.
    expect(chaseChanges([row([1], 0, 0)], [row([1, 2], 2, 0)])).toEqual({ joins: 0, partings: 0 });
    expect(chaseChanges([row([1, 2], 2, 0)], [row([1], 0, 0)])).toEqual({ joins: 0, partings: 0 });
  });

  it('a row\'s move in one step: of the row that holds a body\'s words before and after, body by body; the greatest, how many moved more than the length asked, and the same less the window\'s own move', () => {
    const before = [row([1], 0, 0), row([2], 5, 0), row([3], 10, 0)];
    const after = [row([1, 2], 3, 4), row([3], 10.5, 0)];
    // Body 1 from (0, 0) to (3, 4): 5; body 2 from (5, 0) to (3, 4): the root of 20; body 3: a half.
    const m = chaseMoves(before, after, 1);
    expect(m.most).toBeCloseTo(5, 9);
    expect(m.id).toBe(1);
    expect(m.hops).toBe(2);
    expect(m.rows).toBe(3);
    expect(chaseMoves(before, after, 0.25).hops).toBe(3);
    expect(chaseMoves(before, before, 0)).toEqual({ most: 0, id: -1, hops: 0, rows: 3 });
    // The window went (3, 4) too: body 1's row stands where it stood on the screen, and body 2's went 5 across it.
    const s = chaseMoves(before, after, 1, { x: 3, y: 4 });
    expect(s.id).toBe(2);
    expect(s.most).toBeCloseTo(5, 9);
    expect(s.hops).toBe(2);
    // A body that bore no row before is not counted.
    expect(chaseMoves([row([1], 0, 0)], [row([1], 0, 0), row([9], 50, 50)], 1)).toEqual({ most: 0, id: -1, hops: 0, rows: 1 });
  });

  it('a DRAWN row\'s move in one step: of each row, from where the row of its bearer stood the step before; and the rows LOST: a row whose bearer still shows a word and bears no row after (it is gone from over its body at once)', () => {
    const before = [row([1], 0, 0), row([2], 5, 0), row([3], 10, 0)];
    const after = [row([1, 2], 3, 4), row([3], 10.5, 0)];
    // The joined row is body 2's (the helper's bearer is the last): from (5, 0) to (3, 4), the root of 20. Body 1's row is lost.
    const m = chaseRowMoves(before, after, 1);
    expect(m.most).toBeCloseTo(Math.sqrt(20), 9);
    expect(m.id).toBe(2);
    expect(m.hops).toBe(1);
    expect(m.rows).toBe(2);
    expect(m.lost).toBe(1);
    // A parting: both rows come from where the joined row stood; none is lost.
    const parted = chaseRowMoves(after, before, 1);
    expect(parted.rows).toBe(3);
    expect(parted.lost).toBe(0);
    expect(parted.most).toBeCloseTo(5, 9);
    expect(parted.id).toBe(1);
    // The window went (-2, 4) as the joined row did: that row stands still on the screen, and body 3's goes (2.5, -4) across it.
    const onScreen = chaseRowMoves(before, after, 1, { x: -2, y: 4 });
    expect(onScreen.most).toBeCloseTo(Math.hypot(2.5, 4), 9);
    expect(onScreen.id).toBe(3);
    // A row whose bearer bore none before is not counted, nor is one lost whose body shows no word any more.
    expect(chaseRowMoves([row([1], 0, 0)], [row([9], 50, 50)], 1)).toEqual({ most: 0, id: -1, hops: 0, rows: 0, lost: 0 });
    // The least cure moves no drawn row farther than its length, where the body's words may go farther (chaseMoves).
    const eased = chaseEased(before, after, 1);
    expect(chaseRowMoves(before, eased, 0).most).toBeLessThanOrEqual(1 + 1e-9);
    expect(chaseMoves(before, eased, 0).most).toBeGreaterThan(1);
  });

  it('the least cure is no hop of its own: its length a step is not over the length counted as a hop', () => {
    expect(C.ease).toBeGreaterThan(0);
    expect(C.ease).toBeLessThanOrEqual(C.hop);
    expect(C.ease).toBe(C.hop);
    // A move of the length itself is no hop, to within the rounding of a sum (0.1 + 0.2 is a hair over 0.3).
    expect(0.1 + 0.2).toBeGreaterThan(0.3);
    expect(chaseRowMoves([row([1], 0, 0)], [row([1], 0.1 + 0.2, 0)], 0.3).hops).toBe(0);
    expect(chaseMoves([row([1], 0, 0)], [row([1], 0.1 + 0.2, 0)], 0.3).hops).toBe(0);
    expect(chaseRowMoves([row([1], 0, 0)], [row([1], 0.31, 0)], 0.3).hops).toBe(1);
    expect(chaseMoves([row([1], 0, 0)], [row([1], 0.31, 0)], 0.3).hops).toBe(1);
  });

  it('the least cure of a hop: a row goes from where its bearer\'s row stood the step before towards where it would stand, never farther than the length asked in one step; a row whose bearer bore none before stands where it would', () => {
    const before = [row([1], 0, 0), row([2], 5, 0)];
    const target = [row([1, 2], 3, 4), row([3], 10, 0)];
    const eased = chaseEased(before, target, 1);
    // The joined row's bearer is body 2, whose row stood at (5, 0): one length towards (3, 4).
    const far = Math.hypot(3 - 5, 4 - 0);
    expect(eased[0]!.x).toBeCloseTo(5 + (3 - 5) / far, 9);
    expect(eased[0]!.foot).toBeCloseTo(4 / far, 9);
    expect(eased[0]!.ids).toEqual([1, 2]);
    expect(eased[0]!.shown).toEqual(target[0]!.shown);
    expect(eased[1]).toEqual(target[1]);
    expect(chaseEased(before, target, 100)).toEqual(target);
    expect(chaseEased([], target, 1)).toEqual(target);
    // Step after step it arrives, and no step is longer than the length asked.
    let laid = before;
    for (let i = 0; i < 10; i++) {
      const next = chaseEased(laid, [row([1, 2], 3, 4)], 1);
      expect(chaseMoves(laid, next, 0).most).toBeLessThanOrEqual(Math.hypot(3, 4) + 1e-9);
      const mine = laid.find((r) => r.ids.includes(2))!;
      expect(Math.hypot(next[0]!.x - mine.x, next[0]!.foot - mine.foot)).toBeLessThanOrEqual(1 + 1e-9);
      laid = next;
    }
    expect(laid[0]!.x).toBeCloseTo(3, 9);
    expect(laid[0]!.foot).toBeCloseTo(4, 9);
  });

  it('the shares of a picture, by the boxes: how much of the marks lies under another row\'s mark, how much over a body\'s picture box, and how much of the bodies\' boxes a mark hides; in the scene\'s order, the highest body first and a row after its bearer', () => {
    const size = 10;
    const one = row([1], 0, 0, ['burn'], size);
    const box = chaseMarkBoxes(one)[0]!;
    const wide = box.x1 - box.x0;
    const cells = Math.round(wide) * size;
    const body = (id: number, y: number, b: { x0: number; y0: number; x1: number; y1: number } | null = null) => ({ id, x: 0, y, box: b });
    // One row alone, no picture box: nothing under, nothing over.
    expect(chaseShares([one], [body(1, 20)], 1)).toEqual({ marks: cells, under: 0, over: 0, pack: 0, hidden: 0 });
    // A second row half a mark lower and at the same place across, its bearer lower on the screen: the upper half of it lies on the lower half of the first.
    const two = row([2], 0, size / 2, ['burn'], size);
    const s = chaseShares([one, two], [body(1, 20), body(2, 25)], 1);
    expect(s.marks).toBe(cells * 2);
    expect(s.under).toBe(cells / 2);
    expect(s.under / s.marks).toBeCloseTo(0.25, 9);
    // The other order of the list, the same: the order is the bodies' height on the screen.
    expect(chaseShares([two, one], [body(2, 25), body(1, 20)], 1)).toEqual(s);
    // A body's picture box right under the first mark's lower half, the body higher on the screen than the bearer: the mark hides it.
    const hid = { x0: box.x0, y0: -size / 2, x1: box.x1, y1: size };
    const over = chaseShares([one], [body(1, 20), body(3, 10, hid)], 1);
    expect(over.over).toBe(cells / 2);
    expect(over.pack).toBe(Math.round(wide) * Math.round(size * 1.5));
    expect(over.hidden).toBe(cells / 2);
    // The same body lower on the screen than the bearer: it is drawn over the mark, and nothing of it is hidden.
    const under = chaseShares([one], [body(1, 20), body(3, 30, hid)], 1);
    expect(under.over).toBe(0);
    expect(under.hidden).toBe(0);
    expect(under.pack).toBe(over.pack);
    // Two marks of one row never count as under each other.
    const pair = chaseShares([row([1], 0, 0, ['burn', 'shock'], size)], [body(1, 20)], 1);
    expect(pair.under).toBe(0);
    expect(pair.marks).toBeGreaterThan(cells);
    expect(chaseShares([], [], 1)).toEqual({ marks: 0, under: 0, over: 0, pack: 0, hidden: 0 });
  });

  it('the measures of a film, from every step: joins and partings a second, the rows of a step, the greatest move of a row in one step over the ground and on the screen with the step it ends in and the steps over the length asked, a body\'s own greatest move, and the shares least, most and mean', () => {
    const size = 10;
    const body = (id: number, x: number, y: number) => ({ id, x, y, box: null });
    const film: ChaseStep[] = [
      { rows: [row([1], 0, 0, ['burn'], size), row([2], 40, 0, ['burn'], size)], bodies: [body(1, 0, 20), body(2, 40, 20)], view: { x: 0, y: 0 } },
      { rows: [row([1], 1, 0, ['burn'], size), row([2], 39, 0, ['burn'], size)], bodies: [body(1, 1, 20), body(2, 39, 20)], view: { x: 1, y: 0 } },
      { rows: [row([1, 2], 20, 0, ['burn'], size)], bodies: [body(1, 2, 20), body(2, 38, 20)], view: { x: 2, y: 0 } },
      { rows: [row([1], 3, 0, ['burn'], size), row([2], 37, 0, ['burn'], size)], bodies: [body(1, 3, 20), body(2, 37, 20)], view: { x: 2, y: 0 } },
      { rows: [row([1], 3, 0, ['burn'], size), row([2], 37, 0, ['burn'], size)], bodies: [body(1, 3, 20), body(2, 37, 20)], view: { x: 2, y: 0 } },
    ];
    const m = chaseMeasure(film, 2, size / 4, 1);
    expect(m.steps).toBe(5);
    expect(m.seconds).toBe(2);
    expect(m.joins).toBe(1);
    expect(m.partings).toBe(1);
    expect(m.joinsASecond).toBe(0.5);
    expect(m.partingsASecond).toBe(0.5);
    expect(m.rows).toEqual({ least: 1, most: 2, mean: 9 / 5 });
    // Body 1's row from 1 to 20 across in the third step, body 2's from 39 to 20: 19 over the ground; on the screen
    // (the window went 1 to the right) body 1's 18 and body 2's 20.
    expect(m.ground.most).toBe(19);
    expect(m.ground.step).toBe(2);
    expect(m.ground.steps).toBe(2);
    expect(m.ground.rows).toBe(4);
    expect(m.screen.most).toBe(20);
    expect(m.screen.step).toBe(2);
    expect(m.screen.steps).toBe(2);
    // A body's own greatest move: 1 over the ground; on the screen body 2 goes 2 against the window in a step.
    expect(m.body.ground).toBe(1);
    expect(m.body.screen).toBe(2);
    // The drawn rows (by their bearers; the helper's bearer is the last id): at the join body 2's row from 39 to 20
    // and body 1's is lost; at the parting body 1's from 20 to 3 and body 2's from 20 to 37.
    expect(m.drawn).toEqual({ most: 19, step: 2, steps: 2, rows: 3, lost: 1 });
    expect(m.under).toEqual({ least: 0, most: 0, mean: 0 });
    expect(m.over).toEqual({ least: 0, most: 0, mean: 0 });
    expect(m.hidden).toEqual({ least: 0, most: 0, mean: 0 });
    expect(chaseMeasure([], 2, 1, 1).steps).toBe(0);
    expect(chaseMeasure([], 2, 1, 1).joinsASecond).toBe(0);
  });

  it('the page\'s chase (pack-state.ts): asked with `chase` the state is the chase\'s own at its first tick, its places the window\'s, the knight\'s and every hound\'s; asked without marks no hound shows a word; on another land or level it stops', () => {
    const ask = { land: 'LA1', level: 1, lay: 'status', pack: 'free', marks: 'live', still: true, view: 'widest', chase: 'differ' } as const;
    const laid = packState(ask, UPRIGHT);
    expect(laid.state).toBe(chaseRun()!.state);
    expect(chaseRun()!.cast).toBe('differ');
    expect(laid.tick).toBe(0);
    expect(laid.state.enemies.length).toBe(C.hounds);
    expect(laid.at.length).toBe(2 + C.hounds);
    expect(laid.at[1]).toEqual({ x: laid.state.rider.pos.x, y: laid.state.rider.pos.y });
    expect(laid.state.enemies.filter((e) => (e.shown ?? []).length > 0).length).toBe((C.hounds / 3) * 2);
    const bare = packState({ ...ask, marks: 'none' }, UPRIGHT);
    expect(bare.state.enemies.every((e) => (e.shown ?? []).length === 0)).toBe(true);
    expect(() => packState({ ...ask, land: 'LA2' }, UPRIGHT)).toThrow(/fixture's own floor/);
    expect(() => packState({ ...ask, level: 2 }, UPRIGHT)).toThrow(/fixture's own floor/);
  });

  it('WHAT THE FILM SAYS, on the upright phone, cast by cast, from every step: as drawn now no row joins or parts and none moves farther in a step than a hound does; as one row the rows join and part more often than there are hounds, a row moves more than a whole mark in one step and more than ten times a hound\'s own move, and a row hops in more than a tenth of the steps; with the least cure no drawn row moves more than a quarter of a mark, as many rows are lost from over their bodies, and a body\'s words still go more than a mark in one step', { timeout: RIDE_MS }, () => {
    const W = 1179;
    const H = 2556;
    // The hound's picture is not loaded in a test: its painter here is the test's own, which draws nothing. Every
    // row's foot then stands the same length from its body, so which rows lie on each other is as on the page.
    const look = bodyLook(C.body).id;
    register('enemy', look, ANY, () => {});
    try {
    for (const cast of CHASE_CASTS) {
      const { state } = packState({ land: 'LA1', level: 1, lay: 'status', pack: 'free', marks: 'live', still: true, view: 'widest', statusWay: 'picture', pips: 'corner', pipLook: 'blue', chase: cast }, W / H);
      const run = chaseRun()!;
      statusOver(state, 'picture', 'corner', 'blue');
      const film: Record<'now' | 'joined' | 'eased', ChaseStep[]> = { now: [], joined: [], eased: [] };
      let eased: ChaseRow[] = [];
      let mark = 0;
      for (let i = 0; i < STEPS; i++) {
        if (i > 0) run.step();
        const k = Math.max(W / state.view.w, H / state.view.h);
        const sink = { pointL: pointOfWindow(W, H) / k };
        const a = shareOf(state, 0.5);
        statusDrawnAt(a);
        const now = statusRowsLaid(state, sink, false);
        const joined = statusRowsLaid(state, sink, true);
        const size = joined[0]?.size ?? now[0]?.size ?? 0;
        eased = i === 0 ? joined : chaseEased(eased, joined, size * C.ease);
        mark = Math.max(mark, size * k);
        const bodies = state.enemies.map((e) => ({ id: e.id, x: (e.prev.x + (e.pos.x - e.prev.x) * a) * k, y: (e.prev.y + (e.pos.y - e.prev.y) * a) * k, box: null }));
        const px = (rows: ChaseRow[]) => rows.map((r) => ({ ...r, x: r.x * k, foot: r.foot * k, size: r.size * k }));
        film.now.push({ rows: px(now), bodies, view: { x: 0, y: 0 } });
        film.joined.push({ rows: px(joined), bodies, view: { x: 0, y: 0 } });
        film.eased.push({ rows: px(eased), bodies, view: { x: 0, y: 0 } });
      }
      statusOver(null);
      expect(mark, cast).toBeGreaterThan(0);
      const hop = mark * C.hop;
      const now = chaseMeasure(film.now, HZ, hop, mark, true, 'blue');
      const joined = chaseMeasure(film.joined, HZ, hop, mark, true, 'blue');
      const cured = chaseMeasure(film.eased, HZ, hop, mark, true, 'blue');
      expect(now.steps, cast).toBe(STEPS);
      // As drawn now.
      expect(now.joins + now.partings, cast).toBe(0);
      expect(now.ground.most, cast).toBeCloseTo(now.body.ground, 6);
      expect(now.ground.most, cast).toBeLessThan(hop);
      expect(now.ground.steps, cast).toBe(0);
      expect(now.drawn.lost, cast).toBe(0);
      // As one row.
      expect(joined.joins, cast).toBeGreaterThan(C.hounds);
      expect(joined.partings, cast).toBeGreaterThan(C.hounds);
      expect(joined.ground.most, cast).toBeGreaterThan(mark);
      expect(joined.ground.most, cast).toBeGreaterThan(10 * joined.body.ground);
      expect(joined.ground.steps, cast).toBeGreaterThan(STEPS / 10);
      expect(joined.drawn.lost, cast).toBeGreaterThan(0);
      // With the least cure.
      expect(cured.drawn.most, cast).toBeLessThanOrEqual(hop * (1 + 1e-9));
      expect(cured.drawn.steps, cast).toBe(0);
      expect(cured.drawn.lost, cast).toBe(joined.drawn.lost);
      expect(cured.joins, cast).toBe(joined.joins);
      expect(cured.ground.most, cast).toBeGreaterThan(mark);
    }
    } finally {
      unregister('enemy', look, ANY);
    }
  });
});
