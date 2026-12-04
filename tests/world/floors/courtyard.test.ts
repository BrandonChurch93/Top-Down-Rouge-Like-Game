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
import { READ_MS, RIDE_MS } from './limits';

const DEV = join(import.meta.dirname, 'dev');
/** The plan's word for the walled square with the pillars (GAME-PLAN-systems.md l.441, l.450). */
const COURTYARD = 'Walled Courtyard';
const PILLAR = 'pillar';
/** The seed of the showcase, read from its file (config/showcase.json). */
const SEED = (JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', '..', 'config', 'showcase.json'), 'utf8')) as { seed: number }).seed;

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
    for (const file of ['courtyard.ts', 'courtyard-still.mjs']) {
      const hits = readFileSync(join(DEV, file), 'utf8').split('\n').map((line) => line.replace(/\/\/.*$/, '')).filter((code) => forbidden.some((re) => re.test(code)));
      expect(hits, file).toEqual([]);
    }
  });
});
