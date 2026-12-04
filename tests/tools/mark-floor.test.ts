// The contrast screen of a danger mark against its floor (tools/mark-floor.mjs, tools/lib/mark-floor.mjs; R37).
// The plan's numbers and colours are read from the plan and the data, here as in the tool: none is typed.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { readMarkFloor } from '../../tools/lib/gate2.mjs';
import { COLOUR_NEAR, colourOf, greyOf, hexOf, lawOf, lineOf, luminance, paletteOf, percentileOf, ratioOf, screenOf } from '../../tools/lib/mark-floor.mjs';
import { blank, encodePng } from '../../tools/lib/png.mjs';
import { checkOf, howOf, MARK_FLOOR, pairOf } from '../../tools/mark-floor.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop). A test that names a limit of its own keeps it.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const PLAN = readFileSync(join(ROOT, MARK_FLOOR.plan), 'utf8');
const law = lawOf(PLAN);
const palette = paletteOf(JSON.parse(readFileSync(join(ROOT, MARK_FLOOR.tables), 'utf8')), 'default');
const how = { rim: palette.rim, bright: palette.bright, law };
const WHITE = [255, 255, 255];
const BLACK = [0, 0, 0];

type Picture = { width: number; height: number; data: Uint8Array };
const floorOf = (colour: number[], width = 64, height = 48): Picture => blank(width, height, [...colour, 255]);
const copy = (p: Picture): Picture => ({ width: p.width, height: p.height, data: Uint8Array.from(p.data) });
const put = (p: Picture, x: number, y: number, c: number[]) => { p.data.set([c[0], c[1], c[2], 255], (y * p.width + x) * 4); };
/** A floor with an upright dark edge at x and, where asked, an upright pale edge `gap` to its right. */
function marked(floor: Picture, x: number, gap: number | null, rim = palette.rim, rows = [8, 40]) {
  const out = copy(floor);
  for (let y = rows[0]; y < rows[1]; y++) {
    put(out, x, y, rim);
    if (gap !== null) put(out, x + gap, y, palette.bright);
  }
  return out;
}
const Y = (c: number[]) => luminance(c[0], c[1], c[2]);

describe('the numbers and the colours, read and never typed', () => {
  it('reads the screen from the plan\'s sentence under Paint dimensions and checks', () => {
    const sentence = PLAN.split('\n')[law.line - 1];
    expect(sentence).toContain(`within ${law.near} px`);
    expect(sentence).toContain(`${law.percentile}th-percentile ratio of at least ${law.least}:1`);
    expect(sentence).toContain(`at least ${law.paired * 100}% paired samples`);
    for (const land of law.lands) expect(sentence).toContain(land);
    expect(law.lands).toHaveLength(new Set(law.lands).size);
  });
  it('reads another plan\'s numbers as that plan words them, and says what a plan does not say', () => {
    const other = ['# A plan', '### Paint dimensions and checks', '', 'Take the nearest rendered pale sample within 7 px. Require a 20th-percentile ratio of at least 2.5:1 on LA3, LA4 and the land with the lowest central-floor median luminance (a proof: LA5), at least 80% paired samples.', '### The next'].join('\n');
    expect(lawOf(other)).toEqual({ near: 7, percentile: 20, least: 2.5, paired: 0.8, lands: ['LA3', 'LA4', 'LA5'], line: 4 });
    expect(() => lawOf('# A plan\nno such heading')).toThrow('no heading');
    expect(() => lawOf('### Paint dimensions and checks\nwords\n### The next\nat least 80% paired samples')).toThrow('no line names the paired samples');
    expect(() => lawOf(other.replace('within 7 px', 'close by'))).toThrow('how near a pale sample must be');
  });
  it('reads the two colours of a palette from the plan\'s table as the data holds it', () => {
    const row = PLAN.split('\n').find((l) => l.startsWith('| `default`') && l.includes(`#${hexOf(palette.rim)}`));
    expect(row).toBeDefined();
    expect(row).toContain(`#${hexOf(palette.bright)}`);
    expect(palette.rim).not.toEqual(palette.bright);
    expect(() => paletteOf({ tables: [] }, 'default')).toThrow('0 tables of palettes');
    expect(() => paletteOf(JSON.parse(readFileSync(join(ROOT, MARK_FLOOR.tables), 'utf8')), 'no_such')).toThrow('no row no_such');
    // The palette in use is the data's own setting, and an edge named stands in for the rim alone.
    const own = howOf(ROOT);
    expect(own.palette).toBe(JSON.parse(readFileSync(join(ROOT, MARK_FLOOR.settings), 'utf8'))[MARK_FLOOR.setting].value);
    expect(howOf(ROOT, { edge: 'CE1441' }).rim).toEqual(colourOf('#CE1441'));
    expect(howOf(ROOT, { edge: 'CE1441' }).bright).toEqual(own.bright);
    expect(() => colourOf('red')).toThrow('not a colour');
  });
});

