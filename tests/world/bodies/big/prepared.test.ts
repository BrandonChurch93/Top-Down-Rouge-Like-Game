// The giants PREPARED UP TO THE TAKE or in their takes (the manager's BUILD-45 1 (g); the lead, Dec 4, 2026, 6:12 AM MT;
// takes allowed again by the manager's BUILD-52, the lead's mail of Dec 4, 2026, 7:23 AM MT):
// each folder `assets-src/body-la<N>-giant-<name>/` that holds a `prepared.json` is a body prepared up to the take, in its takes, or BUILT:
// its keys cut from its kept takes by `src/world/bodies/big/dev/build.py`, with its part.json (tests/world/bodies/big/keys.test.ts holds the keys).
// What is held here is that the preparation is true to the plan and whole, so that the takes can run in the hour
// Brandon's answer allows them:
//   every line of the plan a recipe cites holds the words it quotes;
//   the cuts passed in are the bytes the plan of the takes names, and sized as it says;
//   each sheet's prompt asks for exactly the figures its keys need, in their order, with the bans every sheet carries;
//   each take names its model, one of the four a take may name;
//   the gait is the card's, and the rest's pace is never faster than it nor than Walk;
//   the opening pose the plan still owes is named from the body's own card;
//   and the only made pictures are the takes the folder's takes.json books: each the tool's file by its sha256, its
//   model named and found in the file's own block, its piece planned, a row of ASSETS.md if kept, 12 a piece at most
//   (a take that is not kept and that no row names lies under original/not-kept/ and says so: ./not-kept.test.ts);
//   no key is cut and no part.json stands before the folder is built; a built folder holds a key for every key planned,
//   each cut from a KEPT take.
// The files are written by `src/world/bodies/big/dev/prepare.py` from each folder's `make-prompts.py`; this test reads
// what is committed and runs no script and no picture model.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { levels } from '../../../../src/data/levels';

/** The tests run from the repository's root, as the folder's other tests read it. */
const ROOT = '.';
const SRC = 'assets-src';
/** The time a test here may take: it reads carried files and hashes two small pictures a body. A time of the test runner, no number of the game. */
const READ_MS = 60_000;
/**
 * The time the one test that books every take may take. It reads every take's original whole to hash it (Dec 7,
 * 2026: 330 files, 526,305,500 bytes), so its time is the disk's: MEASURED 1,023 ms with the files in the machine's
 * memory, and by the bodies' builder 49,431 and 55,372 ms alone and 60,429 and 67,934 ms in a run of the folder
 * tests/world/bodies on a busy machine, the last two over READ_MS (the lead's order of Dec 7, 2026, 7:29 PM MT:
 * "that ONE test gets a limit of its own or hashes less"). No check is dropped: the limit alone is its own. A time
 * of the test runner, no number of the game.
 */
const BOOK_MS = 240_000;

interface Quote { file: string; line: number; quote: string }
interface Cut { file: string; w: number; h: number; bytes: number; sha256: string }
interface Take {
  file: string; piece: string; figures: number; keys: string[]; aspect_ratio: string; passedIn: string[]; what: string;
  card?: Quote[]; gait?: string; pick?: string; calKey?: string; tool: string; model: string; background: string;
}
/**
 * A take made: the tool's file under original/, as the folder's takes.json books it and prepare.py measures it.
 * `where` stands only on a take that is not kept and that no row of ASSETS.md names: it lies under
 * original/not-kept/ (the keeper's row O2152, Dec 12, 2026; ./not-kept.test.ts holds which takes lie there).
 */
interface Made {
  file: string; piece: string; take: number; at: string; tool: string; model: string; asked: { aspect_ratio: string; background: string };
  passedIn: string[]; prompt: string; w: number; h: number; bytes: number; sha256: string; kept: boolean; why: string; where?: string;
}
/** Where a take's file stands in its folder: under original/, or where its line says. */
const ASIDE = 'original/not-kept';
function pathOf(m: Made): string {
  return `${m.where ?? 'original'}/${m.file}.png`;
}
/** A later take of a piece: the first take's prompt with a last paragraph that says what the take before got wrong. */
interface Again { file: string; piece: string; take: number; adds: string; reworded?: string }
/** What build.py cut of the kept takes. */
interface Built { keys: number; keyNames: string[]; sheets: string[]; clips: Record<string, number>; reference: { file: string; measure: string; px: number }; anchor: string }
interface Plan {
  made?: Made[]; drawn?: boolean; drawnBy?: Quote; toDraw?: Quote; again?: Again[]; built?: Built;
  /** A close view of one thing on the approved painting, a box of the crop enlarged by script: a cut, no made picture. */
  detail?: Cut & { of: string; box: [number, number, number, number]; times: number; what: string };
  /** The kept look cut by its alpha and laid on white: what every sheet of keys is passed. */
  look?: { file: string; of: string; ofSha256: string; box: [number, number, number, number]; w: number; h: number; bytes: number; sha256: string; margin: number; paintOnEdge: Record<string, number> };
  state: string; id: string; name: string; land: number; landName: string; giantOf: string;
  card: { file: string; from: number; to: number; head: Quote };
  parent: { key: string; name: string; where: string; sheet: string; blob: string; seed: [number, number]; box: [number, number, number, number]; paintPx: number; margin: number; cut: Cut; crop: Cut;
    /** A land with no approved sheet of its bodies: the parent is a WORKING picture of the plan, and the style is passed from an approved sheet. */
    working?: { round: string; style: string; styleBlob: string; styleIs: string; rule: Quote; use: Quote } };
  gait: { card: string; rest: string; from: Quote; rule: string; pick?: string };
  opening: { keys: string[]; from: Quote; idea: Quote; owed: Quote };
  apart: Quote; size: Quote;
  counts: { clip: string; keys: string[]; from: Quote }[];
  takes: Take[]; keys: string[]; tripwire: string; sentence: string;
}

