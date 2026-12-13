// CASTELLAN VANE, EVERY KEY THE GAME LAYS IN ONE FIGHT, EACH ONCE IN THE GAME'S OWN STILL
// (assets-src/body-la1-castellan-vane; my own order under rule 24, Dec 10, 2026). Twice on Dec 10 a record of mine
// said where a player meets a key and was wrong, because the game's own stills held only the keys a look row asked
// for. every-key-stills.mjs rides one fight on the bodies' dev page and stills each key once; every-key-sheet.py
// sets the cells on sheets at the size of the game and writes the record this file reads.
// What is held: the riding script's measures are the sheets' and the clips' own; a still is taken only where no hit's
// flash lies on him and the cell is whole; a step of his fight is passed only when it was read whole and its keys are
// stilled; the record is of two rides of one fight in the wide window; every key of the part's index is shown or
// named as not stilled; the sheets lie in the folder. Whether a key reads right is a picture's matter. No number of
// the game is typed: every key, window and measure is read from the part's own files.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file reads
// records and rides no loop of the game.
const LIMIT_MS = 30_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const DIR = join(ROOT, 'assets-src', 'body-la1-castellan-vane');
/** The lead's rule of the proofs: no proof over 3 MB (look-sheet.py's `MOST`), a rule of the repo and no number of the game. */
const MOST_BYTES = 3_000_000;

interface Shown { way: string; flash: boolean; tick: number; keyFirstTick: number; cell: [number, number, number, number] }
interface Ride { rider: string; page?: string; firstStepTick: number; lastTick: number; ticksDrawn: number; ticksPassed: number; ticksJumped: number; stepsReadWhole: number; stepsPassed: number; keysDrawn: string[]; keysStilled: string[] }
interface Rec { stillsBy: string; riderDrawn?: boolean; window: string; width: number; height: number; seed: number; level: string; rides: Record<string, Ride>; keys: Record<string, Shown>; notStilled: Record<string, string>; sheets: { file: string; bytes: number; percent: number; keys: string[] }[] }

const read = <T>(name: string): T => JSON.parse(readFileSync(join(DIR, name), 'utf8')) as T;
const index = read<{ keys: Record<string, unknown> }>(join('keys', 'index.json'));
const rides = readFileSync(join(DIR, 'every-key-stills.mjs'), 'utf8');
const sheet = readFileSync(join(DIR, 'every-key-sheet.py'), 'utf8');
const one = (re: RegExp, text: string): string => (re.exec(text) ?? [])[1] ?? '';
/** The windows the sheets' script lays sheets of, by its own list, and the record of each by its own rule (the first has the plain name). */
const WINDOWS = [...one(/^WINDOWS = \{([^}]+)\}/m, sheet).matchAll(/'([A-Za-z]+)': '([^']+)'/g)].map((m) => ({ window: m[1]!, words: m[2]! }));
const recordName = (window: string): string => `${one(/^RECORD = '([^']+)'/m, sheet)}${window === WINDOWS[0]!.window ? '' : `-${window}`}.json`;
const recordOf = (window: string): Rec => read<Rec>(join('proof', recordName(window)));
/** The two pages a ride may be of, by the sheets' script's own names of them. */
const BODIES_PAGE = one(/^BODIES_PAGE = '([^']+)'/m, sheet);
const UNSEEN_PAGE = one(/^UNSEEN_PAGE = '([^']+)'/m, sheet);

