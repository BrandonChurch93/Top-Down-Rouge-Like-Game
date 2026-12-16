// THE TOUGHER FORMS OF LAND 1'S REGULARS THAT THE BODIES BUILDER PAINTS (row O1426; the lead's word of Dec 13, 2026,
// 5:00 PM MT, bod284a: "MY WORD: PAINT THEM", "the tier painted by the bodys own recipe with the same keys and the
// same size", "Working pictures; nothing is called finished before the look sample is approved"). A body enters the
// list REGULARS below when its part is laid, one body a head, and this file is red for it until it is.
// Held as the knight painter's two are (tests/world/rider/bodies-tougher.test.ts) and the giants painter's one
// (tests/world/bodies/big/rammer-tougher.test.ts, whose lines these are, read and written again here; no file of
// either is touched): the lead's ruling of Dec 5, 2026, 4:20 AM MT, "the tier is painted by the body's own recipe
// with the same keys and the same size"; "a tougher tier gets no larger body"; the part's shape by the bodies
// builder's word of Dec 5, 2026, 9:04 AM MT (the regular's pack, the same look id, the same set names and counts,
// the same canvas, anchor and size) and the pack's word of the form (the regular's own form in the picture the
// level's list names for the tougher tier). The plan's two gates (game-plan/ENEMIES-rosters.md, `Tougher tier from
// level 6`) are measured by make.py with the plan's own tool into gates.json; what is held here is that record
// against the files as they lie, the takes against what asked them, and no count or size of the game is typed.
// THE MOVE (the bodies builder, a WORKING PICK read by floor reader 2, Dec 14, 2026, 11:04:43 AM and 11:08:07 AM MT,
// on the lead's bod303a (3)): ONE FILE A BODY. This text is the READER of those cases and no test file: it holds the
// two blocks as they stood in tests/world/bodies/tougher-painted.test.ts, word for word, each taking the list of
// bodies as its one word. "The list REGULARS below" of l.4 is that word: it is typed once, in
// tests/world/bodies/tougher-painted-controls.test.ts; and "this file" of l.4 is the body's own file under
// tests/world/bodies/tougher-painted/, which names that body alone. So a part with a red key brings its own red
// file and no other part's (the lead's bod297a (1)).
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { enemyCards } from '../../../src/data/index';
import { bodyOfPlan } from '../../../src/world/bodies/plan';
import { levelAfter, needsOf } from '../../../src/world/sheets/levels';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file decodes one body's keys (a few dozen small pictures) and rides no loop of the game.
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
/** The picture tool's models a take may name (the lead's word: every take names its model, never the default choice). */
const MODELS = ['gpt_image_2_6_flare', 'gpt_image_2_6_sunburst', 'nano_banana_2_1', 'nano_banana_pro'];
/** A pixel counts as paint above this alpha: make.py's own line (`paint`), a unit of the picture, not of the game. */
const PAINT_ALPHA = 24;

interface Frame { name: string; file: string; from?: string; of?: string[] }
interface Look { kind: string; look: string; form: string; picture?: number; sets: Record<string, string[]> }
interface Part { part: string; pack: string; size: { px: number; L: number }; anchor: number[]; frames: Frame[]; looks: Look[] }
interface Gate { pairGreyPct: number; floorSepPct: number; taller: number; sha256: string; regularSha256: string; passes: boolean }
interface Gates { lines: { pairGreyPct: number; floorSepPct: number; heightWithin: number }; keys: Record<string, Gate> }
interface Own { heightWithin: number; sheets: Record<string, string>; fills?: Record<string, { take: string; of: string }>; keeps?: Record<string, { of: string }>; again?: Record<string, { key: string }>; approved: { key: string; cut: string } }
interface Ask { prompt: string; model: string; passedIn: string[] }
interface Keys { reference: { key: string }; sheets: Record<string, string[]>; size: { sheets: Record<string, { firstFigureFactor: number; fit: number; factor: number }>; fills?: Record<string, { take: string; firstFigureFactor: number; factor: number }>; keeps?: Record<string, { take: string; firstFigureFactor: number; factor: number }>; again?: Record<string, { key: string }> } }
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(ROOT, rel), 'utf8')) as T;
const sha256 = (rel: string): string => createHash('sha256').update(readFileSync(join(ROOT, rel))).digest('hex');
/** The picture's size and the height of its paint. */
const paint = (rel: string): { width: number; height: number; tall: number } => {
  const p = decodePng(readFileSync(join(ROOT, rel))) as { width: number; height: number; data: Uint8Array };
  let top = p.height, bottom = -1;
  for (let y = 0; y < p.height; y += 1) {
    for (let x = 0; x < p.width; x += 1) {
      if (p.data[(y * p.width + x) * 4 + 3]! > PAINT_ALPHA) { top = Math.min(top, y); bottom = y; break; }
    }
  }
  return { width: p.width, height: p.height, tall: bottom + 1 - top };
};

