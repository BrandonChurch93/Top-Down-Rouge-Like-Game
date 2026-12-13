// The painted keys of each body (assets-src/body-la1-boar-raider/, assets-src/body-la1-gargoyle-hound/): what
// the pack is handed is whole, comes from the tool's untouched files, and is sized by the plan and not by a
// typed number.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { planTable } from '../../../src/data/plan-tables';
import { attackAt, frameOf, poseAt } from '../../../src/world/bodies/clip';
import { regularBody } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';
import { readPng } from './png';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/**
 * THE BLAST'S KEYS ARE OWED: the Sapper's strike and recovery are his blast, drawn where `no body [is] left to hit
 * or push` (game-plan/ENEMIES-behaviours.md l.284 to l.286: 3 / 3 / 3), and the rules take his body off the field
 * on the strike's first tick, so no item stands to draw them on. The lead's word of Dec 5, 2026, 8:24 AM MT: his,
 * in his part, 3 and 3, `Not painted before the item exists`. A part named here holds NO strike and NO recovery;
 * the day they are painted the name comes off and the plan's count holds it as every other body.
 * ROW O1607 of work/OWED.md: the scene's item of the blast stands (src/scenes/level/bodies.ts, BlastBody), so the
 * Sapper's name is off the list and the plan's count holds his strike and his recovery, 3 and 3. The list is empty.
 * (The plan's three lines stand at l.283 to l.285 of that file on the tree this was written on; `l.284 to l.286`
 * above is one line off.)
 * PICK (game-plan/ENEMIES-behaviours.md l.283 to l.285, `3 / 3 / 3`: the plan asks the six keys and is silent on
 * whether a picture not yet approved may be loaded; the lead's pr247 (1) and (3) of Dec 13, 2026, 12:37 AM MT, read
 * against the plan and the addenda by floor reader 2 at 12:40 AM MT, no line found against it): the six keys of the
 * Sapper's blast are packed as WORKING PICTURES, their faults named in assets-src/body-la1-siege-sapper/RECIPE.md,
 * with no second take before the look sample is approved; none of them is called finished. TO UNDO: the six keys
 * and their rows go out of the part's keys.json and part.json by its makers, and the part's name comes back into
 * this list.
 */
const BLAST_OWED: readonly string[] = [];

/** Moments looked at in one tick of the rules: a count of this test's looking, not a number of the game. */
const STEPS = 4;

/** Each body: its part, its look, its class in the plan's table, and which side of the approved key stands for the drawn length. */
const BODIES = [
  { name: 'Boar Raider', part: 'body-la1-boar-raider', look: 'enemy_la1_boar_raider', className: 'Fodder', side: 'heightPx', form: 'regular', of: '', own: [], heavy: false },
  { name: 'Gargoyle Hound', part: 'body-la1-gargoyle-hound', look: 'enemy_la1_gargoyle_hound', className: 'Light', side: 'lengthPx', form: 'regular', of: '', own: [], heavy: false },
  // a Size: 1.4x regular: the Heavy row of the size table (BALANCE-feel.md l.244), the Heavy column of the clip table
  { name: 'Ogre-Knight', part: 'body-la1-ogre-knight', look: 'enemy_la1_ogre_knight', className: 'Heavy', side: 'heightPx', form: 'regular', of: '', own: [], heavy: true },
  // the Siege Sapper: a Size: 1x regular of Light health (the row Light, BALANCE-feel.md l.236, l.244), upright.
  // His strike and recovery are the Lit Fuse's blast, held by the plan's count as every other body's (row O1607).
  { name: 'Siege Sapper', part: 'body-la1-siege-sapper', look: 'enemy_la1_siege_sapper', className: 'Light', side: 'heightPx', form: 'regular', of: '', own: [], heavy: false },
  // the elite of each: the regular's keys at the Elite's length and the elite's own keys (assets-src/<part>/make.py,
  // own.json). `own`: the clips the elite's own sheets hold. An elite's keys are its own in every clip but the
  // recovery, whose count is the regular's (4 / 4 / 3); the elite of a Heavy (`heavy`; ENEMIES-behaviours.md l.620:
  // `A heavy elite uses the elite counts and heavy poses`) keeps besides the clips whose Heavy count IS the Elite's
  // (the walk, the hit, the death), so every clip of his is counted by the column Elite
  { name: 'elite Boar Raider', part: 'body-la1-boar-raider-elite', look: 'enemy_la1_boar_raider', className: 'Elite', side: 'heightPx', form: 'elite', of: 'body-la1-boar-raider', own: ['arrival', 'death', 'hit', 'idle', 'move', 'strike', 'windup'], heavy: false },
  { name: 'elite Gargoyle Hound', part: 'body-la1-gargoyle-hound-elite', look: 'enemy_la1_gargoyle_hound', className: 'Elite', side: 'lengthPx', form: 'elite', of: 'body-la1-gargoyle-hound', own: ['arrival', 'death', 'hit', 'idle', 'move', 'strike', 'windup'], heavy: false },
  { name: 'elite Ogre-Knight', part: 'body-la1-ogre-knight-elite', look: 'enemy_la1_ogre_knight', className: 'Elite', side: 'heightPx', form: 'elite', of: 'body-la1-ogre-knight', own: ['arrival', 'idle', 'strike', 'windup'], heavy: true },
  // the elite of the Brigand Crossbowman (the regular is the knight's painter's body and is held by tests/world/bodies/two-lines.test.ts)
  { name: 'elite Brigand Crossbowman', part: 'body-la1-brigand-crossbowman-elite', look: 'enemy_la1_brigand_crossbowman', className: 'Elite', side: 'heightPx', form: 'elite', of: 'body-la1-brigand-crossbowman', own: ['arrival', 'death', 'hit', 'idle', 'move', 'strike', 'windup'], heavy: false },
] as const;