/** The four models a take may name (the lead's task mail: "EVERY TAKE NAMES ITS MODEL in the call"), and the gaits, slowest first (ENEMIES-behaviours.md, Units). */
const MODELS = ['gpt_image_2_6_flare', 'gpt_image_2_6_sunburst', 'nano_banana_2_1', 'nano_banana_pro'];
const GAITS = ['Slow', 'Walk', 'Run', 'Sprint'];
const WORDS: Record<string, number> = { One: 1, Two: 2, Three: 3, Four: 4, Five: 5, Six: 6 };
// The line every status carries: Partner's ruling of Dec 4, 2026 (the lead's mail of 8:47 AM MT). The line of Dec 3 is
// WITHDRAWN; a folder prepared before the ruling keeps it until it is prepared again ("No sheet already made is made
// again for the line").
const SENTENCE = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.";
const WITHDRAWN = 'Whether generated pictures may ship in the game that is sold is open until Brandon names the account\'s plan.';
/** What every sheet's prompt carries, whatever the body. */
const BANS = ['Fully transparent background', 'No ground', 'no cast shadow', 'no text', 'no letters', 'no numbers', 'no labels', 'no magenta', 'no crimson'];

const folders = readdirSync(SRC).filter((f) => existsSync(join(SRC, f, 'prepared.json'))).sort();
const plans = folders.map((folder) => ({ folder, plan: JSON.parse(readFileSync(join(SRC, folder, 'prepared.json'), 'utf8')) as Plan }));

const fileLines = new Map<string, string[]>();
function lineOf(q: Quote): string {
  if (!fileLines.has(q.file)) fileLines.set(q.file, readFileSync(join(ROOT, q.file), 'utf8').split('\n'));
  return fileLines.get(q.file)![q.line - 1] ?? '';
}
function quotesOf(plan: Plan): Quote[] {
  return [plan.card.head, ...(plan.drawnBy ? [plan.drawnBy] : []), ...(plan.toDraw ? [plan.toDraw] : []), ...(plan.parent.working ? [plan.parent.working.rule, plan.parent.working.use] : []), plan.gait.from, plan.opening.from, plan.opening.idea, plan.opening.owed, plan.apart, plan.size,
    ...plan.counts.map((c) => c.from), ...plan.takes.flatMap((t) => t.card ?? [])];
}
function countIn(quote: string): number {
  const figure = /\d+/.exec(quote);
  if (figure) return Number(figure[0]);
  for (const [word, n] of Object.entries(WORDS)) if (new RegExp(`\\b${word}\\b`).test(quote)) return n;
  return Number.NaN;
}
/** Width and height of a PNG, from its first chunk. */
function pngSize(data: Buffer): [number, number] {
  expect(data.subarray(1, 4).toString('latin1')).toBe('PNG');
  return [data.readUInt32BE(16), data.readUInt32BE(20)];
}
function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
}