describe('Castellan Vane, every key the game lays in one fight, each once in the game\'s own still', () => {
  it('the riding script keeps the floor about a cell that the look rows\' sheet keeps', () => {
    const looks = readFileSync(join(DIR, 'look-stills-sheet.py'), 'utf8');
    for (const name of ['PAD_L', 'BELOW_L']) {
      const mine = one(new RegExp(`^const ${name} = ([0-9.]+);`, 'm'), rides);
      expect(mine, name).not.toBe('');
      expect(one(new RegExp(`^${name} = ([0-9.]+)`, 'm'), looks), name).toBe(mine);
    }
  });

  it('the riding script reads a white flash in the box and by the share the clips\' script reads it', () => {
    const clips = readFileSync(join(DIR, 'clip-stills.mjs'), 'utf8');
    for (const re of [/^const (BOX_HALF_L = [0-9.]+, BOX_TOP_L = [0-9.]+, BOX_BOTTOM_L = [0-9.]+);/m, /^const (WHITE_SHARE = [0-9.]+);/m]) {
      const mine = one(re, rides);
      expect(mine).not.toBe('');
      expect(one(re, clips)).toBe(mine);
    }
  });

  it('the riding script takes a still only where the page says no hit\'s flash lies on him and the key\'s cell lies whole in the window', () => {
    expect(rides).toContain('if (r.at.flash === true) k.underAFlash++;');
    expect(rides).toContain('else if (cell === null || cell[0] < 0 || cell[1] < 0 || cell[2] > width || cell[3] > height) k.notWhole++;');
    expect(rides).toContain('if (share > WHITE_SHARE) k.white++;');
  });

  it('the riding script passes a step of his fight only when it was read whole and every key it laid is stilled, and peeks while it passes', () => {
    expect(rides).toContain('const known = (name) => steps[name] !== undefined && steps[name].readWhole >= WHOLE && steps[name].keys.every((key) => seen[key].stilledAt !== null);');
    expect(rides).toContain('if (r.word !== \'\' && now.whole && now.keys.length === 1 && known(now.name)) {');
    expect(rides).toContain('if (!a1 || !stilled.includes(a1.key)) { why = \'peek\'; break; }');
    expect(Number(one(/^const WHOLE = (\d+);/m, rides))).toBeGreaterThanOrEqual(1);
  });

  it('the sheets\' script lays sheets of the wide window first and of the upright phone, each a window of the showcase, and names a record by its window', () => {
    // RED FIRST (MEASURED Dec 10, 2026 on the script of head 1471a0e3): the script knew the wide window alone and took no word.
    const windows = JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')).windows as Record<string, { width: number }>;
    expect(WINDOWS.map((w) => w.window)).toEqual(['wide', 'phoneUpright']);
    for (const w of WINDOWS) expect(windows[w.window]?.width, w.window).toBeGreaterThan(0);
    expect(new Set(WINDOWS.map((w) => w.words)).size).toBe(WINDOWS.length);
    expect(recordName(WINDOWS[0]!.window)).toBe('every-key-sheet.json');
    expect(sheet).toContain("return RECORD + ('' if window == next(iter(WINDOWS)) else '-' + window) + '.json'");
  });

  // Turned Dec 12, 2026 on the prober's word that a sheet script removes nothing: where the script took the old sheets
  // of its own window out, it now stops and names the first of them, and takes nothing out.
  it('a run of the sheets\' script stops at an old sheet of its own window alone and removes none, and no sheet of the folder bearing the sheets\' name is of no record', () => {
    expect(sheet).toContain("for old in glob.glob(os.path.join(out, glob.escape(NAME) + '*' + glob.escape(f', {LABEL_W} at 100 percent - ') + '*')): _removes_nothing(old)");
    const begin = one(/^NAME = "([^"]+)"/m, sheet);
    expect(begin).not.toBe('');
    const named = WINDOWS.flatMap((w) => recordOf(w.window).sheets.map((s) => s.file));
    expect(readdirSync(join(DIR, 'proof')).filter((f) => f.startsWith(begin)).sort()).toEqual([...named].sort());
  });

  // THE PAGE'S RIDER NOT DRAWN (my own order under rule 24, Dec 10, 2026, 6:55 PM MT): in the first sheets the page's
  // plain rider stood over him in eleven cells of the upright phone's, and those sheets go first to Brandon.
  it('a ride made with the word norider is of my page, which loads the bodies\' page as it stands and hides the knight, and its record says so', () => {
    expect(rides).toContain('const RIDER_DRAWN = !a.norider;');
    expect(rides).toContain(`const PAGE = RIDER_DRAWN ? '${BODIES_PAGE}' : '${UNSEEN_PAGE}';`);
    expect(rides).toContain('await page.goto(`${base}/${PAGE}`);');
    expect(rides).toContain('if (!RIDER_DRAWN && (await page.evaluate(() => window.riderUnseen.hide())) !== true) { failed = true;');
    expect(rides).toContain('riderDrawn: RIDER_DRAWN, page: PAGE,');
    expect(existsSync(join(ROOT, BODIES_PAGE))).toBe(true);
    expect(readFileSync(join(ROOT, UNSEEN_PAGE), 'utf8')).toContain('<script type="module" src="./bodies-unseen.ts"></script>');
    const mine = readFileSync(join(ROOT, UNSEEN_PAGE.replace(/html$/, 'ts')), 'utf8');
    expect(mine).toContain("import '../../bodies/dev/dev';");
    expect(mine).toContain("import { hide, show } from './unseen';");
  });

  it('the sheets\' script sets no ride that drew the page\'s rider beside one that did not, and takes a ride without him from the page that hides him alone', () => {
    expect(sheet).toContain("if e.get('riderDrawn', True) is not first.get('riderDrawn', True): stop(");
    expect(sheet).toContain("if e.get('page', BODIES_PAGE) != (BODIES_PAGE if drawn else UNSEEN_PAGE): stop(");
    expect(sheet).toContain("readWholeBeforeAPass=first['readWholeBeforeAPass'], riderDrawn=drawn,");
  });

  it('the upright phone\'s sheets, which go first to Brandon, are of rides that did not draw the page\'s rider', () => {
    // RED FIRST (MEASURED Dec 10, 2026 on the record of head f7b24165): the record said nothing of the rider, and he stood over the lord in eleven cells.
    expect(recordOf('phoneUpright').riderDrawn).toBe(false);
  });

  it('every window\'s sheets are of rides that did not draw the page\'s rider: no sheet of the name shows a plain figure that is no picture of the game', () => {
    // RED FIRST (MEASURED Dec 10, 2026, 9:32 PM MT on the wide window's record of head eeb01874): it said nothing of the rider, which reads as drawn.
    for (const w of WINDOWS) expect(recordOf(w.window).riderDrawn, w.window).toBe(false);
  });

  it('the riding script asks the next tick short of a whole tick and fails where the page rides more than one tick at an asking', () => {
    const half = Number(one(/^const HALF = ([\d.]+);/m, rides));
    expect(half).toBeGreaterThan(0);
    expect(half).toBeLessThan(1);
    expect(rides).toContain('}, [(tick + HALF) / hz, id]);');
    expect(rides).toContain('const r1 = d.rideTo((t + half) / hzNow);');
    expect(rides).not.toContain('(tick + 1) / hz');
    expect(rides).not.toContain('(t + 1) / hzNow');
    expect(rides).toContain('if (next === null && r.tick !== tick + 1) { jumped += r.tick - tick - 1;');
    expect(rides).toContain('if (r1.tick !== t + 1) { jump += r1.tick - t - 1; t = r1.tick; why = \'jump\'; break; }');
  });
});