/**
 * HEAD_OWED: the elites whose head or crest layer is OWED and not yet cut, each with its reason and its date
 * (the way of NOT_YET in tests/world/bodies/flash-out.test.ts). game-plan/ENEMIES-animation.md l.32 stands
 * (`Elite | As its regular, plus head or crest`): this is no exemption and no pick. The lead's ruling of
 * Dec 5, 2026, 7:25 AM MT: a listed elite is drawn whole (src/world/bodies/regular.ts, headShift: null where
 * the part has no head of its own) until its layer is cut by code after the picture memory's ledger has passed
 * with the layer in; THE LIST IS EMPTY BEFORE THE FIRST LAND IS CALLED FINISHED, or the departure is Brandon's.
 * A listed part that holds a head layer is red: it comes off the list in the sha that cuts its layer.
 */
const HEAD_OWED: Readonly<Record<string, string>> = {};

/**
 * TONED: the elites whose keys are set toward their approved rim form at the cut, ALL of them, by one step of
 * their recipe (assets-src/<part>/tone.py with the two figures of tone.json: the lead's word of Dec 5, 2026,
 * 8:24 AM MT, `all 31 keys toned toward EN11-2 at the cut ... as ONE step of the recipe ... so that a later
 * take is toned the same way`). The step writes toned.json: its figures and, key by key, the sha256 of the key
 * as cut and as toned. A listed part with no such record, a key off the record and a part toned off this list
 * are red.
 */
const TONED: readonly string[] = ['body-la1-brigand-crossbowman-elite'];
interface Toned { power: number; gain: number; keys: Record<string, { cut: string; toned: string }> }

interface Part {
  part: string;
  size: { px: number; L: number; pick: string };
  anchor: [number, number];
  /** THE BAKED EDGE (the lead's ruling of Dec 6, 2026, 12:49 AM MT; bake.py): `baked` where each key holds its dark edge and the part names no `edge-` frame. */
  edge?: string;
  frames: { name: string; file: string; of?: string[] }[];
  looks: { kind: string; look: string; form: string; sets: Record<string, string[]> }[];
}
interface Index {
  canvas: { width: number; height: number; footX: number; footY: number };
  /** `toHeightOf`: the key this one was brought to the height of at the cut (cut-keys.py), where keys.json names one. */
  keys: Record<string, { sheet: string; sheetSha256: string; box: [number, number, number, number]; factor: number; toHeightOf?: string }>;
}
interface Spec {
  reference: { key: string; heightPx?: number; lengthPx?: number };
  sheets: Record<string, string[]>;
  /** A KEY CUT TO ANOTHER'S HEIGHT (the lead's ruling of Dec 6, 2026, 7:09 PM and 7:19 PM MT: key 1 of the Ogre-Knight's wind-up at the idle's height). */
  toHeightOf?: { keys: Record<string, string> };
}


