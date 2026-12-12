// NO BODY USES THE DANGER COLOUR, HELD AT THE CUT BY THE PACKER (the keeper's row O3229; the bodies builder's failing
// test tests/world/bodies/danger.test.ts measures the pack's own sheets, this file holds the packer's side).
// THE PLAN: game-plan/GAME-PLAN-settings.md, the body test (l.121), its points (a) to (c) (l.122 to l.124): "It is
// measured when the build cuts its sprites, and recoloured by the same script if it is over the line. Both the
// measure and the recolour are run on the sprite at its final cut size".
// WHAT IS HELD: (1) the rule is read out of the plan's own sentences and is the script's own
// (research/round6/tools/danger_check.py); (2) pipeline/art/lib/danger.mjs answers as the script does, byte for
// byte: against a stored record on every seat, and against the script itself where python3 with numpy and PIL
// stands (the record too is held to the script there); (3) the two words of a part.json, `"dangerTest"` and
// `"dangerExclude"`, and what the packer refuses of them; (4) a box carried from the source to the cut; (5) a part
// that says the word is measured and recoloured at the cut by the packer and its pack says so, and a part that does
// not say it loses no byte.
// No number of the game is typed: the window, the line, the body's alpha, the colours and the push are the plan's,
// read by the lib; the pictures of this file are made from them.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { ROOT, buildAll, readPart } from '../../../pipeline/art/pack.mjs';
import { decodePng, encodePng } from '../../../pipeline/art/lib/png.mjs';
import { BOX_WORD, PLAN_FILE, TEST_WORD, boxesAtCut, dangerRule, dangerWords, heldAtCut, labOf, measure, recolour, rgbOf, roundEven, ruleOf } from '../../../pipeline/art/lib/danger.mjs';
import { RECORD, SCRIPT_DIR, kept, recordPictures, scriptAnswers, scriptStands } from '../../../pipeline/art/dev/danger-script.mjs';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of Dec 4, 1:22 AM MT: at
 * least 60,000 ms for a test that reads a pack, a carried file or decodes pictures). A limit of the machine's
 * time, not an expect of the game.
 */
const FILE_LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

interface Picture { width: number; height: number; data: Uint8Array; boxes?: number[][] }
interface Rule { over: number; window: number; line: number; target: number; colours: number[][]; danger: number[][] }
interface Kept { body: number; hit: number; after: { body: number; hit: number }; sha256: string }

const WORK = join(ROOT, 'out/work/danger-vitest');
const PLAN = readFileSync(join(ROOT, PLAN_FILE), 'utf8');
const SCRIPT = readFileSync(join(ROOT, SCRIPT_DIR, 'danger_check.py'), 'utf8');
const rule = dangerRule(ROOT) as Rule;
const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const STANDS = scriptStands() as boolean;

afterAll(() => rmSync(WORK, { recursive: true, force: true }));

/** A picture of one row: each pixel [r, g, b, a]. */
const row = (...px: number[][]): Picture => ({ width: px.length, height: 1, data: Uint8Array.from(px.flat()) });
const [STROKE, FILL] = rule.colours as [number[], number[]];
/** A colour far from both danger colours (the script's own measure says so below). */
const GREY = [128, 128, 128];
const full = (c: number[]): number[] => [...c, 255];
/** The distance of an sRGB colour from the nearer danger colour, by the lib's own conversion. */
const near = (c: number[]): number => Math.min(...rule.danger.map((d) => Math.hypot(...(labOf(c[0], c[1], c[2]) as number[]).map((v, k) => v - d[k]!))));

describe('the rule of the body test is the plan\'s and the script\'s', () => {
  /** A number the script names, by its name. */
  const named = (name: string): number => Number(new RegExp(`^${name} = ([0-9.]+)$`, 'm').exec(SCRIPT)![1]);

  it('the window, the push, the line, the body\'s alpha and the two colours read out of the plan are the ones the script holds', () => {
    expect(rule.window).toBe(named('DE_WINDOW'));
    expect(rule.target).toBe(named('DE_TARGET'));
    expect(rule.line).toBe(named('MAX_PCT'));
    expect(rule.over).toBe(Number(/body = a\[:, :, 3\] > (\d+)/.exec(SCRIPT)![1]));
    const colours = /^DANGER = \['#([0-9A-F]{6})', '#([0-9A-F]{6})'\]$/m.exec(SCRIPT)!.slice(1).map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)));
    expect(rule.colours).toEqual(colours);
    expect(rule.danger).toEqual(colours.map(([r, g, b]) => labOf(r!, g!, b!)));
  });
  it('the push lies outside the window: a pixel moved is a pixel out', () => {
    expect(rule.target).toBeGreaterThan(rule.window);
  });
  it('a plan without the sentence of the measure, or without the sentence of the remedy, is refused by name: nothing is measured by a number of the lib\'s own', () => {
    const measureAt = PLAN.indexOf('body = alpha over'), remedyAt = PLAN.indexOf('colour pushed straight away');
    expect(Math.min(measureAt, remedyAt)).toBeGreaterThan(0);
    expect(() => ruleOf(PLAN.replace('body = alpha over', 'body = alpha above'))).toThrow(`${PLAN_FILE}: the body test's sentence of the measure`);
    expect(() => ruleOf(PLAN.replace('colour pushed straight away', 'colour moved away'))).toThrow(`${PLAN_FILE}: the body test's sentence of the remedy`);
    expect(ruleOf(PLAN)).toEqual(rule);
  });
});

