// kit/REQUESTS.md R160: "The hit's item says the struck body's height over the ground in L", for "a spark
// laid at the height of a body in the air". The contract's word (src/contracts/world.ts, WorldItem.aloft):
// "true on the spark of a hit whose struck body was in the air on the hit's tick", "The same word on every
// tick the spark is listed, whatever the body does after the hit", "there is no false", no number.
import { describe, expect, it } from 'vitest';
import type { Enemy, EnemyPose, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SPARK_GUARD, SPARK_SMITE } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

const TEST_MS = 60_000;
type Hit = Extract<SimEvent, { type: 'enemyHit' }>;
const AIR: EnemyPose = 'air';
const NOT_AIR: readonly EnemyPose[] = ['ground', 'under', 'out'];
const HITS: readonly { look: string; with: Partial<Hit> }[] = [
  { look: '', with: {} },
  { look: SPARK_GUARD, with: { guarded: true } },
  { look: SPARK_SMITE, with: { smite: true } },
];
const FORMS = ['regular', 'giant', 'boss'] as const;

function hitOn(state: State, id: number, at: { x: number; y: number }, more: Partial<Hit>): Hit {
  return { type: 'enemyHit', tick: state.clock.tick, id, weapon: state.meta.start.loadout.starter, amount: 1, crit: false, pos: { ...at }, ...more };
}
const sparks = (model: SceneModel, state: State): DrawItem[] => copy(model.list(state, 0).filter((it) => it.kind === 'spark'));
function bed(): { state: State; model: SceneModel; of(form: Enemy['form']): Enemy } {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, of: (form) => state.enemies.find((e) => !e.gone && e.form === form)! };
}
function struck(form: Enemy['form'], pose: EnemyPose, more: Partial<Hit>, gone = false): DrawItem[] {
  const b = bed();
  const body = b.of(form);
  body.pose = pose;
  b.state.clock.tick++;
  if (gone) body.gone = true;
  b.model.tick(b.state, [hitOn(b.state, body.id, body.pos, more)]);
  return sparks(b.model, b.state);
}

describe('a hit\'s spark says that the struck body was in the air', () => {
  it('a body in the air: the spark says the word, for each look of a spark, on a regular, a giant and a boss; every other field is as on the same body on the ground', () => {
    for (const form of FORMS) for (const hit of HITS) {
      const up = struck(form, AIR, hit.with);
      const down = struck(form, NOT_AIR[0]!, hit.with);
      expect([up.length, down.length], `${form} ${hit.look}`).toEqual([1, 1]);
      expect(up[0]!.look).toBe(hit.look);
      expect(up[0]!.aloft, `${form} ${hit.look}`).toBe(true);
      expect({ ...up[0]!, aloft: undefined }, `${form} ${hit.look}`).toEqual(down[0]!);
    }
  }, TEST_MS);

  it('a body not in the air, in each of the rules\' other poses, and a hit on no body of the state: no word, and no false', () => {
    for (const pose of NOT_AIR) for (const hit of HITS) {
      const got = struck('regular', pose, hit.with);
      expect(got.length, `${pose} ${hit.look}`).toBe(1);
      expect(got[0]!.aloft, `${pose} ${hit.look}`).toBeUndefined();
    }
    const b = bed();
    const body = b.of('regular');
    body.pose = AIR;
    b.state.clock.tick++;
    b.model.tick(b.state, [hitOn(b.state, Math.max(...b.state.enemies.map((e) => e.id)) + 1, body.pos, {})]);
    const bare = sparks(b.model, b.state);
    expect(bare.length).toBe(1);
    expect(bare[0]!.aloft).toBeUndefined();
  }, TEST_MS);

  it('the word is kept: the same on every tick the spark is listed, whatever the body does after the hit; and a body on the ground at the hit never gains it', () => {
    for (const [first, then, want] of [[AIR, NOT_AIR[0]!, true], [NOT_AIR[0]!, AIR, undefined]] as const) {
      const b = bed();
      const body = b.of('regular');
      body.pose = first;
      b.state.clock.tick++;
      b.model.tick(b.state, [hitOn(b.state, body.id, body.pos, {})]);
      const seen: (true | undefined)[] = [];
      for (let got = sparks(b.model, b.state); got.length > 0; got = sparks(b.model, b.state)) {
        expect(got.length).toBe(1);
        seen.push(got[0]!.aloft);
        body.pose = then;
        b.state.clock.tick++;
        b.model.tick(b.state, []);
      }
      expect(seen.length, String(first)).toBeGreaterThan(1);
      expect(new Set(seen), String(first)).toEqual(new Set([want]));
    }
  }, TEST_MS);

  it('a body in the air that the blow kills, still in the state on the hit\'s tick, says the word', () => {
    const got = struck('regular', AIR, {}, true);
    expect(got.length).toBe(1);
    expect(got[0]!.aloft).toBe(true);
  }, TEST_MS);

  it('no other kind says the word, with a body in the air in the picture', () => {
    const b = bed();
    const body = b.of('regular');
    body.pose = AIR;
    b.state.clock.tick++;
    b.model.tick(b.state, [hitOn(b.state, body.id, body.pos, {})]);
    const list = copy(b.model.list(b.state, 0));
    expect(list.some((it0) => it0.kind === 'spark')).toBe(true);
    for (const it0 of list) if (it0.kind !== 'spark') expect(it0.aloft, it0.kind).toBeUndefined();
  }, TEST_MS);
});