/** The first number of a cell of the plan's table of clips: "4 frames: near step ..." gives 4. */
function leading(cell: string): number {
  const m = /^\s*(\d+)/.exec(cell);
  if (!m) throw new Error(`no count at the head of: ${cell}`);
  return Number(m[1]);
}

function clipRow(clip: string, column = 'Regular'): string {
  for (const table of planTable('ENEMIES-behaviours').tables) {
    const at = table.header.indexOf(column);
    if (at < 0 || table.header[0] !== 'Clip') continue;
    for (const row of table.rows) if (row[0] === clip) return row[at]!;
  }
  throw new Error(`the plan's table of clips has no row ${clip}`);
}

for (const B of BODIES) {
const PART = `assets-src/${B.part}`;
const read = <T>(file: string): T => JSON.parse(readFileSync(join(PART, file), 'utf8')) as T;
const part = read<Part>('part.json');
const index = read<Index>('keys/index.json');
const spec = read<Spec>('keys.json');
/** The elite's own sheets and the clips they hold (own.json); none for a regular. */
const own: { sheets: Record<string, string[]>; order?: Record<string, number[]> } = B.of === '' ? { sheets: {} } : read('own.json');
/** THE ORDER OF A SHARED CLIP (own.json, `order`; the lead's ruling E of Dec 5, 2026, 4:02 PM MT, on the elite
 *  Ogre-Knight's recovery: "YES, the order 2, 1, 3 into the game, NO take ... the elites shared keys no longer
 *  byte for byte its regulars there: say so in the test"): the elite's key i of a clip named there is its
 *  regular's key order[i - 1] of that clip, the same bytes under another name. Of every other clip a shared key
 *  is the regular's key of its own name. */
const theirs = (k: string): string => {
  const clip = clipOf(k), order = own.order?.[clip];
  return order === undefined ? k : `${clip}-${order[Number(k.slice(clip.length + 1)) - 1]}`;
};
const clipOf = (key: string): string => key.slice(0, key.lastIndexOf('-'));
const ownClips = new Set(Object.values(own.sheets).flat().filter((k) => k !== 'cal' && k !== 'unused').map(clipOf));

describe(`the ${B.name}'s keys`, () => {
  it('names a file that exists for every frame, and every key of the index is a frame', () => {
    const names = part.frames.map((f) => f.name);
    expect(new Set(names).size).toBe(names.length);
    for (const f of part.frames) expect(existsSync(join(PART, f.file)), f.file).toBe(true);
    // the keys, and for each of them the outline pair that derive.py makes of it
    // (the frames of a head's own layer stand under crest/ and are counted in their own test below)
    const whole = part.frames.filter((f) => !f.file.startsWith('crest/')).map((f) => f.name);
    const keys = whole.filter((n) => !n.startsWith('edge-'));
    expect(keys.slice().sort()).toEqual(Object.keys(index.keys).sort());
    // THE BAKED EDGE: a part with the word names ONE frame a key, the file bake.py lays of the plain key and its
    // edge (both still files of the part: derive.py writes them as before); any other part names the pair
    const baked = part.edge === 'baked';
    expect(part.edge === undefined || baked, `"edge": ${JSON.stringify(part.edge)}`).toBe(true);
    for (const k of keys) {
      if (baked) {
        expect(whole, k).not.toContain(`edge-${k}`);
        const f = part.frames.find((x) => x.name === k)!;
        expect([f.file, f.of], k).toEqual([`baked/${k}.png`, [`keys/${k}.png`, `edge/${k}.png`]]);
        for (const file of f.of!) expect(existsSync(join(PART, file)), file).toBe(true);
      } else {
        expect(whole, k).toContain(`edge-${k}`);
      }
      // THE FLASH of a whole key is a FILE of assets-src/ (derive.py writes flash/ as before) and a frame of NO
      // pack: the draw makes it from the key's own frame (src/world/bodies/flash.ts; the lead's ruling of
      // Dec 4, 2026, 11:12 PM MT; flash-out.test.ts holds the packs to it, flash-made.test.ts the file to the rule)
      expect(whole, k).not.toContain(`flash-${k}`);
      expect(existsSync(join(PART, 'flash', `${k}.png`)), `flash/${k}.png`).toBe(true);
    }
    expect(whole).toHaveLength(keys.length * (baked ? 1 : 2));
    if (B.of === '') expect(names).toHaveLength(whole.length);
  });

  it('stands on the list of owed head layers only as an elite that holds none yet, with a reason and a date (HEAD_OWED)', () => {
    const why = HEAD_OWED[B.part];
    if (why === undefined) return;
    expect(B.of, 'only an elite owes a head layer').not.toBe('');
    expect(why).toMatch(/^[A-Z][a-z]{2} \d{1,2}, \d{4}, \d{1,2}:\d{2} [AP]M MT, \S/);
    // a listed part that holds its layer is red: take it off the list in the sha that cuts the layer
    expect(existsSync(join(PART, 'crest.json')), `${B.part} holds crest.json: take it off HEAD_OWED`).toBe(false);
    expect(part.frames.filter((f) => f.file.startsWith('crest/') || /\/(flash-)?(no)?head-/.test(f.name)).map((f) => f.name), `${B.part} holds head frames: take it off HEAD_OWED`).toEqual([]);
  });

  it.skipIf(B.of === '' || HEAD_OWED[B.part] !== undefined)('holds, as an elite, the head of every key as a layer of its own, cut by code from that key (ENEMIES-animation.md l.32)', () => {
    const crest = read<{ still: string[]; heads: Record<string, [number, number, number, number, number?]> }>('crest.json');
    const keys = Object.keys(index.keys);
    expect(Object.keys(crest.heads).sort()).toEqual(keys.slice().sort());
    const { width, height } = index.canvas;
    for (const [k, [cx, cy, rx, ry]] of Object.entries(crest.heads)) {
      // the oval lies on the canvas and over the key's own box
      expect(cx - rx, k).toBeGreaterThan(0);
      expect(cy - ry, k).toBeGreaterThan(0);
      expect(cx + rx, k).toBeLessThan(width);
      expect(cy + ry, k).toBeLessThan(height);
      const [x, y, w, h] = index.keys[k]!.box;
      expect(cx, k).toBeGreaterThan(x);
      expect(cx, k).toBeLessThan(x + w);
      expect(cy, k).toBeGreaterThan(y);
      expect(cy, k).toBeLessThan(y + h);
    }
    const layer = new Map(part.frames.filter((f) => f.file.startsWith('crest/')).map((f) => [f.name, f] as const));
    const from = new Map(part.frames.map((f) => [f.name, (f as { from?: string }).from] as const));
    const kinds = ['nohead', 'head', 'flash-nohead', 'flash-head'];
    let count = 0;
    for (const k of keys) {
      for (const kind of kinds) {
        const f = layer.get(`${kind}-${k}`);
        // a key the head never travels from holds its head alone: where the head of the key before goes to
        if (kind !== 'head' && crest.still.includes(k)) { expect(f, `${kind}-${k}`).toBeUndefined(); continue; }
        expect(f, `${kind}-${k}`).toBeDefined();
        expect(f!.file).toBe(`crest/${kind}/${k}.png`);
        // the same untouched file of the tool as the key it is cut from
        expect(from.get(`${kind}-${k}`), `${kind}-${k}`).toBe(from.get(k));
        expect(from.get(k), k).toMatch(/^original\//);
        count++;
      }
    }
    expect(layer.size).toBe(count);
    // `still` is what the clips say: the keys a pose never travels from (clip.ts), and no other
    const body = regularBody(B.look, B.part, true);
    const travels = new Set<string>();
    const card = [...body.clips.attacks.values()][0]!;
    const span = card.times.tell + card.times.strike + card.times.recovery;
    const see = (at: Parameters<typeof poseAt>[1], now: number): void => {
      const pose = poseAt(body.clips, at, now);
      if (pose.toward !== undefined) travels.add(frameOf(pose));
    };
    for (let t = 0; t <= span * STEPS; t++) {
      const a = attackAt(card, t / STEPS);
      if (a.state !== 'move') see({ id: 0, state: a.state, until: t / STEPS + a.left }, t / STEPS);
    }
    for (let t = 0; t <= body.clips.move.ticks * STEPS; t++) see({ id: 0 }, t / STEPS);
    for (let t = 0; t <= body.clips.idle.ticks * STEPS; t++) see({ id: 0, speed: 0 }, t / STEPS);
    for (let t = 0; t < body.clips.hit.ticks * STEPS; t++) see({ id: 0, hitAt: 0 }, t / STEPS);
    for (let t = 0; t < body.clips.arrival.ticks * STEPS; t++) see({ id: 0, since: 0 }, t / STEPS);
    for (let t = 0; t <= body.clips.death.ticks * STEPS; t++) see({ id: 0, deadAt: 0 }, t / STEPS);
    expect(keys.filter((k) => !travels.has(k)).sort()).toEqual(crest.still.slice().sort());
  });

  it('cuts every key from a sheet of the tool that stands untouched beside it', () => {
    const seen = new Map<string, string>();
    for (const [name, key] of Object.entries(index.keys)) {
      let sha = seen.get(key.sheet);
      if (sha === undefined) {
        sha = createHash('sha256').update(readFileSync(join(PART, key.sheet))).digest('hex');
        seen.set(key.sheet, sha);
      }
      expect(sha, `${name} of ${key.sheet}`).toBe(key.sheetSha256);
    }
    expect([...seen.keys()].sort()).toEqual(Object.keys(spec.sheets).map((s) => `original/${s}`).sort());
  });

  it('cuts a key that keys.json names under toHeightOf to the height of the key it names, and an elite names what its regular names (ROW O3336)', () => {
    // THE FAULT OF ROW O3336 (the lead's bod213 of Dec 12, 2026, 3:37 AM MT: "the tougher forms key 1 at the idles
    // height, as the regulars"): the regular Ogre-Knight's keys.json names key 1 of his wind-up under `toHeightOf`
    // (the lead's ruling of Dec 6, 2026, 7:09 PM and 7:19 PM MT: no step up at the first still of the tell). The
    // elite's keys.json is made of the regular's (assets-src/<part>/make.py), so the elite names the same keys and
    // its cut brings each to the height of the key named. A folder cut before the regular's word came is red here.
    const named = (s: Spec): Record<string, string> => s.toHeightOf?.keys ?? {};
    const want = B.of === '' ? named(spec) : named(JSON.parse(readFileSync(join('assets-src', B.of, 'keys.json'), 'utf8')) as Spec);
    for (const [k, like] of Object.entries(want)) {
      expect(index.keys[k]?.box[3], `${B.part}/keys/index.json: the height of ${k} beside the height of ${like}`).toBe(index.keys[like]?.box[3]);
      expect(index.keys[k]?.toHeightOf, `${B.part}/keys/index.json, ${k}: the key it was brought to the height of`).toBe(like);
    }
    expect(named(spec), `${B.part}/keys.json names under toHeightOf what its regular's keys.json names`).toEqual(want);
    // and the index says it of no key that keys.json does not name
    const said = Object.entries(index.keys).filter(([, v]) => v.toHeightOf !== undefined).map(([k, v]) => [k, v.toHeightOf]);
    expect(said.sort()).toEqual(Object.entries(want).sort());
  });

  it.skipIf(B.of === '' || HEAD_OWED[B.part] !== undefined)('sets the head\'s oval of a key cut to another\'s height on the box that key is cut to (crest.json, setOn; ROW O3336)', () => {
    // THE SECOND FAULT OF ROW O3336 (seen Dec 12, 2026, 4:50 AM MT, on the stills of the makers' cure): crest.json
    // names a key's head as an oval, and what stays with the body as polygons, in pixels of the canvas AS THE KEY
    // WAS CUT when they were set. A key under `toHeightOf` is scaled once more at the cut and stands in another
    // box: by the oval set before, the head's layer of the elite Ogre-Knight's windup-1 took the pauldron and left
    // the iron cap on the body. So crest.json says, for each such key, the box its oval and polygons stand on
    // (`setOn`, written by assets-src/<part>/crest-height.py, which moves them with the key), and that box is the
    // index's. A key cut anew to another box is red here until the step is run again.
    const regular = JSON.parse(readFileSync(join('assets-src', B.of, 'keys.json'), 'utf8')) as Spec;
    const want = Object.keys(regular.toHeightOf?.keys ?? {}).sort();
    const crest = read<{ setOn?: { keys: Record<string, [number, number, number, number]> } }>('crest.json');
    for (const k of want) {
      expect(crest.setOn?.keys[k], `${B.part}/crest.json, setOn: the box the head's oval of ${k} stands on, beside the box of keys/index.json`).toEqual(index.keys[k]?.box);
    }
    expect(Object.keys(crest.setOn?.keys ?? {}).sort(), `${B.part}/crest.json, setOn names the keys under toHeightOf and no other`).toEqual(want);
  });

  it('has the count of keys the plan gives a regular for each clip, and an elite for a clip of its own', () => {
    const set = part.looks[0]!.sets;
    // a clip of the part's own sheets is counted by the column Elite, every other by the column Regular; a
    // body of the Heavy row by the column Heavy (the Ogre-Knight), and his elite by the column Elite in every clip
    const column = (clip: string): string => (B.className === 'Heavy' ? 'Heavy (1.4x moves use planted weight)' : ownClips.has(clip) || B.heavy ? 'Elite' : 'Regular');
    expect(set.move).toHaveLength(leading(clipRow('Move', column('move'))));
    expect(set.idle).toHaveLength(leading(clipRow('Idle or waiting', column('idle'))));
    expect(set.arrival).toHaveLength(leading(clipRow('Arrival', column('arrival'))));
    expect(set.hit).toHaveLength(leading(clipRow('Hit', column('hit'))));
    expect(set.death).toHaveLength(leading(clipRow('Death', column('death'))));
    // the clips of an elite's own sheets are the ones named for it above, and no other
    if (B.of !== '') expect([...ownClips].sort()).toEqual([...B.own]);
    const attack = (clip: string): number[] => clipRow('Wind-up / Strike / Recovery', column(clip)).split(',')[0]!.split('/').map((n) => Number.parseInt(n.trim(), 10));
    if (BLAST_OWED.includes(B.part)) {
      // the wind-up by the plan's count; no key of the blast yet, in the sets or in the folder
      expect(set.windup).toHaveLength(attack('windup')[0]!);
      expect([set.strike, set.recovery]).toEqual([undefined, undefined]);
      expect(Object.keys(index.keys).filter((k) => /^(strike|recovery)-/.test(k))).toEqual([]);
    } else {
      expect([set.windup!.length, set.strike!.length, set.recovery!.length]).toEqual([attack('windup')[0], attack('strike')[1], attack('recovery')[2]]);
    }
    for (const names of Object.values(set)) for (const n of names) expect(index.keys[n], n).toBeDefined();
  });

  it('is sized by the plan: the approved key\'s height (an upright body) or length (a hound) stands for its class\'s drawn length', () => {
    let drawn = Number.NaN;
    for (const table of planTable('BALANCE-feel').tables) {
      const at = table.header.indexOf('Drawn length (L)');
      if (at < 0) continue;
      for (const row of table.rows) if (row[0] === B.className) drawn = Number(row[at]);
    }
    expect(part.size.L).toBe(drawn);
    expect(part.size.px).toBe(spec.reference[B.side]);
    expect(part.size.pick).toMatch(/BALANCE-feel\.md l\.\d+/);
  });

  it('stands every key on one canvas and one foot point, none cut by the canvas', () => {
    const { width, height, footX, footY } = index.canvas;
    expect(part.anchor).toEqual([footX, footY]);
    for (const [name, key] of Object.entries(index.keys)) {
      const [x, y, w, h] = key.box;
      expect(x, name).toBeGreaterThan(0);
      expect(y, name).toBeGreaterThan(0);
      expect(x + w, name).toBeLessThan(width);
      expect(y + h, name).toBe(footY);
      expect(footY, name).toBeLessThan(height);
      expect(footX, name).toBeGreaterThan(x);
      expect(footX, name).toBeLessThan(x + w);
    }
  });

  it('is the body of the data', () => {
    expect(part.part).toBe(B.part);
    expect(part.looks[0]).toMatchObject({ kind: 'enemy', look: B.look, form: B.form });
  });

  it.skipIf(B.of === '')('holds, as an elite, its regular\'s keys and the tool\'s files byte for byte, but for the clips of its own', () => {
    const sha = (file: string): string => createHash('sha256').update(readFileSync(file)).digest('hex');
    const shared = Object.keys(index.keys).filter((k) => !ownClips.has(clipOf(k)));
    const regular = JSON.parse(readFileSync(join('assets-src', B.of, 'keys/index.json'), 'utf8')) as Index;
    // every key of the regular that is of no clip of the elite's own, and no other
    expect(shared.slice().sort()).toEqual(Object.keys(regular.keys).filter((k) => !ownClips.has(clipOf(k))).sort());
    // a toned part's shared key is its regular's file AS CUT (the step's record says which bytes it toned);
    // the tool's files are the regular's byte for byte either way
    const toned = TONED.includes(B.part) ? read<Toned>('toned.json') : undefined;
    // A REGULAR LIFTED AFTER THE CUT (the knight's painter's lift.py: his keys brought to the lightness of his
    // approved picture by code, one curve a clip, recorded key by key in keys/lift.json): a TONED elite keeps
    // the shared key AS CUT, before the lift, so that its recovery is of one lightness with the clips of its own
    // (MEASURED Dec 5, 2026 on b4f8abcc: the elite Brigand Crossbowman's own keys stand at a mean lightness of
    // 20.4 to 23.7 as cut, the regular's lifted recovery at 23.6 to 25.2, its recovery as cut at 19.8 to 21.3).
    // There the bytes cannot be one, and the hold is the shape: the elite's key and the regular's lifted key are
    // one alpha, pixel for pixel (the lift and the tone both leave the alpha as cut), cut from one file of the
    // tool at one place (the two lines below). An elite that is not toned holds the lifted file itself.
    const liftFile = join('assets-src', B.of, 'keys/lift.json');
    const lift = existsSync(liftFile) ? (JSON.parse(readFileSync(liftFile, 'utf8')) as { keys: Record<string, { sha256: string }> }) : undefined;
    for (const k of shared) {
      const mine = join(PART, `keys/${k}.png`), his = join('assets-src', B.of, `keys/${theirs(k)}.png`);
      // lifted: the regular's record names the key (its sha256 there is the key's as lifted; a script of his
      // after the lift may still mend it, as quarrel.py puts a quarrel's head back, so the file is not held to it)
      const lifted = toned !== undefined && lift?.keys[theirs(k)] !== undefined && toned.keys[k]?.cut !== sha(his);
      if (!lifted) { expect(toned ? toned.keys[k]?.cut : sha(mine), k).toBe(sha(his)); continue; }
      expect(toned.keys[k]?.toned, k).toBe(sha(mine));
      const a = readPng(mine), b = readPng(his);
      expect([a.width, a.height], k).toEqual([b.width, b.height]);
      let moved = 0;
      for (let i = 3; i < a.rgba.length; i += 4) if (a.rgba[i] !== b.rgba[i]) moved += 1;
      expect(moved, `${k}: pixels whose alpha is not the lifted key's`).toBe(0);
    }
    for (const f of new Set(shared.map((k) => index.keys[k]!.sheet))) expect(sha(join(PART, f)), f).toBe(sha(join('assets-src', B.of, f)));
    for (const k of shared) expect(index.keys[k], k).toEqual(regular.keys[theirs(k)]);
    // an order names a clip the elite shares, each of its regular's keys once and no other
    for (const [clip, order] of Object.entries(own.order ?? {})) {
      expect(ownClips.has(clip), clip).toBe(false);
      expect(order.slice().sort(), clip).toEqual(Object.keys(regular.keys).filter((k) => clipOf(k) === clip).map((k) => Number(k.slice(clip.length + 1))).sort());
    }
  });

  it.skipIf(B.part !== 'body-la1-ogre-knight-elite')('THE ELITE OGRE-KNIGHT RISES FROM HIS BLOW IN THE ORDER 2, 1, 3 of his regular\'s recovery (ruling E): the head only rises', () => {
    // MEASURED on the order's sheet of Dec 5, 2026 (the game's own stills, wide, the bodies' painter's
    // order-proof.py): in the regular's order the elite stood 86, 110, 95, 108 px tall from the strike's last
    // key through the recovery, up and down again; in this order 86, 98, 107, 108, never down.
    expect(own.order).toEqual({ recovery: [2, 1, 3] });
    const sha = (file: string): string => createHash('sha256').update(readFileSync(file)).digest('hex');
    const his = (k: string): string => sha(join('assets-src', B.of, `keys/${k}.png`));
    expect(sha(join(PART, 'keys/recovery-1.png'))).toBe(his('recovery-2'));
    expect(sha(join(PART, 'keys/recovery-2.png'))).toBe(his('recovery-1'));
    expect(sha(join(PART, 'keys/recovery-3.png'))).toBe(his('recovery-3'));
    expect(his('recovery-1')).not.toBe(his('recovery-2'));
    // its own keys come from its own sheets, which the regular does not hold
    for (const [k, key] of Object.entries(index.keys)) {
      if (!ownClips.has(clipOf(k))) continue;
      expect(Object.keys(own.sheets).map((s) => `original/${s}`), k).toContain(key.sheet);
      expect(existsSync(join('assets-src', B.of, key.sheet)), key.sheet).toBe(false);
    }
  });

  it.skipIf(B.of === '')('is toned at the cut where the list TONED names it, every key by the recipe\'s one step, and nowhere else', () => {
    const sha = (file: string): string => createHash('sha256').update(readFileSync(file)).digest('hex');
    if (!TONED.includes(B.part)) {
      for (const f of ['tone.json', 'toned.json']) expect(existsSync(join(PART, f)), f).toBe(false);
      return;
    }
    const step = read<{ power: number; gain: number }>('tone.json'), toned = read<Toned>('toned.json');
    expect({ power: toned.power, gain: toned.gain }).toEqual({ power: step.power, gain: step.gain });
    // lighter and stronger, never the other way: the approved rim form is the paler and the more coloured
    expect(step.power).toBeGreaterThan(0);
    expect(step.power).toBeLessThan(1);
    expect(step.gain).toBeGreaterThan(1);
    expect(Object.keys(toned.keys).sort()).toEqual(Object.keys(index.keys).sort());
    for (const [k, was] of Object.entries(toned.keys)) {
      expect(sha(join(PART, `keys/${k}.png`)), k).toBe(was.toned);
      expect(was.toned, k).not.toBe(was.cut);
    }
  });
});
}

// With the list empty (row O1607) the clause below walks no name and so cannot fail (floor reader 2's read of Dec 12,
// 2026, 11:57 PM MT): it holds nothing today and stands for the day a name comes back, by the undo written at the list.
describe('the list of parts whose blast is owed (BLAST_OWED)', () => {
  it('names bodies of this file alone, each a regular', () => {
    for (const part of BLAST_OWED) expect(BODIES.filter((b) => b.part === part && b.of === '').map((b) => b.part), part).toEqual([part]);
  });
});

describe('the list of toned elites (TONED)', () => {
  it('names only parts of this file\'s bodies, each an elite', () => {
    for (const part of TONED) expect(BODIES.filter((b) => b.part === part && b.of !== '').map((b) => b.part), part).toEqual([part]);
  });
});

describe('the list of owed head layers (HEAD_OWED)', () => {
  it('names only parts of this file\'s bodies, each an elite', () => {
    for (const part of Object.keys(HEAD_OWED)) expect(BODIES.filter((b) => b.part === part && b.of !== '').map((b) => b.part), part).toEqual([part]);
  });
});
