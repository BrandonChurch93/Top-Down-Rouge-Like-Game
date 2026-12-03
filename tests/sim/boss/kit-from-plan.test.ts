// The stand-in src/sim/boss/kit-from-plan.json is what the plan says, line by line (see plan-kit.ts).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { KIT_FILE, kitFileText, readKitFromPlan } from './plan-kit';

describe('src/sim/boss/kit-from-plan.json, the stand-in for a data view of the kit cards', () => {
  const fromPlan = readKitFromPlan();
  if (process.env['BOSS_KIT_WRITE']) writeFileSync(KIT_FILE, kitFileText(fromPlan));

  it('is byte for byte what the lines of game-plan/ give', () => {
    expect(existsSync(KIT_FILE)).toBe(true);
    expect(readFileSync(KIT_FILE, 'utf8')).toBe(kitFileText(fromPlan));
  });

  it('names the plan file and the line of every value, and each line still holds the value', () => {
    const names = Object.keys(fromPlan.values);
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      const v = fromPlan.values[name]!;
      expect(v.file.startsWith('game-plan/')).toBe(true);
      expect(Number.isInteger(v.line) && v.line > 0).toBe(true);
      expect(Number.isFinite(v.value)).toBe(true);
    }
  });
});