describe('the conversions are the script\'s: sRGB to CIELAB under D65 and back', () => {
  it('white is all lightness and no colour, black is none, and a grey has no colour', () => {
    const white = labOf(255, 255, 255) as number[], black = labOf(0, 0, 0) as number[], grey = labOf(GREY[0]!, GREY[1]!, GREY[2]!) as number[];
    expect(white[0]).toBeCloseTo(100, 3); expect(black[0]).toBeCloseTo(0, 6);
    for (const c of [white, black, grey]) { expect(c[1]).toBeCloseTo(0, 1); expect(c[2]).toBeCloseTo(0, 1); }
    expect(grey[0]).toBeGreaterThan(black[0]!); expect(grey[0]).toBeLessThan(white[0]!);
  });
  it('a colour taken to CIELAB and back is itself, over a grid of the whole cube and for the two danger colours', () => {
    const step = 17, other: string[] = [];
    for (let r = 0; r <= 255; r += step) for (let g = 0; g <= 255; g += step) for (let b = 0; b <= 255; b += step) {
      const back = rgbOf(...(labOf(r, g, b) as [number, number, number])) as number[];
      if (back[0] !== r || back[1] !== g || back[2] !== b) other.push(`${r},${g},${b} came back ${back.join(',')}`);
    }
    expect(other).toEqual([]);
    for (const c of [STROKE, FILL]) expect(rgbOf(...(labOf(c[0]!, c[1]!, c[2]!) as [number, number, number]))).toEqual(c);
  });
  it('a half is rounded to the even whole number, as the script\'s numpy does, and anything else to the nearer', () => {
    expect([0.5, 1.5, 2.5, 3.5, 254.5].map((v) => roundEven(v))).toEqual([0, 2, 2, 4, 254]);
    expect([0, 0.49, 0.51, 2.4, 2.6, 3, 254.6].map((v) => roundEven(v))).toEqual([0, 0, 1, 2, 3, 3, 255]);
  });
  it('a colour outside what a screen shows is clipped into it: lighter than white is white, darker than black is black, and a colour too strong for the screen comes back with a channel at its end, every channel a whole number from none to full', () => {
    const white = labOf(255, 255, 255) as number[];
    expect(rgbOf(white[0]! + 20, 0, 0)).toEqual([255, 255, 255]);
    expect(rgbOf(-20, 0, 0)).toEqual([0, 0, 0]);
    const mid = (labOf(GREY[0]!, GREY[1]!, GREY[2]!) as number[])[0]!, far = 4 * Math.hypot(...(labOf(STROKE[0]!, STROKE[1]!, STROKE[2]!) as number[]).slice(1));
    for (const [a, b] of [[far, 0], [-far, 0], [0, far], [0, -far]] as [number, number][]) {
      const c = rgbOf(mid, a, b) as number[];
      expect(c.every((v) => Number.isInteger(v) && v >= 0 && v <= 255), `${a},${b}`).toBe(true);
      expect(c.some((v) => v === 0 || v === 255), `${a},${b}`).toBe(true);
      expect(Math.hypot(...(labOf(c[0]!, c[1]!, c[2]!) as number[]).slice(1)), `${a},${b}`).toBeLessThan(far);
    }
  });
});

