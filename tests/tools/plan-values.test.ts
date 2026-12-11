import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { againstData, isNamedSetting, readPlan } from '../../tools/plan-values.mjs';
import { PLAN_COMMIT, capRule, caps, frameRate, knightRideSpeed, planSources, simStepHz, viewRule } from '../../src/scenes/test/plan';
import { settings } from '../../src/data';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop). A test that names a limit of its own keeps it.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const json = (p: string) => JSON.parse(readFileSync(p, 'utf8'));
const committed = json('src/scenes/test/plan-values.json');
const dataSettings = json('src/data/settings.json');
const manifest = json('src/data/MANIFEST.json');
const dataViews = json('src/data/views.json');
const named = Object.keys(committed.values).filter(isNamedSetting);

describe('the test scene reads its named settings from src/data/', () => {
  it('finds no difference between the plan lines and src/data/ today', () => {
    expect(againstData(readPlan(), dataSettings, manifest, dataViews)).toEqual([]);
    expect(named.length).toBeGreaterThan(0);
  });

  it('gives the scene the number of src/data/ for every named setting, with the plan line it was read at', () => {
    for (const name of named) {
      const data = settings[name as keyof typeof settings];
      expect(planSources[name].value, name).toBe(data.value);
      expect(planSources[name].value, name).toBe(committed.values[name].value);
      expect(planSources[name].file, name).toBe(committed.values[name].file);
      expect(planSources[name].line, name).toBe(committed.values[name].line);
    }
    expect(JSON.stringify(planSources)).toBe(JSON.stringify(committed.values));
    expect(PLAN_COMMIT).toBe(manifest.planCommit);
  });

  it('builds the rules of the scene from those numbers', () => {
    const d = (n: string) => dataSettings[n].value;
    expect(viewRule).toEqual({ areaL2: d('view_area_L2'), minAspect: d('view_min_aspect'), maxAspect: d('view_max_aspect') });
    expect(caps.phone.ordinary.value).toBe(d('cap_phone'));
    expect(caps.phone.event.value).toBe(d('cap_event_phone'));
    expect(caps.ipad.ordinary.value).toBe(d('cap_ipad'));
    expect(caps.ipad.event.value).toBe(d('cap_event_ipad'));
    expect(caps.computer.ordinary.value).toBe(d('cap_computer'));
    expect(caps.computer.event.value).toBe(d('cap_event_computer'));
    expect(frameRate.value).toBe(d('frame_cap'));
    expect(simStepHz.value).toBe(d('sim_step_hz'));
    expect(knightRideSpeed.value).toBe(d('knight_ride_speed_L_s'));
    expect(capRule.ipadMinShortSidePt).toBe(committed.values.cap_row_ipad_min_short_side_pt.value);
  });

  it('fails when a number, a setting or the plan commit differs', () => {
    const plan = readPlan();
    const name = named[0];
    const moved = { ...dataSettings, [name]: { ...dataSettings[name], value: dataSettings[name].value + 1 } };
    expect(againstData(plan, moved, manifest, dataViews).length).toBe(1);
    expect(againstData(plan, moved, manifest, dataViews)[0]).toContain(name);
    const { [name]: _gone, ...less } = dataSettings;
    void _gone;
    expect(againstData(plan, less, manifest, dataViews)[0]).toContain('not a setting');
    expect(againstData(plan, { ...dataSettings, [name]: { kind: 'list', value: [dataSettings[name].value] } }, manifest, dataViews)[0]).toContain('not one number');
    expect(againstData(plan, dataSettings, { planCommit: `${manifest.planCommit}x` }, dataViews)[0]).toContain('plan commit');
  });

  // Row O3153 (fault 49; the lead's order of Dec 11, 2026, 11:57 AM MT): a value of the plan's prose has its
  // line in the check as well. It is no named setting: it stands apart from `values`, under the data's name,
  // and is held to src/data/views.json. No number is typed here.
  it('holds every value of the prose it reads to the data\'s value of the same name, and fails when one differs', () => {
    const plan = readPlan();
    const read: Record<string, { value: number; file: string; line: number }> = plan.prose;
    const said = Object.keys(read);
    expect(said).toContain('gamepad_outer_saturation');
    expect(JSON.stringify(read)).toBe(JSON.stringify(committed.prose));
    for (const name of said) {
      expect(Object.keys(plan.values), name).not.toContain(name);
      expect(Object.keys(dataSettings), name).not.toContain(name);
      const held = dataViews.prose[name];
      expect(held.value, name).toBe(read[name]!.value);
      // the two readings stand on the same line of the same file
      const words = readFileSync(read[name]!.file, 'utf8').split('\n')[read[name]!.line - 1];
      expect(words.includes(held.raw), name).toBe(true);
      const moved = { ...dataViews, prose: { ...dataViews.prose, [name]: { ...held, value: held.value + 1 } } };
      expect(againstData(plan, dataSettings, manifest, moved)).toHaveLength(1);
      expect(againstData(plan, dataSettings, manifest, moved)[0]).toContain(name);
      const { [name]: _gone, ...less } = dataViews.prose;
      void _gone;
      expect(againstData(plan, dataSettings, manifest, { ...dataViews, prose: less })[0]).toContain('not a value of the prose');
      const { value: _one, ...list } = held;
      void _one;
      expect(againstData(plan, dataSettings, manifest, { ...dataViews, prose: { ...dataViews.prose, [name]: { ...list, values: [held.value] } } })[0]).toContain('not one number');
      // no views given: the value cannot be held, and the check says so
      expect(againstData(plan, dataSettings, manifest)[0]).toContain(name);
    }
  });
});
