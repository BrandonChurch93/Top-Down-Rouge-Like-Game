// THE SPARK AND THE DEATH BURST OF A FOE LIE WHERE THEIR BODY LIES (the lead's fx57, row (b), of Dec 10, 2026,
// 7:06 AM MT, as the effects' painter gives it at 7:07 AM: "the spark and the death burst of a foe take the place
// in the order of the body they are of, by its place on the ground"). MEASURED by the effects' painter on the
// Thunder Bell's ride (assets-src/fx-curse/over_him.mjs at cf3bde65, steps 684, 768 and 2,068): a struck foe
// stood up the screen from the knight, its body listed under him, and the spark and the burst of its death were
// listed over him at that place.
// The plan and the kit were read for a line on the order of a spark or a burst; none speaks against it, and
// kit/REQUESTS.md R90 says "the burst at a death is the dying body's own look, drawn with the body".
// What the list says, read here on the demo scene:
//  - a spark is listed right over the body it struck and under every body that stands lower on the screen;
//  - it stays over its own body when the body walks on, down the screen too;
//  - a burst, whose body is gone, is listed by the place of the death;
//  - a spark on a body that is aloft stays over that body, which lies over every body on the ground;
//  - a hit on a body the state does not hold: by the place of the hit;
//  - all of them under the knight, as every body is; the number of a hit stays on top.
// The two other words of the switch (kinds.ts, SPARKS_LIE): the fallback of the row (under the knight, over every
// enemy) and the list as it was (over the knight).
// Nothing here is a number of the game: the bodies are set apart by their own radius.
import { describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { POSE_ALOFT } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SPARKS_LIE } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
type Hit = Extract<SimEvent, { type: 'enemyHit' }>;
/** How far apart the three bodies stand, in radii of a body: far enough that none touches another. */
const APART = 3;

interface Bed { state: State; model: SceneModel; high: Enemy; mid: Enemy; low: Enemy }

/** Sets a body at a place, standing: no walk behind it, no wind-up, on the ground. */
function stand(e: Enemy, x: number, y: number): void {
  e.pos = { x, y };
  e.prev = { x, y };
  delete e.act;
  delete e.pose;
}

/**
 * The demo scene with three regulars in a column through the knight: `high` and `mid` up the screen from him,
 * `high` the higher, and `low` down the screen from him.
 */
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const model = new SceneModel();
  const [high, mid, low] = state.enemies.filter((e) => !e.gone && e.hp > 0 && e.form === 'regular');
  const r = state.rider.pos;
  const d = APART * high!.radius;
  stand(high!, r.x, r.y - 2 * d);
  stand(mid!, r.x, r.y - d);
  stand(low!, r.x, r.y + d);
  model.tick(state, []);
  return { state, model, high: high!, mid: mid!, low: low! };
}

function hitOn(state: State, id: number, at: { x: number; y: number }, crit = false): Hit {
  return { type: 'enemyHit', tick: state.clock.tick, id, weapon: state.meta.start.loadout.starter, amount: 1, crit, pos: { ...at } };
}
function killOf(state: State, e: Enemy): SimEvent {
  return { type: 'enemyKilled', tick: state.clock.tick, id: e.id, body: e.body, form: e.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...e.pos } };
}
/** One step of the rules with its events, and the picture of it. */
function step(b: Bed, events: SimEvent[]): DrawItem[] {
  b.state.clock.tick++;
  b.model.tick(b.state, events);
  return copy(b.model.list(b.state, 0));
}
const bodyAt = (list: readonly DrawItem[], e: Enemy): number => list.findIndex((it) => it.kind === 'enemy' && it.id === e.id && it.deadAt === undefined);
const riderAt = (list: readonly DrawItem[]): number => list.findIndex((it) => it.kind === 'rider');
const markAt = (list: readonly DrawItem[], kind: DrawItem['kind'], at: { x: number; y: number }): number => list.findIndex((it) => it.kind === kind && it.x === at.x && it.y === at.y);
/** An id no body of the state bears. */
const nobody = (state: State): number => Math.max(...state.enemies.map((e) => e.id)) + 1;

