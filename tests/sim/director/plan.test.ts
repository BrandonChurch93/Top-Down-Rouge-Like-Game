// S5 of work/PHASE-1-MAP.md, 3.8, the rows that need no run: the budget, the minute plan, the owed-count rule,
// the elite slots and the clear windows. Every expected number is read from the data or from the plan's files.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { eliteTimesS, settingNumber } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import {
  budgetAt, countFactor, eliteSlots, inClearWindow, lessonBeatS, minutePlan, owedSlot, profileShares, profilesByMinute, taughtBodies,
} from '../../../src/sim/director/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { ROOT, text } from './driver';

const { data } = makeFixture();
const level = data.level('LA1.1');
const S_PER_MIN = 60;
const PER_CENT = 100;

interface PlanTable { header: string[]; rows: string[][] }
function planTables(file: string): PlanTable[] {
  return (JSON.parse(text('src', 'data', 'plan-tables', file)) as { tables: PlanTable[] }).tables;
}

describe('the values the director reads from the plan', () => {
  it('from-plan.json equals the plan, line for line', () => {
    expect(() => execFileSync('node', [join(ROOT, 'src', 'sim', 'director', 'plan-read.mjs'), '--check'], { cwd: ROOT, stdio: 'pipe' })).not.toThrow();
  });
});

describe('the budget (BALANCE.md l.283 to l.291)', () => {
  const count = countFactor(data, level);
  const middle = level.fights.map((f, i) => ({ f, i })).filter((x) => !x.f.last);
  const doneAt = (s: number): number[] => middle.filter((x) => x.f.atS <= s).map((x) => x.i);

  /** The budget of a second, from the settings alone. */
  function expected(s: number): { aliveMin: number; flowPerMin: number } {
    const share = s / level.lengthS;
    let aliveMin = settingNumber('alive_min_start') + (settingNumber('alive_min_end') - settingNumber('alive_min_start')) * share;
    let flowPerMin = settingNumber('flow_start_per_min') + (settingNumber('flow_end_per_min') - settingNumber('flow_start_per_min')) * share;
    const next = level.fights.map((f) => f.atS).find((at) => at > s);
    if (next !== undefined && next - s <= settingNumber('pre_boss_ramp_s')) flowPerMin *= settingNumber('pre_boss_ramp');
    if (middle.some((x) => s >= x.f.atS && s < x.f.atS + settingNumber('post_boss_dip_s'))) {
      flowPerMin *= settingNumber('post_boss_dip');
      aliveMin *= settingNumber('post_boss_dip');
    }
    return { aliveMin: aliveMin * count, flowPerMin: flowPerMin * count };
  }

  it('starts at the settings', () => {
    const b = budgetAt(data, level, 0, []);
    expect(b.aliveMin).toBe(settingNumber('alive_min_start') * count);
    expect(b.flowPerS * S_PER_MIN).toBeCloseTo(settingNumber('flow_start_per_min') * count);
  });

  it("ends at the settings at the clock's end", () => {
    const b = budgetAt(data, level, level.lengthS, doneAt(level.lengthS));
    expect(b.aliveMin).toBeCloseTo(settingNumber('alive_min_end') * count);
    expect(b.flowPerS * S_PER_MIN).toBeCloseTo(settingNumber('flow_end_per_min') * count);
  });

  it('rises evenly between, second by second, with the ramp and the dip in their windows', () => {
    let ramped = 0;
    let dipped = 0;
    for (let s = 0; s <= level.lengthS; s++) {
      const b = budgetAt(data, level, s, doneAt(s));
      const e = expected(s);
      expect(b.aliveMin, `minimum alive at ${s} s`).toBeCloseTo(e.aliveMin);
      expect(b.flowPerS * S_PER_MIN, `flow at ${s} s`).toBeCloseTo(e.flowPerMin);
      const plain = budgetAt(data, level, s, []);
      if (b.aliveMin < plain.aliveMin) dipped += 1;
      const next = level.fights.map((f) => f.atS).find((at) => at > s);
      if (next !== undefined && next - s <= settingNumber('pre_boss_ramp_s')) ramped += 1;
    }
    // The ramp holds for pre_boss_ramp_s before each fight; the dip for post_boss_dip_s after each middle boss.
    expect(ramped).toBe(level.fights.length * settingNumber('pre_boss_ramp_s'));
    expect(dipped).toBe(middle.length * settingNumber('post_boss_dip_s'));
  });

  it('rises by the same step every second outside the windows', () => {
    const steps: number[] = [];
    for (let s = 1; s < level.fights[0]!.atS - settingNumber('pre_boss_ramp_s'); s++) {
      steps.push(budgetAt(data, level, s, []).flowPerS - budgetAt(data, level, s - 1, []).flowPerS);
    }
    for (const step of steps) expect(step).toBeCloseTo(steps[0]!);
    expect(steps[0]!).toBeGreaterThan(0);
  });

  it('the dip does not hold before the middle boss is over', () => {
    const at = middle[0]!.f.atS;
    expect(budgetAt(data, level, at, []).aliveMin).toBeGreaterThan(budgetAt(data, level, at, doneAt(at)).aliveMin);
  });
});