describe.each(WINDOWS)('Castellan Vane, every key the game lays in one fight, the record of the $words', ({ window, words }) => {
  const record = (): Rec => recordOf(window);

  it('the record is of the two ways the riding script names, one ride each, in its window at the window\'s own size', () => {
    const windows = JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')).windows as Record<string, { width: number; height: number }>;
    const ways = one(/^const WAYS = \{ ([^}]+) \};/m, rides).split(/, (?=[a-z]+: ')/).map((w) => w.split(':')[0]!.trim());
    const r = record();
    expect(ways.length).toBeGreaterThan(1);
    expect(Object.keys(r.rides).sort()).toEqual([...ways].sort());
    expect(r.stillsBy).toBe('every-key-stills.mjs');
    expect(r.window).toBe(window);
    expect([r.width, r.height]).toEqual([windows[r.window]!.width, windows[r.window]!.height]);
    for (const [way, ride] of Object.entries(r.rides)) {
      expect(ride.lastTick, way).toBeGreaterThan(ride.firstStepTick);
    }
  });

  it('the record says the page\'s rider was not drawn exactly where each of its rides was of the page that hides him', () => {
    const r = record();
    // a record made before the word norider names neither: its rides were of the bodies' page and its rider was drawn
    const drawn = r.riderDrawn ?? true;
    expect(UNSEEN_PAGE).not.toBe('');
    expect(UNSEEN_PAGE).not.toBe(BODIES_PAGE);
    for (const [way, ride] of Object.entries(r.rides)) expect(ride.page ?? BODIES_PAGE, way).toBe(drawn ? BODIES_PAGE : UNSEEN_PAGE);
  });

  it('every tick of a ride was drawn or passed and none jumped', () => {
    // RED FIRST (MEASURED Dec 10, 2026, 3:33 PM MT on the first rides' record of the wide window): round, 55,197 ticks drawn and passed of 55,240.
    for (const [way, ride] of Object.entries(record().rides)) {
      expect(ride.ticksJumped, way).toBe(0);
      expect(ride.ticksDrawn + ride.ticksPassed, way).toBe(ride.lastTick - ride.firstStepTick);
    }
  });

  it('every key of the part\'s index is shown once or named as not stilled with what the rides say, and none is both', () => {
    const r = record();
    const all = Object.keys(index.keys).sort();
    expect([...Object.keys(r.keys), ...Object.keys(r.notStilled)].sort()).toEqual(all);
    for (const [key, why] of Object.entries(r.notStilled)) expect(why.length, key).toBeGreaterThan(0);
    expect(r.sheets.flatMap((s) => s.keys).sort()).toEqual(Object.keys(r.keys).sort());
  });

  it('a key shown is one its ride stilled, and it is shown from the first way of the sheet\'s order that stilled it', () => {
    const order = one(/^WAYS = \[([^\]]+)\]/m, sheet).split(',').map((w) => w.trim().replace(/'/g, ''));
    const r = record();
    expect([...order].sort()).toEqual(Object.keys(r.rides).sort());
    for (const [key, k] of Object.entries(r.keys)) {
      expect(r.rides[k.way]!.keysStilled, key).toContain(key);
      expect(order.find((w) => r.rides[w]!.keysStilled.includes(key)), key).toBe(k.way);
    }
  });

  it('no still was taken while the page said a hit\'s flash lay on him, none before its key\'s first tick, and every cell lies whole in the window', () => {
    const r = record();
    for (const [key, k] of Object.entries(r.keys)) {
      expect(k.flash, key).toBe(false);
      expect(k.tick, key).toBeGreaterThanOrEqual(k.keyFirstTick);
      expect(k.cell[0], key).toBeGreaterThanOrEqual(0);
      expect(k.cell[1], key).toBeGreaterThanOrEqual(0);
      expect(k.cell[2], key).toBeLessThanOrEqual(r.width);
      expect(k.cell[3], key).toBeLessThanOrEqual(r.height);
    }
  });

  it('the sheets the record names lie in the folder under the proofs\' most bytes, at 100 percent, each named for its window', () => {
    const r = record();
    expect(r.sheets.length).toBeGreaterThan(0);
    for (const s of r.sheets) {
      const file = join(DIR, 'proof', s.file);
      expect(existsSync(file), s.file).toBe(true);
      expect(statSync(file).size, s.file).toBe(s.bytes);
      expect(s.bytes, s.file).toBeLessThan(MOST_BYTES);
      expect(s.percent, s.file).toBe(100);
      expect(/- (\d+)x(\d+)\.jpg$/.exec(s.file), s.file).not.toBeNull();
      expect(s.file, s.file).toContain(`, ${words} at 100 percent - `);
    }
  });
});