describe('the spark and the death burst of a foe take their body\'s place in the order, by its place on the ground', () => {
  it('the bed: three bodies listed by their feet, the higher first, and every one of them under the knight', () => {
    const b = bed();
    const list = step(b, []);
    const [h, m, l, k] = [bodyAt(list, b.high), bodyAt(list, b.mid), bodyAt(list, b.low), riderAt(list)];
    expect(h).toBeGreaterThanOrEqual(0);
    expect(m).toBeGreaterThan(h);
    expect(l).toBeGreaterThan(m);
    expect(k).toBeGreaterThan(l);
    expect(b.mid.pos.y).toBeLessThan(b.state.rider.pos.y);
    expect(b.low.pos.y).toBeGreaterThan(b.state.rider.pos.y);
  }, TEST_MS);

  it('a spark on a foe up the screen from the knight: over its own body, under the knight', () => {
    const b = bed();
    const list = step(b, [hitOn(b.state, b.mid.id, b.mid.pos)]);
    const s = markAt(list, 'spark', b.mid.pos);
    expect(s).toBeGreaterThan(bodyAt(list, b.mid));
    expect(s).toBeLessThan(riderAt(list));
  }, TEST_MS);

  it('a body that stands lower on the screen lies over the spark of a body higher up, as it lies over that body', () => {
    const b = bed();
    const list = step(b, [hitOn(b.state, b.high.id, b.high.pos), hitOn(b.state, b.mid.id, b.mid.pos)]);
    const [sh, sm] = [markAt(list, 'spark', b.high.pos), markAt(list, 'spark', b.mid.pos)];
    expect(sh).toBeGreaterThan(bodyAt(list, b.high));
    expect(sh).toBeLessThan(bodyAt(list, b.mid));
    expect(sm).toBeGreaterThan(bodyAt(list, b.mid));
    expect(sm).toBeLessThan(bodyAt(list, b.low));
  }, TEST_MS);

  it('a spark on a foe down the screen from the knight: over its own body and under the knight, as its body is', () => {
    const b = bed();
    const list = step(b, [hitOn(b.state, b.low.id, b.low.pos)]);
    const s = markAt(list, 'spark', b.low.pos);
    expect(s).toBeGreaterThan(bodyAt(list, b.low));
    expect(s).toBeLessThan(riderAt(list));
  }, TEST_MS);

  it('the spark stays over its own body when the body walks on down the screen, past a body that stood lower', () => {
    const b = bed();
    const struck = { ...b.high.pos };
    step(b, [hitOn(b.state, b.high.id, struck)]);
    // The struck body is now the lowest of the two up the screen: half way between `mid` and the knight.
    stand(b.high, b.mid.pos.x, (b.mid.pos.y + b.state.rider.pos.y) / 2);
    const list = step(b, []);
    const s = markAt(list, 'spark', struck);
    expect(s, 'the spark still lives a step later').toBeGreaterThanOrEqual(0);
    expect(bodyAt(list, b.high)).toBeGreaterThan(bodyAt(list, b.mid));
    expect(s).toBeGreaterThan(bodyAt(list, b.high));
    expect(s).toBeLessThan(bodyAt(list, b.low));
    expect(s).toBeLessThan(riderAt(list));
  }, TEST_MS);

  it('the burst of a death up the screen from the knight: by the place of the death, over the bodies higher up, under those lower down and under the knight', () => {
    const b = bed();
    const died = { ...b.mid.pos };
    b.state.clock.tick++;
    const killed = killOf(b.state, b.mid);
    b.state.enemies = b.state.enemies.filter((e) => e.id !== b.mid.id);
    b.model.tick(b.state, [killed]);
    const list = copy(b.model.list(b.state, 0));
    const burst = markAt(list, 'burst', died);
    expect(burst).toBeGreaterThan(bodyAt(list, b.high));
    expect(burst).toBeLessThan(bodyAt(list, b.low));
    expect(burst).toBeLessThan(riderAt(list));
    // Over its own dead body where that is listed.
    const dead = list.findIndex((it) => it.kind === 'enemy' && it.id === b.mid.id && it.deadAt !== undefined);
    if (dead >= 0) expect(burst).toBeGreaterThan(dead);
  }, TEST_MS);

  it('the spark and the burst of one killing blow: both at the body\'s place in the order, the burst over the spark as it began after it', () => {
    const b = bed();
    const died = { ...b.mid.pos };
    b.state.clock.tick++;
    const events = [hitOn(b.state, b.mid.id, died), killOf(b.state, b.mid)];
    b.state.enemies = b.state.enemies.filter((e) => e.id !== b.mid.id);
    b.model.tick(b.state, events);
    const list = copy(b.model.list(b.state, 0));
    const [s, burst] = [markAt(list, 'spark', died), markAt(list, 'burst', died)];
    expect(s).toBeGreaterThan(bodyAt(list, b.high));
    expect(burst).toBeGreaterThan(s);
    expect(burst).toBeLessThan(bodyAt(list, b.low));
  }, TEST_MS);

  it('a spark on a body aloft stays over that body, which lies over every body on the ground, and under the knight', () => {
    const b = bed();
    b.high.pose = POSE_ALOFT;
    const list = step(b, [hitOn(b.state, b.high.id, b.high.pos)]);
    const s = markAt(list, 'spark', b.high.pos);
    expect(bodyAt(list, b.high)).toBeGreaterThan(bodyAt(list, b.low));
    expect(s).toBeGreaterThan(bodyAt(list, b.high));
    expect(s).toBeLessThan(riderAt(list));
  }, TEST_MS);

  it('a hit on a body the state does not hold: its spark by the place of the hit, between the bodies above and below it', () => {
    const b = bed();
    const at = { x: b.mid.pos.x, y: (b.high.pos.y + b.mid.pos.y) / 2 };
    const list = step(b, [hitOn(b.state, nobody(b.state), at)]);
    const s = markAt(list, 'spark', at);
    expect(s).toBeGreaterThan(bodyAt(list, b.high));
    expect(s).toBeLessThan(bodyAt(list, b.mid));
  }, TEST_MS);

  it('the number of a critical hit stays on top, over the knight, while its spark lies with the body', () => {
    const b = bed();
    const list = step(b, [hitOn(b.state, b.mid.id, b.mid.pos, true)]);
    const n = list.findIndex((it) => it.kind === 'number');
    expect(n).toBeGreaterThan(riderAt(list));
    expect(markAt(list, 'spark', b.mid.pos)).toBeLessThan(riderAt(list));
  }, TEST_MS);
});

