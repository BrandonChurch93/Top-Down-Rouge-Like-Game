// THE HASTE OF THE RALLYING ROAR ON A GUARD: A SHEET FIRST, A WORKING LOOK, NOTHING BUILT (the lead's pr289 of
// Dec 13, 2026, 4:59 AM MT: "that sheet needs no word of the contract and may be made NOW by a script; a WORKING
// look, shown, not approved"; kit/REQUESTS.md l.158, R142: "a sheet first, a hasted guard beside an elite with its
// gold rim and a plain guard, a soft glow that breathes and not a crisp line").
// THE PLAN: game-plan/ENEMIES-bosses.md l.502: "a pale gold rim glow (an on-body buff cue, to be drawn; never the
// danger colour)"; game-plan/LEAD-RULINGS.md l.415, LR328 (3): "Glow and light sit on a thing or a body, never on the
// bare floor". LR328 (3) IS NOT HELD BY A CLAUSE HERE: a glow by its kind reaches past the body's edge; how far each way
// reaches is said in the record and on the sheet, for the lead's eye.
// WHAT STANDS HERE: the record of the sheet (assets-src/body-common/proof/haste-glow.json), written by
// assets-src/body-common/haste-glow-proof.py from the stills of src/world/bodies/dev/haste-glow-still.mjs. The glow is
// a lever of the bodies' dev page (src/world/bodies/dev/dev.ts, outlineStill, `glow`): the body's own white shape laid
// round under the body in rounds of growing reach, each at a low strength. NOT BUILT: the game's painters lay no
// glow, and the page is no part of the built game (the last clause holds that).
// THE PAGE'S OWN PICKS, each said so in the record and none a number of the game: the half of the two colours, the
// two reaches (twice and four times the rim's whole width), the breaths a haste, the breath's lowest share, the
// rounds, the steps of a round and the strength hard at the body.
// A sheet is a look SHOWN. It judges no look and calls none finished (the lead's b5).
// No size, colour or time of the game is typed here: the colours, the rim's widths, the haste and the step rate are
// read by name; the danger's window is read out of the plan's own sentence.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { mixRgb } from '../../../src/world/bodies/colour';
import { PAINTED } from '../../../src/world/bodies/index';
import { eliteRim, veteranRing } from '../../../src/world/bodies/plan';

