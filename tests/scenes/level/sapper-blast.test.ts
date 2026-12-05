// A BODY THAT PERISHED AT ITS OWN LIVE BLAST (the Siege Sapper's Lit Fuse; the mapper's row O1608; the
// lead's ruling of Dec 5, 2026, 8:29 AM MT; src/sim/contract/types.ts, Departure.blast, T48): "the scene
// keeps an item at `pos` for the strike and the recovery of a body that is no longer in the list ... the
// card's strike is shown on every tick BEFORE `strikeUntil` ..., its recovery on every tick from
// `strikeUntil` and before `recoverUntil`". The item is the body's own (kind enemy, its look, its form, the
// side it faced, the card it wound up), with the act's words `strike` and `recover` as a living body says
// them, and it is no dead body: no `deadAt`.
// No number of the game is typed: the two lengths are the scene's own named length of a dead body's show.
import { afterEach, describe, expect, it } from 'vitest';
import type { Departure, Enemy, State } from '../../../src/sim/contract/index';
import { deadBodyListedTicks } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { blankItem, bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: a demo state and a list, nothing rides the loop. */
const TEST_MS = 60_000;
/** The card the body wound up, a word of the test's own. */
const CARD = 'a fuse of the test';

interface Bed { state: State; model: SceneModel; body: Enemy; strike: number; recover: number }

/** A demo state with one body of it in its wind-up, looked at once by the model. */
function bed(): Bed {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  const model = new SceneModel();
  const body = state.enemies.find((e) => !e.gone && e.form === 'regular')!;
  const strike = deadBodyListedTicks(body.form);
  body.act = { state: 'tell', since: state.clock.tick, until: state.clock.tick + 1, card: CARD, dir: { x: 0, y: 1 } };
  model.tick(state, dev.events);
  return { state, model, body, strike, recover: strike + strike };
}

/** The body leaves the list at the next tick; its record says the ticks of its blast where `blast` is true. */
function perish(b: Bed, blast: boolean): Departure {
  const { state, model, body } = b;
  state.clock.tick += 1;
  const tick = state.clock.tick;
  state.enemies = state.enemies.filter((e) => e !== body);
  const d: Departure = { enemyId: body.id, body: body.body, form: body.form, owner: body.owner, tick, credit: false, helper: false, weapon: null, pos: { x: body.pos.x, y: body.pos.y } };
  if (blast) (d as Departure & { blast?: { strikeUntil: number; recoverUntil: number } }).blast = { strikeUntil: tick + b.strike, recoverUntil: tick + b.recover };
  state.departed = [d];
  model.tick(state, []);
  return d;
}

function step(b: Bed, ticks: number): void {
  for (let k = 0; k < ticks; k++) {
    b.state.clock.tick += 1;
    // The record leaves after its two ticks (Departure: "kept for one tick after it left").
    if (b.state.departed.length > 0 && b.state.clock.tick > b.state.departed[0]!.tick + 1) b.state.departed = [];
    b.model.tick(b.state, []);
  }
}

const itemsOf = (b: Bed, alpha = 0): DrawItem[] => copy(b.model.list(b.state, alpha)).filter((it) => it.kind === 'enemy' && it.id === b.body.id && it.windPart !== true);

let painted: { look: string; form: string }[] = [];
function paint(e: Enemy): void {
  const look = bodyLook(e.body).id;
  register('enemy', look, e.form, () => {});
  painted.push({ look, form: e.form });
}
afterEach(() => {
  for (const p of painted) unregister('enemy', p.look, p.form);
  painted = [];
});

describe('a body that perished at its own live blast is kept for its card (O1608; Departure.blast)', () => {
  it('KEPT: listed at the place it left, as itself, in its strike before strikeUntil and in its recovery before recoverUntil, then no more; the record may leave the state meanwhile', () => {
    const b = bed();
    paint(b.body);
    const alive = itemsOf(b)[0]!;
    const d = perish(b, true);
    let items = itemsOf(b);
    expect(items.length).toBe(1);
    let it = items[0]!;
    expect([it.x, it.y]).toEqual([d.pos.x, d.pos.y]);
    expect([it.look, it.form, it.facing, it.size]).toEqual([alive.look, alive.form, alive.facing, alive.size]);
    expect([it.state, it.stateSince, it.until, it.card]).toEqual(['strike', d.tick, d.tick + b.strike, CARD]);
    expect(it.angle).toBe(alive.angle);
    expect(it.deadAt).toBeUndefined();
    expect(it.value).toBe(blankItem().value);
    // The last tick of the strike, the record long gone from the state.
    step(b, b.strike - 1);
    expect(b.state.departed.length).toBe(0);
    it = itemsOf(b)[0]!;
    expect([it.state, it.stateSince, it.until]).toEqual(['strike', d.tick, d.tick + b.strike]);
    // From strikeUntil: the recovery.
    step(b, 1);
    it = itemsOf(b)[0]!;
    expect([it.state, it.stateSince, it.until, it.card]).toEqual(['recover', d.tick + b.strike, d.tick + b.recover, CARD]);
    expect([it.x, it.y]).toEqual([d.pos.x, d.pos.y]);
    step(b, b.recover - b.strike - 1);
    items = itemsOf(b);
    expect(items.length).toBe(1);
    // Between its last tick and recoverUntil it is still drawn; at recoverUntil no more.
    expect(itemsOf(b, 0.5).length).toBe(1);
    step(b, 1);
    expect(itemsOf(b).length).toBe(0);
  }, TEST_MS);

  it('a body that left with no blast in its record leaves no such item (RED CONTROL: the same bed, the same leaving)', () => {
    const b = bed();
    paint(b.body);
    perish(b, false);
    expect(itemsOf(b).length).toBe(0);
  }, TEST_MS);

  it('with no painter of the body nothing is kept in the list, as for the dead; and nothing after reset()', () => {
    const b = bed();
    perish(b, true);
    expect(itemsOf(b).length).toBe(0);
    paint(b.body);
    expect(itemsOf(b).length).toBe(1);
    b.model.reset();
    b.state.departed = [];
    b.model.tick(b.state, []);
    expect(itemsOf(b).length).toBe(0);
  }, TEST_MS);
});