// THE KEYS ON WHICH NO BODY STANDS (the lead's word of Dec 14, 2026, 3:15 AM MT, bod298a (2) and (3)): "the first gate
// is asked of every key on which the body stands, and of no other", and such a key is told by the first of his two
// roads of (3), said here in my words and not quoted: the game's own word, where the data already says that the body
// dies at its own strike; then this file reads that, and no mark is needed in any part's files. The data
// says it of a body in two fields of its own card (src/data/enemy-cards.json, the plan's words of
// game-plan/ENEMIES-behaviours.md): the Strike names the still at which it dies (`Self dies at S<n>`) and the Recovery
// says `no body left to hit or push`. Only a body whose card says BOTH has such keys, and they are only the keys of
// its set `strike` behind that still and the keys of its set `recovery` (the lead's bounds). No key and no body is
// listed in this file; every other clause is asked of those keys as it lies (bod298a (4)).
const DIES_AT = /\bSelf dies at S(\d+)\b/;
const NO_BODY_LEFT = 'no body left to hit or push';
const STRIKE_SET = 'strike', RECOVERY_SET = 'recovery';
interface CardWords { heading: string; strike: string; recovery: string }
/** A body's cards as the data holds them: the headings its role plays (plan.ts, bodyOfPlan), each with those two fields. */
const cardsOf = (look: string): CardWords[] => bodyOfPlan(look).cards.map((heading) => {
  const card = enemyCards.find((c) => c.heading === heading);
  return { heading, strike: card?.fields['Strike']?.raw ?? '', recovery: card?.fields['Recovery']?.raw ?? '' };
});
/** The keys on which no body stands, each with the data's own words that say so. */
const noBodyKeys = (cards: CardWords[], sets: Record<string, string[]>): Map<string, string> => {
  const gone = new Map<string, string>();
  for (const c of cards) {
    const said = c.strike.match(DIES_AT);
    if (!said?.[1] || !c.recovery.includes(NO_BODY_LEFT)) continue;
    // the stills of a set are its keys in their order: the keys behind the still it dies at
    for (const key of (sets[STRIKE_SET] ?? []).slice(Number(said[1]))) gone.set(key, `${c.heading}, Strike: \`${said[0]}\``);
    for (const key of sets[RECOVERY_SET] ?? []) gone.set(key, `${c.heading}, Recovery: \`${NO_BODY_LEFT}\``);
  }
  return gone;
};
/**
 * The lead's bounds of bod298a (3), in my words: such a key is only a key of the strike behind its first or a key of the
 * recovery. A word that points anywhere else is named by this, and the case that asks it turns red.
 */
const outOfBounds = (gone: Map<string, string>, sets: Record<string, string[]>): string[] => {
  const [, ...behind] = sets[STRIKE_SET] ?? [];
  const may = new Set([...behind, ...(sets[RECOVERY_SET] ?? [])]);
  return [...gone.keys()].filter((key) => !may.has(key));
};
/** The keys that are asked the plan's first gate and do not clear its line. */
const underFirstGate = (g: Gates, gone: Map<string, string>): string[] =>
  Object.entries(g.keys).filter(([key, row]) => !gone.has(key) && row.pairGreyPct < g.lines.pairGreyPct).map(([key]) => key);

// THE FIT OF A SHEET (the lead's word of Dec 14, 2026, 4:13 AM MT, bod299a (3) and (4), said here in my words and not
// quoted): make.py holds each sheet to ONE factor, its first figure's over the sheet's `fit`, and the fit is the middle
// value of the keys' sizes against the regular's keys (the square root of a key's painted pixels over the regular's
// key's). That middle value is taken over the keys on which the body stands and over no other: where a sheet holds
// one key with the body and two of smoke, the middle of the three is a key of smoke, and the smoke alone would set the
// size of the body. A sheet on which no key shows a body keeps the fit over all its keys. Which keys those are is the
// game's own word (noBodyKeys, above): no list here, none in the maker, none in a part's files. What is held is the
// fit's work on the keys as they lie: after it, the middle size of the keys it was taken from is one.
/** How far that middle size may part from one: a unit of the picture, not of the game. A key is cut to whole pixels
 *  and its paint is counted above an alpha, so a key cut twice parts from itself by a few in a thousand. */