describe('the measure: body pixels, those in the window, their share', () => {
  it('a pixel is body above the plan\'s alpha and not at it', () => {
    const p = row([...GREY, rule.over], [...GREY, rule.over + 1], [...STROKE, rule.over], [...STROKE, rule.over + 1], [...FILL, 0]);
    expect(measure(p, [], rule)).toEqual({ body: 2, hit: 1, share: 50 });
  });
  it('the stroke and the fill are each in the window, a grey is not, and the share is of the body in percent', () => {
    expect(near(GREY)).toBeGreaterThan(rule.target);
    expect(measure(row(full(STROKE), full(GREY), full(GREY), full(GREY)), [], rule)).toEqual({ body: 4, hit: 1, share: 25 });
    expect(measure(row(full(FILL), full(GREY)), [], rule)).toEqual({ body: 2, hit: 1, share: 50 });
    expect(measure(row(full(GREY), full(GREY)), [], rule)).toEqual({ body: 2, hit: 0, share: 0 });
  });
  it('one body pixel in the window is the whole of its body', () => {
    expect(measure(row(full(STROKE)), [], rule)).toEqual({ body: 1, hit: 1, share: 100 });
    expect(measure(row(full(STROKE), [...GREY, 0]), [], rule)).toEqual({ body: 1, hit: 1, share: 100 });
  });
  it('the window is strictly less (the plan\'s own words): a pixel at exactly the window\'s distance is not in it. Held with a rule made for it: the danger colour is the pixel\'s own colour and the window is none wide', () => {
    for (const c of [STROKE, FILL, GREY]) {
      const own = labOf(c[0]!, c[1]!, c[2]!) as number[];
      expect(measure(row(full(c)), [], { ...rule, danger: [own, own], window: 0 }), c.join(',')).toEqual({ body: 1, hit: 0, share: 0 });
    }
  });
  it('a picture with no body pixel has no share and divides by nothing', () => {
    expect(measure(row([...STROKE, 0], [...FILL, rule.over]), [], rule)).toEqual({ body: 0, hit: 0, share: 0 });
  });
  it('a colour is in the window only while it is nearer than the window to the nearer danger colour: walking away from the stroke one step of red at a time, the count falls where the lib\'s own distance passes the window, and not before', () => {
    const walk: number[][] = [];
    for (let k = 0; STROKE[0]! - k >= 0; k++) walk.push([STROKE[0]! - k, STROKE[1]!, STROKE[2]!]);
    const inside = walk.filter((c) => near(c) < rule.window).length;
    expect(inside).toBeGreaterThan(1); expect(inside).toBeLessThan(walk.length);
    expect(measure(row(...walk.map(full)), [], rule)).toEqual({ body: walk.length, hit: inside, share: (100 * inside) / walk.length });
  });
  it('a pixel inside a box is neither body nor in the window; right and bottom are not in the box', () => {
    const p: Picture = { width: 3, height: 2, data: Uint8Array.from([full(STROKE), full(STROKE), full(GREY), full(STROKE), full(GREY), full(STROKE)].flat()) };
    expect(measure(p, [], rule)).toEqual({ body: 6, hit: 4, share: (100 * 4) / 6 });
    expect(measure(p, [[0, 0, 1, 1]], rule)).toEqual({ body: 5, hit: 3, share: 60 });
    expect(measure(p, [[0, 0, 2, 1]], rule)).toEqual({ body: 4, hit: 2, share: 50 });
    expect(measure(p, [[0, 0, 1, 2]], rule)).toEqual({ body: 4, hit: 2, share: 50 });
    expect(measure(p, [[1, 1, 2, 2], [2, 1, 3, 2]], rule)).toEqual({ body: 4, hit: 3, share: 75 });
    expect(measure(p, [[0, 0, 3, 2]], rule)).toEqual({ body: 0, hit: 0, share: 0 });
  });
});

