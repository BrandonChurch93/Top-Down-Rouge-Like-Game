// THE MARKS' NUMBERS, ASKED OF THE READERS THEMSELVES (numbers.ts): what each reader says, what it holds
// from one asking to the next, and what it says where the data or the word handed names none. MARKS 219,
// found by the mutation sweep of numbers.ts (the keeper's rows O2686 and O2699): the fast tests of the marks'
// list reach these readers through `hazard` and read pictures, not the numbers; a copy of the file with a
// share multiplied where it is divided, or with a look that is never set, passes every one of them.
//
// THE LAW (the file's own words over each reader, and the plan's where it is named):
//   - paintNumbers: one set for each pair of the two settings a player can turn, held; with neither handed,
//     the settings' own start; "A word of the sink that the plan's table does not hold never throws a
//     picture away: the setting's own start is painted and the word is said once";
//   - the wash's two strengths are the plan's per cents as shares, Highlight Enemy Attacks adds its own per
//     cent to the first; a cone's side is the plan's degrees in radians;
//   - paintLook, edgeLook: "given one, sets it": the look said is the look set, and the numbers asked after
//     are of that look; "The look `plan` wears the plan's rim always";
//   - flashes: by the word handed, else the setting's start;
//   - the fronts: a Disk's fill "(0.17 + 1.10 x progress) / 1.35" and a Cone's arc "(0.25 + 0.46 x progress)
//     / 0.71" by the data's names (GAME-PLAN-settings.md l.135); a shockwave's "r = 1.18 + 4.64 * f" on a
//     card of 6 L, and a ring's as a share of the band "from 1 L to 6 L" (l.136, the fixture's); a share of
//     the tell under none is none and over one is one;
//   - auraInnerOf: the picks' word under the name where it is a colour, else the aura's own, else the cue's;
//   - landDust: a land's own where its road is read, else land 1's, "Never a throw"; a tone lit has "each of
//     its three channels raised by one factor ..., none past the full";
//   - gustCard, fuseCard, diveDescentTicks: the card's own numbers, held, "never a throw";
//   - chevronStep, chevronStepAfter: the last of the plan's three steps the share has reached (the first
//     before any), and the step after it (the whole after the last);
//   - trackGhost: a land's own strength, and with no land told "the strength the most lands share (of two
//     that share alike the fainter)";
//   - sweepLiveOver: "with the rest ... under it, the two leave of the floor what the core's colour at the
//     named strength leaves"; nothing where the rest's own strength is that strength or more.
//
// NO PAINTER IS CHANGED: a held law, not a cure. The test reads the data by the data's own readers and by
// the names numbers.ts reads it by, and does the sums itself; the fixture's four numbers of a shockwave are
// the plan's words and are said here as it says them. The words handed (a palette no table holds, a land
// that is none, picks made by hand) are the test's own.
// FOUND BY THE MUTATION SWEEP (Dec 10, 2026; out/work/marks/a20/results/numbers.ts.jsonl): of 265 changed
// copies of numbers.ts, 146 failed a fast test of the marks' list that reaches the file, 2 ran out of time
// (l.277 and l.973), 114 passed every one and 3 stood on lines no fast test reaches (l.903, l.920, l.1681:
// what a reader says where the data throws). No fault of paint is found by it: the 117 are laws no fast test
// held, not laws broken.
//
// MEASURED (out/work/marks/a20/results/numbers.ts.kill.jsonl; each of the 117 laid in a copy of the tree and
// this file and numbers-none.test.ts alone run on it): both green at their first run on the true file. 97 of
// the 117 fail a test of the two (the first test named red is this file's for 64 and the other's for 33); this
// file alone, at its first writing, failed 167 of all 265. 20 live:
//   l.37 (`i < 0` to `i <= 0`), 1: differs only on a table whose first head is one of the four columns'.
//   l.203, l.209, l.253, 5 (the start's set kept apart, its test turned off or its keeping taken out), and
//     l.1358, l.1674, 2 (a reader's kept answer never found): what is said is the same, asked twice or once;
//     only the work differs.
//   l.272, 2 (`<` to `<=`, `>` to `>=` in the clamp): the two differ only at none and at one, where the
//     clamp says the number itself.
//   l.1368 (`<` to `<=`), 1: two strengths of one map are never the same. l.1375, 1 (`typeof land ===
//     'string'` to true): a map of words holds nothing under a thing that is no word.
//   l.1534, 1 (`SWEEP.liveOf === 'full'` to false): the constant is not `full`; the other arm is the one read.
//   l.122, l.526 (2), l.973, l.998, l.1227, l.1521, 7: a sum inside a constant of a look (the glow's reach,
//     the patch's run, a share of a lane): the data's own numbers, read by pictures. NOT ASKED HERE; the slow
//     tests of the list are asked of them in the record's block (MARKS 219).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { kitCardNumber, kitNumber, planTable, proseNumber, rosters, settingFlag, settingNumber, settingOfLand, settingWord, views } from '../../../src/data/index';
import {
  AURA_HOWL_INNER_NAME, AURA_INNER_NAME, DIVE, DUST_TONE, FUSE, GUST, LAND_DUST, NEUTRAL, SWEEP,
  auraInnerOf, chevronStep, chevronStepAfter, coneShare, dangerPalette, diskShare, diveDescentTicks, edgeLook, flashes, fuseCard,
  gustCard, landDust, paintLook, paintNumbers, ringShare, shockShare, sweepLiveOver, trackGhost, trackSurroundL,
} from '../../../src/world/marks/numbers';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const CLOSE = 12;
const PER_CENT = 100;
const LOOK_AT_START = paintLook();
const EDGE_AT_START = edgeLook();
const OWN = settingWord('danger_mark_palette');
/** The fixture's law of a shockwave, as the plan says it (GAME-PLAN-settings.md l.136): "r = 1.18 + 4.64 * f" on a card of 6 L whose band runs from 1 L. */
const FIXTURE = { from: 1.18, run: 4.64, card: 6, hole: 1 };

