// The painted keys of the big bodies (assets-src/body-la1-giant-boar-raider/, assets-src/body-la1-siege-breaker-ogre/,
// assets-src/body-la1-ironclad-captain/, assets-src/body-la1-giant-gargoyle-hound/,
// assets-src/body-la1-giant-battering-rammer/, and land 2's three giants, assets-src/body-la2-giant-briar-thrall/,
// assets-src/body-la2-giant-dire-wolf/, assets-src/body-la2-giant-barkskin-treant/, and land 3's three,
// assets-src/body-la3-giant-bog-drowned/, -marsh-leech/, -mire-troll/): what the pack is handed is whole,
// comes from the tool's untouched files, and is sized by the plan and not by a typed number.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';
import { describe, expect, it } from 'vitest';
import { planTable } from '../../../../src/data/plan-tables';
import { drawnLengthL } from '../../../../src/world/bodies/plan';
import { read as readKeys } from '../../../../src/world/bodies/big/keys.mjs';
import keptKeys from '../../../../src/world/bodies/big/keys.json';
import { read as readLines } from '../../../../src/world/bodies/big/plan-lines.mjs';
import keptLines from '../../../../src/world/bodies/big/plan-lines.json';

/** Each body: its part, its look, its form, its class in the plan's table of drawn lengths, and what is derived of each key beside the key. */
const BODIES = [
  { name: 'Giant Boar Raider', part: 'body-la1-giant-boar-raider', look: 'enemy_la1_giant_boar_raider', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Siege-Breaker Ogre', part: 'body-la1-siege-breaker-ogre', look: 'enemy_la1_siege_breaker_ogre', form: 'boss', className: 'Boss', over: ['edge-'] },
  // a named elite wears the elite rim outside its outline pair (LR70, LR175)
  { name: 'Ironclad Captain', part: 'body-la1-ironclad-captain', look: 'enemy_la1_ironclad_captain', form: 'namedElite', className: 'Elite', over: ['edge-', 'rim-'] },
  { name: 'Giant Gargoyle Hound', part: 'body-la1-giant-gargoyle-hound', look: 'enemy_la1_giant_gargoyle_hound', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Battering Rammer', part: 'body-la1-giant-battering-rammer', look: 'enemy_la1_giant_battering_rammer', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Briar Thrall', part: 'body-la2-giant-briar-thrall', look: 'enemy_la2_giant_briar_thrall', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Dire Wolf', part: 'body-la2-giant-dire-wolf', look: 'enemy_la2_giant_dire_wolf', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Barkskin Treant', part: 'body-la2-giant-barkskin-treant', look: 'enemy_la2_giant_barkskin_treant', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Bog Drowned', part: 'body-la3-giant-bog-drowned', look: 'enemy_la3_giant_bog_drowned', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Marsh Leech', part: 'body-la3-giant-marsh-leech', look: 'enemy_la3_giant_marsh_leech', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Mire Troll', part: 'body-la3-giant-mire-troll', look: 'enemy_la3_giant_mire_troll', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Sand Skitterer', part: 'body-la4-giant-sand-skitterer', look: 'enemy_la4_giant_sand_skitterer', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Jackal Raider', part: 'body-la4-giant-jackal-raider', look: 'enemy_la4_giant_jackal_raider', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Sandstone Golem', part: 'body-la4-giant-sandstone-golem', look: 'enemy_la4_giant_sandstone_golem', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Frost Draugr', part: 'body-la5-giant-frost-draugr', look: 'enemy_la5_giant_frost_draugr', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Snow Stalker', part: 'body-la5-giant-snow-stalker', look: 'enemy_la5_giant_snow_stalker', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Glacial Ram', part: 'body-la5-giant-glacial-ram', look: 'enemy_la5_giant_glacial_ram', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Redcap Cutthroat', part: 'body-la7-giant-redcap-cutthroat', look: 'enemy_la7_giant_redcap_cutthroat', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Gloam Hound', part: 'body-la7-giant-gloam-hound', look: 'enemy_la7_giant_gloam_hound', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Blackthorn Knight', part: 'body-la7-giant-blackthorn-knight', look: 'enemy_la7_giant_blackthorn_knight', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Marble Acolyte', part: 'body-la8-giant-marble-acolyte', look: 'enemy_la8_giant_marble_acolyte', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Brazen Eye-Wheel', part: 'body-la8-giant-brazen-eye-wheel', look: 'enemy_la8_giant_brazen_eye_wheel', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Dawn Lancer', part: 'body-la8-giant-dawn-lancer', look: 'enemy_la8_giant_dawn_lancer', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Ash Thrall', part: 'body-la6-giant-ash-thrall', look: 'enemy_la6_giant_ash_thrall', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Hellhound', part: 'body-la6-giant-hellhound', look: 'enemy_la6_giant_hellhound', form: 'giant', className: 'Giant', over: ['edge-'] },
  { name: 'Giant Iron Juggernaut', part: 'body-la6-giant-iron-juggernaut', look: 'enemy_la6_giant_iron_juggernaut', form: 'giant', className: 'Giant', over: ['edge-'] },
] as const;

interface Part {
  part: string;
  pack: string;
  size: { px: number; L: number; pick: string };
  anchor: [number, number];
  frames: { name: string; file: string; canvas?: string; anchor?: [number, number] }[];
  looks: { kind: string; look: string; form: string; sets: Record<string, string[]> }[];
}
interface Canvas { width: number; height: number; footX: number; footY: number }
interface Index {
  canvas: Canvas;
  /** A part cut by src/world/bodies/big/dev/build.py: the approved painting's cut and the side of it that stands for the drawn length. */
  reference?: { file: string; measure: string; px: number };
  /** `canvas`: a key that stands on a larger canvas of its own (a clip whose paint the part's canvas would cut). */
  keys: Record<string, { sheet: string; sheetSha256: string; box: [number, number, number, number]; factor: number; canvas?: Canvas }>;
}
interface Spec { reference: { key: string; heightPx: number }; sheets: Record<string, string[]>; ground?: Record<string, number> }
/** The plan of a part cut by src/world/bodies/big/dev/build.py (prepared.json): the sheets its keys are cut from. */
interface Prepared { built: { keys: number; keyNames: string[]; sheets: string[] } }

/**
 * The time the test of the sheets may take: it reads and hashes every sheet of a part (tens of megabytes), which
 * on a loaded machine came close to the runner's own limit (the bodies' painter's word, Dec 3, 2026, 2:12 PM MT).
 * A time of the test runner, no number of the game.
 */
const SHEETS_MS = 120_000;

/**
 * The time a test that reads a carried file may take (the lead's rule of Dec 4, 2026, 1:22 AM MT: such a test names
 * a time of its own, at least a minute, and none stands on the runner's own). A time of the test runner, no number of
 * the game.
 */
const FILE_MS = 60_000;
for (const B of BODIES) {
  const PART = `assets-src/${B.part}`;
  const read = <T>(file: string): T => JSON.parse(readFileSync(join(PART, file), 'utf8')) as T;
  const part = wholePart(B.part) as Part;
  const index = read<Index>('keys/index.json');
  // A part cut by hand holds keys.json; a part cut by build.py says the same in prepared.json and keys/index.json.
  const spec: Spec = existsSync(join(PART, 'keys.json'))
    ? read<Spec>('keys.json')
    : {
        reference: { key: index.reference!.file, heightPx: index.reference!.px },
        sheets: Object.fromEntries(read<Prepared>('prepared.json').built.sheets.map((s) => [s.replace(/^original\//, ''), []])),
      };

  describe(`the ${B.name}'s keys`, () => {
    it('names a file that exists for every frame, and every key of the index is a frame with its outline pair and, for an elite, its rim; no frame is a key\'s white shape (flash.test.ts)', () => {
      const names = part.frames.map((f) => f.name);
      expect(new Set(names).size).toBe(names.length);
      for (const f of part.frames) expect(existsSync(join(PART, f.file)), f.file).toBe(true);
      const keys = names.filter((n) => !['edge-', 'flash-', 'rim-'].some((p) => n.startsWith(p)));
      expect(keys.slice().sort()).toEqual(Object.keys(index.keys).sort());
      // A part whose dark edge is baked into its keys (part.json's word, assets-src/body-common/bake.py) holds ONE frame a key
      // and no `edge-` frame: the key's frame is baked/<key>.png, and the two files it is made of stand beside it.
      const baked = (part as { edge?: string }).edge === 'baked';
      const over = baked ? B.over.filter((p) => p !== 'edge-') : B.over;
      for (const k of keys) {
        for (const p of over) expect(names, k).toContain(`${p}${k}`);
        if (!baked) continue;
        expect(part.frames.find((f) => f.name === k)!.file, k).toBe(`baked/${k}.png`);
        for (const file of [`keys/${k}.png`, `edge/${k}.png`]) expect(existsSync(join(PART, file)), file).toBe(true);
      }
      if (baked) expect(names.filter((n) => n.startsWith('edge-'))).toEqual([]);
      expect(names).toHaveLength(keys.length * (1 + over.length));
    }, FILE_MS);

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
    }, SHEETS_MS);

    it('names its keys clip by clip from 1, every one a key of the index', () => {
      const set = part.looks[0]!.sets;
      const all: string[] = [];
      for (const [clip, names] of Object.entries(set)) {
        expect(names, clip).toEqual(names.map((_, k) => `${clip}-${k + 1}`));
        for (const n of names) expect(index.keys[n], n).toBeDefined();
        all.push(...names);
      }
      expect(all.slice().sort()).toEqual(Object.keys(index.keys).sort());
    });

    it('is sized by the plan: the approved picture\'s height (of a body painted lying along the ground, its length) stands for its class\'s drawn length', () => {
      let drawn = Number.NaN;
      for (const table of planTable('BALANCE-feel').tables) {
        const at = table.header.indexOf('Drawn length (L)');
        if (at < 0) continue;
        for (const row of table.rows) if (row[0] === B.className) drawn = Number(row[at]);
      }
      expect(part.size.L).toBe(drawn);
      expect(part.size.L).toBe(drawnLengthL(B.className));
      expect(part.size.px).toBe(spec.reference.heightPx);
      expect(part.size.pick).toMatch(/BALANCE-feel\.md l\.\d+/);
      expect(part.size.pick).toContain('tests/world/bodies/big/keys.test.ts');
    });

    it('stands every key on one canvas and one foot point (a key of a clip with a canvas of its own on that one, its frames saying its foot), none cut by the canvas', () => {
      expect(part.anchor).toEqual([index.canvas.footX, index.canvas.footY]);
      expect(index.canvas.footY).toBeLessThan(index.canvas.height);
      for (const [name, key] of Object.entries(index.keys)) {
        const { width, height, footX, footY } = key.canvas ?? index.canvas;
        expect(footY, name).toBeLessThan(height);
        // the key's frame and its edge hang by the foot of the canvas they stand on
        const hung = part.frames.filter((f) => f.name === name || f.name === `edge-${name}`);
        expect(hung.length, name).toBeGreaterThan(0);
        for (const f of hung) expect(f.canvas !== undefined && f.anchor !== undefined ? f.anchor : part.anchor, f.name).toEqual([footX, footY]);
        const [x, y, w, h] = key.box;
        expect(x, name).toBeGreaterThan(0);
        expect(y, name).toBeGreaterThan(0);
        expect(x + w, name).toBeLessThan(width);
        // A key stands on the foot line; only where keys.json names the boots' own ground row may paint lie
        // below it (a blade or a stake on the ground nearer the viewer than the boots), and never off the canvas.
        if (spec.ground?.[name] === undefined) expect(y + h, name).toBeLessThanOrEqual(footY);
        else expect(y + h, name).toBeLessThan(height);
      }
    });

    it('is the body of the data, and the painter\'s count of keys is the part\'s', () => {
      expect(part.part).toBe(B.part);
      expect(part.looks[0]).toMatchObject({ kind: 'enemy', look: B.look, form: B.form });
      const kept = (keptKeys.parts as Record<string, { pack: string; look: string; form: string; clips: Record<string, number> }>)[B.part]!;
      expect(kept).toMatchObject({ pack: part.pack, look: B.look, form: B.form });
      expect(kept.clips).toEqual(Object.fromEntries(Object.entries(part.looks[0]!.sets).map(([clip, names]) => [clip, names.length])));
    });
  });
}

describe('what the big painters read of the parts and of the plan\'s prose', () => {
  it('keys.json is what keys.mjs reads of assets-src/ today', () => {
    expect(JSON.parse(JSON.stringify(readKeys()))).toEqual(JSON.parse(JSON.stringify(keptKeys)));
  }, FILE_MS);
  it('plan-lines.json is what plan-lines.mjs reads of the plan today', () => {
    expect(JSON.parse(JSON.stringify(readLines()))).toEqual(JSON.parse(JSON.stringify(keptLines)));
  }, FILE_MS);
});
