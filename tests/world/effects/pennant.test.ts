// The pennant of a body the War Banner's rally stands on (game-plan/ENEMIES-behaviours.md l.417: "a small
// ragged pennant above it"; l.428: "one harmless bone pulse ... on each live link"), as the lead ruled it on
// Dec 4, 2026, 9:58 PM MT: a new look of the kind `status`, painted beside the other overhead marks; a lighter
// staff and a paler cloth; the pulse over the cloth with larger lozenges and nothing on the floor.
// Every part the painter asks of the sink is read back here: no picture of a pack, shapes of the scene alone.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { behaviourAttackNumber, proseNumber, settingNumber, settingWord } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { MARCH_CARD, PACK, installEffects, pennantFacts } from '../../../src/world/effects/index';
import { BONE } from '../../../src/world/effects/banner';
import { PENNANT, PENNANT_CLOTH, PENNANT_STAFF, RALLIED_LOOK, STATUS_KIND, iconSizeL, pulseOf, rallyPennant } from '../../../src/world/effects/status';
import type { PennantFacts } from '../../../src/world/effects/status';

type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };

/** Numbers of the test's own, in L and ticks: none of the game (the painter takes what it is handed). */
const FACTS: PennantFacts = { iconL: 0.5, iconMinPt: 10, beatTicks: 30, waveRadiusL: 1, untargetableShare: 0.4, bigRadiusL: 0, pulseTicks: 12 };
const R = 0.4;
const AT = { x: 3, y: -2 };
const UNTARGETABLE = 8;

function run(over: Partial<WorldItem> = {}, now = 0, pointL?: number, facts: PennantFacts = FACTS): Part[] {
  const parts: Part[] = [];
  const sink = {
    now, pointL,
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); },
    picture: () => { throw new Error('the pennant lays no picture of a pack'); },
  };
  rallyPennant(facts)({ kind: STATUS_KIND, id: 7, x: AT.x, y: AT.y, x2: 0, y2: 0, size: R, size2: 0, angle: 0, arc: 0, facing: 1, look: RALLIED_LOOK, form: '', t: 0, value: 0, flags: 0, ...over } as unknown as WorldItem, sink as unknown as WorldSink);
  return parts;
}