describe('the giants prepared up to the take', () => {
  it('are the giants of the parts\' list that no picture is made of, each in the folder of its id', () => {
    expect(plans.length).toBeGreaterThan(0);
    const parts = JSON.parse(readFileSync(join(ROOT, 'parts/PARTS.json'), 'utf8')) as unknown;
    const rows: { id: string; state: string; unit: string }[] = [];
    const find = (v: unknown): void => {
      if (Array.isArray(v)) v.forEach(find);
      else if (v !== null && typeof v === 'object') {
        const o = v as Record<string, unknown>;
        if (typeof o.id === 'string' && typeof o.state === 'string') rows.push(o as never);
        Object.values(o).forEach(find);
      }
    };
    find(parts);
    for (const { folder, plan } of plans) {
      expect(folder, plan.id).toBe(`body-${plan.id.replace(/^enemy_/, '').replace(/_/g, '-')}`);
      const row = rows.find((r) => r.id === plan.id);
      expect(row, `${plan.id} in parts/PARTS.json`).toBeDefined();
      expect(row!.unit, plan.id).toBe(`land-${plan.land}`);
      // A giant no key is cut of is a stand-in. Once its part stands (prepared.json, `built`) its state in the parts' list is
      // the list's keeper's word: stand-in until a pack paints it, built after (R1's mail of Dec 5, 2026, 7:27 AM MT).
      if (plan.built) expect(['stand-in', 'built'], `${plan.id}: a built giant is a stand-in or built in the parts' list`).toContain(row!.state);
      else expect(row!.state, `${plan.id}: a prepared body no key is cut of is still a stand-in`).toBe('stand-in');
      expect(plan.id, plan.id).toMatch(new RegExp(`^enemy_la${plan.land}_giant_`));
      // its land: one of the plan's own lands (src/data/levels.ts, made of the plan), by its number and by the name
      // the plan has for it today; no bound of the lands is typed here (the lead's gp247 (3) (b))
      const land = levels.find((l) => l.number === plan.land);
      expect({ number: plan.land, name: plan.landName }, `${plan.id}: its land as the plan's lands have it`).toEqual({ number: land?.number, name: land?.name });
      // the state says what is made: nothing, or the count of the takes booked and their pieces
      const made = plan.made ?? [];
      if (plan.built) expect(plan.state).toBe(`BUILT: ${made.length} takes made, ${plan.built.keys} keys cut of ${plan.keys.length} by src/world/bodies/big/dev/build.py; part.json stands`);
      else if (made.length === 0) expect(plan.state).toBe('PREPARED UP TO THE TAKE: no picture is generated, no take is made');
      else expect(plan.state).toBe(`IN TAKES: ${made.length} made, of ${[...new Set(made.map((m) => m.piece))].sort().join(', ')}; no key is cut and no part.json stands`);
      expect([SENTENCE, WITHDRAWN], folder).toContain(plan.sentence);
    }
  }, READ_MS);

  it('quote the plan truly: every cited line holds the words quoted from it', () => {
    for (const { plan } of plans) {
      for (const q of quotesOf(plan)) expect(lineOf(q), `${plan.id}: ${q.file} l.${q.line}`).toContain(q.quote);
      // the card's lines of this giant: every line cited from the card lies inside the giant's own block
      for (const q of quotesOf(plan).filter((x) => x.file === plan.card.file)) {
        expect(q.line, `${plan.id}: l.${q.line}`).toBeGreaterThanOrEqual(plan.card.from);
        expect(q.line, `${plan.id}: l.${q.line}`).toBeLessThanOrEqual(plan.card.to);
      }
      expect(plan.card.head.line).toBe(plan.card.from);
      expect(plan.card.head.quote, plan.id).toMatch(new RegExp(`^##+ ${plan.name}`));
    }
  }, READ_MS);

  it('carry the cuts passed in as the plan of the takes names them, and no made picture but the takes booked', () => {
    for (const { folder, plan } of plans) {
      const p = plan.parent;
      for (const cut of [p.cut, p.crop, ...(plan.detail ? [plan.detail] : [])]) {
        const data = readFileSync(join(SRC, folder, cut.file));
        expect(data.length, `${folder}/${cut.file}`).toBe(cut.bytes);
        expect(createHash('sha256').update(data).digest('hex'), `${folder}/${cut.file}`).toBe(cut.sha256);
        expect(pngSize(data), `${folder}/${cut.file}`).toEqual([cut.w, cut.h]);
      }
      // the cut is the box of the paint on the approved sheet; the crop is the cut with its margin all round
      expect([p.cut.w, p.cut.h]).toEqual([p.box[2] - p.box[0], p.box[3] - p.box[1]]);
      expect([p.crop.w, p.crop.h]).toEqual([p.cut.w + 2 * p.margin, p.cut.h + 2 * p.margin]);
      expect(p.seed[0]).toBeGreaterThanOrEqual(p.box[0]);
      expect(p.seed[0]).toBeLessThan(p.box[2]);
      expect(p.seed[1]).toBeGreaterThanOrEqual(p.box[1]);
      expect(p.seed[1]).toBeLessThan(p.box[3]);
      // the parent is an APPROVED sheet; where the land has none, a clean original of a WORKING round of the plan,
      // said so by the kit's two lines (quoted, checked with every quote), with an approved sheet passed for the style
      if (p.working) {
        expect(p.sheet, folder).toMatch(/^references\/drafts\/round-[567]\/clean\/Rouge lite Game - Round [567] /);
        expect(p.working.style, folder).toMatch(/^references\/approved\/Dusk Knight - Approved - /);
        expect(p.working.styleBlob, folder).toMatch(/^[0-9a-f]{40}$/);
        expect(p.working.rule.quote, folder).toContain(`Working: every picture of Rounds`);
        expect(readFileSync(join(SRC, folder, 'RECIPE.md'), 'utf8'), `${folder}: the recipe says the parent is a working picture`).toContain('a WORKING picture of the plan');
      } else expect(p.sheet).toMatch(/^references\/approved\/Dusk Knight - Approved - /);
      expect(p.blob).toMatch(/^[0-9a-f]{40}$/);
      // THE ONLY PICTURES of the folder are the two cuts and the takes its book names, each the tool's file by its
      // sha256 (proof sheets, made by script of these, lie under proof/); no key, no part
      const made = plan.made ?? [];
      const pictures = walk(join(SRC, folder)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).map((f) => f.slice(join(SRC, folder).length + 1).replace(/\\/g, '/')).filter((f) => !f.startsWith('proof/')).sort();
      // a built folder holds, besides, each key with its outline pair and its flash shape, and nothing else
      const built = plan.built;
      const cutKeys = built ? built.keyNames.flatMap((k) => [`keys/${k}.png`, `edge/${k}.png`, `flash/${k}.png`]) : [];
      if (plan.detail) {
        // a detail is a box of the crop, enlarged whole: its size is the box's, times its factor
        expect(plan.detail.of, folder).toBe(p.crop.file);
        expect([plan.detail.w, plan.detail.h], folder).toEqual([(plan.detail.box[2] - plan.detail.box[0]) * plan.detail.times, (plan.detail.box[3] - plan.detail.box[1]) * plan.detail.times]);
      }
      expect(pictures, folder).toEqual([p.crop.file, p.cut.file, ...(plan.detail ? [plan.detail.file] : []), ...(plan.look ? [plan.look.file] : []), ...made.map(pathOf), ...cutKeys].sort());
      // a take laid aside says so by the one word, is not kept, and its folder holds the takes laid aside and nothing else
      const aside = made.filter((m) => m.where !== undefined);
      for (const m of aside) expect([m.where, m.kept], `${folder} ${m.file}`).toEqual([ASIDE, false]);
      expect(readdirSync(join(SRC, folder, 'original')).sort(), folder).toEqual(['prompts.json', ...(aside.length ? ['not-kept'] : []), ...made.filter((m) => m.where === undefined).map((m) => `${m.file}.png`)].sort());
      expect(existsSync(join(SRC, folder, ASIDE)) ? readdirSync(join(SRC, folder, ASIDE)).sort() : [], folder).toEqual(aside.map((m) => `${m.file}.png`).sort());
      expect(existsSync(join(SRC, folder, 'takes.json')), `${folder}/takes.json`).toBe(made.length > 0);
      for (const none of ['keys', 'edge', 'flash', 'part.json']) expect(existsSync(join(SRC, folder, none)), `${folder}/${none}`).toBe(built !== undefined);
      expect(existsSync(join(SRC, folder, 'keys.json')), `${folder}/keys.json`).toBe(false);
      if (built) {
        // every key planned is cut (the opening's key is the part's `open-1`), each from a take that is KEPT
        expect(built.keyNames, folder).toEqual(plan.keys.map((k) => k.replace(/^opening-/, 'open-')).sort());
        expect(built.keys, folder).toBe(built.keyNames.length);
        // a take not kept is no sheet of the build, neither by its name under original/ nor by the place its line names. It
        // stands BEFORE the list below: that list, held equal to the kept takes, refuses the same build, so behind it this
        // line could never speak; here it speaks first and names the take
        for (const m of made.filter((x) => !x.kept)) for (const at of [`original/${m.file}.png`, pathOf(m)]) expect(built.sheets, `${folder} ${m.file}`).not.toContain(at);
        // the sheets a part is built of are the kept takes of its keys: a kept look is no sheet, no key is cut from it
        const kept = made.filter((m) => m.kept && m.piece !== 'look').map((m) => `original/${m.file}.png`).sort();
        expect(built.sheets, folder).toEqual(kept);
        const index = JSON.parse(readFileSync(join(SRC, folder, 'keys/index.json'), 'utf8')) as { keys: Record<string, { sheet: string }> };
        expect(Object.keys(index.keys).sort(), folder).toEqual(built.keyNames);
        for (const [name, key] of Object.entries(index.keys)) expect(kept, `${folder} ${name}: cut from a kept take`).toContain(key.sheet);
        const part = JSON.parse(readFileSync(join(SRC, folder, 'part.json'), 'utf8')) as { looks: { look: string; sets: Record<string, string[]> }[] };
        expect(part.looks[0]!.look, folder).toBe(plan.id);
        expect(Object.fromEntries(Object.entries(part.looks[0]!.sets).map(([clip, names]) => [clip, names.length])), folder).toEqual(built.clips);
        // the part's sets hold, clip by clip, the keys cut and no other: so the count a card's line gives a clip (`counts`,
        // the next clause, with the quotes held by the clause before this one) is the count of that count's keys in the
        // part, clip by clip, and a test that names such a count in words stands on it (the lead's gp247 (3) (a), row O3732)
        const cut: Record<string, string[]> = {};
        for (const k of built.keyNames) (cut[k.replace(/-\d+$/, '')] ??= []).push(k);
        expect(Object.fromEntries(Object.entries(part.looks[0]!.sets).map(([clip, names]) => [clip, [...names].sort()])), folder).toEqual(cut);
      }
    }
  }, READ_MS);

  it('ask on each sheet for exactly the figures its keys need, with the bans of every sheet, and name each take\'s model', () => {
    for (const { folder, plan } of plans) {
      const prompts = JSON.parse(readFileSync(join(SRC, folder, 'original/prompts.json'), 'utf8')) as Record<string, string>;
      // a later take of a piece is asked in its first take's words with a last paragraph of its own, right after it
      const again = plan.again ?? [];
      expect(Object.keys(prompts), folder).toEqual(plan.takes.flatMap((t) => [t.file, ...again.filter((a) => a.piece === t.piece).map((a) => a.file)]));
      for (const a of again) {
        const first = plan.takes.find((t) => t.piece === a.piece);
        expect(first, `${folder} ${a.file}: a planned piece`).toBeDefined();
        expect(a.file, folder).toBe(`t${a.take}_${first!.file.replace(/^t1_/, '')}`);
        expect(a.take, folder).toBeGreaterThan(1);
        // a look alone may be asked again in other words than its first take's, and then it names the ruling that
        // changed them; a sheet never is
        if (a.reworded !== undefined) {
          expect(a.piece, `${folder} ${a.file}: only a look is asked in new words`).toBe('look');
          expect(a.reworded.length, `${folder} ${a.file}: the ruling named`).toBeGreaterThan(20);
          expect(prompts[a.file]!.startsWith(prompts[first!.file]!), `${folder} ${a.file}: new words in truth`).toBe(false);
        } else expect(prompts[a.file]!.startsWith(prompts[first!.file]!), `${folder} ${a.file}: the first take's words`).toBe(true);
        expect(prompts[a.file]!.endsWith(a.adds), `${folder} ${a.file}: and its own last paragraph`).toBe(true);
        expect(a.adds.length, `${folder} ${a.file}`).toBeGreaterThan(20);
      }
      expect(new Set(plan.takes.map((t) => t.file)).size).toBe(plan.takes.length);
      // the look first: one figure, no key; it is passed the parent's crop, the approved sheet and the approved giant of EN3.
      // A giant its land's approved sheet draws (the Keep's, on EN3) has no take of a look: the card's own line says
      // the picture is drawn, and every sheet is passed that painting, cut off its sheet.
      const sheets = plan.takes.filter((t) => t.piece !== 'look');
      if (plan.drawn === true) {
        expect(sheets.length, folder).toBe(plan.takes.length);
        expect(plan.drawnBy!.quote, folder).toMatch(/^Picture: EN\d+, drawn/);
        expect(plan.drawnBy!.file).toBe(plan.card.file);
        expect(plan.parent.name).toBe(plan.name);
        for (const t of sheets) expect(t.passedIn[0], `${folder} ${t.file}`).toBe(plan.parent.crop.file);
      } else {
        const look = plan.takes[0]!;
        expect(plan.takes.length - sheets.length, folder).toBe(1);
        expect([look.piece, look.figures, look.keys, look.aspect_ratio]).toEqual(['look', 1, [], '1:1']);
        expect(look.passedIn.slice(0, 2)).toEqual([plan.parent.crop.file, plan.parent.working?.style ?? plan.parent.sheet]);
        expect(existsSync(join(ROOT, look.passedIn[2]!)), look.passedIn[2]).toBe(true);
        // the recipe says in the card's words that the giant is to be drawn: by the card's own quoted line (`toDraw`),
        // or, with none, by the two phrases the recipe then types, which must stand on that very card
        const card = readFileSync(join(ROOT, plan.card.file), 'utf8');
        const recipe = readFileSync(join(SRC, folder, 'RECIPE.md'), 'utf8');
        if (plan.toDraw) {
          expect(plan.toDraw.file, folder).toBe(plan.card.file);
          expect(recipe, folder).toContain(`"${plan.toDraw.quote}" (l.${plan.toDraw.line})`);
        }
        for (const typed of ['parent art is not a drawn giant', 'to be drawn independently at boss size, not upscaled']) {
          if (recipe.includes(typed)) expect(card, `${folder}: the recipe quotes the card: ${typed}`).toContain(typed);
        }
        expect(prompts[look.file]).toContain('Draw one single figure');
        // every sheet is passed the kept look, cut by its alpha and laid on white, once a look is kept; until then its place is named
        const keptLook = (plan.made ?? []).find((m) => m.piece === 'look' && m.kept);
        expect(plan.look !== undefined, `${folder}: the kept look's crop`).toBe(keptLook !== undefined);
        for (const t of sheets) expect(t.passedIn[0], `${folder} ${t.file}`).toBe(plan.look ? plan.look.file : '<the crop of the kept look>');
        if (plan.look && keptLook) {
          const data = readFileSync(join(SRC, folder, plan.look.file));
          expect(plan.look.of).toBe(`original/${keptLook.file}.png`);
          expect(plan.look.ofSha256).toBe(keptLook.sha256);
          expect(data.length, `${folder}/${plan.look.file}`).toBe(plan.look.bytes);
          expect(createHash('sha256').update(data).digest('hex'), `${folder}/${plan.look.file}`).toBe(plan.look.sha256);
          expect(pngSize(data), `${folder}/${plan.look.file}`).toEqual([plan.look.w, plan.look.h]);
          // the crop is the box of the look's paint on the tool's canvas with its margin all round
          expect([plan.look.w, plan.look.h]).toEqual([plan.look.box[2] - plan.look.box[0] + 2 * plan.look.margin, plan.look.box[3] - plan.look.box[1] + 2 * plan.look.margin]);
        }
      }
      const all: string[] = [];
      for (const t of plan.takes) {
        const text = prompts[t.file];
        expect(t.tool).toBe('generate_image');
        expect(MODELS, `${folder} ${t.file}: the model is named and is one a take may name`).toContain(t.model);
        expect(t.background).toBe('transparent');
        expect(text.toLowerCase(), `${folder} ${t.file}`).not.toContain('seedream');
        const low = text.toLowerCase();
        // (a body whose approved painting itself wears a dull red, the Giant Battering Rammer's loincloth, is asked for `no bright crimson`)
        for (const ban of BANS) expect(low.replace(/no bright crimson/g, 'no crimson'), `${folder} ${t.file}: ${ban}`).toContain(ban.toLowerCase());
        expect(text, `${folder} ${t.file}`).toContain(plan.name);
        expect(text, `${folder} ${t.file}`).toContain(plan.parent.name);
      }
      for (const t of sheets) {
        const text = prompts[t.file];
        expect(t.figures, `${folder} ${t.file}`).toBe(t.keys.length + 1);
        expect(t.keys.length, `${folder} ${t.file}`).toBeGreaterThan(0);
        expect(text, `${folder} ${t.file}`).toContain(`holding exactly ${t.figures} full-body key poses`);
        const numbered = [...text.matchAll(/^(\d+)\. /gm)].map((m) => Number(m[1]));
        expect(numbered, `${folder} ${t.file}: the poses numbered once each, in their order`).toEqual(Array.from({ length: t.figures }, (_, i) => i + 1));
        expect(text).toContain('1. The exact pose of image 1, copied unchanged (the reference pose).');
        expect(t.aspect_ratio).toBe('16:9');
        expect(t.passedIn[1]).toBe(plan.parent.working?.style ?? plan.parent.sheet);
        expect((t.card ?? []).length, `${folder} ${t.file}: a line of the card`).toBeGreaterThan(0);
        // a sheet whose reference pose is itself a key of the clip names it (`calKey`): cut from figure 1
        all.push(...t.keys, ...(t.calKey !== undefined ? [t.calKey] : []));
      }
      expect(new Set(all).size, `${folder}: a key is asked once`).toBe(all.length);
      expect([...all].sort()).toEqual(plan.keys);
      for (const k of all) expect(k, folder).toMatch(/^[a-z]+(-[a-z]+)*-\d+$/);
      // where the card gives a clip by a number, that many keys are asked of it
      for (const c of plan.counts) {
        expect(c.keys.length, `${folder} ${c.clip}: ${c.from.quote}`).toBe(countIn(c.from.quote));
        // PICK (the giants painter's, RULE 24): a count's keys are WHOLE clips of the plan, its own among them, and no
        // longer the keys of its one clip alone: where the part cuts the clip the card numbers into more clips than
        // one (a lunge's strike: the travel and the impact), the card's number counts them together (the lead's
        // gp248 (1), Dec 13, 2026: the lunge's counts go into prepared.json, no count without its quote).
        // To undo: the one expect again (the keys of a count are the plan's keys of its clip and no other), and the
        // rows of `counts` that hold keys of two clips out of their prepared.json by their make-prompts.py.
        const clips = new Set(c.keys.map((k) => k.replace(/-\d+$/, '')));
        expect([...clips], `${folder} ${c.clip}: the count's own clip is among its keys`).toContain(c.clip);
        expect(c.keys, `${folder} ${c.clip}`).toEqual(plan.keys.filter((k) => clips.has(k.replace(/-\d+$/, ''))));
      }
      expect(plan.counts.length, folder).toBeGreaterThan(0);
      // a tell never has fewer keys than the plan's least, read from the plan's own line
      const least = Number(/`boss_tell_pose_min` = (\d+)/.exec(lineOf({ file: 'game-plan/ENEMIES-bosses.md', line: 216, quote: '' }))![1]);
      const tells = new Map<string, number>();
      for (const k of all) if (/-tell-\d+$/.test(k)) tells.set(k.replace(/-\d+$/, ''), (tells.get(k.replace(/-\d+$/, '')) ?? 0) + 1);
      expect(tells.size, `${folder}: the inherited move's tell and the added attack's`).toBe(2);
      for (const [clip, n] of tells) expect(n, `${folder} ${clip}`).toBeGreaterThanOrEqual(least);
    }
  }, READ_MS);

  it('walk in the card\'s gait, rest no faster than it nor than Walk, and name the opening pose the plan owes', () => {
    for (const { folder, plan } of plans) {
      const g = plan.gait;
      expect(GAITS, folder).toContain(g.card);
      // the lands' cards name the gait by its word (`Run`); the Keep's by the verb (`runs at the rider`, `Walks heavily`)
      expect(g.from.quote.toLowerCase(), `${folder}: the card names the gait`).toContain(g.card.toLowerCase());
      // a card that names no gait by its word (land 5's) takes its kind's from the plan's behaviours, and says that it is a pick
      if (g.from.file !== plan.card.file) {
        expect(g.from.file, folder).toBe('game-plan/ENEMIES-behaviours.md');
        expect(g.pick, `${folder}: a gait from another file than the card is a pick`).toContain(plan.card.file);
      } else expect(g.pick, folder).toBeUndefined();
      // in a rest a giant stands or walks at Walk and never faster than its card's gait
      expect(g.rest, folder).toBe(GAITS[Math.min(GAITS.indexOf('Walk'), GAITS.indexOf(g.card))]);
      const paced = plan.takes.filter((t) => t.gait !== undefined);
      expect(paced.map((t) => t.gait), `${folder}: a sheet of keys for each pace it moves at`).toEqual(g.card === g.rest ? [g.card] : [g.card, g.rest]);
      expect(paced[0].piece).toBe('move');
      // PICK (the giants painter's, RULE 24): the least keys of a pace's sheet is this test's own floor and no count of
      // the plan, whose table of clips has no column of the giants (game-plan/ENEMIES-behaviours.md l.622, its row
      // Move l.624; each sheet's own `pick` says how many keys it holds and why). It is not a count the data holds.
      // To undo: where the plan gives the giants a column of that table, read its count here in the place of the floor.
      for (const t of paced) expect(t.keys.length, `${folder} ${t.file}`).toBeGreaterThanOrEqual(3);
      // the opening pose: owed by the plan, dressed from the Keep's idea, named on this body by its own card
      const o = plan.opening;
      expect(o.owed).toEqual({ file: 'game-plan/ENEMIES-bosses.md', line: 616, quote: 'to be drawn' });
      expect(o.idea.file).toBe('game-plan/ENEMIES-bosses.md');
      expect(o.from.file).toBe(plan.card.file);
      expect(o.from.quote).toMatch(/^Opening\b/);
      const opening = plan.takes.filter((t) => t.piece === 'opening');
      expect(opening.length, folder).toBe(1);
      expect(opening[0].keys).toEqual(o.keys);
      expect(o.keys.length).toBeGreaterThan(0);
      expect(opening[0].card![0]).toEqual(o.from);
      // every clip a giant plays is asked for: entry, rest, flinch, death, and tell, strike and recovery of both attacks
      const clips = new Set(plan.keys.map((k) => k.replace(/-\d+$/, '')));
      for (const clip of ['move', 'entry', 'rest', 'opening', 'flinch', 'death']) expect(clips.has(clip), `${folder}: ${clip}`).toBe(true);
      // a card may give one attack the other's keys in its own words (land 7's hound, the bounds of its chain: "Strike
      // 3 per bound, the Cut-in set"): the one sheet then stands on both lines of the card, each quoted and checked
      for (const part of ['tell', 'strike', 'recovery']) {
        const of = [...clips].filter((c) => c.endsWith(`-${part}`));
        const lines = new Set(plan.takes.filter((t) => of.includes(t.piece)).flatMap((t) => (t.card ?? []).map((q) => q.line)));
        expect(of.length === 1 && lines.size >= 2 ? 2 : of.length, `${folder}: ${part}`).toBe(2);
      }
    }
  }, READ_MS);

  it('book every take made: the tool\'s file by its sha256, its model named, its piece planned, within the tripwire', () => {
    for (const { folder, plan } of plans) {
      const made = plan.made ?? [];
      const book = existsSync(join(SRC, folder, 'takes.json')) ? JSON.parse(readFileSync(join(SRC, folder, 'takes.json'), 'utf8')) as { file: string; model: string }[] : [];
      expect(made.map((m) => [m.file, m.model]), folder).toEqual(book.map((m) => [m.file, m.model]));
      const assets = readFileSync(join(ROOT, 'ASSETS.md'), 'utf8').split('\n');
      for (const m of made) {
        const data = readFileSync(join(SRC, folder, pathOf(m)));
        expect(createHash('sha256').update(data).digest('hex'), `${folder} ${m.file}`).toBe(m.sha256);
        expect(data.length, `${folder} ${m.file}`).toBe(m.bytes);
        expect(pngSize(data), `${folder} ${m.file}`).toEqual([m.w, m.h]);
        expect(MODELS, `${folder} ${m.file}: the model named in the call`).toContain(m.model);
        expect(m.model).not.toBe('seedream_5');
        expect(m.tool).toBe('generate_image');
        expect(m.asked.background).toBe('transparent');
        // the take of a planned piece: its first take's plan gives what was asked and what was passed in
        // (a later take's prompt is its own, `plan.again`: the first take's words and a last paragraph)
        const later = (plan.again ?? []).find((a) => a.file === m.prompt);
        const t = plan.takes.find((x) => x.file === m.prompt || (later !== undefined && x.piece === later.piece));
        if (later) expect(later.take, `${folder} ${m.file}`).toBe(m.take);
        expect(t, `${folder} ${m.file}: a planned take`).toBeDefined();
        expect(t!.piece).toBe(m.piece);
        expect(m.file).toBe(`t${m.take}_${t!.file.replace(/^t1_/, '')}`);
        expect(m.asked.aspect_ratio).toBe(t!.aspect_ratio);
        expect(m.why.length, `${folder} ${m.file}: why kept or not`).toBeGreaterThan(20);
        // the model the tool's file itself names (its own block) is the model booked
        expect(data.includes(Buffer.from(m.model.replace(/_/g, '-').replace(/-(\d)-(\d)-/, '-$1.$2-'))), `${folder} ${m.file}: the file's own block names ${m.model}`).toBe(true);
        // every kept picture is a row of ASSETS.md that says it was generated and by which model
        if (m.kept) {
          const row = assets.find((l) => l.startsWith(`| \`assets-src/${folder}/original/${m.file}.png\``));
          expect(row, `${folder} ${m.file}: a row of ASSETS.md`).toBeDefined();
          expect(row).toContain(m.sha256);
          expect(row).toContain(`GENERATED by \`generate_image\` with \`model: "${m.model}"\``);
          // a row written before the ruling keeps the withdrawn line: nothing already sent is rewritten
          expect([SENTENCE, WITHDRAWN].some((line) => row!.includes(line)), `${folder} ${m.file}: the status line`).toBe(true);
        }
      }
      for (const piece of new Set(made.map((m) => m.piece))) {
        const n = made.filter((m) => m.piece === piece).map((m) => m.take).sort((a, b) => a - b);
        expect(n, `${folder} ${piece}`).toEqual(n.map((_, i) => i + 1));
        expect(n.length, `${folder} ${piece}: the tripwire`).toBeLessThanOrEqual(12);
      }
    }
  }, BOOK_MS);

  it('have a recipe that says what is prepared and what is made', () => {
    for (const { folder, plan } of plans) {
      const recipe = readFileSync(join(SRC, folder, 'RECIPE.md'), 'utf8');
      const prompts = JSON.parse(readFileSync(join(SRC, folder, 'original/prompts.json'), 'utf8')) as Record<string, string>;
      const made = plan.made ?? [];
      if (made.length === 0) expect(recipe).toContain('PREPARED UP TO THE TAKE. No picture of this body is generated and no take is made: 0 takes.');
      else {
        if (plan.built) expect(recipe).toContain(`**STATE: BUILT. ${made.length} takes made, ${made.filter((m) => m.kept).length} kept; ${plan.built.keys} of the ${plan.keys.length} keys cut from ${plan.built.sheets.length} kept sheets by \`src/world/bodies/big/dev/build.py\`, and \`part.json\` stands`);
        else expect(recipe).toContain(`**STATE: IN TAKES. ${made.length} of the ${plan.takes.length} planned takes made`);
        expect(recipe).toContain('none approved: what Brandon has not seen is not approved');
        for (const m of made) expect(recipe, `${folder} ${m.file}`).toContain(`| \`${pathOf(m)}\` | ${m.piece}, take ${m.take} | ${m.at} | \`${m.model}\` | ${m.asked.aspect_ratio}, ${m.w}x${m.h} | ${m.bytes.toLocaleString('en-US')} | \`${m.sha256}\` |`);
      }
      expect(recipe.includes('## The takes made'), folder).toBe(made.length > 0);
      expect(recipe).toContain(plan.sentence);
      // O2084: every giant is prepared again since the ruling, so no recipe keeps the line of Dec 3 or its words (the
      // rows of ASSETS.md written before the ruling keep it, above: nothing already sent is rewritten)
      expect(recipe, `${folder}: the recipe holds the withdrawn line no more`).not.toContain(WITHDRAWN);
      expect(recipe, `${folder}: the recipe names no plan of the account`).not.toContain("the account's plan");
      expect(recipe).toContain(plan.parent.cut.sha256);
      expect(recipe).toContain(plan.parent.crop.sha256);
      expect(recipe).toContain(plan.parent.blob);
      for (const t of plan.takes) {
        expect(recipe, `${folder} ${t.file}`).toContain(`### \`${t.file}.png\``);
        expect(recipe, `${folder} ${t.file}`).toContain(prompts[t.file]);
      }
      // a later take: the recipe holds its own last paragraph and says the first take's prompt stands before it
      for (const a of plan.again ?? []) {
        expect(recipe, `${folder} ${a.file}`).toContain(`### \`${a.file}.png\``);
        expect(recipe, `${folder} ${a.file}`).toContain(a.adds);
      }
      for (const q of quotesOf(plan).filter((x) => x.file === plan.card.file && x !== plan.card.head)) expect(recipe, `${folder}: l.${q.line}`).toContain(q.quote);
    }
  }, READ_MS);
});