/** The names of the plan's table of danger palettes, and each one's four cells, read by the test itself. */
function paletteRows(): { name: string; cells: Record<'rim' | 'core' | 'fill' | 'bright', string> }[] {
  const out: { name: string; cells: Record<'rim' | 'core' | 'fill' | 'bright', string> }[] = [];
  for (const table of planTable('GAME-PLAN-settings').tables) {
    if (!(table.header[0] ?? '').includes('danger_mark_palette')) continue;
    const at = (word: string): number => table.header.findIndex((h) => h.startsWith(word));
    for (const row of table.rows) {
      const name = /`([^`]+)`/.exec(row[0] ?? '');
      if (!name) continue;
      out.push({ name: name[1]!, cells: { rim: row[at('Dark outer rim')]!, core: row[at('Core stroke')]!, fill: row[at('Translucent fill')]!, bright: row[at('Bright interior motion')]! } });
    }
  }
  return out;
}
const hex = (cell: string): number => Number.parseInt(/#([0-9A-Fa-f]{6})/.exec(cell)![1]!, 16);
const channels = (rgb: number): [number, number, number] => [(rgb >> 16) & 255, (rgb >> 8) & 255, rgb & 255];

describe('MARKS 219: the paint\'s numbers (numbers.ts, paintNumbers, dangerPalette), found by the mutation sweep', () => {
  afterEach(() => { paintLook(LOOK_AT_START); edgeLook(EDGE_AT_START); vi.restoreAllMocks(); });

  it('the plan\'s table of danger palettes: each name\'s four colours are its row\'s, and a name it does not hold is thrown', () => {
    const rows = paletteRows();
    expect(rows.length).toBeGreaterThan(1);
    expect(rows.map((r) => r.name)).toContain(OWN);
    for (const { name, cells } of rows) {
      expect(dangerPalette(name), name).toEqual({ rim: hex(cells.rim), core: hex(cells.core), fill: hex(cells.fill), bright: hex(cells.bright) });
    }
    expect(() => dangerPalette('no palette of the plan')).toThrow();
  });

  it('one set for each pair of the two settings, held; with neither handed the settings\' own start', () => {
    const start = paintNumbers();
    expect(paintNumbers(), 'held').toBe(start);
    expect(paintNumbers(settingFlag('highlight_enemy_attacks'), OWN), 'the start by its two words is the same set').toBe(start);
    expect(start.highlight).toBe(settingFlag('highlight_enemy_attacks'));
    expect(start.palette).toEqual(dangerPalette(OWN));
    const sets = new Set<unknown>();
    for (const { name } of paletteRows()) {
      for (const highlight of [false, true]) {
        const n = paintNumbers(highlight, name);
        expect(paintNumbers(highlight, name), `${name}, ${highlight}: held`).toBe(n);
        expect(n.highlight, `${name}, ${highlight}`).toBe(highlight);
        expect(n.palette, `${name}, ${highlight}`).toEqual(dangerPalette(name));
        sets.add(n);
      }
      expect(paintNumbers(undefined, name).highlight, `${name}: the flag not handed is the setting's`).toBe(settingFlag('highlight_enemy_attacks'));
    }
    expect(sets.size, 'a set of its own for each pair').toBe(paletteRows().length * 2);
    expect(paintNumbers(true).palette, 'the word not handed is the setting\'s').toEqual(dangerPalette(OWN));
    expect(paintNumbers(), 'the start is still the start after the others were asked').toBe(start);
  });

  it('the wash\'s strengths are the plan\'s per cents as shares, Highlight adds its own to the first; a cone\'s side is the plan\'s degrees', () => {
    const from = proseNumber('mark_fill_from_pct');
    const release = proseNumber('mark_fill_release_pct');
    const add = proseNumber('highlight_mark_fill_add_pct');
    expect(from).toBeGreaterThan(0);
    expect(release).toBeGreaterThan(from);
    expect(add).toBeGreaterThan(0);
    const plain = paintNumbers(false, OWN);
    const lit = paintNumbers(true, OWN);
    expect(plain.washFrom).toBeCloseTo(from / PER_CENT, CLOSE);
    expect(lit.washFrom).toBeCloseTo((from + add) / PER_CENT, CLOSE);
    for (const n of [plain, lit]) {
      expect(n.washClimb).toBeCloseTo((release - from) / PER_CENT, CLOSE);
      expect((n.coneSideRad * 180) / Math.PI).toBeCloseTo(proseNumber('cone_arc_side_deg'), CLOSE);
      expect(n.outsetL).toBe(settingNumber('mark_paint_outset_L'));
      expect(n.stripeStrength).toBe(proseNumber('core_stroke_strength'));
    }
    expect(plain.washFrom + plain.washClimb, 'the wash at release is the plan\'s per cent').toBeCloseTo(release / PER_CENT, CLOSE);
  });

  it('a word of the sink that the table does not hold: the setting\'s own set is painted, nothing is thrown, and the word is said once', () => {
    const said = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const word = 'a palette no table holds';
    for (const highlight of [false, true]) {
      const own = paintNumbers(highlight, OWN);
      expect(paintNumbers(highlight, word), `highlight ${highlight}`).toBe(own);
      expect(paintNumbers(highlight, word), `highlight ${highlight}, asked again`).toBe(own);
    }
    expect(said.mock.calls.length, 'once for each of the two sets, not at every asking').toBe(2);
    for (const call of said.mock.calls) expect(String(call[0])).toContain(word);
    expect(paintNumbers(undefined, 'another no table holds')).toBe(paintNumbers(undefined, OWN));
    expect(said.mock.calls.length).toBe(3);
  });

  it('paintLook: the look said is the look set, and the numbers asked after are of that look, also the start\'s', () => {
    expect(paintLook()).toBe(LOOK_AT_START);
    const other = LOOK_AT_START === 'approved' ? 'plan' : 'approved';
    const before = paintNumbers();
    const beforeNamed = paintNumbers(true, OWN);
    expect(paintLook(LOOK_AT_START), 'the same look set again').toBe(LOOK_AT_START);
    expect(paintNumbers(), 'the same look set again makes nothing anew').toBe(before);
    expect(paintLook(other)).toBe(other);
    expect(paintLook(), 'it stays set').toBe(other);
    const after = paintNumbers();
    expect(after, 'the start\'s set is made anew').not.toBe(before);
    expect(paintNumbers(true, OWN), 'and every other').not.toBe(beforeNamed);
    const [approved, plan] = LOOK_AT_START === 'approved' ? [before, after] : [after, before];
    // The look `plan`: as the plan words it. No glow, the lanes' ends round, the core at the plan's stroke strength.
    expect(plan.glowMost).toBe(0);
    expect(plan.squareLanes).toBe(false);
    expect(plan.coreStrength).toBe(proseNumber('core_stroke_strength'));
    expect(plan.edge).toBe(plan.palette.rim);
    // The look `approved`: the approved picture's.
    expect(approved.glowMost).toBeGreaterThan(0);
    expect(approved.squareLanes).toBe(true);
    expect(approved.coreStrength).not.toBe(proseNumber('core_stroke_strength'));
    expect(paintLook(LOOK_AT_START)).toBe(LOOK_AT_START);
    expect(paintNumbers()).toEqual(before);
  });

  it('the start is the two settings\' own, whichever asking makes the first set after a look is set', () => {
    const flag = settingFlag('highlight_enemy_attacks');
    const other = LOOK_AT_START === 'approved' ? 'plan' : 'approved';
    const another = paletteRows().find((r) => r.name !== OWN)!.name;
    expect(dangerPalette(another)).not.toEqual(dangerPalette(OWN));
    // Every set is thrown away by a look set and set back.
    const anew = (): void => { paintLook(other); paintLook(LOOK_AT_START); };
    anew();
    const turned = paintNumbers(!flag);
    expect(turned.highlight).toBe(!flag);
    expect(paintNumbers().highlight, 'after the flag alone was handed').toBe(flag);
    expect(paintNumbers(!flag), 'the turned set is held').toBe(turned);
    expect(paintNumbers().highlight, 'after the held one was asked again').toBe(flag);
    anew();
    const named = paintNumbers(undefined, another);
    expect(named.palette).toEqual(dangerPalette(another));
    expect(paintNumbers().palette, 'after the word alone was handed').toEqual(dangerPalette(OWN));
    expect(paintNumbers(undefined, another), 'the named set is held').toBe(named);
    expect(paintNumbers().palette, 'after the held one was asked again').toEqual(dangerPalette(OWN));
    anew();
    paintNumbers(!flag, another);
    expect(paintNumbers().highlight, 'after both were handed').toBe(flag);
    expect(paintNumbers().palette, 'after both were handed').toEqual(dangerPalette(OWN));
    anew();
    const start = paintNumbers(flag, OWN);
    expect(paintNumbers(), 'the settings\' own two handed by word make the start\'s set').toBe(start);
  });

  it('edgeLook: the edge said is the edge set, and the numbers asked after wear it; the look `plan` wears the plan\'s rim always', () => {
    paintLook('approved');
    expect(edgeLook('plan')).toBe('plan');
    const plain = paintNumbers();
    expect(plain.edge).toBe(plain.palette.rim);
    expect(edgeLook('plan'), 'the same edge set again').toBe('plan');
    expect(paintNumbers(), 'the same edge set again makes nothing anew').toBe(plain);
    expect(edgeLook('approved')).toBe('approved');
    expect(edgeLook(), 'it stays set').toBe('approved');
    const crimson = paintNumbers();
    expect(crimson, 'the start\'s set is made anew').not.toBe(plain);
    expect(crimson.edge, 'the approved picture\'s edge is not the plan\'s rim').not.toBe(crimson.palette.rim);
    expect({ ...crimson, edge: plain.edge }, 'nothing but the edge differs').toEqual(plain);
    paintLook('plan');
    const planned = paintNumbers();
    expect(planned.edge, 'the look `plan` with the approved edge set').toBe(planned.palette.rim);
    expect(edgeLook('plan')).toBe('plan');
    expect(paintNumbers().edge).toBe(planned.palette.rim);
  });

  it('flashes: by the word handed, else the setting\'s start', () => {
    expect(flashes('on')).toBe(true);
    expect(flashes('off')).toBe(false);
    expect(flashes('ON')).toBe(false);
    expect(flashes('')).toBe(false);
    expect(flashes()).toBe(flashes(settingWord('flashing')));
    expect(['on', 'off']).toContain(settingWord('flashing'));
  });
});