describe('the minute plan (the map, 1.2; ENEMIES-behaviours.md l.645 to l.663; BALANCE.md l.205 to l.222)', () => {
  const map = text('work', 'PHASE-1-MAP.md');
  const section = map.slice(map.indexOf('### 1.2 The minute plan'), map.indexOf('### 1.3 '));
  /** The rows of the map's table: the minute, the profile cell and the cell of what the level really gets. */
  const rows = section
    .split('\n')
    .map((line) => /^\| (\d+):00 \|([^|]*)\|([^|]*)\|([^|]*)\|/.exec(line))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => ({ minute: Number(m[1]), profile: m[3]!, gets: m[4]! }));
  const shares = profileShares(data);
  const taught = taughtBodies(data, level);
  /** The words by which the map's cells name the bodies and the roles of this level. */
  const boar = taught.find((b) => b.role === 'Swarmer')!;
  const hound = taught.find((b) => b.role === 'Pack Flanker')!;
  const named = (cell: string): string[] => [
    ...(/Boar|Swarmer/.test(cell) ? [boar.id] : []),
    ...(/Hound|Pack Flanker/.test(cell) ? [hound.id] : []),
  ];

  it('the map holds a row for every minute and the closing fight', () => {
    expect(rows.map((r) => r.minute)).toEqual(rows.map((_, i) => i));
    expect(rows.length).toBe(level.lengthS / S_PER_MIN + 1);
  });

  it('the profile of every minute is the one the map resolves', () => {
    for (const row of rows) {
      const plan = minutePlan(data, level, row.minute);
      if (row.profile.trim() === 'none') {
        expect(plan.profile, `minute ${row.minute}`).toBe('');
        expect(plan.slots).toEqual([]);
        continue;
      }
      const offered = Object.keys(shares).filter((name) => new RegExp(`\\b${name}\\b`).test(row.profile));
      // Where the map settles a choice of two it says so: "so Pursuit" in the profile cell, or the profile's
      // name at the end of the last cell.
      const settled = offered.filter((name) => new RegExp(`so ${name}\\b`).test(row.profile) || new RegExp(`; ${name}\\s*$`).test(row.gets));
      expect(settled.length > 0 ? settled : offered, `minute ${row.minute}`).toContain(plan.profile);
    }
  });

  it('the profile of every minute is one the data offers for that minute (wave_profile_by_minute)', () => {
    const offered = planTables('BALANCE.json').find((t) => t.header[0] === 'Level length')!.rows
      .find((r) => r[0]!.startsWith(`${level.lengthS / S_PER_MIN} minutes`))![1]!.split(',').map((entry) => entry.trim().split(' or '));
    expect(profilesByMinute(data, level)).toEqual(offered);
    offered.forEach((names, minute) => expect(names).toContain(minutePlan(data, level, minute).profile));
  });

  it('the slots of every minute hold the bodies the map names, and only taught bodies', () => {
    for (const row of rows) {
      const plan = minutePlan(data, level, row.minute);
      const bodies = plan.slots.map((s) => s.body);
      if (plan.profile === '') continue;
      for (const id of named(row.gets)) expect(bodies, `minute ${row.minute}`).toContain(id);
      for (const id of bodies) expect(taught.map((b) => b.id)).toContain(id);
      expect(new Set(bodies).size).toBe(bodies.length);
      if (/\bonly\b/.test(row.gets)) expect(bodies).toEqual(named(row.gets));
    }
  });

  it("the shares of every minute are its profile's shares of the plan's table", () => {
    const table = planTables('BALANCE.json').find((t) => t.header[0]!.startsWith('Profile'))!;
    for (let minute = 0; minute < level.lengthS / S_PER_MIN; minute++) {
      const plan = minutePlan(data, level, minute);
      const row = table.rows.find((r) => r[0]!.split(',').map((n) => n.trim()).includes(plan.profile))!;
      const own = row[1]!.split(',').map((x) => Number(x) / PER_CENT).slice(0, plan.slots.length);
      const sum = own.reduce((a, b) => a + b, 0);
      plan.slots.forEach((slot, i) => expect(slot.share).toBeCloseTo(own[i]! / sum));
      expect(plan.slots.reduce((a, s) => a + s.share, 0)).toBeCloseTo(1);
    }
  });

  it('minute zero is the Swarmer alone and the first lesson is the Pack Flanker with the Swarmer', () => {
    expect(minutePlan(data, level, 0).slots.map((s) => s.role)).toEqual(['Swarmer']);
    const lesson = rows.findIndex((r) => r.profile.trim() === 'Lesson');
    const plan = minutePlan(data, level, lesson);
    expect(plan.slots.map((s) => s.role)).toEqual(['Pack Flanker', 'Swarmer']);
    expect(plan.lessonBeat).toBe(true);
  });

  it('ruling O3: the second Lesson minute plays as the pair Pack Flanker, Swarmer with no lesson beat', () => {
    const lessons = rows.filter((r) => r.profile.trim() === 'Lesson').map((r) => r.minute);
    const plan = minutePlan(data, level, lessons[1]!);
    expect(plan.profile).toBe('Lesson');
    expect(plan.slots.map((s) => s.role)).toEqual(['Pack Flanker', 'Swarmer']);
    expect(plan.slots.map((s) => s.share)).toEqual(shares['Lesson']);
    expect(plan.lessonBeat).toBe(false);
    // Only the first Lesson minute holds a beat on this level.
    const beats = rows.filter((r) => minutePlan(data, level, r.minute).lessonBeat).map((r) => r.minute);
    expect(beats).toEqual([lessons[0]]);
  });

  it('lesson_beat_s is the one measure in seconds of the card field "Lesson slots"', () => {
    const field = data.tables.enemyCards.find((c) => c.fields['Lesson slots'])!.fields['Lesson slots']!;
    const seconds = field.measures.filter((m) => m.unit === 's');
    expect(seconds.length).toBe(1);
    expect(lessonBeatS(data)).toBe(seconds[0]!.value);
    expect(field.raw).toContain('lesson_beat_s');
  });
});