const GRAPHITE = parseInt(settingWord('neutral_cue_outer_rgb').replace('#', ''), 16);
const BONE_WHITE = parseInt(settingWord('veteran_ring_light_rgb').replace('#', ''), 16);
const GOLD = parseInt(settingWord('elite_rim_gold_rgb').replace('#', ''), 16);
/** A colour's light, by the sum of its channels: enough to say which of two is the paler. */
const light = (c: number): number => ((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255);
const staff = (parts: Part[]): Part => parts.find((p) => p.shape === 'box')!;
const cloths = (parts: Part[]): Part[] => parts.filter((p) => p.shape === 'tri');
const motes = (parts: Part[]): Part[] => parts.filter((p) => p.shape === 'diamond');

describe('the pennant and the data', () => {
  it('is named by installEffects for the kind status and its own look, in every form, the last line but the shot\'s', () => {
    const lines: string[] = [];
    const n = installEffects({ paint: (pack, kind, look, form) => { lines.push([pack, kind, look, form].join('|')); }, frameInfo: () => null, ANY: '*' });
    expect(n).toBe(lines.length);
    expect(lines.at(-2)).toBe(`${PACK}|${STATUS_KIND}|${RALLIED_LOOK}|*`);
    expect(lines.filter((l) => l.includes(`|${RALLIED_LOOK}|`))).toHaveLength(1);
  });
  it('reads its size and the pulse\'s time by name: an overhead status mark\'s size and the elite Banner\'s card', () => {
    const f = pennantFacts();
    expect(f.iconL).toBe(proseNumber('status_icon_L'));
    expect(f.iconMinPt).toBe(settingNumber('status_icon_min_pt'));
    expect(f.pulseTicks).toBe(ticksOf(behaviourAttackNumber(MARCH_CARD, 'strike_s')));
    expect(f.pulseTicks).toBeGreaterThan(0);
  });
});

describe('the pennant at rest', () => {
  it('is a staff and a cloth of two tongues, shapes of the scene alone: the staff in the cue\'s graphite, a cloth half way from the plan\'s bone-white to its gold, the cue\'s graphite round the cloth', () => {
    const parts = run();
    expect(parts.map((p) => p.shape).sort()).toEqual(['box', 'tri', 'tri', 'tri', 'tri']);
    expect(staff(parts).colour).toBe(PENNANT_STAFF);
    // the graphite of both tongues first, then the cloth of both: one cloth with a torn end
    expect(cloths(parts).map((p) => p.colour)).toEqual([GRAPHITE, GRAPHITE, PENNANT_CLOTH, PENNANT_CLOTH]);
    // THE FLAG (O1416; the lead's ruling of Dec 5, 2026, 4:33 AM MT): the staff is the cue's graphite itself, read by name
    expect(PENNANT_STAFF).toBe(GRAPHITE);
    expect(PENNANT.staffLight).toBe(0);
    expect(light(PENNANT_STAFF)).toBeLessThan(light(PENNANT_CLOTH));
    // THE CLOTH (the lead's ruling of Dec 6, 2026, 12:21 AM MT on the sheet of T51: "HALF, the cloth half way from the plans bone-white
    // to its gold ... the word named for what it does, the pulse as it is"): half way, a channel at a time, so deeper than the outline's
    // warm bone (a third of that way: banner.ts, BONE) and still the palest part of the mark. RED before the build: the word was
    // `clothPale` and the cloth stood 14 percent of the way.
    expect((PENNANT as Record<string, number>)['clothPale']).toBeUndefined();
    expect((PENNANT as Record<string, number>)['clothGold']).toBe(1 / 2);
    for (const shift of [16, 8, 0]) {
      const ch = (c: number): number => (c >> shift) & 255;
      expect(Math.abs(ch(PENNANT_CLOTH) - (ch(BONE_WHITE) + ch(GOLD)) / 2)).toBeLessThanOrEqual(0.5);
    }
    expect(light(PENNANT_CLOTH)).toBeLessThan(light(BONE));
    expect(light(PENNANT_CLOTH)).toBeGreaterThan(light(GOLD));
    for (const p of parts) expect(p.alpha).toBe(1);
    // THE FLAG's words as ruled on its sheet ("no smaller than this in any window"): three quarters of the 0.8, 0.9 and 0.42 they were
    expect([PENNANT.cloth, PENNANT.staff, PENNANT.mote]).toEqual([0.6, 0.675, 0.315]);
    // the cloth inside its graphite: each inner tongue is shorter and lower than its outer
    const [o1, o2, i1, i2] = cloths(parts);
    expect(i1!.sx).toBeLessThan(o1!.sx); expect(i1!.sy).toBeLessThan(o1!.sy);
    expect(i2!.sx).toBeLessThan(o2!.sx); expect(i2!.sy).toBeLessThan(o2!.sy);
    // ragged: the lower tongue is the shorter
    expect(o2!.sx).toBeLessThan(o1!.sx);
  });
  it('is as large as an overhead status mark: the plan\'s size, and never under its floor on the screen', () => {
    const plain = iconSizeL({}, FACTS), floored = iconSizeL({ pointL: 0.2 }, FACTS);
    expect(floored).toBeGreaterThan(plain);
    expect(staff(run()).sy).toBeCloseTo(plain * PENNANT.staff, 9);
    expect(staff(run({}, 0, 0.2)).sy).toBeCloseTo(floored * PENNANT.staff, 9);
    expect(cloths(run())[0]!.sx).toBeCloseTo(plain * PENNANT.cloth, 9);
  });
  it('stands over the body and BEHIND its head the way it looks, the cloth flying backward: the middle over the head is left to the other marks', () => {
    const right = run({ facing: 1 }), left = run({ facing: -1 });
    const foot = AT.y - R * PENNANT.above;
    for (const p of right) {
      expect(p.x).toBeLessThanOrEqual(AT.x - R * PENNANT.behind + 1e-9);
      expect(p.y).toBeLessThan(foot);
    }
    // the staff's foot stands on the line over the body, and the staff rises from it
    expect(staff(right).y + staff(right).sy / 2).toBeCloseTo(foot, 9);
    expect(staff(right).x).toBeCloseTo(AT.x - R * PENNANT.behind, 9);
    // a body that looks left wears the same pennant mirrored about its own middle
    expect(left).toHaveLength(right.length);
    for (let i = 0; i < right.length; i++) {
      expect(left[i]!.x - AT.x).toBeCloseTo(-(right[i]!.x - AT.x), 9);
      expect(left[i]!.y).toBeCloseTo(right[i]!.y, 9);
    }
  });
  it('swings by the rules\' ticks alone, each body by its own share of a turn; the same tick gives the same pennant', () => {
    expect(run({}, 5)).toEqual(run({}, 5));
    const a = cloths(run({}, 5))[0]!.rot, b = cloths(run({}, 5 + FACTS.beatTicks / 4))[0]!.rot;
    expect(a).not.toBe(b);
    expect(cloths(run({}, 5 + FACTS.beatTicks * PENNANT.beats))[0]!.rot).toBeCloseTo(a, 9);
    expect(cloths(run({ id: 8 }, 5))[0]!.rot).not.toBe(a);
    // the swing is small: within the pick's share of a turn each way
    for (let t = 0; t < FACTS.beatTicks; t++) expect(Math.abs(cloths(run({}, t))[0]!.rot - Math.PI)).toBeLessThanOrEqual(PENNANT.swing * Math.PI * 2 + 1e-9);
  });
  it('goes fainter with a body the rider cannot hit now, by the data\'s share, and lays nothing for a body of no size', () => {
    for (const p of run({ flags: UNTARGETABLE })) expect(p.alpha).toBe(FACTS.untargetableShare);
    expect(run({ size: 0 })).toHaveLength(0);
  });
});

describe('the refresh\'s pulse', () => {
  it('runs from the tick the seam names for the pulse\'s time and no longer; with no such tick there is none', () => {
    expect(pulseOf({}, 100, 12)).toBe(-1);
    expect(pulseOf({ stateSince: 100 }, 99, 12)).toBe(-1);
    expect(pulseOf({ stateSince: 100 }, 100, 12)).toBe(0);
    expect(pulseOf({ stateSince: 100 }, 106, 12)).toBe(0.5);
    expect(pulseOf({ stateSince: 100 }, 112, 12)).toBe(-1);
    expect(pulseOf({ stateSince: 100 }, 106, 0)).toBe(-1);
    expect(motes(run({}, 106))).toHaveLength(0);
    expect(motes(run({ stateSince: 100 }, 99))).toHaveLength(0);
    expect(motes(run({ stateSince: 100 }, 112))).toHaveLength(0);
  });
  it('is lozenges over the cloth, climbing and going out, the cloth longer and whiter while it runs; nothing of it on the floor', () => {
    const early = run({ stateSince: 100 }, 101), late = run({ stateSince: 100 }, 110), rest = run({}, 101);
    for (const parts of [early, late]) {
      const m = motes(parts);
      // each lozenge: its graphite, then its bone within
      expect(m).toHaveLength(PENNANT.motes * 2);
      for (let i = 0; i < m.length; i += 2) {
        expect(m[i]!.colour).toBe(GRAPHITE);
        expect(m[i + 1]!.sx).toBeLessThan(m[i]!.sx);
        expect(m[i + 1]!.x).toBe(m[i]!.x); expect(m[i + 1]!.y).toBe(m[i]!.y);
      }
      // over the staff's top, and so over the body: nothing on the floor
      const top = staff(parts).y - staff(parts).sy / 2;
      for (const p of m) expect(p.y + p.sy / 2).toBeLessThanOrEqual(top + 1e-9);
      for (const p of parts) expect(p.y).toBeLessThan(AT.y - R);
    }
    const y = (parts: Part[]): number => Math.min(...motes(parts).map((p) => p.y));
    expect(y(late)).toBeLessThan(y(early));
    expect(motes(late)[1]!.alpha).toBeLessThan(motes(early)[1]!.alpha);
    // larger lozenges (RULED 6): each is larger than the first sheet's, which carried 0.28 of the mark's size (status.ts, PENNANT.mote's
    // note). THE FLAG (O1416, the lead's ruling of Dec 5, 2026, 4:33 AM MT) lays them at three quarters of the 0.42 they were: still over 0.28
    expect(motes(early)[1]!.sx).toBeGreaterThan(iconSizeL({}, FACTS) * 0.28);
    // the cloth: longer than at rest and whiter, and back toward rest as the pulse goes
    const len = (parts: Part[]): number => cloths(parts)[0]!.sx, col = (parts: Part[]): number => cloths(parts)[2]!.colour;
    expect(len(early)).toBeGreaterThan(len(late));
    expect(len(late)).toBeGreaterThan(len(rest));
    expect(light(col(early))).toBeGreaterThan(light(col(late)));
    expect(light(col(late))).toBeGreaterThan(light(col(rest)));
    // the staff does not move
    expect(staff(early)).toEqual(staff(rest));
  });
});
