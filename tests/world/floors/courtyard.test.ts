// The Walled Courtyard's pillars from the rules to the painter (work/SAMPLE-MAP.md 3.2, P10; BALANCE-feel.md
// l.305): what the dev page tests/world/floors/dev/courtyard.ts shows is held here with no browser. A run of
// the real rules started at the first land's first Walled Courtyard holds the plan's pillars as solids of the
// class 'pillar'; the painter of src/world/floors/solids.ts answers for that class and gives each of them one
// of its frames by the solid's id, every frame worn by some pillar. The page itself reads no clock.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { courtyardPillars, levels, planTable, settingNumber } from '../../../src/data/index';
import { blankItem } from '../../../src/scenes/level/kinds';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { levelId } from '../../../src/sim/contract/data';
import { planPoint } from '../../../src/sim/contract/ground';
import { lookFor } from '../../../src/world/index';
import meta from '../../../src/world/floors/frames.json';
import { PACK } from '../../../src/world/floors/layout';
import { SHADOW_STEPS } from '../../../src/world/floors/look';
import { SOLIDS, registerSolids, unregisterSolids } from '../../../src/world/floors/solids';
import solids from '../../../src/world/floors/solids.json';
import { drop, hold } from '../../../src/world/sheets/pack';
import { aspectOf } from '../../scenes/level/run';
import crowdRide from './dev/courtyard-crowd.json';
import { PARTS, crowdAbout, crowdStands, partOf, pillarsOf, rideToCrowd, startCourtyard } from './dev/courtyard-ride';
import type { CrowdWay, StartView } from './dev/courtyard-ride';
import { READ_MS, RIDE_MS } from './limits';

const DEV = join(import.meta.dirname, 'dev');
/** The plan's word for the walled square with the pillars (GAME-PLAN-systems.md l.441, l.450). */
const COURTYARD = 'Walled Courtyard';
const PILLAR = 'pillar';
/** The seed of the showcase, read from its file (config/showcase.json). */
const SHOWCASE = JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', '..', 'config', 'showcase.json'), 'utf8')) as { seed: number; windows: Record<string, unknown> };
const SEED = SHOWCASE.seed;
/** The judged windows of config/showcase.json, by their keys. */
const JUDGED = Object.entries(SHOWCASE.windows).filter((e) => typeof e[1] === 'object' && e[1] !== null && 'width' in e[1]).map((e) => e[0]);

function firstCourtyard(): number {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  const row = table.rows.find((r) => r[table.header.indexOf('Map shape')] === COURTYARD)!;
  return Number(row[table.header.indexOf('Level')]);
}