describe('the recolour: every counted pixel nearer than the push is moved out, and nothing else', () => {
  const p = row(full(STROKE), full(FILL), full(GREY), [...STROKE, rule.over], [...FILL, rule.over + 1], full(STROKE));
  const boxes = [[5, 0, 6, 1]];
  const made = recolour(p, boxes, rule) as Picture;
  const px = (q: Picture, i: number): number[] => [...q.data.slice(i * 4, i * 4 + 4)];

  it('the picture given is not written to, and the one made has its size', () => {
    expect([made.width, made.height, made.data.length]).toEqual([p.width, p.height, p.data.length]);
    expect(made.data).not.toBe(p.data);
    expect(px(p, 0)).toEqual(full(STROKE));
  });
  it('a danger colour on the body is moved to the push or past it, its alpha kept; no pixel of the made picture is left in the window', () => {
    for (const i of [0, 1, 4]) {
      expect(px(made, i)[3]).toBe(px(p, i)[3]);
      expect(near(px(made, i))).toBeGreaterThanOrEqual(rule.target);
    }
    expect(measure(made, boxes, rule)).toEqual({ body: 4, hit: 0, share: 0 });
  });
  it('the lightness is kept: a moved pixel is as light as it was, to a step of the screen\'s own', () => {
    for (const i of [0, 1, 4]) expect(Math.abs((labOf(...(px(made, i).slice(0, 3) as [number, number, number])) as number[])[0]! - (labOf(...(px(p, i).slice(0, 3) as [number, number, number])) as number[])[0]!)).toBeLessThan(1);
  });
  it('a grey, a pixel that is no body and a pixel inside a box keep every byte', () => {
    for (const i of [2, 3, 5]) expect(px(made, i)).toEqual(px(p, i));
  });
  it('a pixel between the window and the push is moved too (the script moves what is nearer than the push, not only what is in the window)', () => {
    const walk: number[][] = [];
    for (let k = 0; STROKE[0]! - k >= 0; k++) walk.push([STROKE[0]! - k, STROKE[1]!, STROKE[2]!]);
    const between = walk.filter((c) => near(c) >= rule.window && near(c) < rule.target), outside = walk.filter((c) => near(c) >= rule.target);
    expect(between.length).toBeGreaterThan(0); expect(outside.length).toBeGreaterThan(0);
    const out = recolour(row(...between.map(full), ...outside.map(full)), [], rule) as Picture;
    between.forEach((c, i) => { expect(px(out, i).slice(0, 3)).not.toEqual(c); expect(near(px(out, i))).toBeGreaterThanOrEqual(rule.target); });
    outside.forEach((c, i) => expect(px(out, between.length + i).slice(0, 3)).toEqual(c));
  });
  it('a pixel at exactly the push\'s distance is not moved: only what is nearer is. Held with a rule made for it: the danger colour is the pixel\'s own colour and the push is none far', () => {
    for (const c of [STROKE, FILL]) {
      const own = labOf(c[0]!, c[1]!, c[2]!) as number[];
      expect([...(recolour(row(full(c)), [], { ...rule, danger: [own, own], target: 0 }) as Picture).data], c.join(',')).toEqual(full(c));
    }
  });
  it('a pixel that IS a danger colour has no direction of its own and goes towards grey: it comes out less coloured than it was', () => {
    const chroma = (c: number[]): number => Math.hypot(...(labOf(c[0]!, c[1]!, c[2]!) as number[]).slice(1));
    for (const i of [0, 1]) expect(chroma(px(made, i))).toBeLessThan(chroma(px(p, i)));
  });
});