describe('MARKS 219: the laws of the fronts (numbers.ts, diskShare, coneShare, shockShare, ringShare)', () => {
  const laws: { name: string; share: (p: number) => number; from: number; run: number; of: number }[] = [
    { name: 'a Disk\'s fill', share: diskShare, from: proseNumber('disk_front_from'), run: proseNumber('disk_front_run'), of: proseNumber('disk_front_of') },
    { name: 'a Cone\'s arc', share: coneShare, from: proseNumber('cone_front_from'), run: proseNumber('cone_front_run'), of: proseNumber('cone_front_of') },
    { name: 'a shockwave\'s fill', share: shockShare, from: FIXTURE.from, run: FIXTURE.run, of: FIXTURE.card },
    { name: 'a ring\'s fill, across its band', share: ringShare, from: FIXTURE.from - FIXTURE.hole, run: FIXTURE.run, of: FIXTURE.card - FIXTURE.hole },
  ];
  for (const { name, share, from, run, of } of laws) {
    it(`${name}: (from + run x progress) / of, and a share of the tell under none is none, over one is one`, () => {
      expect(from).toBeGreaterThan(0);
      expect(run).toBeGreaterThan(0);
      expect(of).toBeGreaterThanOrEqual(from + run - 1e-9);
      for (const p of [0, 0.1, 0.25, 0.5, 0.9, 1]) expect(share(p), `share ${p}`).toBeCloseTo((from + run * p) / of, CLOSE);
      expect(share(0)).toBeGreaterThan(0);
      expect(share(1)).toBeLessThanOrEqual(1 + 1e-9);
      expect(share(-0.5)).toBe(share(0));
      expect(share(Number.NEGATIVE_INFINITY)).toBe(share(0));
      expect(share(1.5)).toBe(share(1));
      expect(share(Number.POSITIVE_INFINITY)).toBe(share(1));
    });
  }
});