const FIT_WITHIN = 0.01;
/** The painted pixels of a picture: make.py's own measure of a key's size (`area`). */
const painted = (rel: string): number => {
  const p = decodePng(readFileSync(join(ROOT, rel))) as { width: number; height: number; data: Uint8Array };
  let count = 0;
  for (let i = 3; i < p.data.length; i += 4) if (p.data[i]! > PAINT_ALPHA) count += 1;
  return count;
};
/** The middle value as make.py takes it (numpy's median: of an even count, the mean of the two in the middle). */
const middle = (values: number[]): number => {
  const v = [...values].sort((a, b) => a - b), half = Math.floor(v.length / 2);
  return v.length % 2 === 1 ? v[half]! : (v[half - 1]! + v[half]!) / 2;
};
/** The keys a sheet's fit is taken from: those on which the body stands; where there is none, all of them. */
const fittedFrom = (names: string[], gone: Map<string, string>): string[] => {
  const stood = names.filter((key) => !gone.has(key));
  return stood.length > 0 ? stood : names;
};
/** A sheet whose fit was not taken from those keys, named with its figure. `sizes`: each key's painted pixels here over the regular's key's. */
const unfitted = (sheet: string, sizes: Record<string, number>, gone: Map<string, string>): string[] => {
  const from = fittedFrom(Object.keys(sizes), gone);
  const mid = middle(from.map((key) => Math.sqrt(sizes[key]!)));
  return Math.abs(mid - 1) <= FIT_WITHIN ? [] : [`${sheet}: the keys its fit is taken from (${from.join(', ')}) stand at ${mid.toFixed(3)} of the regular's size, not at one`];
};

