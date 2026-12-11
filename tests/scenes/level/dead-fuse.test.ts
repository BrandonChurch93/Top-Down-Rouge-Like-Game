// THE DEAD FUSE'S POP IS LISTED (kit/REQUESTS.md R195 and R197; src/scenes/level/dead-fuse.ts): from the tick
// the rules say its beat, for the pop's life, two items of the kind `burst`: `dead_fuse` on the ground under
// every body, `dead_fuse_smoke` over the bodies and under their health marks. On both: the id of the rules'
// hazard, its middle, its radius, the share of the life that is spent.
// The pop is THE RULES' OWN: a Siege Sapper the rules' hand felled (tests/sim/enemies/handbed.ts, kill), so the
// hand's word, the attack's name and the radius are read and none is typed here.
// RED before the row: no item of either look.
import { afterEach, describe, expect, it } from 'vitest';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, SimEvent, State } from '../../../src/sim/contract/index';
import { sapper } from '../../../src/sim/enemies/sapper';
import { DEAD_FUSE_HAND, DEAD_FUSE_KIND, DEAD_FUSE_LOOK, DEAD_FUSE_SMOKE, deadFuseLifeTicks, isDeadFusePop } from '../../../src/scenes/level/dead-fuse';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { BEAT_STRIKE } from '../../../src/scenes/level/kegs';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { makeHandBed } from '../../sim/enemies/handbed';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: a demo state and a few lists. */
const TEST_MS = 60_000;
/** The shares between two ticks a list is read at. No number of the game. */
const ALPHAS = [0, 1 / 2] as const;
/** How near two shares are one (a rounding of the sums, no number of the game). */
const NEAR = 1e-9;
const LAND = 'LA1';
const BODY = 'Siege Sapper';
const LOOKS = [DEAD_FUSE_LOOK, DEAD_FUSE_SMOKE] as const;

let named = false;
function namePainters(): void {
  for (const look of LOOKS) register(DEAD_FUSE_KIND, look, ANY, () => {});
  named = true;
}
afterEach(() => {
  if (named) for (const look of LOOKS) unregister(DEAD_FUSE_KIND, look, ANY);
  named = false;
});

/** The pop the rules lay for a Sapper the rider felled: the hazard as the hand wrote it. */
function rulesPop(): Hazard {
  const bed = makeHandBed([sapper]);
  bed.rider({ x: 0, y: 0 });
  const e = bed.put(LAND, BODY, 'regular', { x: 0, y: 0 });
  bed.step();
  bed.kill(e);
  const pops = bed.hazardsOf(e).filter((h) => h.phase !== 'spent');
  expect(pops.length).toBe(1);
  return pops[0]!;
}

interface Bed { state: State; model: SceneModel; pop: Hazard; events: SimEvent[] }

/** A demo state, looked at once, then the rules' pop laid at the middle of its bodies with its beat, as sapper.ts says it (popBeat). */
function bed(own?: Hazard['own']): Bed {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  const model = new SceneModel();
  model.tick(state, dev.events);
  const made = rulesPop();
  const r = (made.shape as { r: number }).r;
  const at = state.enemies.find((e) => !e.gone && e.form === 'elite')!.pos;
  state.clock.tick += 1;
  const tick = state.clock.tick;
  const pop = addHazard(state, {
    ownerId: -1, owner: made.owner, attack: made.attack, class: made.class, phase: made.phase,
    shape: { kind: 'circle', x: at.x, y: at.y, r }, liveAt: tick + (made.liveAt - (made.own['at'] as number)), endAt: tick + (made.endAt - (made.own['at'] as number)),
    once: made.once, raw: made.raw, effect: 'none', own: own ?? { ...made.own, at: tick },
  });
  const events: SimEvent[] = [{ type: 'attackBeat', tick, id: pop.ownerId, hazard: pop.id, body: state.enemies[0]!.body, attack: pop.attack, class: 'none', beat: BEAT_STRIKE, pos: { x: at.x, y: at.y } }];
  model.tick(state, events);
  return { state, model, pop, events };
}

function step(b: Bed, ticks: number): void {
  for (let k = 0; k < ticks; k++) {
    b.state.clock.tick += 1;
    b.model.tick(b.state, []);
  }
}