describe('the owed-count rule (ENEMIES-behaviours.md l.647)', () => {
  it('after every arrival each slot is within one body of its share, for every profile', () => {
    // As many arrivals as the fullest minute of the flow can bring.
    const most = Math.ceil(settingNumber('flow_end_per_min') * settingNumber('pre_boss_ramp'));
    for (const [name, own] of Object.entries(profileShares(data))) {
      const arrivals = own.map(() => 0);
      for (let n = 1; n <= most; n++) {
        arrivals[owedSlot(own, arrivals)]! += 1;
        arrivals.forEach((count, i) => expect(Math.abs(count - own[i]! * n), `${name}, arrival ${n}, slot ${i}`).toBeLessThan(1));
      }
    }
  });

  it('a tie goes to the first slot', () => {
    const even = [1 / 2, 1 / 2];
    expect(owedSlot(even, [0, 0])).toBe(0);
    expect(owedSlot(even, [1, 0])).toBe(1);
  });
});

describe('the elite slots (ENEMIES-behaviours.md l.676 to l.690; BALANCE.md l.313 to l.319)', () => {
  it('the five slots hold the bodies of the two tables of the plan', () => {
    const tables = planTables('ENEMIES-behaviours.json');
    const letters = tables.find((t) => t.header.includes('Slot 1'))!;
    const bodies = tables.find((t) => t.header[0] === 'Land' && t.header.some((h) => h.startsWith('E1')))!;
    const row = letters.rows.find((r) => r[0] === String(level.level))!.slice(1);
    const land = bodies.rows.find((r) => r[0] === level.landCode)!;
    const slots = eliteSlots(data, level);
    expect(slots.length).toBe(row.length);
    expect(slots.length).toBe(eliteTimesS(level.level).length);
    row.forEach((letter, i) => {
      const column = bodies.header.findIndex((h) => h.split(',')[0] === letter);
      expect(slots[i]!.body, `slot ${i + 1}`).toBe(bodyId(data, level.landCode, land[column]!));
      expect(slots[i]!.form).toBe(letter.startsWith('E') ? 'namedElite' : 'elite');
    });
  });

  it('the level holds its elite times of the data', () => {
    expect(level.eliteTimesS).toEqual(eliteTimesS(level.level));
  });

  it('a clear window holds for the seconds before a boss and the seconds after it, and no elite time lies in one', () => {
    const before = settingNumber('elite_clear_before_boss_s');
    const after = settingNumber('elite_clear_after_boss_s');
    for (const fight of level.fights) {
      expect(inClearWindow(data, level, fight.atS)).toBe(true);
      expect(inClearWindow(data, level, fight.atS - before / 2)).toBe(true);
      expect(inClearWindow(data, level, fight.atS + after / 2)).toBe(true);
      expect(inClearWindow(data, level, fight.atS - before)).toBe(false);
      expect(inClearWindow(data, level, fight.atS + after)).toBe(false);
    }
    for (const at of level.eliteTimesS) expect(inClearWindow(data, level, at), `elite at ${at} s`).toBe(false);
  });
});