describe('the lib answers as the plan\'s script does, byte for byte', () => {
  const pictures = recordPictures(rule) as Picture[];
  const record = JSON.parse(readFileSync(join(ROOT, RECORD), 'utf8')) as { made: string; script: string; scriptSha256: string; pictures: Kept[] };
  /** What the lib says of a picture, in the record's own form. */
  const ours = (p: Picture): Kept => {
    const m = measure(p, p.boxes ?? [], rule) as { body: number; hit: number }, r = recolour(p, p.boxes ?? [], rule) as Picture, a = measure(r, p.boxes ?? [], rule) as { body: number; hit: number };
    return { body: m.body, hit: m.hit, after: { body: a.body, hit: a.hit }, sha256: sha(r.data) };
  };

  it('the record\'s pictures hold what the record is for: body and no body, pixels in the window and out of it, a picture with boxes, and one that the recolour cannot leave as it was', () => {
    expect(pictures.length).toBeGreaterThan(2);
    expect(pictures.some((p) => (p.boxes ?? []).length > 1)).toBe(true);
    for (const [i, p] of pictures.entries()) {
      const k = record.pictures[i]!;
      expect(k.body, `picture ${i}`).toBeGreaterThan(0); expect(k.body, `picture ${i}`).toBeLessThan(p.width * p.height);
      expect(k.hit, `picture ${i}`).toBeGreaterThan(0);
      expect(k.after.hit, `picture ${i}`).toBeLessThan(k.hit);
      expect(k.sha256, `picture ${i}`).not.toBe(sha(p.data));
    }
    expect(record.pictures.some((k) => k.hit < k.body)).toBe(true);
  });
  it('on every seat: the lib\'s counts before and after and the bytes of its recolour are the stored record\'s, picture for picture', () => {
    expect(record.pictures.length).toBe(pictures.length);
    expect(pictures.map(ours)).toEqual(record.pictures);
  });
  it('the record names the script it was made by, and that script is the one that lies in the tree', () => {
    expect(record.script).toBe(`${SCRIPT_DIR}/danger_check.py`);
    expect(record.scriptSha256).toBe(sha(new TextEncoder().encode(SCRIPT)));
  });
  it.skipIf(!STANDS)('where python3 with numpy and PIL stands: the script itself, asked now, gives the stored record', () => {
    const answers = scriptAnswers(pictures, join(WORK, 'record'), ROOT) as unknown[];
    expect(answers.map((a) => kept(a))).toEqual(record.pictures);
  });
  it.skipIf(!STANDS)('where python3 with numpy and PIL stands: on the frames of a body of the game as the packer cuts them, with and without a box, the script and the lib give the same counts and the same bytes', () => {
    const src = join(WORK, 'cut-src');
    rmSync(src, { recursive: true, force: true }); mkdirSync(src, { recursive: true });
    cpSync(join(ROOT, 'assets-src/body-la1-boar-raider'), join(src, 'body-la1-boar-raider'), { recursive: true });
    // The body is cut here AS ITS PAINTER LEFT IT: the copy says the word no more, so the packer recolours nothing
    // and what the script and the lib are asked is a recolour that moves pixels (asserted below).
    const manifest = join(src, 'body-la1-boar-raider/part.json');
    const { [TEST_WORD]: said, ...silent } = JSON.parse(readFileSync(manifest, 'utf8')) as Record<string, unknown>;
    expect(said, 'the body of the game says the word in its own part.json').toBe(true);
    writeFileSync(manifest, JSON.stringify(silent));
    const built = buildAll({ src, format: 'png' }) as { faults: string[]; packs: Map<string, { files: Map<string, Uint8Array>; json: { sheets: { file: string }[]; frames: Record<string, { sheet: number; x: number; y: number; w: number; h: number }> } }> };
    expect(built.faults).toEqual([]);
    const cuts: Picture[] = [];
    for (const { files, json } of built.packs.values()) {
      const sheets = json.sheets.map((s) => decodePng(files.get(s.file)!, s.file) as Picture);
      for (const f of Object.values(json.frames)) {
        const s = sheets[f.sheet]!, data = new Uint8Array(f.w * f.h * 4);
        for (let y = 0; y < f.h; y++) data.set(s.data.subarray(((f.y + y) * s.width + f.x) * 4, ((f.y + y) * s.width + f.x + f.w) * 4), y * f.w * 4);
        cuts.push({ width: f.w, height: f.h, data, boxes: [] });
        cuts.push({ width: f.w, height: f.h, data, boxes: [[Math.floor(f.w / 4), Math.floor(f.h / 4), Math.ceil((3 * f.w) / 4), Math.ceil((3 * f.h) / 4)]] });
      }
    }
    expect(cuts.length).toBeGreaterThan(2);
    const answers = scriptAnswers(cuts, join(WORK, 'cuts'), ROOT) as unknown[];
    const over = cuts.filter((p) => (measure(p, p.boxes ?? [], rule) as { share: number }).share > rule.line).length;
    expect(over, 'the body holds frames over the line as its painter left it: the comparison is of a recolour that moves pixels').toBeGreaterThan(0);
    expect(cuts.map(ours)).toEqual(answers.map((a) => kept(a)));
    rmSync(src, { recursive: true, force: true });
  });
});