describe('MARKS 219: the readers that never throw (numbers.ts)', () => {
  it('auraInnerOf: the picks\' word under the name where it is a colour, else the aura\'s own, else the cue\'s', () => {
    const cue = NEUTRAL.inner;
    const pick = (word: unknown): { value: unknown } => ({ value: word });
    expect(auraInnerOf({})).toBe(cue);
    expect(auraInnerOf({ [AURA_INNER_NAME]: pick('#A1B2C3') })).toBe(0xa1b2c3);
    expect(auraInnerOf({ [AURA_INNER_NAME]: pick('#a1b2c3') })).toBe(0xa1b2c3);
    for (const bad of ['#A1B2C', '#A1B2C3D', 'A1B2C3', ' #A1B2C3', '#A1B2CG', 'red', '', 0xa1b2c3, null, undefined, {}]) {
      expect(auraInnerOf({ [AURA_INNER_NAME]: pick(bad) }), `the word ${String(bad)}`).toBe(cue);
    }
    for (const bad of [null, undefined, '#A1B2C3', 7, true]) expect(auraInnerOf({ [AURA_INNER_NAME]: bad }), `a pick that is ${String(bad)}`).toBe(cue);
    // An aura that says which it is.
    const own = AURA_HOWL_INNER_NAME;
    expect(auraInnerOf({ [own]: pick('#102030'), [AURA_INNER_NAME]: pick('#A1B2C3') }, own)).toBe(0x102030);
    expect(auraInnerOf({ [AURA_INNER_NAME]: pick('#A1B2C3') }, own), 'its own word missing: the aura\'s').toBe(0xa1b2c3);
    expect(auraInnerOf({ [own]: pick('no colour'), [AURA_INNER_NAME]: pick('#A1B2C3') }, own), 'its own word no colour: the aura\'s').toBe(0xa1b2c3);
    expect(auraInnerOf({ [own]: pick('no colour') }, own), 'neither: the cue\'s').toBe(cue);
    expect(auraInnerOf({}, own)).toBe(cue);
  });

  it('landDust: a land\'s own where its road is read, else land 1\'s, whatever is handed; a tone lit is each channel by one factor, none past the full', () => {
    const one = LAND_DUST.LA1!;
    expect(landDust('LA1')).toBe(one);
    for (const code of Object.keys(LAND_DUST)) expect(landDust(code)).toBe(LAND_DUST[code]);
    for (const none of [undefined, '', 'LA9', 'la1', 'toString', 'constructor', 'hasOwnProperty', '__proto__']) expect(landDust(none), `the land ${String(none)}`).toBe(one);
    expect(landDust(1 as unknown as string)).toBe(one);
    // A second land, laid here by the test's own hand for the day a land's road is read: its own for its
    // word, land 1's still for every other and for a thing that is no word.
    const table = LAND_DUST as Record<string, (typeof LAND_DUST)[string]>;
    const second = { ...one };
    table.T4 = second;
    try {
      expect(landDust('T4')).toBe(second);
      expect(landDust('LA1')).toBe(one);
      expect(landDust('T5')).toBe(one);
      expect(landDust({ toString: () => 'T4' } as unknown as string), 'a thing that is no word').toBe(one);
    } finally {
      delete table.T4;
    }
    expect(landDust('T4')).toBe(one);
    expect(Object.keys(LAND_DUST)).toEqual(['LA1']);
    for (const [code, tone] of Object.entries(LAND_DUST)) {
      const road = channels(tone.road);
      const dust = channels(tone.dust);
      const light = channels(tone.light);
      for (let c = 0; c < 3; c++) {
        expect(dust[c], `${code}: the dust is the road paled toward white`).toBe(Math.round(road[c]! * (1 - DUST_TONE.pale) + 255 * DUST_TONE.pale));
        expect(light[c], `${code}: the light is the dust lit`).toBe(Math.min(255, Math.round(dust[c]! * DUST_TONE.lift)));
      }
      expect(tone.dust).toBeLessThanOrEqual(0xffffff);
      expect(tone.light).toBeLessThanOrEqual(0xffffff);
    }
  });

  it('gustCard and fuseCard: the card\'s own numbers, held', () => {
    const gust = gustCard();
    expect(gust, 'the kit names the gust').not.toBeNull();
    expect(gustCard(), 'held').toBe(gust);
    expect(gust).toEqual({ fromL: kitCardNumber(GUST.card, 'Tell', 'from_L'), toL: kitCardNumber(GUST.card, 'Tell', 'to_L'), deepL: kitCardNumber(GUST.card, 'Strike', 'deep_L') });
    expect(gust!.fromL).toBeGreaterThanOrEqual(0);
    expect(gust!.toL).toBeGreaterThan(gust!.fromL);
    expect(gust!.deepL).toBeGreaterThan(0);
    const fuse = fuseCard();
    expect(fuse, 'the kit names the fuse').not.toBeNull();
    expect(fuseCard(), 'held').toBe(fuse);
    expect(fuse).toEqual({ count: kitNumber(FUSE.card, 'Tell', 'count'), ticks: Math.round(kitCardNumber(FUSE.card, 'Tell', 'time_s') * settingNumber('sim_step_hz')) });
    expect(Number.isInteger(fuse!.count) && fuse!.count > 0).toBe(true);
    expect(Number.isInteger(fuse!.ticks) && fuse!.ticks > 0).toBe(true);
  });

  it('diveDescentTicks and trackSurroundL: the card\'s seconds in the rules\' ticks, the data\'s length, held', () => {
    const cards = views.behaviourAttacks.cards as Record<string, { numbers?: Record<string, number | undefined> } | undefined>;
    const s = cards[DIVE.card]?.numbers?.[DIVE.descent];
    expect(typeof s, 'the data names the descent').toBe('number');
    expect(s as number).toBeGreaterThan(0);
    expect(diveDescentTicks()).toBe(Math.round((s as number) * settingNumber('sim_step_hz')));
    expect(diveDescentTicks()).toBeGreaterThan(0);
    expect(diveDescentTicks()).toBe(diveDescentTicks());
    expect(trackSurroundL()).toBe(settingNumber('bolt_lit_surround_L'));
    expect(trackSurroundL()).toBe(trackSurroundL());
  });

  it('chevronStep and chevronStepAfter: the last of the plan\'s three steps the share has reached, and the step after it', () => {
    const steps = [proseNumber('reduce_motion_mark_step1_pct'), proseNumber('reduce_motion_mark_step2_pct'), proseNumber('reduce_motion_mark_step3_pct')].map((v) => v / PER_CENT);
    expect(steps[0]).toBeLessThan(steps[1]!);
    expect(steps[1]).toBeLessThan(steps[2]!);
    expect(steps[2]).toBeLessThan(1);
    const hair = 1e-9;
    expect(chevronStep(-1), 'before any: the first').toBe(steps[0]);
    expect(chevronStep(Number.NaN), 'no number: the first').toBe(steps[0]);
    expect(chevronStepAfter(-1)).toBe(steps[0]);
    for (let i = 0; i < 3; i++) {
      const next = i < 2 ? steps[i + 1]! : 1;
      expect(chevronStep(steps[i]!), `step ${i}: reached at its own share`).toBe(steps[i]);
      expect(chevronStep((steps[i]! + next) / 2), `step ${i}: held until the next`).toBe(steps[i]);
      expect(chevronStep(next - hair), `step ${i}: a hair before the next`).toBe(steps[i]);
      expect(chevronStepAfter(steps[i]!), `step ${i}: the step after`).toBe(next);
      expect(chevronStepAfter((steps[i]! + next) / 2), `step ${i}: the step after, between`).toBe(next);
      if (i > 0) expect(chevronStepAfter(steps[i]! - hair), `step ${i}: a hair before it, it is the one after`).toBe(steps[i]);
    }
    expect(chevronStep(1)).toBe(steps[2]);
    expect(chevronStep(7)).toBe(steps[2]);
    expect(chevronStepAfter(1)).toBe(1);
    expect(chevronStepAfter(7)).toBe(1);
  });

  it('trackGhost: a land\'s own strength; with no land told, or none the data names, the strength the most lands share, of two alike the fainter', () => {
    expect(rosters.length).toBeGreaterThan(1);
    const shared = new Map<number, number>();
    for (const land of rosters) {
      const own = settingOfLand('bolt_track_ghost_strength', land.code);
      expect(trackGhost(land.code), land.code).toBe(own);
      shared.set(own, (shared.get(own) ?? 0) + 1);
    }
    const most = Math.max(...shared.values());
    const strength = Math.min(...[...shared].filter(([, count]) => count === most).map(([s]) => s));
    expect(shared.size, 'the lands do not all share one strength: the reader has a choice to make').toBeGreaterThan(1);
    expect(trackGhost()).toBe(strength);
    for (const none of ['', 'LA99', 'la1', 'toString']) expect(trackGhost(none), `the land ${none}`).toBe(strength);
    expect(trackGhost(3 as unknown as string)).toBe(strength);
  });

  it('sweepLiveOver: with the rest under it the two leave of the floor what the named strength leaves; nothing where the rest is that strong or stronger', () => {
    const whole = SWEEP.stripeOf.full;
    expect(whole).toBe(1);
    for (const [core, stripe] of [[0.32, 0.5], [0.1, 0.9], [0.05, 0.06], [0, 0.4], [0.32, 1]] as const) {
      const stands = SWEEP.liveOf === 'full' ? whole : stripe;
      const over = sweepLiveOver({ coreStrength: core, stripeStrength: stripe });
      expect(over, `core ${core}, stripe ${stripe}`).toBeGreaterThan(0);
      expect(over).toBeLessThanOrEqual(whole);
      expect((whole - core) * (whole - over), `core ${core}, stripe ${stripe}: what the two leave`).toBeCloseTo(whole - stands, CLOSE);
    }
    if (SWEEP.liveOf !== 'full') {
      for (const [core, stripe] of [[0.5, 0.5], [0.6, 0.5], [1, 0.5], [Number.NaN, 0.5], [0.3, Number.NaN]] as const) {
        expect(sweepLiveOver({ coreStrength: core, stripeStrength: stripe }), `core ${core}, stripe ${stripe}`).toBe(0);
      }
    }
    expect(sweepLiveOver({ coreStrength: 1, stripeStrength: 1 })).toBe(0);
  });
});
