// KIT 120, THE CHEST'S RIBBON WITH NO RIVETS (the look sample's line chest.282; the second screens helper's ask of
// Dec 9, 2026, 2:09 PM MT: the approved picture of the chest shows its ribbons with no rivets, and the kit's three
// ribbons all carry two; the lead's yes of 2:15 PM MT, (B): "a working picture by script, marked not approved, no
// generated take ... It stays a working look under the guard until Brandon approves the look sample").
//
// The row is `section.strip.iron.tall.bare`: the tall chest ribbon (KIT 71, the kind the composer draws on the
// chest: src/ui/tail-plates.json `tall`) with the field of another stretch of itself laid over each stud and its
// shade (assets-src/ui-kit/bare/make.py). Held here:
//   - the row is a plate of the tall ribbon's size and caps, a working picture, NOT APPROVED, of the same take;
//   - the file that ships is the script's, byte for byte, and the script finds it what the tall ribbon gives now,
//     with no free stud on it;
//   - A RIDE HOLDS IT (KIT 121): KIT 120 set it on NOT_DRAWN_YET, of the menus, while no code laid it. The chest's
//     binder lays it next (the second screens helper's chest.282), and a file under src that names a row of that list
//     is a red of tests/world/kit/ui_kit.let_go.test.ts; so the row leaves the list BEFORE that binder joins (the
//     lead's word of Dec 9, 2026, 4:26 PM MT: "YES, the child first") and is held for a run, as its waiter the chest
//     is of a ride; the table of a ride's base counts it and names it on no list of what is let go;
//   - its face is MEASURED, not copied: with no stud the face begins nearer the rim than the tall ribbon's, at both
//     ends; up and down it is the tall ribbon's.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

const { HOLDS, LAID_BY_CODE, NOT_DRAWN_YET, ROOT, SRC, build } = kitScript;

/** The limit of a test that reads the built kit, a carried file or decodes pictures (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
const BARE = 'section.strip.iron.tall.bare';
const TALL = 'section.strip.iron.tall';
const FOLDER = 'bare';

type Part = { file: string; size: [number, number]; kind: string; caps?: number[]; status?: string; hold?: string; from?: string; face?: number[]; face_inset?: number[]; awaited_by?: string[]; asked_by?: string[] };
type Bind = { piece: string; take: string; kind: string; caps?: number[]; status?: string };

const made = build(ROOT) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;
const binds = (JSON.parse(readFileSync(join(ROOT, SRC, 'binds.json'), 'utf8')) as { rows: Record<string, Bind> }).rows;

describe('the chest\'s ribbon with no rivets, the tall ribbon\'s own px, a working picture not approved (KIT 120)', { timeout: READS_MS }, () => {
  it('builds with no fault; the row is a plate of the tall ribbon\'s size, caps and take, a working picture, not approved', () => {
    expect(made.faults).toEqual([]);
    const row = parts[BARE]!;
    const tall = parts[TALL]!;
    expect(tall).toBeDefined();
    expect(row).toBeDefined();
    expect(row.kind).toBe('plate');
    expect(row.status).toBe('not approved');
    expect(row.size).toEqual(tall.size);
    expect(row.caps).toEqual(tall.caps);
    expect(binds[BARE]!.take).toBe(binds[TALL]!.take);
    expect(row.from).toBe(`${SRC}/${binds[TALL]!.take}`);
  });

  it('ships the script\'s picture byte for byte', () => {
    const row = parts[BARE]!;
    expect(row).toBeDefined();
    expect(binds[BARE]!.piece).toBe(`${FOLDER}/${BARE}.webp`);
    expect(Buffer.from(made.files.get(row.file)!).equals(readFileSync(join(ROOT, SRC, FOLDER, `${BARE}.webp`)))).toBe(true);
    // and it is another picture than the tall ribbon's
    expect(Buffer.from(made.files.get(row.file)!).equals(Buffer.from(made.files.get(parts[TALL]!.file)!))).toBe(false);
  });

  it('A RIDE HOLDS IT: the chest waits for it, it stands on no list of what is let go, and the table of a ride\'s base counts it', () => {
    const row = parts[BARE]!;
    expect(row).toBeDefined();
    expect((LAID_BY_CODE as Record<string, { screens: string[]; what?: string }>)[BARE]).toMatchObject({ screens: ['chest'], what: 'part' });
    expect(row.awaited_by).toEqual(['chest']);
    expect(row.asked_by ?? []).toEqual([]);
    expect(Object.keys(NOT_DRAWN_YET as Record<string, unknown>)).not.toContain(BARE);
    expect(row.hold).toBe(HOLDS[0]);
    // The table of a ride's base holds its file once, as a picture of the base: no reason of letting go stands on its line.
    const named = readFileSync(join(ROOT, SRC, 'BASE-TABLE.md'), 'utf8').split('\n').filter((line) => line.includes(row.file));
    expect(named.length).toBe(1);
    expect(named[0]).not.toContain('NOT_DRAWN_YET');
  });

  it('its face is measured on its own picture: nearer the rim than the tall ribbon\'s at both ends, the tall ribbon\'s up and down', () => {
    const row = parts[BARE]!;
    const tall = parts[TALL]!;
    expect(row).toBeDefined();
    expect(row.face).toBeDefined();
    const [left, top, right, bottom] = row.face!;
    const [tallLeft, tallTop, tallRight, tallBottom] = tall.face!;
    expect(left).toBeLessThan(tallLeft!);
    expect(right).toBeLessThan(tallRight!);
    expect([top, bottom]).toEqual([tallTop, tallBottom]);
    expect(row.face_inset).toEqual(tall.face_inset);
  });

  const pillow = spawnSync('python3', ['-c', 'import PIL, numpy, scipy'], { encoding: 'utf8' }).status === 0;
  it.skipIf(!pillow)('the kit\'s own script finds the picture what the tall ribbon gives now, with no free stud, where python3 with Pillow answers', () => {
    const ran = spawnSync('python3', [join(ROOT, SRC, FOLDER, 'make.py'), '--check'], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    expect(ran.status, `${ran.stdout}${ran.stderr}`).toBe(0);
    expect(ran.stdout).toContain('free studs left: 0');
  });
});