describe('the two words of a part.json', () => {
  const good = (): Record<string, unknown> => ({ part: 'thing', pack: 'test', [TEST_WORD]: true, frames: [{ name: 'a', file: 'a.png', [BOX_WORD]: [[0, 0, 4, 4], [10, 2, 12, 9]] }, { name: 'b', file: 'b.png' }, { name: 'c', sheet: 'c.png', grid: '2x1' }] });
  const withFrame = (f: Record<string, unknown>, top: Record<string, unknown> = {}): Record<string, unknown> => ({ ...good(), ...top, frames: [{ name: 'a', file: 'a.png', ...f }] });
  const BOXES = `the frame a: "${BOX_WORD}" is a list of boxes [left, top, right, bottom] in the pixels of the frame's own source picture: whole numbers from 0, left under right and top under bottom`;

  it('a part that says the test, with boxes on one frame of a file, has no fault; nor has a part that says neither word', () => {
    expect(dangerWords(good())).toEqual([]);
    expect(dangerWords({ part: 'thing', frames: [{ name: 'a', file: 'a.png' }] })).toEqual([]);
    expect(dangerWords({ part: 'thing' })).toEqual([]);
    expect(dangerWords({ part: 'thing', frames: [null, 'a'] })).toEqual([]);
  });
  it('"dangerTest" may only be true: false, a word or a number is refused by name', () => {
    for (const v of [false, 'yes', 1, null]) expect(dangerWords({ part: 'thing', [TEST_WORD]: v, frames: [] }), JSON.stringify(v)).toEqual([`"${TEST_WORD}" may only be true: the part holds a body that can hurt the knight and is measured and recoloured at the cut (${PLAN_FILE}, the body test); a part that is not measured does not say the word`]);
  });
  it('a box on a part that does not say the test is refused: it would be left out of no measure', () => {
    const m = good(); delete m[TEST_WORD];
    expect(dangerWords(m)).toEqual([`the frame a: "${BOX_WORD}" stands on a part that does not say "${TEST_WORD}": true: a box left out of no measure`]);
  });
  it('a box on a sheet of cells is refused: the word is for one file', () => {
    expect(dangerWords({ ...good(), frames: [{ name: 'c', sheet: 'c.png', grid: '2x1', [BOX_WORD]: [[0, 0, 1, 1]] }] })).toEqual([`the frame c: "${BOX_WORD}" is for one "file", not for a "sheet" of cells`]);
  });
  it('the boxes are a list, not empty, each of four whole numbers from 0, left under right and top under bottom', () => {
    const bad: unknown[] = [[], [0, 0, 4, 4], 'box', [[0, 0, 4]], [[0, 0, 4, 4, 4]], [[0, 0, 4.5, 4]], [[-1, 0, 4, 4]], [[0, -1, 4, 4]], [[4, 0, 4, 4]], [[5, 0, 4, 4]], [[0, 4, 4, 4]], [[0, 5, 4, 4]], [[0, 0, 4, 4], [0, 0, '4', 4]], [[0, 0, 4, 4], null], null];
    for (const b of bad) expect(dangerWords(withFrame({ [BOX_WORD]: b })), JSON.stringify(b)).toEqual([BOXES]);
    for (const b of [[[0, 0, 1, 1]], [[3, 0, 4, 9]], [[0, 3, 9, 4]], [[0, 0, 4, 4], [0, 0, 4, 4]]]) expect(dangerWords(withFrame({ [BOX_WORD]: b })), JSON.stringify(b)).toEqual([]);
  });
  it('a frame stored with loss on a part that says the test is refused: its sheet would not be the picture measured; on a part that does not say the test it is no fault of these words', () => {
    expect(dangerWords({ part: 'thing', [TEST_WORD]: true, frames: [{ name: 'a', file: 'a.png', alone: true, opaque: true, lossy: 80 }, { name: 'b', file: 'b.png' }] })).toEqual([`the frame a: "lossy" stands on a part that says "${TEST_WORD}": true: a picture stored with loss is not the picture that was measured at the cut`]);
    expect(dangerWords({ part: 'thing', frames: [{ name: 'a', file: 'a.png', alone: true, opaque: true, lossy: 80 }] })).toEqual([]);
  });
  it('every fault of a row is said, each once', () => {
    const m = withFrame({ sheet: 'a.png', [BOX_WORD]: [] }, { [TEST_WORD]: false });
    expect((dangerWords(m) as string[]).length).toBe(4);
  });
});

describe('a box carried from the source picture to the cut', () => {
  it('a piece that is not trimmed and not scaled keeps its box', () => {
    expect(boxesAtCut([[3, 4, 10, 12]], [0, 0], 20, 20, 20, 20)).toEqual([[3, 4, 10, 12]]);
  });
  it('the trim\'s corner is taken off, by each axis its own', () => {
    expect(boxesAtCut([[13, 24, 20, 32]], [10, 20], 20, 20, 20, 20)).toEqual([[3, 4, 10, 12]]);
  });
  it('the scale is the cut over the trimmed piece, by each axis its own, and the box is rounded OUTWARD: left and top down, right and bottom up', () => {
    expect(boxesAtCut([[3, 5, 11, 13]], [0, 0], 40, 20, 10, 10)).toEqual([[0, 2, 3, 7]]);
    expect(boxesAtCut([[4, 6, 12, 14]], [0, 0], 40, 20, 10, 10)).toEqual([[1, 3, 3, 7]]);
    expect(boxesAtCut([[5, 5, 6, 6]], [0, 0], 30, 30, 10, 10)).toEqual([[1, 1, 2, 2]]);
  });
  it('a box is clipped to the cut, and one that holds no pixel of it is not carried', () => {
    expect(boxesAtCut([[0, 0, 50, 50]], [10, 10], 20, 30, 10, 15)).toEqual([[0, 0, 10, 15]]);
    expect(boxesAtCut([[0, 0, 10, 50], [0, 0, 50, 10], [30, 0, 50, 50], [0, 40, 50, 50]], [10, 10], 20, 30, 10, 15)).toEqual([]);
    expect(boxesAtCut([[0, 0, 11, 11], [29, 39, 40, 50]], [10, 10], 20, 30, 10, 15)).toEqual([[0, 0, 1, 1], [9, 14, 10, 15]]);
  });
  it('no boxes are no boxes', () => {
    expect(boxesAtCut(undefined, [0, 0], 4, 4, 4, 4)).toEqual([]);
    expect(boxesAtCut([], [0, 0], 4, 4, 4, 4)).toEqual([]);
  });
});