/** The cases of a painted tougher form, for each body of the list given. */
export const tougherFormsOf = (REGULARS: readonly string[]): void => {
describe.each(REGULARS)('%s: its tougher form', (regular) => {
  const plain = join('assets-src', regular);
  const dir = `${plain}-tougher`;
  const part = (): Part => json<Part>(join(dir, 'part.json'));
  const first = (): Part => json<Part>(join(plain, 'part.json'));
  const gates = (): Gates => json<Gates>(join(dir, 'gates.json'));
  const own = (): Own => json<Own>(join(dir, 'own.json'));
  // since the bake (tests/world/rider/bodies-baked.test.ts) a key's frame names its baked picture, made of its key and its edge
  const keys = (p: Part): string[] => p.frames.filter((f) => f.of?.[0] === `keys/${f.name}.png`).map((f) => f.name).sort();

  it('is a part of its own name in the regular\'s pack', () => {
    expect(part().part).toBe(`${regular}-tougher`);
    expect(part().pack).toBe(first().pack);
  });

  it('wears the regular\'s look id and form in the picture the level\'s list names for the tougher tier, the regular in no picture of its own', () => {
    // the door's own list (src/world/sheets/levels.ts, needsOf), level by level of the pack's land: every picture it
    // names for this look and form. A level may name more than one picture of the look and form (the lead's
    // rulings of Dec 7, 2026, 9:40 AM and 3:07 PM MT, by the sheets builder's mail of 3:37 PM MT: from the tougher
    // tier's level on a level lists both pictures of a regular, the first and then the further, for the tougher
    // forms come one role at a time beside plain ones), and a body may be first met ON that level (the Camp
    // Looter: game-plan/ENEMIES-rosters.md l.115, "First met"), so that his first level names both already.
    // PICK (src/world/sheets/levels.ts l.110 to l.120 names a level's pictures and game-plan/ENEMIES-rosters.md
    // l.115 the level he is first met on; no line says which picture of such a level is the plain one): the plain
    // picture is the LOWEST the land's levels name for him and the tougher the HIGHEST, over all his levels, not
    // by the list's order; the first level that shows him names the plain one, and the highest his last level
    // names is the tougher
    const { look, form } = first().looks[0]!;
    const named: number[][] = [];
    for (let level: string | null = `${first().pack.toUpperCase()}.1`; level !== null; level = levelAfter(level)) {
      const pictures = (needsOf(level) ?? []).filter((n) => n.look === look && n.form === form).map((n) => n.picture);
      if (pictures.length > 0) named.push(pictures.filter((p): p is number => typeof p === 'number'));
    }
    const all = named.flat();
    expect(all.length).toBeGreaterThan(0);
    const plain = Math.min(...all), tougher = Math.max(...all);
    expect(typeof tougher).toBe('number');
    expect(named[0]).toContain(plain);
    expect(Math.max(...named[named.length - 1]!)).toBe(tougher);
    expect(tougher).not.toBe(plain);
    expect(part().looks.map((l) => [l.kind, l.look, l.form, l.picture])).toEqual(first().looks.map((l) => [l.kind, l.look, l.form, tougher]));
    expect(first().looks.map((l) => [l.form, l.picture])).toEqual(first().looks.map(() => ['regular', undefined]));
  });

  it('plays the regular\'s sets, name for name and key for key', () => {
    expect(part().looks.map((l) => l.sets)).toEqual(first().looks.map((l) => l.sets));
  });

  it('is no larger body: the regular\'s size and ground point', () => {
    expect([part().size.px, part().size.L]).toEqual([first().size.px, first().size.L]);
    expect(part().anchor).toEqual(first().anchor);
  });

  it('names the regular\'s frames, a key with its dark edge baked in each, on pictures that lie in its own folder', () => {
    expect(keys(part()).length).toBeGreaterThan(0);
    expect(part().frames.map((f) => [f.name, f.file, f.of])).toEqual(first().frames.map((f) => [f.name, f.file, f.of]));
    for (const f of part().frames) {
      expect(existsSync(join(ROOT, dir, f.file)), f.file).toBe(true);
      for (const of of f.of ?? ['no file it is made of']) expect(existsSync(join(ROOT, dir, of)), `${f.name}: ${of}`).toBe(true);
      expect(existsSync(join(ROOT, dir, f.from ?? 'no sheet')), `${f.name}: ${f.from}`).toBe(true);
    }
  });

  it('lays every key, its edge and the two baked on the regular\'s canvas', () => {
    for (const f of part().frames) {
      for (const file of [f.file, ...(f.of ?? ['no file it is made of'])]) {
        const mine = paint(join(dir, file)), theirs = paint(join(plain, file));
        expect([mine.width, mine.height], `${f.name}: ${file}`).toEqual([theirs.width, theirs.height]);
      }
    }
  });

  it('paints every key as tall as the regular\'s key within the line own.json names', () => {
    for (const key of keys(part())) {
      const mine = paint(join(dir, 'keys', `${key}.png`)), theirs = paint(join(plain, 'keys', `${key}.png`));
      expect(Math.abs(mine.tall / theirs.tall - 1), key).toBeLessThanOrEqual(own().heightWithin);
    }
  });

  it('brings a key the regular cuts to the height of another key to that key\'s height here, its own form\'s, to the pixel', () => {
    // The regular's keys.json, `toHeightOf` (the Ogre-Knight's first key of the wind-up, cut to the height of its idle: the
    // lead's ruling of Dec 6, 2026, 7:09 PM MT, in that file's note). The regular's cut-keys.py writes a key's height as
    // the last number of its `box` and names the other key in its row. A regular that names no such key asks nothing here.
    interface Row { box: number[]; toHeightOf?: string }
    const like = json<{ toHeightOf?: { keys: Record<string, string> } }>(join(plain, 'keys.json')).toHeightOf?.keys ?? {};
    const index = json<{ keys: Record<string, Row> }>(join(dir, 'keys', 'index.json')).keys;
    for (const [key, other] of Object.entries(like)) {
      expect(index[key]?.toHeightOf, key).toBe(other);
      expect(index[other]?.box[3], other).toBeGreaterThan(0);
      expect(index[key]?.box[3], key).toBe(index[other]?.box[3]);
    }
  });

  it('sets every key on the canvas as the regular\'s key is set, by the rear heel or by the stance, name for name', () => {
    // The regular's keys.json, `rearHeel`: the sheets whose keys the regular's cut-keys.py sets on the canvas by the rear
    // heel (the Ogre-Knight: the card's wind-up, strike and recovery, that script's head), every other by the middle of the
    // stance; it reads the list by the sheet's name as it is given and writes which it was in each row's `setBy`. What is
    // held here is that word of the index, not the place of the paint. Of a body whose indexes carry no `setBy` it asks the keys' names alone.
    interface Row { setBy?: string }
    const mine = json<{ keys: Record<string, Row> }>(join(dir, 'keys', 'index.json')).keys;
    const theirs = json<{ keys: Record<string, Row> }>(join(plain, 'keys', 'index.json')).keys;
    expect(Object.keys(mine).sort().map((key) => [key, mine[key]?.setBy])).toEqual(Object.keys(theirs).sort().map((key) => [key, theirs[key]?.setBy]));
  });

  it('has its gates measured on the keys as they lie, here and in the regular\'s folder', () => {
    const g = gates();
    expect(Object.keys(g.keys).sort()).toEqual(keys(part()));
    for (const [key, row] of Object.entries(g.keys)) {
      expect(row.sha256, key).toBe(sha256(join(dir, 'keys', `${key}.png`)));
      expect(row.regularSha256, key).toBe(sha256(join(plain, 'keys', `${key}.png`)));
    }
  });

  it('clears the plan\'s second gate on every key: it stands off land 1\'s floor', () => {
    const g = gates();
    for (const [key, row] of Object.entries(g.keys)) expect(row.floorSepPct, key).toBeGreaterThanOrEqual(g.lines.floorSepPct);
  });

  it('clears the plan\'s first gate on every key on which the body stands: it differs from the regular\'s key of the same name', () => {
    // the lead's ruling of Dec 5, 2026, 10:04 AM MT: "no held list and no judge moved": it stands for every key on which
    // the body stands (the lead, Dec 14, 2026, 3:15 AM MT, bod298a (2): "the judge is not moved, and this is no held
    // list"). A key on which no body stands is told by the game's own word alone (noBodyKeys, above) and is NEVER
    // SILENT: each is printed here by its name with the data's words that say so.
    const look = first().looks[0]!;
    const gone = noBodyKeys(cardsOf(look.look), look.sets);
    for (const [key, why] of gone) console.info(`${regular}-tougher ${key}: the plan's first gate is NOT ASKED, no body stands on this key (${why})`);
    const g = gates();
    expect([...gone.keys()].filter((key) => !Object.hasOwn(g.keys, key))).toEqual([]);
    expect(underFirstGate(g, gone)).toEqual([]);
  });

  it('every take in original/ was asked by a row that names its model, and every row has its take', () => {
    const asks = json<Record<string, Ask>>(join(dir, 'original', 'prompts.json'));
    const takes = readdirSync(join(ROOT, dir, 'original')).filter((f) => f.endsWith('.png')).sort();
    expect(takes).toEqual(Object.keys(asks).sort());
    for (const [take, ask] of Object.entries(asks)) {
      expect(MODELS, take).toContain(ask.model);
      for (const p of ask.passedIn) expect(existsSync(join(ROOT, p.startsWith('assets-src/') ? p : join(dir, p))), `${take}: ${p}`).toBe(true);
    }
  });

  it('cuts its keys from the takes own.json keeps, a take for each sheet of the regular, in the regular\'s order of keys', () => {
    const mine = json<Keys>(join(dir, 'keys.json')), theirs = json<Keys>(join(plain, 'keys.json'));
    expect(Object.keys(own().sheets).sort()).toEqual(Object.keys(theirs.sheets).sort());
    expect(Object.entries(mine.sheets)).toEqual(Object.entries(theirs.sheets).map(([sheet, names]) => [own().sheets[sheet], names]));
    expect(mine.reference.key).toBe(own().approved.key);
    // A FILL (own.json, `fills`; the lead's ruling of Dec 15, 2026, 3:13 AM MT, bod330a (3), and floor reader 9's word of
    // Dec 15, 2026, 3:56 AM MT, said here in my words and not quoted): a key that is cut from ANOTHER take of its sheet
    // than the one `sheets` names. The takes the frames come from are exactly those of `sheets` and of `fills`; a take of
    // `fills` is the source of the frame of its own key and of no other. A body whose own.json carries no `fills` is
    // asked what it was asked before this was turned. TWO FOLDERS, ONE NAME: `take` is this form's take, in this
    // folder's original/; `of` is the regular's sheet, read in the regular's keys.json. No take is told by `of`.
    const fills = Object.entries(own().fills ?? {});
    const kept = new Set([...Object.values(own().sheets), ...fills.map(([, fill]) => fill.take)].map((s) => `original/${s}`));
    expect(new Set(part().frames.map((f) => f.from))).toEqual(kept);
    for (const [key, fill] of fills) {
      expect(theirs.sheets[fill.of] ?? [], `${key}: the regular's sheet ${fill.of}`).toContain(key);
      const filled = fills.filter(([, other]) => other.take === fill.take).map(([name]) => name).sort();
      expect(part().frames.filter((f) => f.from === `original/${fill.take}`).map((f) => f.name).sort(), `original/${fill.take}`).toEqual(filled);
    }
    // A KEY LAID A SECOND TIME (own.json, `again`; the lead's rulings of Dec 15, 2026, 4:41 AM and 5:02 AM MT, bod331a (1)
    // and bod332a, said here in my words and not quoted): a key that is ANOTHER key of its sheet, laid a second time. The
    // two are two keys of ONE sheet of the regular; the other is cut from its own figure with its sheet (no key of `fills`,
    // `keeps` or `again`); this key's picture is the other's, byte for byte, and its row of the index is the other's row;
    // and the maker's record (keys.json, `size`, `again`) names them key for key. No line of a gate is asked less of such
    // a key: the cases of the gates read it as they read every key. A body whose own.json carries no `again` is asked
    // nothing here.
    const again = own().again ?? {};
    const rows = json<{ keys: Record<string, unknown> }>(join(dir, 'keys', 'index.json')).keys;
    expect(mine.size.again ?? {}).toEqual(Object.fromEntries(Object.entries(again).map(([key, row]) => [key, { key: row.key }])));
    for (const [key, row] of Object.entries(again)) {
      expect(row.key, key).not.toBe(key);
      expect(Object.values(theirs.sheets).find((names) => names.includes(key)) ?? [], `${key}: the regular's sheet`).toContain(row.key);
      expect([...Object.keys(own().fills ?? {}), ...Object.keys(own().keeps ?? {}), ...Object.keys(again)], key).not.toContain(row.key);
      expect(sha256(join(dir, 'keys', `${key}.png`)), key).toBe(sha256(join(dir, 'keys', `${row.key}.png`)));
      expect(rows[row.key], row.key).toBeDefined();
      expect(rows[key], key).toEqual(rows[row.key]);
    }
  });

  it('RED CONTROL: holds each sheet to ONE factor, the first figure\'s over the sheet\'s fit, and no sheet is fitted by more than the line of the height', () => {
    const mine = json<Keys>(join(dir, 'keys.json'));
    interface Index { keys: Record<string, { sheet: string; factor: number; sheetFactor?: number }> }
    const index = json<Index>(join(dir, 'keys', 'index.json')).keys;
    expect(Object.keys(mine.size.sheets).sort()).toEqual(Object.keys(mine.sheets).sort());
    const keeps = own().keeps ?? {};
    for (const [sheet, row] of Object.entries(mine.size.sheets)) {
      // A key the regular cuts to the height of another key (keys.json, `toHeightOf`) carries two factors in the index:
      // `factor`, the product, and `sheetFactor`, its sheet's own (the regular's cut-keys.py). The sheet's ONE factor is
      // the second. A key with no `sheetFactor` is asked what it was asked before this line was turned: its `factor`.
      // A key that keeps its first cut (own.json, `keeps`) is no key of its sheet's ONE factor: it is asked below, by its name.
      const factors = new Set(Object.entries(index).filter(([key, k]) => k.sheet === `original/${sheet}` && !(key in keeps)).map(([, k]) => k.sheetFactor ?? k.factor));
      expect([...factors], sheet).toEqual([row.factor]);
      expect(Math.abs(row.factor - row.firstFigureFactor / row.fit) / row.factor, sheet).toBeLessThan(0.005);
      // a fit far from one would say the take is no redraw of the regular's sheet at all: that is a new take, not a scale
      expect(Math.abs(row.fit - 1), sheet).toBeLessThanOrEqual(2 * own().heightWithin);
    }
    // A FILL (own.json, `fills`; floor reader 9's term of Dec 15, 2026, 4:12 AM MT, said here in my words and not quoted):
    // the take a key is filled from is cut ONCE, by the regular's own measure, with no fit, and has no row above; so no
    // line above asks that key's factor. It is asked here: the maker's record (keys.json, `size`, `fills`) names the fills
    // of own.json, key for key and take for take; the key's row of the index names that take and carries the record's
    // factor; and that factor is the take's own of its one cut, fitted by nothing. A body with no fills is asked nothing.
    const fills = own().fills ?? {}, sized = mine.size.fills ?? {};
    expect(Object.keys(sized).sort()).toEqual(Object.keys(fills).sort());
    for (const [key, row] of Object.entries(sized)) {
      expect(row.take, key).toBe(fills[key]?.take);
      expect(index[key]?.sheet, key).toBe(`original/${row.take}`);
      expect(index[key]?.sheetFactor ?? index[key]?.factor, key).toBe(row.factor);
      expect(row.factor, key).toBe(row.firstFigureFactor);
    }
    // A KEY THAT KEEPS ITS FIRST CUT (own.json, `keeps`; the lead's rulings of Dec 15, 2026, 4:41 AM and 5:02 AM MT,
    // bod331a (1) and bod332a, said here in my words and not quoted): the key keeps the first cut of its own figure, by the
    // regular's own measure with no fit, while its sisters are cut by the sheet's ONE factor; so the line above leaves
    // it out of that sheet's factors, and it is asked here: the maker's record (keys.json, `size`, `keeps`) names the
    // keys of own.json, key for key, each with this form's take of the regular's sheet own.json names; the key's row
    // of the index names that take and carries the record's factor; and that factor is the first figure's own of that
    // sheet, fitted by nothing. A body with no `keeps` is asked nothing.
    const kept = mine.size.keeps ?? {};
    expect(Object.keys(kept).sort()).toEqual(Object.keys(keeps).sort());
    for (const [key, row] of Object.entries(kept)) {
      const take = own().sheets[keeps[key]?.of ?? 'no sheet'] ?? 'no take';
      expect(row.take, key).toBe(take);
      expect(index[key]?.sheet, key).toBe(`original/${take}`);
      expect(index[key]?.sheetFactor ?? index[key]?.factor, key).toBe(row.factor);
      expect(row.factor, key).toBe(row.firstFigureFactor);
      expect(row.firstFigureFactor, key).toBe(mine.size.sheets[take]?.firstFigureFactor);
    }
    // the control: the first figure's own factor is NOT the sheet's on every sheet (were it, this test would hold nothing)
    expect(Object.values(mine.size.sheets).some((row) => row.factor !== row.firstFigureFactor)).toBe(true);
  });

  it('fits each sheet\'s one factor from the keys on which the body stands and from no other; a sheet on which no key shows a body keeps the fit over all its keys', () => {
    // the lead, Dec 14, 2026, 4:13 AM MT, bod299a (3) and (4). NEVER SILENT: each key left out of a fit is printed by
    // its name with the data's words that say so, and a sheet that keeps its fit over all its keys is printed by its name.
    const mine = json<Keys>(join(dir, 'keys.json'));
    const look = first().looks[0]!;
    const gone = noBodyKeys(cardsOf(look.look), look.sets);
    const faults: string[] = [];
    for (const [sheet, names] of Object.entries(mine.sheets)) {
      const cut = names.filter((name) => name !== 'cal' && name !== 'unused');
      const from = fittedFrom(cut, gone);
      if (from.length === cut.length && cut.some((key) => gone.has(key))) console.info(`${regular}-tougher ${sheet}: no key of this sheet shows a body: it keeps the fit over all its keys (${cut.join(', ')})`);
      else for (const key of cut.filter((k) => gone.has(k))) console.info(`${regular}-tougher ${sheet}: ${key} is LEFT OUT of the sheet's fit, no body stands on this key (${gone.get(key)})`);
      const sizes = Object.fromEntries(cut.map((key) => [key, painted(join(dir, 'keys', `${key}.png`)) / painted(join(plain, 'keys', `${key}.png`))]));
      faults.push(...unfitted(sheet, sizes, gone));
    }
    expect(faults).toEqual([]);
  });
});
};

