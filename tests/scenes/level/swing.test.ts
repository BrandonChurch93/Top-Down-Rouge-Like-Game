// The swing of a regular's close strike, an item of its own (kit/REQUESTS.md R72; game-plan/
// ENEMIES-behaviours.md l.84, "One thin crescent at the edge follows the swing"; the seam agreed with the
// effects' painter on Dec 3, 2026, 12:22 PM MT; the line of WorldKind lent by the lead, 1:52 PM MT): kind
// `swing`, one item for each living body of form regular whose own act is in `strike`, listed right after
// its body and its status marks, with the body's id, form, drawn place, radius, facing and flags, the locked
// aim of the act, the act's state, ticks and card, and the share of the strike that is spent. No stand-in.
// Every expected value is read from the state and the data; the shares between two ticks are the test's own.
import { afterEach, describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { enemyAttackNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, EnemyAct, EnemyForm, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SWING_FORMS, SWING_STATE, bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { DRAW_TABLE, casesOf, layItem, standInCases } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.25, 0.5, 1] as const;
/** The Boar Raider's Hook (src/data/enemy-cards.json: the close strike of a regular). */
const HOOK = 'Hook, Swarmer';
const STRIKE = ticksOf(enemyAttackNumber(HOOK, 'strike_s'));
const STATES: readonly EnemyAct['state'][] = ['move', 'tell', 'strike', 'recover'];

afterEach(() => unregister('swing', ANY, ANY));

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const swingsOf = (list: DrawItem[], id?: number): DrawItem[] => list.filter((it) => it.kind === 'swing' && (id === undefined || it.id === id));

/** The demo state with no body in any act, a model ticked with it, and one body of each form it holds. */
function bed(): { state: State; model: SceneModel; of: Map<EnemyForm, Enemy> } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const model = new SceneModel();
  model.tick(dev.state, dev.events);
  const of = new Map<EnemyForm, Enemy>();
  for (const e of dev.state.enemies) {
    delete e.act;
    if (!e.gone && e.hp > 0 && !of.has(e.form)) of.set(e.form, e);
  }
  return { state: dev.state, model, of };
}

