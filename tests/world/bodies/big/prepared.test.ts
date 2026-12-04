// The giants of lands 2 to 8, PREPARED UP TO THE TAKE (the manager's BUILD-45 1 (g); the lead, Dec 4, 2026, 6:12 AM MT):
// each folder `assets-src/body-la<N>-giant-<name>/` that holds a `prepared.json` is a body no picture is made of yet.
// What is held here is that the preparation is true to the plan and whole, so that the takes can run in the hour
// Brandon's answer allows them:
//   every line of the plan a recipe cites holds the words it quotes;
//   the cuts passed in are the bytes the plan of the takes names, and sized as it says;
//   each sheet's prompt asks for exactly the figures its keys need, in their order, with the bans every sheet carries;
//   each take names its model, one of the four a take may name;
//   the gait is the card's, and the rest's pace is never faster than it nor than Walk;
//   the opening pose the plan still owes is named from the body's own card;
//   and NO PICTURE HAS BEEN MADE: the folder holds no file of the picture tool and no key.
// The files are written by `src/world/bodies/big/dev/prepare.py` from each folder's `make-prompts.py`; this test reads
// what is committed and runs no script and no picture model.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** The tests run from the repository's root, as the folder's other tests read it. */
const ROOT = '.';
const SRC = 'assets-src';
/** The time a test here may take: it reads carried files and hashes two small pictures a body. A time of the test runner, no number of the game. */
const READ_MS = 60_000;

interface Quote { file: string; line: number; quote: string }
interface Cut { file: string; w: number; h: number; bytes: number; sha256: string }
interface Take {
  file: string; piece: string; figures: number; keys: string[]; aspect_ratio: string; passedIn: string[]; what: string;
  card?: Quote[]; gait?: string; pick?: string; tool: string; model: string; background: string;
}
interface Plan {
  state: string; id: string; name: string; land: number; landName: string; giantOf: string;
  card: { file: string; from: number; to: number; head: Quote };
  parent: { key: string; name: string; where: string; sheet: string; blob: string; seed: [number, number]; box: [number, number, number, number]; paintPx: number; margin: number; cut: Cut; crop: Cut };
  gait: { card: string; rest: string; from: Quote; rule: string };
  opening: { keys: string[]; from: Quote; idea: Quote; owed: Quote };
  apart: Quote; size: Quote;
  counts: { clip: string; keys: string[]; from: Quote }[];
  takes: Take[]; keys: string[]; tripwire: string; sentence: string;
}