describe('the measure', () => {
  it('reads luminance, grey and ratio as WCAG words them', () => {
    expect(Y(BLACK)).toBe(0);
    expect(Y(WHITE)).toBeCloseTo(1, 12);
    expect(ratioOf(Y(WHITE), Y(BLACK))).toBeCloseTo((1 + 0.05) / 0.05, 9);
    expect(ratioOf(Y(BLACK), Y(WHITE))).toBe(ratioOf(Y(WHITE), Y(BLACK)));
    // A grey is its own grey, and a colour's grey has the colour's luminance to within a step of 255.
    expect(greyOf(128, 128, 128)).toBe(128);
    const g = greyOf(palette.bright[0], palette.bright[1], palette.bright[2]);
    expect(Math.abs(luminance(g, g, g) - Y(palette.bright))).toBeLessThan(luminance(g + 1, g + 1, g + 1) - luminance(g, g, g));
  });
  it('takes a percentile between neighbours by a straight line', () => {
    expect(percentileOf([5, 1, 4, 2, 3], 50)).toBe(3);
    expect(percentileOf([1, 2, 3, 4, 5], 10)).toBeCloseTo(1.4, 12);
    expect(percentileOf([7], 10)).toBe(7);
    expect(percentileOf([], 10)).toBeNaN();
  });
  it('holds each dark pixel against the floor under it, and passes a dark edge on a pale floor', () => {
    const floor = floorOf(WHITE);
    const r = screenOf(marked(floor, 20, 1), floor, how);
    expect(r.dark).toBe(32);
    expect(r.pale).toBe(32);
    expect(r.paired).toBe(1);
    expect(r.colour).toBeCloseTo(Math.max(ratioOf(Y(WHITE), Y(palette.rim)), ratioOf(Y(WHITE), Y(palette.bright))), 9);
    expect(r.colour).toBeGreaterThanOrEqual(law.least);
    expect(r.passed).toBe(true);
    expect(r.faults).toEqual([]);
  });
  it('takes the stronger of the dark and the pale ratio where a pale pixel is near, and the dark alone where none is', () => {
    // A floor nearly as dark as the edge: the dark edge alone does not show, the pale edge beside it does.
    const dim = palette.rim.map((v) => v + COLOUR_NEAR + 6);
    const floor = floorOf(dim);
    const alone = screenOf(marked(floor, 20, null), floor, how);
    expect(alone.paired).toBe(0);
    expect(alone.colour).toBeCloseTo(ratioOf(Y(dim), Y(palette.rim)), 9);
    expect(alone.colour).toBeLessThan(law.least);
    expect(alone.passed).toBe(false);
    expect(alone.faults.join(' ')).toMatch(/percentile in colour.*percentile in grey.*0\.0% of the dark edge/);
    const lit = screenOf(marked(floor, 20, 1), floor, how);
    expect(lit.colour).toBeCloseTo(ratioOf(Y(dim), Y(palette.bright)), 9);
    expect(lit.passed).toBe(true);
  });
  it('pairs a dark pixel with a pale one at the plan\'s distance and not a pixel farther', () => {
    const floor = floorOf(WHITE);
    const at = screenOf(marked(floor, 20, law.near), floor, how);
    expect(at.paired).toBe(1);
    const past = screenOf(marked(floor, 20, law.near + 1), floor, how);
    // Only the rows whose own row holds the pale pixel a step too far: a pale pixel of another row is farther still.
    expect(past.paired).toBe(0);
    expect(past.faults.join(' ')).toContain(`within ${law.near} px, under ${law.paired * 100}%`);
    // The share is the plan's: paired rows over all the rows.
    const some = marked(floor, 20, null);
    for (let y = 8; y < 24; y++) put(some, 21, y, palette.bright);
    const half = screenOf(some, floor, how);
    expect(half.paired).toBeGreaterThan(0.5);
    expect(half.paired).toBeLessThan(law.paired);
    expect(half.passed).toBe(false);
  });
  it('counts only what the marks changed, within the tolerance of a colour', () => {
    const floor = floorOf(WHITE);
    // A body pixel of the edge's own colour that stands in both stills is no part of a mark.
    put(floor, 50, 5, palette.rim);
    const out = marked(floor, 20, 1);
    expect(screenOf(out, floor, how).dark).toBe(32);
    put(out, 21, 5, palette.rim.map((v) => v + COLOUR_NEAR));
    put(out, 22, 5, palette.rim.map((v) => v + COLOUR_NEAR + 1));
    expect(screenOf(out, floor, how).dark).toBe(33);
  });
  it('fails by name with no dark pixel, a weak edge, and stills of two sizes', () => {
    const floor = floorOf(WHITE);
    const none = screenOf(copy(floor), floor, how);
    expect(none.passed).toBe(false);
    expect(none.faults[0]).toContain(`no pixel of the dark edge #${hexOf(palette.rim)}`);
    // An edge of another colour than the palette's is held as itself: a pale edge on a pale floor fails.
    const weak = palette.bright.map((v) => Math.max(0, v - COLOUR_NEAR - 1));
    const r = screenOf(marked(floor, 20, 1, weak), floor, { ...how, rim: weak });
    expect(r.colour).toBeCloseTo(Math.max(ratioOf(Y(WHITE), Y(weak)), ratioOf(Y(WHITE), Y(palette.bright))), 9);
    expect(r.passed).toBe(false);
    expect(lineOf('a still', 'default', weak, law, r)).toMatch(new RegExp(`^FAIL {2}a still: palette default, outer edge #${hexOf(weak)}; dark edge 32 px`));
    expect(() => screenOf(floorOf(WHITE, 10, 10), floor, how)).toThrow('not of one size');
  });
});