const listOf = (b: Bed, alpha = 0): DrawItem[] => copy(b.model.list(b.state, alpha));
const popsOf = (list: readonly DrawItem[], look: string): DrawItem[] => list.filter((o) => o.kind === DEAD_FUSE_KIND && o.look === look);

describe('the Dead Fuse\'s pop is listed as two bursts (R195, R197)', () => {
  it('the rules\' own pop carries the hand\'s word the scene reads, and is a circle', { timeout: TEST_MS }, () => {
    const pop = rulesPop();
    expect(pop.own['hand']).toBe(DEAD_FUSE_HAND);
    expect(isDeadFusePop(pop)).toBe(true);
    expect(deadFuseLifeTicks()).toBeGreaterThan(0);
  });

  it('LISTED from the tick of its beat for its life: one item of each look, with the hazard\'s id, its middle, its radius and the share spent; then no more', { timeout: TEST_MS }, () => {
    namePainters();
    const b = bed();
    const c = b.pop.shape as { x: number; y: number; r: number };
    const life = deadFuseLifeTicks();
    for (let n = 0; n < life; n++) {
      for (const alpha of ALPHAS) {
        const list = listOf(b, alpha);
        for (const look of LOOKS) {
          const got = popsOf(list, look);
          expect(got.length, `${look}, tick ${n}, alpha ${alpha}`).toBe(1);
          expect(got[0]!).toMatchObject({ id: b.pop.id, x: c.x, y: c.y, size: c.r });
          expect(Math.abs(got[0]!.t - (n + alpha) / life), `${look}, tick ${n}, alpha ${alpha}: the share`).toBeLessThan(NEAR);
        }
      }
      // The rules take the pop's hazard out when its strike is over: the items stay for the life.
      if (b.state.clock.tick + 1 >= b.pop.endAt) b.state.hazards = b.state.hazards.filter((h) => h.id !== b.pop.id);
      step(b, 1);
    }
    for (const look of LOOKS) expect(popsOf(listOf(b), look).length, `${look}: after its life`).toBe(0);
  });

  it('THE ORDER: the flash and the grit under every body; the smoke over every body, under every health mark and under the knight', { timeout: TEST_MS }, () => {
    namePainters();
    const b = bed();
    const list = listOf(b);
    const at = (o: DrawItem): number => list.indexOf(o);
    const ground = at(popsOf(list, DEAD_FUSE_LOOK)[0]!);
    const smoke = at(popsOf(list, DEAD_FUSE_SMOKE)[0]!);
    // A body as the pack lays it: not the struck part of one that winds up, which lies over the knight (model.ts, the wind's part).
    const bodies = list.filter((o) => o.kind === 'enemy' && o.windPart !== true).map(at);
    const bars = list.filter((o) => o.kind === 'health').map(at);
    const knight = list.findIndex((o) => o.kind === 'rider');
    expect(bodies.length).toBeGreaterThan(0);
    expect(bars.length).toBeGreaterThan(0);
    expect(knight).toBeGreaterThanOrEqual(0);
    expect(ground).toBeGreaterThanOrEqual(0);
    expect(ground).toBeLessThan(Math.min(...bodies));
    expect(ground).toBeGreaterThan(Math.max(...list.filter((o) => o.kind === 'hazard' && at(o) < Math.min(...bodies)).map(at)));
    expect(smoke).toBeGreaterThan(Math.max(...bodies));
    expect(smoke).toBeLessThan(Math.min(...bars));
    expect(smoke).toBeLessThan(knight);
  });

  it('RED CONTROL: the same hazard under another hand\'s word lays no pop; and with no painter named none is listed', { timeout: TEST_MS }, () => {
    namePainters();
    const other = bed({ hand: 'a hand of the test' });
    for (const look of LOOKS) expect(popsOf(listOf(other), look).length, `${look}: another hand`).toBe(0);
    for (const look of LOOKS) unregister(DEAD_FUSE_KIND, look, ANY);
    named = false;
    const bare = bed();
    for (const look of LOOKS) expect(popsOf(listOf(bare), look).length, `${look}: no painter`).toBe(0);
  });
});