/** One way of the glow as measured on flat grounds: its strength by the whole pixels outward from the body, the steepest fall of it in one pixel, how far it reaches. */
type Soft = { profile: number[]; steepest: number; reachPx: number };
/** One still of the sheet: its sum, the pixels the glow changes, the weight of that change, the changed pixels outside the hasted guard's own side, and those in the danger's window. */
type Place = { sha256: string; glowPx: number; weight: number; outsideItsSide: number; inDangerWindow: number };
type Window = { width: number; height: number; pxPerL: number; zoom: number; soft: { rim: Soft; narrow: Soft; wide: Soft }; places: Record<string, Place> };
const RECORD = 'assets-src/body-common/proof/haste-glow.json';
const M = (existsSync(resolve(RECORD)) ? JSON.parse(readFileSync(resolve(RECORD), 'utf8')) : null) as null | {
  tree: string; seed: number; sources: Record<string, string>;
  floors: { file: string; sha256: string; cuts: Record<string, string> };
  bodies: { plain: { look: string; form: string }; hasted: { look: string; form: string }; elite: { look: string; form: string } };
  glow: { rgb: number; goldRgb: number; paleRgb: number; share: number; steps: number; rounds: number; peak: number; shapesAGuard: number; ways: Record<'narrow' | 'wide', { rimWidths: number; reachPx: number }> };
  rim: { goldPx: number; darkPx: number };
  breath: { hasteS: number; hasteTicks: number; breathsAHaste: number; periodTicks: number; low: number; shown: { word: string; tick: number; share: number }[] };
  danger: { under: number; stroke: string; fill: string };
  notShown: string[]; notBuilt: string;
  windows: Record<string, Window>;
  sheets: string[];
};
const WINDOWS = ['ipad', 'phoneSideways', 'phoneUpright', 'wide'];
const FLOORS = ['palest', 'darkest'];
const WAYS = ['narrow', 'wide'] as const;
const BREATHS = ['lowest', 'middle', 'highest'];
/** A proof sheet is a JPEG of at most its limit a file: the bytes are read by their name out of the sheets' own script (assets-src/body-common/sheet.py, LIMIT: "no proof over 3 MB"), as ring-zoom.test.ts reads them; no figure is typed here. Not a number of the game. */
const LIMIT_LINE = /^LIMIT = ([\d_]+)\b/m.exec(readFileSync(resolve('assets-src/body-common/sheet.py'), 'utf8'));
const PROOF_SHEET_BYTES = LIMIT_LINE === null ? NaN : Number(LIMIT_LINE[1]!.split('_').join(''));
const SUM = /^[0-9a-f]{64}$/;
const sumOf = (path: string): string => createHash('sha256').update(readFileSync(resolve(path))).digest('hex');
/** A JPEG's own width and height as `<W>x<H>`, read from its frame header (the bytes are the file format's). `null`: no such segment. */
const jpegSize = (bytes: Buffer): string | null => {
  const MARK = 0xff, FRAME_FROM = 0xc0, FRAME_TO = 0xcf, NO_FRAME = [0xc4, 0xc8, 0xcc], SCAN = 0xda;
  let at = 2;
  while (at + 9 < bytes.length && bytes[at] === MARK) {
    const kind = bytes[at + 1]!, length = bytes.readUInt16BE(at + 2);
    if (kind >= FRAME_FROM && kind <= FRAME_TO && !NO_FRAME.includes(kind)) return `${bytes.readUInt16BE(at + 7)}x${bytes.readUInt16BE(at + 5)}`;
    if (kind === SCAN) return null;
    at += 2 + length;
  }
  return null;
};
/** The danger's window, out of the plan's own sentence (game-plan/GAME-PLAN-settings.md l.121), as tests/world/bodies/danger.test.ts l.61 reads it. */
const SENTENCE = /CIELAB dE76 is under (\d+(?:\.\d+)?) \(strictly less\) from the default core stroke `#([0-9A-Fa-f]{6})` or fill `#([0-9A-Fa-f]{6})`/.exec(readFileSync(resolve('game-plan/GAME-PLAN-settings.md'), 'utf8'));
type Lab = readonly [number, number, number];
/** sRGB, 8 bits a channel, to CIELAB under D65, as the plan's script converts it (research/round6/tools/danger_check.py, to_lab). The constants are the colour space's. */
function labOf(rgb: number): Lab {
  const lin = (v: number): number => { const c = v / 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const R = lin((rgb >> 16) & 255), G = lin((rgb >> 8) & 255), B = lin(rgb & 255);
  const f = (t: number): number => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), fy = f(0.2126 * R + 0.7152 * G + 0.0722 * B), fz = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
const apart = (a: Lab, b: Lab): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Every .ts and .html of src/ that lies in no `dev` folder. */
const builtFiles = (): string[] => (readdirSync(resolve('src'), { recursive: true }) as string[])
  .map((f) => f.split('\\').join('/'))
  .filter((f) => /\.(ts|html)$/.test(f) && !f.split('/').includes('dev'));

describe('THE HASTE OF THE RALLYING ROAR ON A GUARD, A WORKING LOOK ON A SHEET, NOTHING BUILT (assets-src/body-common/proof/haste-glow.json)', () => {
  it('the record stands, is of these two files and of a clean tree, of the build\'s seed, and names the floor\'s cuts by their sums (else: haste-glow-still.mjs and haste-glow-proof.py again)', () => {
    expect(M, `${RECORD} is not there: node src/world/bodies/dev/haste-glow-still.mjs --seed <seed> --floors <folder of floors.json>, then python3 assets-src/body-common/haste-glow-proof.py`).not.toBeNull();
    expect(Object.keys(M!.sources)).toEqual(['src/world/bodies/dev/haste-glow-still.mjs', 'assets-src/body-common/haste-glow-proof.py']);
    for (const [path, sum] of Object.entries(M!.sources)) expect(`${path} ${sumOf(path)}`).toBe(`${path} ${sum}`);
    expect(M!.tree).toMatch(/^TREE: [0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(M!.seed).toBe(JSON.parse(readFileSync(resolve('config/showcase.json'), 'utf8')).seed);
    expect(M!.floors.sha256).toMatch(SUM);
    expect(Object.keys(M!.floors.cuts).sort()).toEqual(WINDOWS.flatMap((w) => FLOORS.map((f) => `${w}/${f}`)).sort());
    for (const sum of Object.values(M!.floors.cuts)) expect(sum).toMatch(SUM);
  });

  it('WHO STANDS ON IT: a plain guard, the same guard hasted, and the same body\'s elite with its gold rim; what is not shown is named', () => {
    const guard = PAINTED.find((b) => b.part === M!.bodies.hasted.look && b.elite !== true);
    expect(guard?.forms, 'the hasted body is a painted regular that rides as a helper').toContain(M!.bodies.hasted.form);
    expect(M!.bodies.hasted.form).toBe('helper');
    expect(M!.bodies.plain).toEqual(M!.bodies.hasted);
    const elite = PAINTED.find((b) => b.part === M!.bodies.elite.look && b.elite === true);
    expect(elite?.id, 'the elite is the same body\'s').toBe(guard!.id);
    expect(M!.bodies.elite.form).toBe('elite');
    expect(M!.notShown.some((l) => l.includes('banner')), 'a hasted guard that also holds the banner\'s glow (ENEMIES-bosses.md l.502) is named as not shown').toBe(true);
    expect(M!.notShown.some((l) => l.includes('Gargoyle Hound') && l.includes('Ogre-Knight')), 'the other two guards are named as not shown').toBe(true);
  });

  it('THE GLOW\'S COLOUR AND REACH are the plan\'s names: the rim\'s gold mixed with the plan\'s warm pale, and whole widths of the rim; a guard\'s cost in shapes is said', () => {
    const rim = eliteRim();
    expect(M!.glow.goldRgb).toBe(rim.goldRgb);
    expect(M!.glow.paleRgb).toBe(veteranRing().lightRgb);
    expect(M!.glow.share > 0 && M!.glow.share < 1, 'a mix of the two').toBe(true);
    expect(M!.glow.rgb).toBe(mixRgb(rim.goldRgb, veteranRing().lightRgb, M!.glow.share));
    expect(M!.rim).toEqual({ goldPx: rim.goldPx, darkPx: rim.darkPx });
    for (const way of WAYS) {
      const w = M!.glow.ways[way];
      expect(Number.isSafeInteger(w.rimWidths) && w.rimWidths > 1, `${way}: whole widths of the rim, more than one`).toBe(true);
      expect(w.reachPx, way).toBe(w.rimWidths * (rim.goldPx + rim.darkPx));
    }
    expect(M!.glow.ways.wide.reachPx).toBeGreaterThan(M!.glow.ways.narrow.reachPx);
    expect(M!.glow.shapesAGuard).toBe(M!.glow.steps * M!.glow.rounds);
    expect(M!.glow.peak > 0 && M!.glow.peak < 1, 'the glow is never whole at the body').toBe(true);
  });

  it('NEVER THE DANGER COLOUR: the glow\'s colour stands outside the plan\'s window from the danger\'s stroke and from its fill, and no pixel the glow changes in any still lies in it', () => {
    expect(SENTENCE, 'the plan\'s sentence of the body test').not.toBeNull();
    const under = Number(SENTENCE![1]);
    expect(M!.danger).toEqual({ under, stroke: SENTENCE![2], fill: SENTENCE![3] });
    const glow = labOf(M!.glow.rgb);
    expect(apart(glow, labOf(parseInt(SENTENCE![2]!, 16))), 'from the stroke').toBeGreaterThanOrEqual(under);
    expect(apart(glow, labOf(parseInt(SENTENCE![3]!, 16))), 'from the fill').toBeGreaterThanOrEqual(under);
    for (const name of WINDOWS) for (const [key, p] of Object.entries(M!.windows[name]!.places)) expect(p.inDangerWindow, `${name} ${key}`).toBe(0);
  });

  it('the record is of the four windows at the sizes config/showcase.json gives them, each with the two floors, the two ways and the three ticks of the breath; the glow changes the hasted guard\'s side alone', () => {
    const config = JSON.parse(readFileSync(resolve('config/showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> };
    expect(Object.keys(M!.windows).sort()).toEqual(WINDOWS);
    const keys = FLOORS.flatMap((f) => WAYS.flatMap((w) => BREATHS.map((b) => `${f}/${w}/${b}`))).sort();
    for (const name of WINDOWS) {
      const w = M!.windows[name]!;
      expect({ width: w.width, height: w.height }, name).toEqual({ width: config.windows[name]!.width, height: config.windows[name]!.height });
      expect(Object.keys(w.places).sort(), name).toEqual(keys);
      for (const [key, p] of Object.entries(w.places)) {
        expect(p.sha256, `${name} ${key}`).toMatch(SUM);
        expect(p.glowPx, `${name} ${key}: the glow shows`).toBeGreaterThan(0);
        expect(p.outsideItsSide, `${name} ${key}: the plain guard and the elite are one picture with and without the glow`).toBe(0);
      }
    }
  });

  it('A SOFT GLOW, NOT A CRISP LINE: in every window each way falls less in any one pixel than the elite\'s rim does, and reaches further from the body than the rim', () => {
    for (const name of WINDOWS) {
      const s = M!.windows[name]!.soft;
      expect(s.rim.steepest, `${name}: the rim is a crisp line`).toBeGreaterThan(0);
      for (const way of WAYS) {
        expect(s[way].profile.length, `${name} ${way}`).toBeGreaterThan(0);
        expect(s[way].steepest, `${name} ${way}: softer than the rim`).toBeLessThan(s.rim.steepest);
        expect(s[way].reachPx, `${name} ${way}: further than the rim`).toBeGreaterThan(s.rim.reachPx);
      }
      expect(s.wide.reachPx, `${name}: wide reaches further than narrow`).toBeGreaterThan(s.narrow.reachPx);
    }
  });

  it('IT BREATHES: whole breaths in one haste by the plan\'s time, three ticks of one breath shown from its lowest to its highest, and the glow weighs more at each', () => {
    const hasteS = settingNumber('warlord.roar_haste_s'), hasteTicks = hasteS * settingNumber('sim_step_hz');
    expect({ hasteS: M!.breath.hasteS, hasteTicks: M!.breath.hasteTicks }).toEqual({ hasteS, hasteTicks });
    expect(Number.isSafeInteger(M!.breath.breathsAHaste) && M!.breath.breathsAHaste > 0, 'whole breaths in one haste').toBe(true);
    expect(M!.breath.periodTicks).toBe(hasteTicks / M!.breath.breathsAHaste);
    expect(M!.breath.shown.map((s) => s.word)).toEqual(BREATHS);
    expect(M!.breath.shown.map((s) => s.tick)).toEqual([0, M!.breath.periodTicks / 4, M!.breath.periodTicks / 2]);
    expect(M!.breath.shown.every((s) => Number.isSafeInteger(s.tick)), 'whole ticks').toBe(true);
    expect(M!.breath.shown[0]!.share).toBe(M!.breath.low);
    expect(M!.breath.shown[2]!.share).toBe(1);
    expect(M!.breath.low > 0 && M!.breath.low < M!.breath.shown[1]!.share && M!.breath.shown[1]!.share < 1, 'lowest under middle under highest; the glow never goes out').toBe(true);
    for (const name of WINDOWS) for (const f of FLOORS) for (const way of WAYS) {
      const [low, mid, high] = BREATHS.map((b) => M!.windows[name]!.places[`${f}/${way}/${b}`]!.weight);
      expect(low! < mid! && mid! < high!, `${name} ${f} ${way}: ${low}, ${mid}, ${high}`).toBe(true);
    }
  });

  it('the sheets it names lie beside it, each a JPEG under the proof sheets\' size whose name says a working picture and its true size (read from the file\'s own frame header)', () => {
    expect((M!.sheets ?? []).length, 'the record names its sheets').toBeGreaterThan(0);
    for (const name of M!.sheets) {
      const sheet = resolve('assets-src/body-common/proof', name);
      expect(name).toMatch(/^Dusk Knight - .*WORKING PICTURE NOT APPROVED.* - \d+x\d+\.jpg$/);
      expect(existsSync(sheet), name).toBe(true);
      expect(statSync(sheet).size, name).toBeLessThanOrEqual(PROOF_SHEET_BYTES);
      expect(name.endsWith(` - ${jpegSize(readFileSync(sheet))}.jpg`), `${name}: the file is ${jpegSize(readFileSync(sheet))}`).toBe(true);
    }
  });

  it('NOTHING OF THE GAME IS BUILT BY IT: the record says so, no file of src/ outside a dev folder reads a dev folder, and the build names no entry of its own (so its one entry is the root\'s index.html)', () => {
    expect(M!.notBuilt).toContain('src/world/bodies/dev/dev.ts');
    const reads = builtFiles().filter((f) => /(from\s+|import\s*\(?\s*|src=)['"][^'"]*\/dev\/[^'"]*['"]/.test(readFileSync(resolve('src', f), 'utf8')));
    expect(reads).toEqual([]);
    expect(builtFiles().length, 'the scan read the game\'s files').toBeGreaterThan(0);
    expect(readFileSync(resolve('vite.config.ts'), 'utf8')).not.toMatch(/\binput\s*:/);
  });
});