describe('the check of the list and the gate\'s line FLOOR', () => {
  const work = mkdtempSync(join(tmpdir(), 'mark-floor-'));
  afterAll(() => rmSync(work, { recursive: true, force: true }));
  const floor = floorOf(WHITE);
  const save = (name: string, p: Picture) => { const f = join(work, name); writeFileSync(f, encodePng(p)); return f; };
  const good = { marked: save('good-marked.png', marked(floor, 20, 1)), bare: save('good-bare.png', floor) };
  const bad = { marked: save('bad-marked.png', marked(floor, 20, null)), bare: good.bare };
  const listOf = (name: string, screens: unknown) => { const f = join(work, name); writeFileSync(f, JSON.stringify({ screens })); return f; };
  const line = (record: unknown, code = 1) => readMarkFloor({ built: true, list: 'the list', code, path: 'the record', record, command: 'npm run mark-floor -- --check' });

  it('measures a pair from its files as from its pixels', () => {
    const pair = pairOf(ROOT, good.marked, good.bare);
    expect(pair.result).toEqual(screenOf(marked(floor, 20, 1), floor, how));
    expect(pair.marked.sha256).toMatch(/^[0-9a-f]{64}$/);
  });
  it('reads no list as not built', () => {
    const record = checkOf(ROOT, join(work, 'none.json'));
    expect(record.built).toBe(false);
    expect(readMarkFloor({ built: false, list: 'the list', code: null, path: 'the record', record: null, command: 'x' }).state).toBe('NOT BUILT');
  });
  it('passes when every pair of the list passes, and names the plan\'s lands not in it', () => {
    const first = law.lands[0];
    const record = checkOf(ROOT, listOf('one.json', [{ land: first, ...good }]));
    expect(record.faults).toEqual([]);
    expect(record.screens[0]).toMatchObject({ land: first, there: true, passed: true, palette: 'default', edge: hexOf(palette.rim) });
    expect(record.owed).toEqual(law.lands.slice(1));
    // A land of the plan's with no pair fails nothing and is never a pass: not built for it, by name.
    const read = line(record, 0);
    expect(read.state).toBe('NOT BUILT');
    expect(read.text).toMatch(new RegExp(`^not built for ${law.lands.slice(1).join(', ')}: `));
    expect(read.text).toContain(`1 pair of the list, 1 measured, 1 passed`);
    const all = checkOf(ROOT, listOf('all.json', law.lands.map((land) => ({ land, ...good }))));
    expect(all.owed).toEqual([]);
    expect(line(all, 0).state).toBe('PASS');
    expect(line(all, 0).text).not.toContain('not in the list yet');
    // The command says once how it takes the distance.
    expect(all.note).toContain(`true distance (the plan's "within ${law.near} px")`);
  });
  it('reads a still that is not there as not green, with the words that make it', () => {
    const made = 'node src/world/marks/dev/still.mjs --replay r --steps 1 --painted --interface off';
    const record = checkOf(ROOT, listOf('gone.json', [{ land: 'LA1', marked: join(work, 'no-such.png'), bare: good.bare, made }]));
    expect(record.faults).toHaveLength(1);
    expect(record.faults[0]).toContain(`is not there. Make it: ${made}`);
    const read = line(record);
    expect(read.state).toBe('NOT GREEN');
    expect(read.text).toContain('0 measured');
  });
  it('fails on a pair under the plan\'s numbers, a land twice, a pair with no stills, an edge that is none', () => {
    const record = checkOf(ROOT, listOf('bad.json', [{ land: 'LA1', ...good }, { land: 'LA8', ...bad }, { land: 'LA1', ...good }, { land: 'LA2' }, { marked: 'a', bare: 'b' }, { land: 'LA3', ...good, edge: 'red' }]));
    expect(record.faults).toHaveLength(5);
    expect(record.faults.join(' | ')).toMatch(/LA8: 0\.0% of the dark edge.*LA1: the land stands twice.*LA2: the pair does not name its two stills.*a pair with no land.*LA3: "red" is not a colour/);
    expect(line(record).state).toBe('FAIL');
    // A still that is not there beside a pair that fails is a fail, not a proof not made.
    const mixed = checkOf(ROOT, listOf('mixed.json', [{ land: 'LA8', ...bad }, { land: 'LA1', marked: join(work, 'no-such.png'), bare: good.bare }]));
    expect(line(mixed).state).toBe('FAIL');
    expect(checkOf(ROOT, listOf('empty.json', [])).faults[0]).toContain('holds no list');
  });
  it('fails on a record that is not there, cannot be read, or is green with a failed command', () => {
    expect(line(null).state).toBe('FAIL');
    expect(line({ fault: 'no JSON' }).state).toBe('FAIL');
    const record = checkOf(ROOT, listOf('green.json', law.lands.map((land) => ({ land, ...good }))));
    expect(line(record, 1).state).toBe('FAIL');
    expect(line({ ...record, screens: [] }, 0).state).toBe('FAIL');
  });
});