/** The cases of the keys on which no body stands, over the list given. */
export const noBodyControlsOf = (REGULARS: readonly string[]): void => {
describe('the keys on which no body stands are told by the game\'s own word alone (the lead, bod298a (3))', () => {
  const lookOf = (regular: string): Look => json<Part>(join('assets-src', regular, 'part.json')).looks[0]!;
  /** A MADE record of gates in which every key lies under a made line: no file's, no measure of the game. */
  const allUnder = (names: string[]): Gates => ({
    lines: { pairGreyPct: 1, floorSepPct: 0, heightWithin: 0 },
    keys: Object.fromEntries(names.map((name) => [name, { pairGreyPct: 0, floorSepPct: 0, taller: 0, sha256: '', regularSha256: '', passes: false }])),
  });

  it.each(REGULARS)('%s: such keys are only keys of its strike behind its first and keys of its recovery; MADE CONTROL: less one of the two sentences every key is asked', (regular) => {
    const look = lookOf(regular);
    const cards = cardsOf(look.look), gone = noBodyKeys(cards, look.sets);
    const all = [...new Set(Object.values(look.sets).flat())].sort();
    expect(outOfBounds(gone, look.sets), 'a word that points elsewhere than behind the first of the strike or into the recovery').toEqual([]);
    // with the body's own cards a record that lies under the line on every key is named red on every key but those
    const under = allUnder(all);
    expect(underFirstGate(under, gone).sort()).toEqual(all.filter((key) => !gone.has(key)));
    // THE MADE CONTROL: the same cards less ONE of the two sentences: no key is left unasked, and the record is red on all
    const less: ((c: CardWords) => CardWords)[] = [
      (c) => ({ ...c, strike: c.strike.replace(DIES_AT, '') }),
      (c) => ({ ...c, recovery: c.recovery.replace(NO_BODY_LEFT, '') }),
    ];
    for (const cut of less) {
      const made = noBodyKeys(cards.map(cut), look.sets);
      expect([...made.keys()]).toEqual([]);
      expect(underFirstGate(under, made).sort()).toEqual(all);
    }
  });

  it('MADE CONTROL: a word that points elsewhere is caught: a made card whose body dies before its first still would take the first key of the strike, and that key is named', () => {
    // MADE: no body's sets and no body's card; the words of the two sentences are the plan's, the stills are made
    const sets: Record<string, string[]> = { [STRIKE_SET]: ['made-1', 'made-2'], [RECOVERY_SET]: ['made-3'], other: ['made-4'] };
    const card = (strike: string): CardWords => ({ heading: 'a made card', strike, recovery: NO_BODY_LEFT });
    const atFirst = noBodyKeys([card('Self dies at S1')], sets);
    expect([...atFirst.keys()]).toEqual(['made-2', 'made-3']);
    expect(outOfBounds(atFirst, sets)).toEqual([]);
    const before = noBodyKeys([card('Self dies at S0')], sets);
    expect(outOfBounds(before, sets)).toEqual(['made-1']);
    // and a key of no such set, were one ever named, is caught as well
    expect(outOfBounds(new Map([['made-4', 'made']]), sets)).toEqual(['made-4']);
  });

  it('MADE CONTROL: a made sheet on which a key of smoke alone would set the factor is caught, and the same sheet fitted from its one key with a body is not', () => {
    // MADE: no body's keys and no body's card; three keys by their painted pixels, the first with a body, two of smoke
    // that the tool drew larger. `fitted` scales the made sheet by ONE factor, as the maker does: every key's painted
    // pixels fall by the square of the fit, the middle value of the sizes of the keys it is taken from.
    const sets: Record<string, string[]> = { [STRIKE_SET]: ['made-1', 'made-2', 'made-3'] };
    const gone = noBodyKeys([{ heading: 'a made card', strike: 'Self dies at S1', recovery: NO_BODY_LEFT }], sets);
    expect([...gone.keys()]).toEqual(['made-2', 'made-3']);
    const regular = { 'made-1': 10000, 'made-2': 10000, 'made-3': 10000 }, drawn = { 'made-1': 11025, 'made-2': 12544, 'made-3': 14400 };
    const names = Object.keys(drawn) as (keyof typeof drawn)[];
    const fitted = (from: string[]): Record<string, number> => {
      const fit = middle(from.map((key) => Math.sqrt(drawn[key as keyof typeof drawn] / regular[key as keyof typeof regular])));
      return Object.fromEntries(names.map((key) => [key, drawn[key] / regular[key] / (fit * fit)]));
    };
    // fitted over ALL three, the middle is made-2, a key of smoke: the body's own key is left smaller than the regular's
    const bySmoke = unfitted('made.png', fitted(names), gone);
    expect(bySmoke).toHaveLength(1);
    expect(bySmoke[0]).toContain('made-1');
    // fitted from the key with the body alone, the sheet holds
    expect(unfitted('made.png', fitted(fittedFrom(names, gone)), gone)).toEqual([]);
    expect(fittedFrom(names, gone)).toEqual(['made-1']);
    // a sheet on which no key shows a body keeps the fit over all its keys
    const all = new Map<string, string>(names.map((key): [string, string] => [key, 'made']));
    expect(fittedFrom(names, all)).toEqual(names);
    expect(unfitted('made.png', fitted(names), all)).toEqual([]);
  });

  it('the control holds something: a body of this file\'s list has such keys, and one has none', () => {
    const counts = REGULARS.map((regular) => noBodyKeys(cardsOf(lookOf(regular).look), lookOf(regular).sets).size);
    expect(counts.some((n) => n > 0)).toBe(true);
    expect(counts.some((n) => n === 0)).toBe(true);
  });
});
};