describe('one frame at its cut: measured, and recoloured only where it is over the line', () => {
  /** A row of `n` body pixels, `k` of them the stroke. */
  const body = (n: number, k: number): Picture => row(...Array.from({ length: n }, (_, i) => full(i < k ? STROKE : GREY)));
  /** The fewest body pixels of which one in the window is still at or under the line. */
  const atLine = Math.ceil(100 / rule.line);

  it('a frame at the line is not touched: the very picture comes back, and nothing is said of an after', () => {
    const p = body(atLine, 1), r = heldAtCut(p, [], rule) as { img: Picture; before: { share: number }; after: unknown };
    expect(r.before.share).toBeLessThanOrEqual(rule.line);
    expect(r.img).toBe(p); expect(r.after).toBeNull();
  });
  it('a frame over the line by one pixel is recoloured: another picture, none of its pixels in the window, its measure before and after said', () => {
    const p = body(atLine - 1, 1), kept0 = Uint8Array.from(p.data), r = heldAtCut(p, [], rule) as { img: Picture; before: { hit: number; share: number }; after: { body: number; hit: number; share: number } };
    expect(r.before.share).toBeGreaterThan(rule.line); expect(r.before.hit).toBe(1);
    expect(r.img).not.toBe(p); expect(p.data).toEqual(kept0);
    expect(r.after).toEqual({ body: atLine - 1, hit: 0, share: 0 });
    expect(measure(r.img, [], rule)).toEqual(r.after);
  });
  it('a danger source inside its box is left as it is and takes no frame over the line', () => {
    const p = body(atLine - 1, 1), r = heldAtCut(p, [[0, 0, 1, 1]], rule) as { img: Picture; before: { body: number; hit: number }; after: unknown };
    expect(r.img).toBe(p); expect(r.after).toBeNull(); expect(r.before).toMatchObject({ body: atLine - 2, hit: 0 });
  });
});