/** The four models a take may name (the lead's task mail: "EVERY TAKE NAMES ITS MODEL in the call"), and the gaits, slowest first (ENEMIES-behaviours.md, Units). */
const MODELS = ['gpt_image_2_6_flare', 'gpt_image_2_6_sunburst', 'nano_banana_2_1', 'nano_banana_pro'];
const GAITS = ['Slow', 'Walk', 'Run', 'Sprint'];
const WORDS: Record<string, number> = { One: 1, Two: 2, Three: 3, Four: 4, Five: 5, Six: 6 };
const SENTENCE = 'Whether generated pictures may ship in the game that is sold is open until Brandon names the account\'s plan.';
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
  return [plan.card.head, plan.gait.from, plan.opening.from, plan.opening.idea, plan.opening.owed, plan.apart, plan.size,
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
      expect(row!.state, `${plan.id}: a prepared body is still a stand-in`).toBe('stand-in');
      expect(plan.id, plan.id).toMatch(new RegExp(`^enemy_la${plan.land}_giant_`));
      expect(plan.land, `${plan.id}: lands 2 to 8`).toBeGreaterThan(1);
      expect(plan.state).toMatch(/^PREPARED UP TO THE TAKE/);
      expect(plan.sentence).toBe(SENTENCE);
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
      expect(plan.card.head.quote).toBe(`### ${plan.name}`);
    }
  }, READ_MS);

  it('carry the cuts passed in as the plan of the takes names them, and no made picture', () => {
    for (const { folder, plan } of plans) {
      const p = plan.parent;
      for (const cut of [p.cut, p.crop]) {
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
      expect(p.sheet).toMatch(/^references\/approved\/Dusk Knight - Approved - /);
      expect(p.blob).toMatch(/^[0-9a-f]{40}$/);
      // NO PICTURE HAS BEEN MADE: the only pictures of the folder are the two cuts; no key, no part
      const pictures = walk(join(SRC, folder)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).map((f) => f.slice(join(SRC, folder).length + 1).replace(/\\/g, '/')).sort();
      expect(pictures, folder).toEqual([p.crop.file, p.cut.file].sort());
      expect(readdirSync(join(SRC, folder, 'original')), folder).toEqual(['prompts.json']);
      for (const none of ['keys', 'edge', 'flash', 'part.json', 'keys.json']) expect(existsSync(join(SRC, folder, none)), `${folder}/${none}`).toBe(false);
    }
  }, READ_MS);

  it('ask on each sheet for exactly the figures its keys need, with the bans of every sheet, and name each take\'s model', () => {
    for (const { folder, plan } of plans) {
      const prompts = JSON.parse(readFileSync(join(SRC, folder, 'original/prompts.json'), 'utf8')) as Record<string, string>;
      expect(Object.keys(prompts), folder).toEqual(plan.takes.map((t) => t.file));
      expect(new Set(plan.takes.map((t) => t.file)).size).toBe(plan.takes.length);
      // the look first: one figure, no key; it is passed the parent's crop, the approved sheet and the approved giant of EN3
      const [look, ...sheets] = plan.takes;
      expect([look.piece, look.figures, look.keys, look.aspect_ratio]).toEqual(['look', 1, [], '1:1']);
      expect(look.passedIn.slice(0, 2)).toEqual([plan.parent.crop.file, plan.parent.sheet]);
      expect(existsSync(join(ROOT, look.passedIn[2])), look.passedIn[2]).toBe(true);
      expect(prompts[look.file]).toContain('Draw one single figure');
      const all: string[] = [];
      for (const t of plan.takes) {
        const text = prompts[t.file];
        expect(t.tool).toBe('generate_image');
        expect(MODELS, `${folder} ${t.file}: the model is named and is one a take may name`).toContain(t.model);
        expect(t.background).toBe('transparent');
        expect(text.toLowerCase(), `${folder} ${t.file}`).not.toContain('seedream');
        const low = text.toLowerCase();
        for (const ban of BANS) expect(low, `${folder} ${t.file}: ${ban}`).toContain(ban.toLowerCase());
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
        expect(t.passedIn[1]).toBe(plan.parent.sheet);
        expect((t.card ?? []).length, `${folder} ${t.file}: a line of the card`).toBeGreaterThan(0);
        all.push(...t.keys);
      }
      expect(new Set(all).size, `${folder}: a key is asked once`).toBe(all.length);
      expect([...all].sort()).toEqual(plan.keys);
      for (const k of all) expect(k, folder).toMatch(/^[a-z]+(-[a-z]+)*-\d+$/);
      // where the card gives a clip by a number, that many keys are asked of it
      for (const c of plan.counts) {
        expect(c.keys.length, `${folder} ${c.clip}: ${c.from.quote}`).toBe(countIn(c.from.quote));
        expect(c.keys).toEqual(plan.keys.filter((k) => k.replace(/-\d+$/, '') === c.clip));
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
      expect(g.from.quote, `${folder}: the card names the gait`).toContain(g.card);
      // in a rest a giant stands or walks at Walk and never faster than its card's gait
      expect(g.rest, folder).toBe(GAITS[Math.min(GAITS.indexOf('Walk'), GAITS.indexOf(g.card))]);
      const paced = plan.takes.filter((t) => t.gait !== undefined);
      expect(paced.map((t) => t.gait), `${folder}: a sheet of keys for each pace it moves at`).toEqual(g.card === g.rest ? [g.card] : [g.card, g.rest]);
      expect(paced[0].piece).toBe('move');
      for (const t of paced) expect(t.keys.length, `${folder} ${t.file}`).toBeGreaterThanOrEqual(3);
      // the opening pose: owed by the plan, dressed from the Keep's idea, named on this body by its own card
      const o = plan.opening;
      expect(o.owed).toEqual({ file: 'game-plan/ENEMIES-bosses.md', line: 616, quote: 'to be drawn' });
      expect(o.idea.file).toBe('game-plan/ENEMIES-bosses.md');
      expect(o.from.file).toBe(plan.card.file);
      expect(o.from.quote).toMatch(/^Opening, /);
      const opening = plan.takes.filter((t) => t.piece === 'opening');
      expect(opening.length, folder).toBe(1);
      expect(opening[0].keys).toEqual(o.keys);
      expect(o.keys.length).toBeGreaterThan(0);
      expect(opening[0].card![0]).toEqual(o.from);
      // every clip a giant plays is asked for: entry, rest, flinch, death, and tell, strike and recovery of both attacks
      const clips = new Set(plan.keys.map((k) => k.replace(/-\d+$/, '')));
      for (const clip of ['move', 'entry', 'rest', 'opening', 'flinch', 'death']) expect(clips.has(clip), `${folder}: ${clip}`).toBe(true);
      for (const part of ['tell', 'strike', 'recovery']) expect([...clips].filter((c) => c.endsWith(`-${part}`)).length, `${folder}: ${part}`).toBe(2);
    }
  }, READ_MS);

  it('have a recipe that says what is prepared and that nothing is made', () => {
    for (const { folder, plan } of plans) {
      const recipe = readFileSync(join(SRC, folder, 'RECIPE.md'), 'utf8');
      const prompts = JSON.parse(readFileSync(join(SRC, folder, 'original/prompts.json'), 'utf8')) as Record<string, string>;
      expect(recipe).toContain('PREPARED UP TO THE TAKE. No picture of this body is generated and no take is made: 0 takes.');
      expect(recipe).toContain(SENTENCE);
      expect(recipe).toContain(plan.parent.cut.sha256);
      expect(recipe).toContain(plan.parent.crop.sha256);
      expect(recipe).toContain(plan.parent.blob);
      for (const t of plan.takes) {
        expect(recipe, `${folder} ${t.file}`).toContain(`### \`${t.file}.png\``);
        expect(recipe, `${folder} ${t.file}`).toContain(prompts[t.file]);
      }
      for (const q of quotesOf(plan).filter((x) => x.file === plan.card.file && x !== plan.card.head)) expect(recipe, `${folder}: l.${q.line}`).toContain(q.quote);
    }
  }, READ_MS);
});