describe('the Walled Courtyard\'s pillars from the rules to the painter', () => {
  const level = levelId({ land: levels[0]!.number, level: firstCourtyard() });
  const sim = createSim({ ...firstRideStart(), level }, SEED, 'computer', buildModules());
  const held = (sim.state.field.solids ?? []).filter((s) => s.class === PILLAR);

  it('a run of the real rules at the first Courtyard holds the plan\'s pillars, of the class pillar, where the plan pins them', { timeout: RIDE_MS }, () => {
    const plan = courtyardPillars();
    expect(plan).toHaveLength(settingNumber('courtyard_pillar_count'));
    expect(held).toHaveLength(plan.length);
    expect(held.map((s) => s.id).sort((a, b) => a - b)).toEqual(plan.map((_, i) => i));
    for (const s of held) {
      const at = planPoint(plan[s.id]!.x_L, plan[s.id]!.y_L);
      expect(s.shape.kind).toBe('circle');
      expect([s.shape.x, s.shape.y], `pillar ${s.id}`).toEqual([at.x, at.y]);
    }
    // the Courtyard holds no other solid that a painter of this part would draw as a prop of the open field
    expect((sim.state.field.solids ?? []).filter((s) => s.class === 'small' || s.class === 'medium' || s.class === 'long')).toEqual([]);
  });

  it('each of them is painted by the solids\' painter with a frame of its class, by its id; every frame of the class is worn', { timeout: RIDE_MS }, () => {
    const rows = SOLIDS.filter((s) => s.class === PILLAR);
    expect(rows.length).toBeGreaterThan(1);
    const json = { packer: 1, pack: PACK, frames: Object.fromEntries(solids.solids.map((s) => [s.frame, { sheet: 0, x: 0, y: 0, w: s.px[0], h: s.px[1], wL: s.px[0]! / meta.pxPerL, hL: s.px[1]! / meta.pxPerL, ax: 0.5, ay: 0.7, from: [] }])) };
    const laid: { what: string; x: number; y: number }[] = [];
    const sink = {
      add: (shape: string, x: number, y: number) => { laid.push({ what: shape, x, y }); },
      picture: (frame: string, x: number, y: number) => { laid.push({ what: frame, x, y }); },
      now: 0,
    } as unknown as WorldSink;
    expect(lookFor('solid', PILLAR, '')).toBeNull();
    hold(json as never); registerSolids();
    try {
      const painter = lookFor('solid', PILLAR, '');
      expect(painter).not.toBeNull();
      const worn = new Set<string>();
      for (const s of held) {
        laid.length = 0;
        painter!(Object.freeze({ ...blankItem(), kind: 'solid', id: s.id, look: PILLAR, form: '', x: s.shape.x, y: s.shape.y, size: s.shape.kind === 'circle' ? s.shape.r : 0 }) as unknown as WorldItem, sink);
        // the plan's shadow, then one picture, on the place the rules hold
        expect(laid).toHaveLength(SHADOW_STEPS + 1);
        const pic = laid[SHADOW_STEPS]!;
        expect(pic.what, `pillar ${s.id}`).toBe(rows[s.id % rows.length]!.frame);
        expect([pic.x, pic.y]).toEqual([s.shape.x, s.shape.y]);
        worn.add(pic.what);
      }
      expect([...worn].sort()).toEqual(rows.map((r) => r.frame).sort());
    } finally { unregisterSolids(); drop(json as never); }
    expect(lookFor('solid', PILLAR, '')).toBeNull();
  });

  it('the dev page and its still script read no clock of the machine and no unseeded random number', { timeout: READ_MS }, () => {
    const forbidden = [/Math\s*\.\s*random/, /Date\s*\.\s*now/, /performance\s*\.\s*now/, /new\s+Date\s*\(/, /\bsetInterval\s*\(/, /\bsetTimeout\s*\(/, /crypto\s*\.\s*getRandomValues/];
    for (const file of ['courtyard.ts', 'courtyard-ride.ts', 'courtyard-still.mjs']) {
      const hits = readFileSync(join(DEV, file), 'utf8').split('\n').map((line) => line.replace(/\/\/.*$/, '')).filter((code) => forbidden.some((re) => re.test(code)));
      expect(hits, file).toEqual([]);
    }
  });
});

// The still "a pillar against a crowd at game size" (work/OWED.md, row O343; the floors' report since FLOOR 5:
// "a pillar against a crowd is unseen"). The still's ride is ridden here with no browser, by the rider the dev
// page rides (dev/courtyard-ride.ts) and the way the still script reads (dev/courtyard-crowd.json), so what
// the still's legend says of its crowd is held by a test. The way and the measure are the still's own; no
// number of the game is typed.
describe('the still of a pillar against a crowd: its ride', () => {
  const way: CrowdWay = crowdRide;
  /** The bed of the still's ride: the view of 1.00 by name (dev/courtyard-ride.ts, StartView), whatever the data's start is. */
  const BED: StartView = 'one';
  /** The still's ride in a window: toward the pillar, then the ring until the crowd stands about it. */
  const ride = (window: string) => {
    const run = startCourtyard(aspectOf(window), SEED, 'computer', BED);
    return { run, ...rideToCrowd(run, way) };
  };

  for (const window of JUDGED) {
    it(`${window}: the ride stops with the knight alive, the pillar whole in the view and a crowd about it on all four sides, no body inside it`, { timeout: RIDE_MS }, () => {
      const { run, to, round, crowd } = ride(window);
      expect(to.end).toBe('reached');
      expect(round.end).toBe('stopped');
      expect(round.clockS).toBeLessThan(way.capS);
      expect(run.state.run.end).toBeNull();
      const v = run.state.view;
      const p = pillarsOf(run.state).find((q) => q.id === way.pillar)!;
      expect(p.inField).toBe(true);
      expect(Math.abs(p.x - v.x) + p.r).toBeLessThan(v.w / 2);
      expect(Math.abs(p.y - v.y) + p.r).toBeLessThan(v.h / 2);
      expect(crowdStands(run.state, way)).toBe(true);
      expect(crowd.within).toBeGreaterThanOrEqual(way.atLeast);
      for (const side of [crowd.left, crowd.right, crowd.over, crowd.under]) expect(side).toBeGreaterThanOrEqual(way.eachSide);
      expect(crowd.over + crowd.under).toBe(crowd.within);
      expect(crowd.left + crowd.right).toBe(crowd.within);
      expect(crowd.inView).toBeGreaterThanOrEqual(crowd.within);
      // the whole crowd about the pillar stands inside the view: the still shows every body its legend counts
      expect(crowd.seen).toBe(crowd.within);
      // no body's middle stands inside the pillar: the rules keep them out of it
      expect(crowd.nearestL).toBeGreaterThan(p.r);
    });
  }

  // THE BED IS THE VIEW OF 1.00 BY NAME (dev/courtyard-ride.ts, StartView 'one'): this is a test of a still's
  // ride and not of the view, so it holds whatever the setting `field_zoom_start` holds. WHY: the ring the rider
  // rides is the bed's; from a closer start the window is lower than that ring and part of the crowd about the
  // pillar stands off the view (MEASURED with the closer choices laid over the data, committed nowhere: no tick
  // within the way's cap held the whole crowd in the wide window and in the sideways phone). A still of a pillar
  // against a crowd at a closer view needs a way of its own.
  it('the same ride ridden twice comes to the same state: the rider, the view and every body where they were', { timeout: RIDE_MS }, () => {
    const a = ride(JUDGED[0]!);
    const b = ride(JUDGED[0]!);
    expect(b.round).toEqual(a.round);
    expect(b.crowd).toEqual(a.crowd);
    expect(b.run.state.enemies.map((e) => [e.id, e.pos.x, e.pos.y])).toEqual(a.run.state.enemies.map((e) => [e.id, e.pos.x, e.pos.y]));
  });

  it('the ride changes nothing it reads: the pillars stand where the plan pins them after it', { timeout: RIDE_MS }, () => {
    const { run } = ride(JUDGED[0]!);
    const plan = courtyardPillars();
    for (const p of pillarsOf(run.state)) {
      const at = planPoint(plan[p.id]!.x_L, plan[p.id]!.y_L);
      expect([p.x, p.y], `pillar ${p.id}`).toEqual([at.x, at.y]);
    }
    // the one he rode by is held by the rules (the field holds a window of its solids about him)
    expect(pillarsOf(run.state).find((p) => p.id === way.pillar)!.inField).toBe(true);
  });

  it('a field with no body has no crowd: the measure is not met by the pillar alone', { timeout: RIDE_MS }, () => {
    const run = startCourtyard(aspectOf(JUDGED[0]!), SEED, 'computer', BED);
    expect(run.state.enemies).toHaveLength(0);
    expect(crowdStands(run.state, way)).toBe(false);
    expect(crowdAbout(run.state, way.pillar, way.reachL)).toMatchObject({ within: 0, left: 0, right: 0, over: 0, under: 0 });
  });

  // The still's script draws the ride's last state in parts (dev/courtyard-ride.ts, partOf), so that its sheet
  // can measure ON THE DRAWN PICTURES which bodies lie over the pillar: the pillar alone, the bodies that stand
  // higher on the screen than its foot, those that stand lower. The parts are new states beside the run's.
  it('the parts the still is drawn in: higher and lower share every body by the pillar\'s foot, the bare field holds no solid, and the run\'s state is not touched', { timeout: RIDE_MS }, () => {
    const { run } = ride(JUDGED[0]!);
    const state = run.state;
    const p = pillarsOf(state).find((q) => q.id === way.pillar)!;
    const before = JSON.stringify(state);
    const ids = (part: (typeof PARTS)[number]) => partOf(state, part, way.pillar).enemies.map((e) => e.id);
    expect(partOf(state, 'whole', way.pillar)).toBe(state);
    expect(ids('pillars')).toEqual([]);
    expect(ids('bare')).toEqual([]);
    expect(partOf(state, 'pillars', way.pillar).field.solids).toBe(state.field.solids);
    expect(partOf(state, 'bare', way.pillar).field.solids).toEqual([]);
    const higher = partOf(state, 'higher', way.pillar).enemies;
    const lower = partOf(state, 'lower', way.pillar).enemies;
    expect(higher.length).toBeGreaterThan(0);
    expect(lower.length).toBeGreaterThan(0);
    for (const e of higher) expect(e.pos.y).toBeLessThanOrEqual(p.y);
    for (const e of lower) expect(e.pos.y).toBeGreaterThan(p.y);
    expect([...ids('higher'), ...ids('lower')].sort((a, b) => a - b)).toEqual(state.enemies.map((e) => e.id).sort((a, b) => a - b));
    // the same bodies, not copies of them: a part is a list, and nothing in the state moved
    for (const e of [...higher, ...lower]) expect(state.enemies).toContain(e);
    expect(JSON.stringify(state)).toBe(before);
    expect(() => partOf(state, 'higher', courtyardPillars().length)).toThrow(/no pillar/);
  });
});