describe('the packer: a part that says the word is held at the cut, and its pack says so', () => {
  /** A part of one frame: a body of grey with a patch of the stroke on it and, beside it, a patch of the fill (the danger source of its card). */
  const W = 96, H = 64, PATCH = [0, 0, 40, 64], SOURCE = [56, 20, 80, 44];
  const picture = (): Picture => {
    const data = new Uint8Array(W * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const inside = (b: number[]): boolean => x >= b[0]! && x < b[2]! && y >= b[1]! && y < b[3]!;
      data.set(full(inside(PATCH) ? STROKE : inside(SOURCE) ? FILL : GREY), (y * W + x) * 4);
    }
    return { width: W, height: H, data };
  };
  const SETTING = (JSON.parse(readFileSync(join(ROOT, 'pipeline/art/test-part/test-body/part.json'), 'utf8')) as { size: { setting: string } }).size.setting;
  /** The part's folder under a source folder of its own, with the words given; `px` is how many source pixels stand for the size. */
  const lay = (name: string, top: Record<string, unknown>, frame: Record<string, unknown>, px: number): string => {
    const src = join(WORK, name), dir = join(src, 'danger-body');
    rmSync(src, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'body.png'), encodePng(picture()));
    writeFileSync(join(dir, 'part.json'), JSON.stringify({ part: 'danger-body', pack: 'test', made: 'code', size: { px, setting: SETTING }, alpha: 'asis', ...top, frames: [{ name: 'body', file: 'body.png', alone: true, ...frame }] }));
    return src;
  };
  interface Built { faults: string[]; warnings: string[]; packs: Map<string, { files: Map<string, Uint8Array>; json: { sheets: { file: string; sha256: string }[]; parts: Record<string, Record<string, unknown>>; frames: Record<string, { sheet: number; x: number; y: number; w: number; h: number } & Record<string, unknown>> } }> }
  const build = (src: string): Built => buildAll({ src, format: 'png' }) as Built;
  /** The one frame of the built pack, cut from its sheet. */
  const frameOf = (b: Built): { cut: Picture; row: Record<string, unknown>; part: Record<string, unknown>; sums: string[] } => {
    const { files, json } = b.packs.get('test')!, f = json.frames['danger-body/body']!, s = decodePng(files.get(json.sheets[f.sheet]!.file)!, 'sheet') as Picture;
    const data = new Uint8Array(f.w * f.h * 4);
    for (let y = 0; y < f.h; y++) data.set(s.data.subarray(((f.y + y) * s.width + f.x) * 4, ((f.y + y) * s.width + f.x + f.w) * 4), y * f.w * 4);
    return { cut: { width: f.w, height: f.h, data }, row: f, part: json.parts['danger-body']!, sums: json.sheets.map((x) => x.sha256) };
  };
  /** A size at which the packer scales the picture down (the cut is smaller than the source). */
  const px = W * 4;

  it('a part that does not say the word is packed as it was painted: its danger colour stays, and its pack says nothing of the test', () => {
    const b = build(lay('silent', {}, {}, px));
    expect(b.faults).toEqual([]);
    const { cut, row: f, part } = frameOf(b);
    expect(cut.width).toBeLessThan(W);
    expect((measure(cut, [], rule) as { share: number }).share).toBeGreaterThan(rule.line);
    expect(part[TEST_WORD]).toBeUndefined(); expect(f[BOX_WORD]).toBeUndefined();
  });
  it('the same part saying the word is measured at its cut and recoloured: no pixel of the frame the pack holds is in the window, its size and its alpha are the silent part\'s, and its pack counts the frame measured and recoloured', () => {
    const silent = frameOf(build(lay('silent', {}, {}, px))), b = build(lay('said', { [TEST_WORD]: true }, {}, px));
    expect(b.faults).toEqual([]); expect(b.warnings).toEqual([]);
    const { cut, row: f, part, sums } = frameOf(b);
    expect(measure(cut, [], rule)).toMatchObject({ hit: 0, share: 0 });
    expect([cut.width, cut.height]).toEqual([silent.cut.width, silent.cut.height]);
    expect(cut.data.filter((_, i) => i % 4 === 3)).toEqual(silent.cut.data.filter((_, i) => i % 4 === 3));
    expect(sums).not.toEqual(silent.sums);
    expect(part[TEST_WORD]).toEqual({ frames: 1, recoloured: 1 });
    expect(f[BOX_WORD]).toBeUndefined();
    expect(cut.data).toEqual((recolour(silent.cut, [], rule) as Picture).data);
  });
  it('with the danger source in its box: the box rides to the frame\'s record in the cut\'s own pixels, the source keeps its colour inside it, and the patch outside it is still recoloured', () => {
    const silent = frameOf(build(lay('silent', {}, {}, px))), b = build(lay('boxed', { [TEST_WORD]: true }, { [BOX_WORD]: [SOURCE] }, px));
    expect(b.faults).toEqual([]);
    const { cut, row: f, part } = frameOf(b);
    const at = boxesAtCut([SOURCE], [0, 0], W, H, cut.width, cut.height) as number[][];
    expect(f[BOX_WORD]).toEqual(at); expect(at.length).toBe(1);
    expect((measure(silent.cut, at, rule) as { share: number }).share, 'the patch alone takes the frame over the line').toBeGreaterThan(rule.line);
    expect(part[TEST_WORD]).toEqual({ frames: 1, recoloured: 1 });
    expect(measure(cut, at, rule)).toMatchObject({ hit: 0 });
    const [x0, y0, x1, y1] = at[0] as [number, number, number, number];
    let same = 0, inBox = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { inBox++; const i = (y * cut.width + x) * 4; if (cut.data[i] === silent.cut.data[i] && cut.data[i + 1] === silent.cut.data[i + 1] && cut.data[i + 2] === silent.cut.data[i + 2]) same++; }
    expect(inBox).toBeGreaterThan(0); expect(same).toBe(inBox);
    expect((measure(cut, [], rule) as { hit: number }).hit).toBeGreaterThan(0);
  });
  it('a part that says the word and holds no frame over the line is measured and loses no byte: its sheets are the silent part\'s', () => {
    const clean = (name: string, top: Record<string, unknown>): Built => {
      const src = lay(name, top, {}, px), p = picture();
      for (let i = 0; i < p.data.length; i += 4) p.data.set(full(GREY), i);
      writeFileSync(join(src, 'danger-body/body.png'), encodePng(p));
      return build(src);
    };
    const a = frameOf(clean('clean-silent', {})), b = frameOf(clean('clean-said', { [TEST_WORD]: true }));
    expect(b.sums).toEqual(a.sums);
    expect(b.part[TEST_WORD]).toEqual({ frames: 1, recoloured: 0 });
  });
  it('the packer refuses the words said wrongly, by the part\'s own file', () => {
    const src = lay('wrong', { [TEST_WORD]: 'yes' }, { [BOX_WORD]: [[4, 4, 4, 8]] }, px);
    const { faults } = readPart(join(src, 'danger-body')) as { faults: string[] };
    expect(faults.filter((f) => f.includes(TEST_WORD) || f.includes(BOX_WORD)).length).toBe(3);
    expect(faults.every((f) => f.includes('danger-body/part.json: '))).toBe(true);
    expect((build(src).faults).length).toBeGreaterThan(0);
  });
});