describe('the two other words of the switch', () => {
  /** A hit on the highest body and the death of the middle one, in one step, under a word: the list. */
  function under(word: (typeof SPARKS_LIE)[keyof typeof SPARKS_LIE]): { b: Bed; list: DrawItem[]; s: number; burst: number } {
    const b = bed();
    b.model.sparksLie = word;
    const died = { ...b.mid.pos };
    b.state.clock.tick++;
    const events = [hitOn(b.state, b.high.id, b.high.pos), killOf(b.state, b.mid)];
    b.state.enemies = b.state.enemies.filter((e) => e.id !== b.mid.id);
    b.model.tick(b.state, events);
    const list = copy(b.model.list(b.state, 0));
    return { b, list, s: markAt(list, 'spark', b.high.pos), burst: markAt(list, 'burst', died) };
  }
  const lastBody = (list: readonly DrawItem[]): number => list.reduce((at, it, i) => (it.kind === 'enemy' && i < riderAt(list) ? i : at), -1);

  it('the word is `withBody` unless told', () => {
    expect(new SceneModel().sparksLie).toBe(SPARKS_LIE.withBody);
  }, TEST_MS);

  it('`underKnight`, the fallback: both after every body that lies under the knight, and under him', () => {
    const { list, s, burst } = under(SPARKS_LIE.underKnight);
    for (const at of [s, burst]) {
      expect(at).toBeGreaterThan(lastBody(list));
      expect(at).toBeLessThan(riderAt(list));
    }
  }, TEST_MS);

  it('`onTop`, the undo: both over the knight, as before the order', () => {
    const { list, s, burst } = under(SPARKS_LIE.onTop);
    expect(s).toBeGreaterThan(riderAt(list));
    expect(burst).toBeGreaterThan(riderAt(list));
  }, TEST_MS);

  it('the three words list the same items, each once: only the order differs', () => {
    const key = (it: DrawItem): string => JSON.stringify(it);
    const lists = [SPARKS_LIE.withBody, SPARKS_LIE.underKnight, SPARKS_LIE.onTop].map((w) => under(w).list.map(key).sort());
    expect(lists[1]).toEqual(lists[0]);
    expect(lists[2]).toEqual(lists[0]);
  }, TEST_MS);
});