describe('the swing of a regular\'s close strike, an item of its own (R72)', () => {
  it('lists one for each living regular in its strike, right after its body and its status marks, with the body\'s and the act\'s facts, in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const model = new SceneModel();
      model.tick(dev.state, dev.events);
      const now = dev.state.clock.tick;
      const strikers = dev.state.enemies.filter((e) => !e.gone && e.act !== undefined && e.act.state === SWING_STATE && SWING_FORMS.includes(e.form));
      // The demo state holds a regular in its strike: the stills and this test show the kind.
      expect(strikers.length, name).toBeGreaterThan(0);
      for (const alpha of ALPHAS) {
        const list = copy(model.list(dev.state, alpha));
        const swings = swingsOf(list);
        expect(swings.map((it) => it.id).sort()).toEqual(strikers.map((e) => e.id).sort());
        for (const sw of swings) {
          const e = strikers.find((b) => b.id === sw.id)!;
          const act = e.act!;
          // Right after its body and its status marks: back over the marks of the same body to the body's own item.
          let i = list.indexOf(sw) - 1;
          while (list[i]!.kind === 'status' && list[i]!.id === e.id) i--;
          const body = list[i]!;
          expect([body.kind, body.id, body.windPart === true]).toEqual(['enemy', e.id, false]);
          expect(sw.look).toBe(bodyLook(e.body).id);
          expect(sw.look).toBe(body.look);
          expect(sw.form).toBe(e.form);
          expect([sw.x, sw.y, sw.size]).toEqual([body.x, body.y, e.radius]);
          expect(sw.facing).toBe(body.facing);
          expect(sw.flags).toBe(body.flags);
          expect(sw.angle).toBe(Math.atan2(act.dir.y, act.dir.x));
          expect([sw.state, sw.stateSince, sw.until, sw.card]).toEqual([act.state, act.since, act.until, act.card]);
          expect(sw.t).toBe(clamp01((now + alpha - act.since) / (act.until - act.since)));
        }
      }
    }
  });

  it('lists it for no other form and in no other state of the act (RED CONTROL: the regular in its strike has one), and for no body that is gone', () => {
    const b = bed();
    const now = b.state.clock.tick;
    const dir = { x: 0, y: 1 };
    expect(swingsOf(copy(b.model.list(b.state, 0)))).toEqual([]);
    // The demo state holds more forms than the swing's: the test is not passed by a state of regulars alone.
    expect([...b.of.keys()].some((form) => !SWING_FORMS.includes(form))).toBe(true);
    let listed = 0;
    for (const [form, e] of b.of) {
      for (const state of STATES) {
        e.act = { state, since: now, until: now + STRIKE, card: HOOK, dir };
        const got = swingsOf(copy(b.model.list(b.state, 0)), e.id).length;
        expect(got, `${form} in ${state}`).toBe(SWING_FORMS.includes(form) && state === SWING_STATE ? 1 : 0);
        listed += got;
        delete e.act;
      }
    }
    expect(listed).toBe(SWING_FORMS.filter((form) => b.of.has(form)).length);
    expect(listed).toBeGreaterThan(0);
    const e = b.of.get(SWING_FORMS[0]!)!;
    e.act = { state: SWING_STATE, since: now, until: now + STRIKE, card: HOOK, dir };
    expect(swingsOf(copy(b.model.list(b.state, 0)), e.id).length).toBe(1);
    e.gone = true;
    expect(swingsOf(copy(b.model.list(b.state, 0)), e.id).length).toBe(0);
  });

  it('says the share of the strike that is spent: from its first tick to its last between two ticks, whole from its end, and none of a strike with no length', () => {
    const b = bed();
    const now = b.state.clock.tick;
    const e = b.of.get(SWING_FORMS[0]!)!;
    const dir = { x: -1, y: 0 };
    const share = (since: number, until: number, alpha: number): number => {
      e.act = { state: SWING_STATE, since, until, card: HOOK, dir };
      return swingsOf(copy(b.model.list(b.state, alpha)), e.id)[0]!.t;
    };
    for (const alpha of ALPHAS) {
      for (let spent = 0; spent <= STRIKE; spent++) expect(share(now - spent, now - spent + STRIKE, alpha)).toBe(clamp01((spent + alpha) / STRIKE));
      expect(share(now - STRIKE * 2, now - STRIKE, alpha)).toBe(1);
      expect(share(now, now, alpha)).toBe(0);
    }
    expect(share(now, now + STRIKE, 0)).toBe(0);
    expect(share(now - STRIKE, now, 0)).toBe(1);
  });

  it('has no stand-in: with no painter nothing is laid; the painter named for it is handed the item; the table asks for the bodies in the swing\'s forms', () => {
    expect(DRAW_TABLE.swing.standIns).toEqual([]);
    for (const [id, cases] of standInCases()) expect(cases.some(([kind]) => kind === 'swing'), id).toBe(false);
    expect(casesOf('swing')).toEqual(casesOf('enemy').filter(([, form]) => SWING_FORMS.includes(form as EnemyForm)));
    expect(casesOf('swing').length).toBeGreaterThan(0);
    const b = bed();
    const now = b.state.clock.tick;
    const e = b.of.get(SWING_FORMS[0]!)!;
    e.act = { state: SWING_STATE, since: now, until: now + STRIKE, card: HOOK, dir: { x: 1, y: 0 } };
    const sw = swingsOf(copy(b.model.list(b.state, 0.5)), e.id)[0]!;
    const bare = recorder();
    expect(layItem(sw, bare.sink)).toBe(false);
    expect([bare.parts, bare.pictures]).toEqual([[], []]);
    const got: WorldItem[] = [];
    register('swing', ANY, ANY, (it) => { got.push({ ...it }); });
    const rec = recorder();
    expect(layItem(sw, rec.sink)).toBe(true);
    expect(got.length).toBe(1);
    expect(got[0]).toMatchObject({ kind: 'swing', id: e.id, look: bodyLook(e.body).id, form: e.form, size: e.radius, angle: 0, state: SWING_STATE, stateSince: now, until: now + STRIKE, card: HOOK, t: sw.t });
  });
});
